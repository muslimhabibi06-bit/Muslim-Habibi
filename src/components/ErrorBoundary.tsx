import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let displayMessage = this.state.error?.message || 'Unknown mystical anomaly';
      let errorDetail = null;

      try {
        if (displayMessage.startsWith('{')) {
          const parsed = JSON.parse(displayMessage);
          if (parsed.error) {
            displayMessage = parsed.error;
            errorDetail = parsed;
          }
        }
      } catch (e) {
        // Not JSON, use original message
      }

      return (
        <div className="min-h-screen bg-[#0A0B10] flex items-center justify-center p-6 text-slate-200 font-sans">
          <div className="max-w-md w-full py-8 border-y border-white/10 text-center space-y-6">
            <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500 mx-auto">
              <AlertTriangle size={32} />
            </div>
            
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-white uppercase tracking-tight">Circuit Breach</h2>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                The spiritual sanctuary has encountered a fundamental synchronization error.
              </p>
            </div>

            <div className="border-y border-white/10 py-4 text-[11px] font-mono text-red-400/90 overflow-auto max-h-48 text-left space-y-2">
               <p className="font-bold border-b border-white/5 pb-2 text-white">Error Logs:</p>
               <p className="break-words">{displayMessage}</p>
               {errorDetail && (
                 <div className="pt-2 text-[9px] text-slate-400 uppercase leading-normal">
                   <p>Operation: {errorDetail.operationType}</p>
                   <p>Source: {errorDetail.path}</p>
                   {displayMessage.includes('index') && (
                     <p className="mt-2 text-amber-400 font-bold">Action Required: A database query index error occurred. Check the browser console (F12) for details.</p>
                   )}
                 </div>
               )}
            </div>

            <div className="flex flex-col gap-3">
              <button 
                onClick={() => window.location.reload()}
                className="w-full py-3.5 bg-brand-primary text-brand-depth rounded-xl text-[11px] font-black uppercase tracking-widest hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw size={14} /> Reconnect Sanctuary
              </button>
              
              <button 
                onClick={() => window.location.href = '/'}
                className="w-full py-3.5 border border-white/10 rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-white/5 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Home size={14} /> Return to Axis
              </button>
            </div>
            
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
              Sanctuary Core v1.3.5
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
