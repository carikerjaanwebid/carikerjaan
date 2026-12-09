import { useState } from 'react';
import { Eye, X } from 'lucide-react';
import {
  adminDeleteEmployerAccount,
  adminToggleEmployerActive,
  adminVerifyEmployer,
} from '../../services/adminFirestoreService';
import type { EmployerProfile, VerificationStatus } from '../../types/models';
import { formatIndonesianDate } from '../../utils/format';
import { ConfirmationDialog, ReasonModal } from '../common/ConfirmationDialog';
import { ResponsiveCollection } from '../common/ResponsiveCollection';
import { StatusBadge } from '../common/StatusBadge';

interface EmployersModulesProps {
  mode: 'employers' | 'verification';
  adminUid: string;
  adminEmail: string;
  employers: EmployerProfile[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}

export function EmployersModules({
  mode,
  adminUid,
  adminEmail,
  employers,
  onRefresh,
  onToast,
}: EmployersModulesProps) {
  const [detailEmployer, setDetailEmployer] = useState<EmployerProfile | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<EmployerProfile | null>(null);
  const [reasonModal, setReasonModal] = useState<{
    employer: EmployerProfile;
    targetStatus: VerificationStatus;
    title: string;
    reason: string;
  } | null>(null);
  const [processing, setProcessing] = useState(false);

  const orderedRows =
    mode === 'verification'
      ? [...employers].sort((a, b) =>
          a.verificationStatus === 'pending' && b.verificationStatus !== 'pending' ? -1 : 1
        )
      : employers;

  return (
    <div className="space-y-4">
      <ResponsiveCollection
        rows={orderedRows}
        keyExtractor={(e) => e.uid}
        searchPlaceholder="Cari nama perusahaan, CKWI ID, atau kota..."
        getSearchableText={(e) => `${e.companyName} ${e.companyId} ${e.city} ${e.province}`}
        filterOptions={
          mode === 'verification'
            ? [
                { value: 'pending', label: 'Menunggu Verifikasi' },
                { value: 'verified', label: 'Terverifikasi' },
                { value: 'rejected', label: 'Ditolak' },
                { value: 'revoked', label: 'Dicabut' },
              ]
            : [
                { value: 'active', label: 'Aktif' },
                { value: 'closed', label: 'Nonaktif' },
              ]
        }
        getFilterValue={(e) =>
          mode === 'verification' ? e.verificationStatus : e.isActive ? 'active' : 'closed'
        }
        emptyText="Belum ada data perusahaan penerbit terdaftar."
        columns={[
          {
            key: 'company',
            header: 'Perusahaan & ID',
            render: (emp) => (
              <div className="flex items-center gap-3">
                {emp.logoUrl && (
                  <img
                    src={emp.logoUrl}
                    alt={emp.companyName}
                    className="w-10 h-10 rounded-lg object-cover border border-[#E5EAF1]"
                    referrerPolicy="no-referrer"
                  />
                )}
                <div>
                  <p className="font-bold text-[#182338]">{emp.companyName}</p>
                  <p className="text-xs font-mono text-[#082B65]">
                    {emp.companyId} · {emp.city}, {emp.province}
                  </p>
                </div>
              </div>
            ),
          },
          {
            key: 'status',
            header: 'Status',
            render: (emp) => (
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge status={emp.verificationStatus} />
                {mode === 'employers' && (
                  <StatusBadge status={emp.isActive ? 'active' : 'closed'} />
                )}
              </div>
            ),
          },
          {
            key: 'actions',
            header: 'Kelola',
            align: 'right',
            render: (emp) => (
              <div className="inline-flex items-center flex-wrap justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setDetailEmployer(emp)}
                  className="px-2.5 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-semibold text-[#082B65] hover:bg-[#F6F8FC]"
                >
                  Detail
                </button>
                {mode === 'employers' ? (
                  <>
                    <button
                      type="button"
                      disabled={processing}
                      onClick={async () => {
                        setProcessing(true);
                        try {
                          await adminToggleEmployerActive({
                            adminUid,
                            adminEmail,
                            employer: emp,
                            isActive: !emp.isActive,
                          });
                          onToast(
                            !emp.isActive
                              ? 'Penerbit diaktifkan.'
                              : 'Penerbit dinonaktifkan sementara.'
                          );
                          await onRefresh();
                        } finally {
                          setProcessing(false);
                        }
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-semibold"
                    >
                      {emp.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(emp)}
                      className="px-2.5 py-1.5 rounded-lg border border-[#FECACA] text-xs font-semibold text-[#B91C1C]"
                    >
                      Hapus
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={processing}
                      onClick={async () => {
                        setProcessing(true);
                        try {
                          await adminVerifyEmployer({
                            adminUid,
                            adminEmail,
                            employer: emp,
                            status: 'verified',
                          });
                          onToast(`${emp.companyName} resmi diverifikasi.`);
                          await onRefresh();
                        } finally {
                          setProcessing(false);
                        }
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold"
                    >
                      Verifikasi
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setReasonModal({
                          employer: emp,
                          targetStatus: 'rejected',
                          title: `Tolak Verifikasi ${emp.companyName}`,
                          reason: '',
                        })
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-[#FECACA] text-xs font-semibold text-[#B91C1C]"
                    >
                      Tolak
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setReasonModal({
                          employer: emp,
                          targetStatus: 'revoked',
                          title: `Cabut Verifikasi ${emp.companyName}`,
                          reason: '',
                        })
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-semibold text-[#475569]"
                    >
                      Cabut
                    </button>
                  </>
                )}
              </div>
            ),
          },
        ]}
        renderMobileCard={(emp) => (
          <>
            <div className="flex items-start gap-3">
              {emp.logoUrl && (
                <img
                  src={emp.logoUrl}
                  alt={emp.companyName}
                  className="w-11 h-11 rounded-lg object-cover border border-[#E5EAF1] shrink-0"
                  referrerPolicy="no-referrer"
                />
              )}
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm text-[#182338] truncate">{emp.companyName}</p>
                <p className="text-xs font-mono text-[#082B65]">{emp.companyId}</p>
                <p className="text-[11px] text-[#64748B] truncate mt-0.5">
                  {emp.city}, {emp.province} · {emp.whatsapp}
                </p>
                <div className="flex items-center gap-1.5 flex-wrap mt-2">
                  <StatusBadge status={emp.verificationStatus} />
                  {mode === 'employers' && (
                    <StatusBadge status={emp.isActive ? 'active' : 'closed'} />
                  )}
                </div>
              </div>
            </div>

            {mode === 'employers' ? (
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E5EAF1]">
                <button
                  type="button"
                  onClick={() => setDetailEmployer(emp)}
                  className="min-h-11 rounded-lg border border-[#E5EAF1] text-xs font-semibold text-[#082B65] inline-flex items-center justify-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Detail
                </button>
                <button
                  type="button"
                  disabled={processing}
                  onClick={async () => {
                    setProcessing(true);
                    try {
                      await adminToggleEmployerActive({
                        adminUid,
                        adminEmail,
                        employer: emp,
                        isActive: !emp.isActive,
                      });
                      onToast(emp.isActive ? 'Penerbit dinonaktifkan.' : 'Penerbit diaktifkan.');
                      await onRefresh();
                    } finally {
                      setProcessing(false);
                    }
                  }}
                  className="min-h-11 rounded-lg border border-[#E5EAF1] text-xs font-semibold"
                >
                  {emp.isActive ? 'Nonaktif' : 'Aktifkan'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(emp)}
                  className="min-h-11 rounded-lg border border-[#FECACA] text-xs font-semibold text-[#B91C1C]"
                >
                  Hapus
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E5EAF1]">
                <button
                  type="button"
                  disabled={processing}
                  onClick={async () => {
                    setProcessing(true);
                    try {
                      await adminVerifyEmployer({
                        adminUid,
                        adminEmail,
                        employer: emp,
                        status: 'verified',
                      });
                      onToast(`${emp.companyName} terverifikasi.`);
                      await onRefresh();
                    } finally {
                      setProcessing(false);
                    }
                  }}
                  className="min-h-11 rounded-lg bg-[#082B65] text-white text-xs font-semibold"
                >
                  Verifikasi
                </button>
                <button
                  type="button"
                  onClick={() => setDetailEmployer(emp)}
                  className="min-h-11 rounded-lg border border-[#E5EAF1] text-xs font-semibold text-[#082B65]"
                >
                  Lihat Profil
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setReasonModal({
                      employer: emp,
                      targetStatus: 'rejected',
                      title: `Tolak Verifikasi ${emp.companyName}`,
                      reason: '',
                    })
                  }
                  className="min-h-11 rounded-lg border border-[#FECACA] text-xs font-semibold text-[#B91C1C]"
                >
                  Tolak
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setReasonModal({
                      employer: emp,
                      targetStatus: 'revoked',
                      title: `Cabut Verifikasi ${emp.companyName}`,
                      reason: '',
                    })
                  }
                  className="min-h-11 rounded-lg border border-[#E5EAF1] text-xs font-semibold text-[#475569]"
                >
                  Cabut Lencana
                </button>
              </div>
            )}
          </>
        )}
      />

      {/* Employer Detail Drawer */}
      {detailEmployer && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#082B65]/40 backdrop-blur-[1px] sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E5EAF1] rounded-t-2xl sm:rounded-xl max-w-lg w-full max-h-[88vh] flex flex-col shadow-xl safe-pb">
            <div className="p-4 sm:p-5 border-b border-[#E5EAF1] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-base font-extrabold text-[#082B65] truncate">
                  {detailEmployer.companyName}
                </h3>
                <p className="text-xs font-mono text-[#64748B]">{detailEmployer.companyId}</p>
              </div>
              <button
                type="button"
                onClick={() => setDetailEmployer(null)}
                className="min-w-10 min-h-10 rounded-lg border border-[#E5EAF1] flex items-center justify-center text-[#64748B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs">
              <div className="flex items-center gap-3">
                {detailEmployer.logoUrl && (
                  <img
                    src={detailEmployer.logoUrl}
                    alt={detailEmployer.companyName}
                    className="w-16 h-16 rounded-xl object-cover border border-[#E5EAF1]"
                    referrerPolicy="no-referrer"
                  />
                )}
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={detailEmployer.verificationStatus} />
                    <StatusBadge status={detailEmployer.isActive ? 'active' : 'closed'} />
                  </div>
                  <p className="text-[#64748B]">
                    Terdaftar: {formatIndonesianDate(detailEmployer.createdAt)}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E5EAF1] space-y-2">
                <p>
                  <span className="text-[#64748B]">Alamat:</span>{' '}
                  <strong className="text-[#182338]">
                    {detailEmployer.address}, Kec. {detailEmployer.district}, {detailEmployer.city},{' '}
                    {detailEmployer.province}
                  </strong>
                </p>
                <p>
                  <span className="text-[#64748B]">Telepon / WA:</span>{' '}
                  <strong className="font-mono text-[#182338]">
                    {detailEmployer.phone} / {detailEmployer.whatsapp}
                  </strong>
                </p>
                {detailEmployer.website && (
                  <p>
                    <span className="text-[#64748B]">Website:</span>{' '}
                    <strong className="text-[#2563EB] break-all">{detailEmployer.website}</strong>
                  </p>
                )}
              </div>

              <div>
                <p className="font-bold text-[#082B65] mb-1">Deskripsi Perusahaan</p>
                <p className="text-[#475569] leading-relaxed whitespace-pre-line">
                  {detailEmployer.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <ReasonModal
        open={Boolean(reasonModal)}
        title={reasonModal?.title || ''}
        subtitle="Catatan ini akan dikirimkan sebagai notifikasi resmi ke penerbit lowongan."
        placeholder="Tuliskan alasan penolakan atau pencabutan status verifikasi..."
        value={reasonModal?.reason || ''}
        confirmLabel="Simpan Keputusan"
        loading={processing}
        onChange={(val) => reasonModal && setReasonModal({ ...reasonModal, reason: val })}
        onCancel={() => setReasonModal(null)}
        onSubmit={async () => {
          if (!reasonModal) return;
          setProcessing(true);
          try {
            await adminVerifyEmployer({
              adminUid,
              adminEmail,
              employer: reasonModal.employer,
              status: reasonModal.targetStatus,
              reason: reasonModal.reason,
            });
            onToast('Keputusan verifikasi perusahaan disimpan.');
            setReasonModal(null);
            await onRefresh();
          } finally {
            setProcessing(false);
          }
        }}
      />

      <ConfirmationDialog
        open={Boolean(confirmDelete)}
        title="Hapus Akun Perusahaan Permanen"
        description={
          confirmDelete
            ? `Hapus permanen akun ${confirmDelete.companyName} (${confirmDelete.companyId}) beserta seluruh lowongan kerjanya?`
            : ''
        }
        confirmLabel="Ya, Hapus Permanen"
        destructive
        loading={processing}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={async () => {
          if (!confirmDelete) return;
          setProcessing(true);
          try {
            await adminDeleteEmployerAccount({
              adminUid,
              adminEmail,
              employer: confirmDelete,
            });
            onToast('Akun perusahaan dan seluruh lowongan terkait dihapus.');
            setConfirmDelete(null);
            await onRefresh();
          } finally {
            setProcessing(false);
          }
        }}
      />
    </div>
  );
}
