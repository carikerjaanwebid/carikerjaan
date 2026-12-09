import { Download, Smartphone, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { canInstallNatively, isInstalled, showIosHint, promptInstall } = usePWAInstall();
  const [showInstructions, setShowInstructions] = useState(false);

  if (isInstalled) {
    if (compact) return null;
    return (
      <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] text-xs font-semibold text-[#15803D]">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>Terpasang sebagai Aplikasi</span>
      </div>
    );
  }

  if (canInstallNatively) {
    return (
      <button
        type="button"
        onClick={() => {
          promptInstall();
        }}
        className={
          compact
            ? 'min-h-10 px-3 rounded-lg bg-[#2563EB] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#1D4ED8]'
            : 'w-full min-h-11 px-4 rounded-lg bg-[#2563EB] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#1D4ED8]'
        }
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{compact ? 'Instal App' : 'Instal Aplikasi Admin di HP'}</span>
      </button>
    );
  }

  if (compact) return null;

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setShowInstructions((prev) => !prev)}
        className="w-full min-h-11 px-3.5 rounded-lg border border-[#E5EAF1] bg-white text-xs font-semibold text-[#082B65] inline-flex items-center justify-center gap-2 hover:bg-[#F6F8FC]"
      >
        <Smartphone className="w-4 h-4 shrink-0 text-[#2563EB]" />
        <span>Panduan Instal ke Layar Utama HP</span>
      </button>
      {showInstructions && (
        <div className="p-3 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] text-xs text-[#1E3A8A] leading-relaxed">
          {showIosHint ? (
            <p>
              Di Safari iPhone/iPad: ketuk tombol <strong>Bagikan</strong> di bawah layar lalu pilih{' '}
              <strong>Tambah ke Layar Utama (Add to Home Screen)</strong>.
            </p>
          ) : (
            <p>
              Di Google Chrome Android: ketuk menu titik tiga (⋮) di pojok kanan atas lalu pilih{' '}
              <strong>Instal aplikasi</strong> atau <strong>Tambahkan ke layar utama</strong> untuk mode
              layar penuh tanpa address bar.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
