import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Hammer, Sparkles, X, Info } from 'lucide-react';

interface ConstructionBannerProps {
  moduleName?: string;
  customMessage?: string;
  allowDismiss?: boolean;
  className?: string;
}

export default function ConstructionBanner({
  moduleName,
  customMessage,
  allowDismiss = true,
  className = ''
}: ConstructionBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, height: 0 }}
        className={`w-full relative z-30 ${className}`}
      >
        <div className="border-y border-amber-500/25 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-amber-500/15 flex items-center justify-center text-amber-400 shrink-0">
                <AlertTriangle size={16} />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-amber-300 text-[10px] font-black uppercase tracking-wider">
                    Still Under Construction
                  </span>
                  {moduleName && (
                    <span className="text-[11px] font-bold text-amber-200/80">
                      &bull; {moduleName}
                    </span>
                  )}
                </div>
                <p className="text-xs text-amber-100/90 font-medium truncate sm:whitespace-normal mt-0.5">
                  {customMessage || "This module is actively being enhanced with live updates. All features remain operational."}
                </p>
              </div>
            </div>

            {allowDismiss && (
              <button
                onClick={() => setDismissed(true)}
                className="p-1.5 rounded-lg text-amber-300/70 hover:text-amber-200 hover:bg-amber-500/20 transition-all shrink-0 cursor-pointer"
                title="Dismiss Notice"
                aria-label="Dismiss banner"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
