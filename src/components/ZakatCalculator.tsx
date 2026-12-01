import { useState } from 'react';
import { motion } from 'motion/react';
import { Calculator, DollarSign, Info } from 'lucide-react';

export default function ZakatCalculator() {
  const [cash, setCash] = useState(0);
  const [gold, setGold] = useState(0);
  const [silver, setSilver] = useState(0);
  const [investments, setInvestments] = useState(0);
  const [debts, setDebts] = useState(0);

  const nisabGold = 87.48; // Grams
  const goldPriceIdx = 65; // Approx USD per gram
  const nisabValue = nisabGold * goldPriceIdx;

  const totalAssets = cash + (gold * goldPriceIdx) + investments + silver;
  const netAssets = totalAssets - debts;
  const zakatDue = netAssets >= nisabValue ? netAssets * 0.025 : 0;

  return (
    <div className="max-w-3xl mx-auto p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-brand-sidebar/85 via-[#081b28]/80 to-brand-depth/95 border border-white/10 shadow-2xl space-y-8">
      <div className="flex flex-col sm:flex-row items-center gap-4 pb-6 border-b border-white/10 text-center sm:text-left">
        <div className="w-12 h-12 bg-brand-primary/15 border border-brand-primary/25 rounded-2xl flex items-center justify-center text-brand-primary shrink-0">
          <Calculator className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-xl md:text-2xl font-black text-white">Zakat Calculator</h3>
          <p className="text-xs md:text-sm text-slate-400 font-medium">Calculate your obligatory almsgiving based on current wealth.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Cash & Savings (USD)</label>
          <input 
            type="number" 
            value={cash || ''} 
            onChange={(e) => setCash(Number(e.target.value))}
            className="w-full bg-black/30 border border-white/10 rounded-xl py-3 px-4 text-white text-lg md:text-xl font-bold outline-none focus:border-brand-primary/50 transition-all tabular-nums"
            placeholder="0.00"
          />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Gold (Grams)</label>
          <input 
            type="number" 
            value={gold || ''} 
            onChange={(e) => setGold(Number(e.target.value))}
            className="w-full bg-black/30 border border-white/10 rounded-xl py-3 px-4 text-white text-lg md:text-xl font-bold outline-none focus:border-brand-primary/50 transition-all tabular-nums"
            placeholder="0"
          />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Investments (USD)</label>
          <input 
            type="number" 
            value={investments || ''} 
            onChange={(e) => setInvestments(Number(e.target.value))}
            className="w-full bg-black/30 border border-white/10 rounded-xl py-3 px-4 text-white text-lg md:text-xl font-bold outline-none focus:border-brand-primary/50 transition-all tabular-nums"
            placeholder="0.00"
          />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Debts (USD)</label>
          <input 
            type="number" 
            value={debts || ''} 
            onChange={(e) => setDebts(Number(e.target.value))}
            className="w-full bg-black/30 border border-white/10 rounded-xl py-3 px-4 text-white text-lg md:text-xl font-bold outline-none focus:border-brand-primary/50 transition-all tabular-nums"
            placeholder="0.00"
          />
        </div>
      </div>

      <div className="py-6 border-y border-white/10 space-y-4">
        <div className="flex justify-between items-center text-sm md:text-base">
           <span className="text-slate-400 font-bold">Current Nisab (Gold)</span>
           <span className="text-white font-black tabular-nums">${nisabValue.toLocaleString()}</span>
        </div>
        <div className="flex justify-between items-center text-base md:text-xl">
           <span className="text-slate-300 font-bold">Net Wealth</span>
           <span className="text-white font-black tabular-nums">${netAssets.toLocaleString()}</span>
        </div>
        <div className="h-px bg-white/10" />
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-2">
           <div className="text-center sm:text-left">
              <p className="text-brand-primary text-[10px] md:text-xs font-black uppercase tracking-widest mb-1">Zakat Amount Due (2.5%)</p>
              <h2 className="text-4xl md:text-5xl font-black text-white tabular-nums">${zakatDue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h2>
           </div>
           {zakatDue > 0 && <div className="w-12 h-12 rounded-2xl bg-brand-primary/15 border border-brand-primary/30 flex items-center justify-center text-brand-primary">
              <DollarSign className="w-7 h-7" />
           </div>}
        </div>
      </div>

      <div className="flex gap-3 text-sky-300/90">
        <Info size={18} className="shrink-0 mt-0.5" />
        <p className="text-xs font-medium leading-relaxed">
           Your net wealth must exceed the Nisab for one lunar year before Zakat is due. This calculation is an estimate; consult a scholar for complex cases.
        </p>
      </div>
    </div>
  );
}
