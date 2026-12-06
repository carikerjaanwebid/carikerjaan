import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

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
      message: error.message || 'Terjadi kesalahan saat memuat halaman.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendlyMessage =
        'Terjadi kendala saat memproses permintaan. Silakan muat ulang halaman atau coba beberapa saat lagi.';
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed && typeof parsed.error === 'string') {
          if (parsed.error.toLowerCase().includes('permission')) {
            friendlyMessage =
              'Akses ditolak oleh aturan keamanan sistem. Pastikan Anda masuk dengan akun yang sesuai.';
          } else {
            friendlyMessage = parsed.error;
          }
        }
      } catch {
        if (this.state.message) {
          friendlyMessage = this.state.message;
        }
      }

      return (
        <div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center p-6">
          <div className="max-w-lg w-full border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-8 bg-white dark:bg-slate-900">
            <div className="w-12 h-12 rounded-lg bg-[#F3F6FA] dark:bg-slate-800 flex items-center justify-center text-[#082B65] dark:text-sky-300 mb-5">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-[#182338] dark:text-slate-100 mb-2">
              Terjadi Gangguan Sistem
            </h1>
            <p className="text-sm text-[#687386] dark:text-slate-400 leading-relaxed mb-6">
              {friendlyMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#082B65] dark:bg-sky-600 text-white text-sm font-semibold hover:bg-[#06204C] dark:hover:bg-sky-500 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
