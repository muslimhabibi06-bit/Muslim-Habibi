import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  CheckCircle2,
  Truck,
  Coins,
  Phone,
  AlertTriangle,
  Globe,
  ExternalLink
} from 'lucide-react';
import { doc, setDoc, updateDoc, increment, serverTimestamp, db } from '../lib/sanctuaryStore.ts';
import { auth } from '../lib/sanctuaryAuth.ts';
import { deductStoredCoins } from './CoinShopModal';
import { SHIPPING_COUNTRIES_CATALOG } from './SellerQuestionnaireModal';
import { notificationService } from '../services/notificationService';

export interface CartItem {
  listingId: string;
  title: string;
  price: number;
  coinPrice: number;
  pricingMode?: 'both' | 'coins' | 'cash';
  quantity: number;
  stockCount: number;
  unitLabel?: string;
  aisle?: string;
  imageUrl?: string;
  sellerId: string;
  sellerName: string;
  whatsappNumber?: string;
  shippingCountries?: string[];
  deliveryMethods?: string[];
  isDigital?: boolean;
}

interface MarketCartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  currentUser: any;
  userCoins: number;
  onUpdateQty: (listingId: string, delta: number) => void;
  onRemoveItem: (listingId: string) => void;
  onClearCart: () => void;
  onOrderCompleted: (summary: {
    orderId: string;
    totalUsd: number;
    totalCoins: number;
    paymentMethod: 'coins' | 'cash_delivery' | 'whatsapp_escrow';
    itemsCount: number;
    stockUpdates: { listingId: string; qty: number }[];
  }) => void;
}

