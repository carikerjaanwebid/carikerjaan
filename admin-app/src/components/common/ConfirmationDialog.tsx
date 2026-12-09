import { AlertTriangle, X } from 'lucide-react';

interface ConfirmationDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmationDialog({
  open,
  title,
  description,
  confirmLabel = 'Konfirmasi',
  cancelLabel = 'Batal',
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmationDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#082B65]/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white border border-[#E5EAF1] rounded-t-2xl sm:rounded-xl max-w-md w-full p-5 sm:p-6 shadow-xl safe-pb">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
              destructive ? 'bg-[#FEF2F2] text-[#B91C1C]' : 'bg-[#EFF6FF] text-[#082B65]'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-base font-bold text-[#182338]">{title}</h2>
            <p className="mt-1.5 text-sm text-[#475569] leading-relaxed">{description}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="min-h-11 px-4 rounded-lg border border-[#E5EAF1] text-sm font-semibold text-[#182338] hover:bg-[#F6F8FC] disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`min-h-11 px-4 rounded-lg text-sm font-semibold text-white disabled:opacity-60 ${
              destructive ? 'bg-[#B91C1C] hover:bg-[#991B1B]' : 'bg-[#082B65] hover:bg-[#06204C]'
            }`}
          >
            {loading ? 'Memproses...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

interface ReasonModalProps {
  open: boolean;
  title: string;
  subtitle: string;
  placeholder: string;
  value: string;
  confirmLabel: string;
  loading?: boolean;
  onChange: (val: string) => void;
  onCancel: () => void;
  onSubmit: () => void;
}

export function ReasonModal({
  open,
  title,
  subtitle,
  placeholder,
  value,
  confirmLabel,
  loading = false,
  onChange,
  onCancel,
  onSubmit,
}: ReasonModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#082B65]/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white border border-[#E5EAF1] rounded-t-2xl sm:rounded-xl max-w-md w-full p-5 sm:p-6 shadow-xl safe-pb space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[#082B65]">{title}</h3>
            <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#64748B] hover:bg-[#F6F8FC]"
            aria-label="Tutup modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <textarea
          rows={4}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm text-[#182338] focus:outline-none focus:border-[#2563EB]"
        />

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="min-h-11 px-4 rounded-lg border border-[#E5EAF1] text-sm font-semibold text-[#182338]"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onSubmit}
            className="min-h-11 px-5 rounded-lg bg-[#082B65] text-white text-sm font-semibold disabled:opacity-60"
          >
            {loading ? 'Menyimpan...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
