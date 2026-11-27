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
    colorClass: 'text-[#687386] bg-[#F3F6FA] border-[#E5EAF1]',
    Icon: FileEdit,
  },
  pending: {
    label: 'Menunggu Moderasi',
    colorClass: 'text-[#B45309] bg-[#FFFBEB] border-[#FDE68A]',
    Icon: Clock,
  },
  approved: {
    label: 'Disetujui',
    colorClass: 'text-[#15803D] bg-[#F0FDF4] border-[#BBF7D0]',
    Icon: CheckCircle2,
  },
  published: {
    label: 'Diterbitkan',
    colorClass: 'text-[#15803D] bg-[#F0FDF4] border-[#BBF7D0]',
    Icon: CheckCircle2,
  },
  rejected: {
    label: 'Ditolak',
    colorClass: 'text-[#B91C1C] bg-[#FEF2F2] border-[#FECACA]',
    Icon: XCircle,
  },
  ditolak: {
    label: 'Ditolak',
    colorClass: 'text-[#B91C1C] bg-[#FEF2F2] border-[#FECACA]',
    Icon: XCircle,
  },
  suspended: {
    label: 'Ditangguhkan',
    colorClass: 'text-[#B91C1C] bg-[#FEF2F2] border-[#FECACA]',
    Icon: Ban,
  },
  closed: {
    label: 'Ditutup',
    colorClass: 'text-[#475569] bg-[#F3F6FA] border-[#E5EAF1]',
    Icon: XCircle,
  },
  expired: {
    label: 'Kedaluwarsa',
    colorClass: 'text-[#687386] bg-[#F3F6FA] border-[#E5EAF1]',
    Icon: Clock,
  },
  verified: {
    label: 'Terverifikasi',
    colorClass: 'text-[#082B65] bg-[#EFF6FF] border-[#BFDBFE]',
    Icon: ShieldCheck,
  },
  revoked: {
    label: 'Verifikasi Dicabut',
    colorClass: 'text-[#B91C1C] bg-[#FEF2F2] border-[#FECACA]',
    Icon: AlertCircle,
  },
  active: {
    label: 'Aktif',
    colorClass: 'text-[#15803D] bg-[#F0FDF4] border-[#BBF7D0]',
    Icon: CheckCircle2,
  },
  blocked: {
    label: 'Diblokir',
    colorClass: 'text-[#B91C1C] bg-[#FEF2F2] border-[#FECACA]',
    Icon: Ban,
  },
  baru: {
    label: 'Baru',
    colorClass: 'text-[#082B65] bg-[#EFF6FF] border-[#BFDBFE]',
    Icon: AlertCircle,
  },
  sedang_diperiksa: {
    label: 'Sedang Diperiksa',
    colorClass: 'text-[#B45309] bg-[#FFFBEB] border-[#FDE68A]',
    Icon: Clock,
  },
  ditindaklanjuti: {
    label: 'Ditindaklanjuti',
    colorClass: 'text-[#082B65] bg-[#F3F6FA] border-[#E5EAF1]',
    Icon: ShieldCheck,
  },
  selesai: {
    label: 'Selesai',
    colorClass: 'text-[#15803D] bg-[#F0FDF4] border-[#BBF7D0]',
    Icon: CheckCircle2,
  },
};

export function StatusBadge({ status }: { status: string }) {
  const entry = STATUS_MAP[status as StatusValue] || {
    label: status,
    colorClass: 'text-[#687386] bg-[#F3F6FA] border-[#E5EAF1]',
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
