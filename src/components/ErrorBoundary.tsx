import React from 'react';
import { RefreshCw, RotateCcw, Zap } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('ZapMart ErrorBoundary caught an error:', error, info);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetAndReload = () => {
    try {
      window.localStorage?.clear();
    } catch {
      // Ignore storage access errors in private mode
    }
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen bg-[#F7F6FA] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl bg-white border border-[#EBE8F2] shadow-xl p-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#2E0B5E] to-[#FF3366] text-white flex items-center justify-center mx-auto shadow-md">
            <Zap className="w-6 h-6 fill-white" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-lg font-extrabold text-[#1A1625]">Something went wrong</h1>
            <p className="text-xs text-slate-600 leading-relaxed">
              Your browser encountered a temporary display hiccup. Reload ZapMart to resume cleanly.
            </p>
            {this.state.message && (
              <p className="text-[11px] font-mono text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 break-words">
                {this.state.message}
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              onClick={this.handleReload}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#2E0B5E] hover:bg-[#411282] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reload ZapMart</span>
            </button>
            <button
              type="button"
              onClick={this.handleResetAndReload}
              className="flex-1 py-2.5 px-4 rounded-xl border border-[#E2DCEB] hover:border-[#FF3366] text-[#1A1625] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Cache &amp; Reload</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
