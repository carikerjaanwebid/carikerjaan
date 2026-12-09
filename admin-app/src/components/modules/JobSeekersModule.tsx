import { useState } from 'react';
import { ExternalLink, Eye, X } from 'lucide-react';
import {
  adminToggleUserStatus,
  getJobSeekerProfileByUid,
} from '../../services/adminFirestoreService';
import type { JobSeekerProfile, UserAccount } from '../../types/models';
import { formatIndonesianDate } from '../../utils/format';
import { ConfirmationDialog } from '../common/ConfirmationDialog';
import { ResponsiveCollection } from '../common/ResponsiveCollection';
import { StatusBadge } from '../common/StatusBadge';

interface JobSeekersModuleProps {
  adminUid: string;
  adminEmail: string;
  users: UserAccount[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}

export function JobSeekersModule({
  adminUid,
  adminEmail,
  users,
  onRefresh,
  onToast,
}: JobSeekersModuleProps) {
  const seekers = users.filter((u) => u.role === 'job_seeker');
  const [selectedUser, setSelectedUser] = useState<UserAccount | null>(null);
  const [detailProfile, setDetailProfile] = useState<JobSeekerProfile | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState<{
    user: UserAccount;
    nextStatus: 'active' | 'blocked';
  } | null>(null);
  const [processing, setProcessing] = useState(false);

  const openDetail = async (user: UserAccount) => {
    setSelectedUser(user);
    setDetailProfile(null);
    setLoadingDetail(true);
    try {
      const profile = await getJobSeekerProfileByUid(user.uid);
      setDetailProfile(profile);
    } finally {
      setLoadingDetail(false);
    }
  };

  return (
    <div className="space-y-4">
      <ResponsiveCollection
        rows={seekers}
        keyExtractor={(u) => u.uid}
        searchPlaceholder="Cari nama atau email pencari kerja..."
        getSearchableText={(u) => `${u.displayName} ${u.email} ${u.uid}`}
        filterOptions={[
          { value: 'active', label: 'Aktif' },
          { value: 'blocked', label: 'Diblokir' },
        ]}
        getFilterValue={(u) => u.status}
        emptyText="Belum ada akun pencari kerja terdaftar."
        columns={[
          {
            key: 'name',
            header: 'Pencari Kerja',
            render: (u) => (
              <div className="flex items-center gap-3">
                {u.photoURL ? (
                  <img
                    src={u.photoURL}
                    alt={u.displayName}
                    className="w-9 h-9 rounded-full object-cover border border-[#E5EAF1]"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-[#EFF6FF] text-[#082B65] text-xs font-bold flex items-center justify-center">
                    {u.displayName.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="font-bold text-[#182338]">{u.displayName}</p>
                  <p className="text-xs text-[#64748B]">{u.email}</p>
                </div>
              </div>
            ),
          },
          {
            key: 'profile',
            header: 'Kelengkapan',
            render: (u) => (
              <span className="text-xs font-semibold text-[#475569]">
                {u.profileCompleted ? 'Profil Lengkap' : 'Belum Lengkap'}
              </span>
            ),
          },
          {
            key: 'status',
            header: 'Status',
            render: (u) => <StatusBadge status={u.status} />,
          },
          {
            key: 'actions',
            header: 'Kelola',
            align: 'right',
            render: (u) => (
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openDetail(u)}
                  className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-semibold text-[#082B65] hover:bg-[#F6F8FC] inline-flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Detail
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setConfirmTarget({
                      user: u,
                      nextStatus: u.status === 'active' ? 'blocked' : 'active',
                    })
                  }
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    u.status === 'active'
                      ? 'border-[#FECACA] text-[#B91C1C] hover:bg-[#FEF2F2]'
                      : 'border-[#BBF7D0] text-[#15803D] hover:bg-[#F0FDF4]'
                  }`}
                >
                  {u.status === 'active' ? 'Blokir' : 'Aktifkan'}
                </button>
              </div>
            ),
          },
        ]}
        renderMobileCard={(u) => (
          <>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#182338] truncate">{u.displayName}</p>
                <p className="text-xs text-[#64748B] truncate">{u.email}</p>
                <p className="text-[11px] text-[#64748B] mt-1">
                  {u.profileCompleted ? 'Profil lengkap' : 'Profil belum lengkap'} ·{' '}
                  {formatIndonesianDate(u.createdAt)}
                </p>
              </div>
              <StatusBadge status={u.status} />
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E5EAF1]">
              <button
                type="button"
                onClick={() => openDetail(u)}
                className="min-h-11 rounded-lg border border-[#E5EAF1] text-xs font-semibold text-[#082B65] inline-flex items-center justify-center gap-1.5"
              >
                <Eye className="w-3.5 h-3.5" />
                Detail Profil
              </button>
              <button
                type="button"
                onClick={() =>
                  setConfirmTarget({
                    user: u,
                    nextStatus: u.status === 'active' ? 'blocked' : 'active',
                  })
                }
                className={`min-h-11 rounded-lg border text-xs font-semibold ${
                  u.status === 'active'
                    ? 'border-[#FECACA] text-[#B91C1C]'
                    : 'border-[#BBF7D0] text-[#15803D]'
                }`}
              >
                {u.status === 'active' ? 'Blokir Akun' : 'Aktifkan Akun'}
              </button>
            </div>
          </>
        )}
      />

      {/* Detail Sheet / Modal */}
      {selectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#082B65]/40 backdrop-blur-[1px] sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E5EAF1] rounded-t-2xl sm:rounded-xl max-w-lg w-full max-h-[88vh] flex flex-col shadow-xl safe-pb">
            <div className="p-4 sm:p-5 border-b border-[#E5EAF1] flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-[#082B65]">Detail Pencari Kerja</h3>
                <p className="text-xs text-[#64748B]">{selectedUser.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="min-w-10 min-h-10 rounded-lg border border-[#E5EAF1] flex items-center justify-center text-[#64748B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-sm">
              {loadingDetail ? (
                <p className="text-xs text-[#64748B] py-6 text-center">Memuat detail profil pelamar...</p>
              ) : detailProfile ? (
                <>
                  <div className="flex items-center gap-3">
                    {detailProfile.photoUrl && (
                      <img
                        src={detailProfile.photoUrl}
                        alt={detailProfile.fullName}
                        className="w-16 h-16 rounded-full object-cover border border-[#E5EAF1]"
                        referrerPolicy="no-referrer"
                      />
                    )}
                    <div>
                      <p className="font-bold text-[#182338] text-base">{detailProfile.fullName}</p>
                      <p className="text-xs text-[#64748B]">
                        {detailProfile.gender} · {detailProfile.education}
                      </p>
                      <p className="text-xs font-semibold text-[#2563EB] tabular-nums mt-0.5">
                        Kelengkapan Profil: {detailProfile.completeness}%
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E5EAF1] text-xs">
                    <div>
                      <p className="text-[#64748B]">TTL</p>
                      <p className="font-semibold text-[#182338]">
                        {detailProfile.birthPlace}, {detailProfile.birthDate}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#64748B]">WhatsApp</p>
                      <p className="font-mono font-semibold text-[#182338]">{detailProfile.whatsapp}</p>
                    </div>
                    <div className="sm:col-span-2">
                      <p className="text-[#64748B]">Alamat</p>
                      <p className="font-semibold text-[#182338]">{detailProfile.address}</p>
                    </div>
                  </div>

                  {detailProfile.bio && (
                    <div>
                      <p className="text-xs font-bold text-[#082B65] mb-1">Ringkasan Diri</p>
                      <p className="text-xs text-[#475569] leading-relaxed">{detailProfile.bio}</p>
                    </div>
                  )}

                  {detailProfile.skills && detailProfile.skills.length > 0 && (
                    <div>
                      <p className="text-xs font-bold text-[#082B65] mb-1">Keahlian</p>
                      <p className="text-xs text-[#182338]">{detailProfile.skills.join(' · ')}</p>
                    </div>
                  )}

                  {detailProfile.cvUrl && (
                    <a
                      href={detailProfile.cvUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full min-h-11 px-4 rounded-lg bg-[#082B65] text-white text-xs font-semibold inline-flex items-center justify-center gap-2"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Lihat Dokumen CV ({detailProfile.cvFileName || 'Berkas CV'})</span>
                    </a>
                  )}
                </>
              ) : (
                <p className="text-xs text-[#64748B] py-4">
                  Pengguna ini belum melengkapi formulir profil pencari kerja.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(confirmTarget)}
        title={confirmTarget?.nextStatus === 'blocked' ? 'Blokir Akun Pencari Kerja' : 'Aktifkan Akun'}
        description={
          confirmTarget
            ? `Ubah status akun ${confirmTarget.user.displayName} (${confirmTarget.user.email}) menjadi ${
                confirmTarget.nextStatus === 'blocked' ? 'Diblokir' : 'Aktif'
              }?`
            : ''
        }
        confirmLabel={confirmTarget?.nextStatus === 'blocked' ? 'Ya, Blokir' : 'Ya, Aktifkan'}
        destructive={confirmTarget?.nextStatus === 'blocked'}
        loading={processing}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={async () => {
          if (!confirmTarget) return;
          setProcessing(true);
          try {
            await adminToggleUserStatus({
              adminUid,
              adminEmail,
              targetUser: confirmTarget.user,
              newStatus: confirmTarget.nextStatus,
            });
            onToast(
              confirmTarget.nextStatus === 'blocked'
                ? 'Akun pencari kerja diblokir.'
                : 'Akun pencari kerja diaktifkan.'
            );
            setConfirmTarget(null);
            await onRefresh();
          } finally {
            setProcessing(false);
          }
        }}
      />
    </div>
  );
}
