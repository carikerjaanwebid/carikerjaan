import {
  AlertCircle,
  Ban,
  CheckCircle2,
  Clock,
  FileEdit,
  ShieldCheck,
  XCircle,
} from 'lucide-react';

type StatusValue =
  | 'draft'
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'suspended'
  | 'closed'
  | 'expired'
  | 'verified'
  | 'revoked'
  | 'active'
  | 'blocked'
  | 'baru'
  | 'sedang_diperiksa'
  | 'ditindaklanjuti'
  | 'selesai'
  | 'ditolak'
  | 'published';

const STATUS_MAP: Record<
  StatusValue,
  { label: string; colorClass: string; Icon: typeof CheckCircle2 }
> = {
  draft: {
    label: 'Draf',
    colorClass: 'text-[#687386] dark:text-slate-300 bg-[#F3F6FA] dark:bg-slate-800 border-[#E5EAF1] dark:border-slate-700',
    Icon: FileEdit,
  },
  pending: {
    label: 'Menunggu Moderasi',
    colorClass: 'text-[#B45309] dark:text-amber-300 bg-[#FFFBEB] dark:bg-amber-950/50 border-[#FDE68A] dark:border-amber-800/60',
    Icon: Clock,
  },
  approved: {
    label: 'Disetujui',
    colorClass: 'text-[#15803D] dark:text-emerald-300 bg-[#F0FDF4] dark:bg-emerald-950/50 border-[#BBF7D0] dark:border-emerald-800/60',
    Icon: CheckCircle2,
  },
  published: {
    label: 'Diterbitkan',
    colorClass: 'text-[#15803D] dark:text-emerald-300 bg-[#F0FDF4] dark:bg-emerald-950/50 border-[#BBF7D0] dark:border-emerald-800/60',
    Icon: CheckCircle2,
  },
  rejected: {
    label: 'Ditolak',
    colorClass: 'text-[#B91C1C] dark:text-red-300 bg-[#FEF2F2] dark:bg-red-950/50 border-[#FECACA] dark:border-red-800/60',
    Icon: XCircle,
  },
  ditolak: {
    label: 'Ditolak',
    colorClass: 'text-[#B91C1C] dark:text-red-300 bg-[#FEF2F2] dark:bg-red-950/50 border-[#FECACA] dark:border-red-800/60',
    Icon: XCircle,
  },
  suspended: {
    label: 'Ditangguhkan',
    colorClass: 'text-[#B91C1C] dark:text-red-300 bg-[#FEF2F2] dark:bg-red-950/50 border-[#FECACA] dark:border-red-800/60',
    Icon: Ban,
  },
  closed: {
    label: 'Ditutup',
    colorClass: 'text-[#475569] dark:text-slate-300 bg-[#F3F6FA] dark:bg-slate-800 border-[#E5EAF1] dark:border-slate-700',
    Icon: XCircle,
  },
  expired: {
    label: 'Kedaluwarsa',
    colorClass: 'text-[#687386] dark:text-slate-400 bg-[#F3F6FA] dark:bg-slate-800 border-[#E5EAF1] dark:border-slate-700',
    Icon: Clock,
  },
  verified: {
    label: 'Terverifikasi',
    colorClass: 'text-[#082B65] dark:text-sky-300 bg-[#EFF6FF] dark:bg-sky-950/50 border-[#BFDBFE] dark:border-sky-800/60',
    Icon: ShieldCheck,
  },
  revoked: {
    label: 'Verifikasi Dicabut',
    colorClass: 'text-[#B91C1C] dark:text-red-300 bg-[#FEF2F2] dark:bg-red-950/50 border-[#FECACA] dark:border-red-800/60',
    Icon: AlertCircle,
  },
  active: {
    label: 'Aktif',
    colorClass: 'text-[#15803D] dark:text-emerald-300 bg-[#F0FDF4] dark:bg-emerald-950/50 border-[#BBF7D0] dark:border-emerald-800/60',
    Icon: CheckCircle2,
  },
  blocked: {
    label: 'Diblokir',
    colorClass: 'text-[#B91C1C] dark:text-red-300 bg-[#FEF2F2] dark:bg-red-950/50 border-[#FECACA] dark:border-red-800/60',
    Icon: Ban,
  },
  baru: {
    label: 'Baru',
    colorClass: 'text-[#082B65] dark:text-sky-300 bg-[#EFF6FF] dark:bg-sky-950/50 border-[#BFDBFE] dark:border-sky-800/60',
    Icon: AlertCircle,
  },
  sedang_diperiksa: {
    label: 'Sedang Diperiksa',
    colorClass: 'text-[#B45309] dark:text-amber-300 bg-[#FFFBEB] dark:bg-amber-950/50 border-[#FDE68A] dark:border-amber-800/60',
    Icon: Clock,
  },
  ditindaklanjuti: {
    label: 'Ditindaklanjuti',
    colorClass: 'text-[#082B65] dark:text-sky-300 bg-[#F3F6FA] dark:bg-slate-800 border-[#E5EAF1] dark:border-slate-700',
    Icon: ShieldCheck,
  },
  selesai: {
    label: 'Selesai',
    colorClass: 'text-[#15803D] dark:text-emerald-300 bg-[#F0FDF4] dark:bg-emerald-950/50 border-[#BBF7D0] dark:border-emerald-800/60',
    Icon: CheckCircle2,
  },
};

export function StatusBadge({ status }: { status: string }) {
  const entry = STATUS_MAP[status as StatusValue] || {
    label: status,
    colorClass: 'text-[#687386] dark:text-slate-300 bg-[#F3F6FA] dark:bg-slate-800 border-[#E5EAF1] dark:border-slate-700',
    Icon: AlertCircle,
  };
  const { Icon } = entry;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold whitespace-nowrap ${entry.colorClass}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{entry.label}</span>
    </span>
  );
}