export const MarketCartDrawer: React.FC<MarketCartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  currentUser,
  userCoins,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOrderCompleted
}) => {
  const [buyerName, setBuyerName] = useState(currentUser?.displayName || '');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [deliveryCountry, setDeliveryCountry] = useState('United Arab Emirates');
  const [deliveryCity, setDeliveryCity] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash_delivery' | 'coins' | 'whatsapp_escrow'>('cash_delivery');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedReceipt, setConfirmedReceipt] = useState<{
    orderId: string;
    totalUsd: number;
    totalCoins: number;
    paymentMethod: string;
    deliverySummary: string;
    whatsappLinks: { sellerName: string; url: string }[];
  } | null>(null);

  if (!isOpen) return null;

  const totalUnits = items.reduce((s, i) => s + i.quantity, 0);
  const totalUsd = items.reduce((s, i) => s + Number(i.price || 0) * i.quantity, 0);
  const totalCoins = items.reduce(
    (s, i) => s + Number(i.coinPrice || Math.round(Number(i.price || 0) * 100)) * i.quantity,
    0
  );

  // Check if any item has country restriction excluding deliveryCountry
  const shippingWarnings = items.filter((item) => {
    if (item.isDigital) return false;
    const countries = item.shippingCountries || [];
    if (countries.length === 0 || countries.includes('Worldwide')) return false;
    return !countries.some((c) => c.toLowerCase() === deliveryCountry.toLowerCase());
  });

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (items.length === 0) return;

    if (!buyerName.trim() || !buyerPhone.trim()) {
      setErrorMsg('Please provide your recipient name and active phone / WhatsApp number.');
      return;
    }

    const hasPhysical = items.some((i) => !i.isDigital);
    if (hasPhysical && (!deliveryCountry.trim() || !deliveryCity.trim() || !deliveryAddress.trim())) {
      setErrorMsg('Please enter your delivery country, city, and street address for physical items.');
      return;
    }

    if (shippingWarnings.length > 0) {
      setErrorMsg(
        `One or more items do not ship to ${deliveryCountry}. Remove restricted items or select an eligible destination.`
      );
      return;
    }

    if (paymentMethod === 'coins' && userCoins < totalCoins) {
      setErrorMsg(
        `You need ${totalCoins.toLocaleString()} Noor Coins for coin checkout (current balance: ${userCoins.toLocaleString()}). Switch to Cash on Delivery or top up in Coin Shop.`
      );
      return;
    }

    setIsPlacingOrder(true);
    try {
      const uid = auth.currentUser?.uid || currentUser?.uid || `guest_${Date.now()}`;
      const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const sellerIds = Array.from(new Set(items.map((i) => i.sellerId).filter(Boolean)));

      if (paymentMethod === 'coins') {
        const deducted = deductStoredCoins(totalCoins);
        if (!deducted) {
          setErrorMsg('Insufficient Noor Coin balance to complete coin checkout.');
          setIsPlacingOrder(false);
          return;
        }
      }

      const orderPayload = {
        orderId,
        buyerId: uid,
        buyerName: buyerName.trim(),
        buyerPhone: buyerPhone.trim(),
        deliveryCountry: deliveryCountry.trim(),
        deliveryCity: deliveryCity.trim() || 'Digital',
        deliveryAddress: deliveryAddress.trim() || 'Instant Digital Delivery',
        paymentMethod,
        totalUsd: Number(totalUsd.toFixed(2)),
        totalCoins,
        status: 'confirmed',
        sellerIds,
        items: items.map((i) => ({
          listingId: i.listingId,
          title: i.title,
          quantity: i.quantity,
          price: i.price,
          coinPrice: i.coinPrice,
          sellerId: i.sellerId,
          sellerName: i.sellerName
        })),
        createdAt: new Date().toISOString()
      };

      // Save local order receipt history
      try {
        const key = `sanctuary_market_orders_${uid}`;
        const prev = JSON.parse(localStorage.getItem(key) || '[]');
        localStorage.setItem(key, JSON.stringify([orderPayload, ...prev].slice(0, 50)));
      } catch {}

      if (auth.currentUser && !uid.startsWith('local_') && !uid.startsWith('rest_') && !uid.startsWith('guest_')) {
        await setDoc(doc(db, 'marketplace_orders', orderId), {
          ...orderPayload,
          buyerId: auth.currentUser.uid,
          createdAt: serverTimestamp()
        });

        // Decrement stockCount cleanly for custom Firestore items
        for (const item of items) {
          if (item.listingId && !item.listingId.startsWith('digital_') && !item.listingId.startsWith('physical_') && !item.listingId.startsWith('item_')) {
            updateDoc(doc(db, 'listings', item.listingId), {
              stockCount: increment(-item.quantity)
            }).catch(() => {});
          }
        }
      }

      // Build WhatsApp links per seller with prefilled itemized basket
      const bySeller = new Map<string, { sellerName: string; phone: string; lines: string[] }>();
      for (const item of items) {
        const phone = (item.whatsappNumber || '').replace(/[^\d]/g, '');
        if (!phone) continue;
        const entry = bySeller.get(item.sellerId) || {
          sellerName: item.sellerName,
          phone,
          lines: []
        };
        entry.lines.push(`• ${item.quantity}x ${item.title} ($${(item.price * item.quantity).toFixed(2)})`);
        bySeller.set(item.sellerId, entry);
      }

      const whatsappLinks = Array.from(bySeller.values()).map((entry) => {
        const text = encodeURIComponent(
          `Assalamu Alaikum ${entry.sellerName},\nI placed Supermarket Order #${orderId} on Suq Al-Mubaraki:\n${entry.lines.join('\n')}\nDestination: ${deliveryCity}, ${deliveryCountry}\nAddress: ${deliveryAddress}\nPhone: ${buyerPhone}\nPayment: ${paymentMethod.replace('_', ' ')}`
        );
        return {
          sellerName: entry.sellerName,
          url: `https://wa.me/${entry.phone}?text=${text}`
        };
      });

      const stockUpdates = items.map((i) => ({ listingId: i.listingId, qty: i.quantity }));
      setConfirmedReceipt({
        orderId,
        totalUsd: orderPayload.totalUsd,
        totalCoins: orderPayload.totalCoins,
        paymentMethod,
        deliverySummary: `${deliveryCity ? `${deliveryCity}, ` : ''}${deliveryCountry}`,
        whatsappLinks
      });

      notificationService.notify(
        `Order #${orderId.slice(-6).toUpperCase()} Confirmed`,
        `Your Suq Al-Mubaraki supermarket order (${totalUnits} items) has been recorded.`,
        'system',
        '/market'
      );

      onOrderCompleted({
        orderId,
        totalUsd: orderPayload.totalUsd,
        totalCoins: orderPayload.totalCoins,
        paymentMethod,
        itemsCount: totalUnits,
        stockUpdates
      });
      onClearCart();
    } catch (err: any) {
      console.error('Order checkout error:', err);
      setErrorMsg('Could not place order right now. Please try again.');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[145] flex justify-end">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/75 backdrop-blur-sm"
        />

        <motion.aside
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 28, stiffness: 260 }}
          className="relative w-full max-w-md bg-slate-950 border-l border-white/15 h-full flex flex-col shadow-2xl"
        >
          {/* Header */}
          <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-black/40 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-400/15 text-amber-300 flex items-center justify-center">
                <ShoppingCart size={18} />
              </div>
              <div>
                <h3 className="text-sm font-black text-white">Supermarket Cart</h3>
                <p className="text-[11px] text-slate-400 tabular-nums">
                  {totalUnits} {totalUnits === 1 ? 'item' : 'items'} · Balance {userCoins.toLocaleString()} Coins
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
              aria-label="Close cart"
            >
              <X size={17} />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5 no-scrollbar">
            {confirmedReceipt ? (
              <div className="space-y-4 py-4">
                <div className="p-5 rounded-3xl bg-emerald-500/10 border border-emerald-500/35 text-center space-y-2.5">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center">
                    <CheckCircle2 size={26} />
                  </div>
                  <p className="text-[11px] font-black uppercase tracking-widest text-emerald-300">
                    Order #{confirmedReceipt.orderId.slice(-8).toUpperCase()} Confirmed
                  </p>
                  <h4 className="text-lg font-black text-white">Preparing Supermarket Dispatch</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Destination: <strong className="text-white">{confirmedReceipt.deliverySummary}</strong>
                    <br />
                    Total:{' '}
                    <span className="font-mono text-emerald-300 font-bold tabular-nums">
                      ${confirmedReceipt.totalUsd.toFixed(2)} USD
                    </span>{' '}
                    ·{' '}
                    <span className="font-mono text-amber-300 font-bold tabular-nums">
                      {confirmedReceipt.totalCoins.toLocaleString()} Coins
                    </span>
                  </p>
                </div>

                {confirmedReceipt.whatsappLinks.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Send Itemized Order to Seller on WhatsApp
                    </p>
                    {confirmedReceipt.whatsappLinks.map((lnk) => (
                      <a
                        key={lnk.sellerName}
                        href={lnk.url}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-between cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <Phone size={15} />
                          <span>Notify {lnk.sellerName}</span>
                        </span>
                        <ExternalLink size={14} />
                      </a>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setConfirmedReceipt(null);
                    onClose();
                  }}
                  className="w-full min-h-[44px] rounded-2xl bg-white/10 hover:bg-white/15 text-white font-black text-xs uppercase tracking-wider cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            ) : items.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <ShoppingCart size={36} className="text-slate-600 mx-auto" />
                <h4 className="text-base font-black text-white">Your Supermarket Cart is Empty</h4>
                <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
                  Browse the Suq aisles and tap Add to Cart on any product to bundle items into one supermarket order.
                </p>
              </div>
            ) : (
              <>
                {/* Cart Items List */}
                <div className="divide-y divide-white/10">
                  {items.map((item) => {
                    const shipRestricted =
                      !item.isDigital &&
                      item.shippingCountries &&
                      item.shippingCountries.length > 0 &&
                      !item.shippingCountries.includes('Worldwide') &&
                      !item.shippingCountries.some((c) => c.toLowerCase() === deliveryCountry.toLowerCase());

                    return (
                      <div key={item.listingId} className="py-3.5 flex gap-3">
                        <div className="w-16 h-16 rounded-xl bg-black/50 border border-white/10 overflow-hidden shrink-0">
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-600 text-xs">
                              Item
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-black text-white line-clamp-1">{item.title}</p>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.listingId)}
                              className="text-slate-400 hover:text-rose-400 p-1 cursor-pointer shrink-0"
                              title="Remove from cart"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>

                          <p className="text-[11px] text-slate-400">
                            {item.sellerName} · {item.unitLabel || '1 unit'}
                          </p>

                          {shipRestricted && (
                            <p className="text-[10px] font-bold text-rose-300 flex items-center gap-1">
                              <AlertTriangle size={11} />
                              <span>Does not ship to {deliveryCountry}</span>
                            </p>
                          )}

                          <div className="flex items-center justify-between pt-1">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.listingId, -1)}
                                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus size={12} />
                              </button>
                              <span className="w-7 text-center text-xs font-black text-white font-mono tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.listingId, 1)}
                                disabled={item.quantity >= (item.stockCount || 50)}
                                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-35 text-white flex items-center justify-center cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus size={12} />
                              </button>
                            </div>

                            <div className="text-right font-mono tabular-nums">
                              <p className="text-xs font-black text-emerald-400">
                                ${(item.price * item.quantity).toFixed(2)}
                              </p>
                              <p className="text-[10px] text-amber-300">
                                {(item.coinPrice * item.quantity).toLocaleString()} Coins
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Checkout Details Form */}
                <form id="market-cart-checkout-form" onSubmit={handlePlaceOrder} className="space-y-4 pt-3 border-t border-white/10">
                  <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <Truck size={14} className="text-amber-400" />
                    <span>Delivery & Payment Details</span>
                  </h4>

                  {errorMsg && (
                    <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs font-bold text-rose-200 flex items-start gap-2">
                      <AlertTriangle size={14} className="text-rose-400 shrink-0 mt-0.5" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      required
                      type="text"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="Full Recipient Name *"
                      className="min-h-[42px] bg-black/50 border border-white/15 rounded-xl px-3 text-xs text-white focus:border-amber-400 outline-none"
                    />
                    <input
                      required
                      type="tel"
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      placeholder="Phone / WhatsApp *"
                      className="min-h-[42px] bg-black/50 border border-white/15 rounded-xl px-3 text-xs text-white font-mono focus:border-amber-400 outline-none"
                    />
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <Globe size={14} className="text-emerald-400 shrink-0" />
                      <select
                        value={deliveryCountry}
                        onChange={(e) => setDeliveryCountry(e.target.value)}
                        className="flex-1 min-h-[42px] bg-black/50 border border-white/15 rounded-xl px-3 text-xs text-white focus:border-amber-400 outline-none"
                      >
                        {SHIPPING_COUNTRIES_CATALOG.filter((c) => c !== 'Worldwide').map((country) => (
                          <option key={country} value={country}>
                            {country}
                          </option>
                        ))}
                      </select>
                    </div>

                    <input
                      type="text"
                      value={deliveryCity}
                      onChange={(e) => setDeliveryCity(e.target.value)}
                      placeholder="City / District *"
                      className="w-full min-h-[42px] bg-black/50 border border-white/15 rounded-xl px-3 text-xs text-white focus:border-amber-400 outline-none"
                    />

                    <input
                      type="text"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Street Address, Building & Landmark *"
                      className="w-full min-h-[42px] bg-black/50 border border-white/15 rounded-xl px-3 text-xs text-white focus:border-amber-400 outline-none"
                    />
                  </div>

                  {/* Payment Choice */}
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-300">Payment Mode</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'cash_delivery' as const, label: 'Cash / Escrow' },
                        { id: 'coins' as const, label: 'Noor Coins' },
                        { id: 'whatsapp_escrow' as const, label: 'WhatsApp' }
                      ].map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => setPaymentMethod(mode.id)}
                          className={`min-h-[40px] px-2 rounded-xl text-[11px] font-black border transition-all cursor-pointer ${
                            paymentMethod === mode.id
                              ? 'bg-amber-400 text-slate-950 border-amber-400'
                              : 'bg-white/5 text-slate-300 border-white/10 hover:border-white/25'
                          }`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </form>
              </>
            )}
          </div>

          {/* Sticky Subtotal Footer */}
          {items.length > 0 && !confirmedReceipt && (
            <div className="p-5 border-t border-white/10 bg-black/60 space-y-3 shrink-0">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-bold">Order Subtotal ({totalUnits} units)</span>
                <div className="text-right font-mono tabular-nums">
                  <span className="text-base font-black text-emerald-400">${totalUsd.toFixed(2)} USD</span>
                  <span className="text-xs text-amber-300 block flex items-center justify-end gap-1">
                    <Coins size={11} /> {totalCoins.toLocaleString()} Coins
                  </span>
                </div>
              </div>

              <button
                type="submit"
                form="market-cart-checkout-form"
                disabled={isPlacingOrder}
                className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-xs uppercase tracking-wider shadow-xl hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50"
              >
                {isPlacingOrder
                  ? 'Confirming Supermarket Order...'
                  : paymentMethod === 'coins'
                    ? `Pay ${totalCoins.toLocaleString()} Noor Coins`
                    : `Confirm Order · $${totalUsd.toFixed(2)}`}
              </button>
            </div>
          )}
        </motion.aside>
      </div>
    </AnimatePresence>
  );
};
