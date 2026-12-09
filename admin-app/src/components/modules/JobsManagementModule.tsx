import { useState } from 'react';
import { Eye, Pencil, Trash2, X } from 'lucide-react';
import { adminDeleteJob, adminModerateJob } from '../../services/adminFirestoreService';
import type { JobPosting, JobStatus } from '../../types/models';
import { formatIndonesianDate, formatSalaryRange } from '../../utils/format';
import { ConfirmationDialog, ReasonModal } from '../common/ConfirmationDialog';
import { ResponsiveCollection } from '../common/ResponsiveCollection';
import { StatusBadge } from '../common/StatusBadge';

interface JobsManagementModuleProps {
  mode: 'moderation' | 'all_jobs';
  adminUid: string;
  adminEmail: string;
  jobs: JobPosting[];
  onEditJob: (job: JobPosting) => void;
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}

export function JobsManagementModule({
  mode,
  adminUid,
  adminEmail,
  jobs,
  onEditJob,
  onRefresh,
  onToast,
}: JobsManagementModuleProps) {
  const [detailJob, setDetailJob] = useState<JobPosting | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<JobPosting | null>(null);
  const [reasonModal, setReasonModal] = useState<{
    job: JobPosting;
    targetStatus: JobStatus;
    title: string;
    reason: string;
  } | null>(null);
  const [processing, setProcessing] = useState(false);

  const visibleJobs =
    mode === 'moderation' ? jobs.filter((j) => j.status === 'pending') : jobs;

  return (
    <div className="space-y-4">
      <ResponsiveCollection
        rows={visibleJobs}
        keyExtractor={(j) => j.id}
        searchPlaceholder="Cari posisi, nama perusahaan, kategori, atau kota..."
        getSearchableText={(j) =>
          `${j.title} ${j.position} ${j.companyName} ${j.companyId} ${j.category} ${j.city}`
        }
        filterOptions={
          mode === 'all_jobs'
            ? [
                { value: 'approved', label: 'Disetujui' },
                { value: 'pending', label: 'Menunggu' },
                { value: 'rejected', label: 'Ditolak' },
                { value: 'suspended', label: 'Ditangguhkan' },
                { value: 'closed', label: 'Ditutup' },
                { value: 'draft', label: 'Draf' },
              ]
            : undefined
        }
        getFilterValue={(j) => j.status}
        emptyText={
          mode === 'moderation'
            ? 'Tidak ada lowongan menunggu moderasi saat ini.'
            : 'Belum ada data lowongan pekerjaan.'
        }
        columns={[
          {
            key: 'job',
            header: 'Lowongan & Perusahaan',
            render: (j) => (
              <div>
                <p className="font-bold text-[#182338]">{j.title}</p>
                <p className="text-xs text-[#64748B]">
                  {j.companyName} · {j.city}, {j.province} · {j.category}
                </p>
              </div>
            ),
          },
          {
            key: 'stats',
            header: 'Tayang / Simpan',
            render: (j) => (
              <span className="text-xs font-mono text-[#475569] tabular-nums">
                {j.viewsCount} / {j.savedCount}
              </span>
            ),
          },
          {
            key: 'status',
            header: 'Status',
            render: (j) => <StatusBadge status={j.status} />,
          },
          {
            key: 'actions',
            header: 'Tindakan',
            align: 'right',
            render: (j) => (
              <div className="inline-flex items-center flex-wrap justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setDetailJob(j)}
                  className="px-2.5 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-semibold text-[#082B65]"
                >
                  Detail
                </button>
                <button
                  type="button"
                  onClick={() => onEditJob(j)}
                  className="px-2.5 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-semibold"
                >
                  Edit
                </button>
                {j.status !== 'approved' && (
                  <button
                    type="button"
                    disabled={processing}
                    onClick={async () => {
                      setProcessing(true);
                      try {
                        await adminModerateJob({
                          adminUid,
                          adminEmail,
                          job: j,
                          status: 'approved',
                        });
                        onToast(`"${j.title}" disetujui & tayang.`);
                        await onRefresh();
                      } finally {
                        setProcessing(false);
                      }
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold"
                  >
                    Setujui
                  </button>
                )}
                {mode === 'moderation' ? (
                  <button
                    type="button"
                    onClick={() =>
                      setReasonModal({
                        job: j,
                        targetStatus: 'rejected',
                        title: `Tolak Lowongan: ${j.title}`,
                        reason: '',
                      })
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-[#FECACA] text-xs font-semibold text-[#B91C1C]"
                  >
                    Tolak
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setReasonModal({
                          job: j,
                          targetStatus: 'suspended',
                          title: `Tangguhkan Lowongan: ${j.title}`,
                          reason: '',
                        })
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-[#FECACA] text-xs font-semibold text-[#B91C1C]"
                    >
                      Tangguhkan
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(j)}
                      className="px-2.5 py-1.5 rounded-lg border border-[#FECACA] text-xs font-semibold text-[#B91C1C]"
                    >
                      Hapus
                    </button>
                  </>
                )}
              </div>
            ),
          },
        ]}
        renderMobileCard={(j) => (
          <>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#182338] leading-snug">{j.title}</p>
                <p className="text-xs text-[#64748B] mt-0.5 truncate">
                  {j.companyName} · {j.city}
                </p>
                <p className="text-[11px] text-[#64748B] mt-1 tabular-nums">
                  {j.category} · {j.viewsCount} dilihat · Batas {j.deadline}
                </p>
              </div>
              <StatusBadge status={j.status} />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E5EAF1]">
              <button
                type="button"
                onClick={() => setDetailJob(j)}
                className="min-h-11 rounded-lg border border-[#E5EAF1] text-xs font-semibold text-[#082B65] inline-flex items-center justify-center gap-1"
              >
                <Eye className="w-3.5 h-3.5" />
                Detail
              </button>
              <button
                type="button"
                onClick={() => onEditJob(j)}
                className="min-h-11 rounded-lg border border-[#E5EAF1] text-xs font-semibold inline-flex items-center justify-center gap-1"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit
              </button>
              {j.status !== 'approved' && (
                <button
                  type="button"
                  disabled={processing}
                  onClick={async () => {
                    setProcessing(true);
                    try {
                      await adminModerateJob({
                        adminUid,
                        adminEmail,
                        job: j,
                        status: 'approved',
                      });
                      onToast(`"${j.title}" disetujui & tayang.`);
                      await onRefresh();
                    } finally {
                      setProcessing(false);
                    }
                  }}
                  className="min-h-11 rounded-lg bg-[#082B65] text-white text-xs font-semibold"
                >
                  Setujui Tayang
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  setReasonModal({
                    job: j,
                    targetStatus: mode === 'moderation' ? 'rejected' : 'suspended',
                    title:
                      mode === 'moderation'
                        ? `Tolak Lowongan: ${j.title}`
                        : `Tangguhkan Lowongan: ${j.title}`,
                    reason: '',
                  })
                }
                className="min-h-11 rounded-lg border border-[#FECACA] text-xs font-semibold text-[#B91C1C]"
              >
                {mode === 'moderation' ? 'Tolak' : 'Tangguhkan'}
              </button>
              {mode === 'all_jobs' && (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(j)}
                  className="col-span-2 min-h-11 rounded-lg border border-[#FECACA] bg-[#FEF2F2]/50 text-xs font-semibold text-[#B91C1C] inline-flex items-center justify-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Hapus Lowongan
                </button>
              )}
            </div>
          </>
        )}
      />

      {/* Detail Modal */}
      {detailJob && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#082B65]/40 backdrop-blur-[1px] sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E5EAF1] rounded-t-2xl sm:rounded-xl max-w-xl w-full max-h-[88vh] flex flex-col shadow-xl safe-pb">
            <div className="p-4 sm:p-5 border-b border-[#E5EAF1] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-base font-extrabold text-[#082B65] leading-snug">
                  {detailJob.title}
                </h3>
                <p className="text-xs text-[#64748B]">
                  {detailJob.companyName} ({detailJob.companyId})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailJob(null)}
                className="min-w-10 min-h-10 rounded-lg border border-[#E5EAF1] flex items-center justify-center text-[#64748B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs">
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge status={detailJob.status} />
                <span className="text-[#475569]">
                  {detailJob.jobType} · {detailJob.workSystem} · {detailJob.minEducation}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E5EAF1] space-y-1.5">
                <p>
                  <span className="text-[#64748B]">Gaji:</span>{' '}
                  <strong className="text-[#182338]">
                    {formatSalaryRange(detailJob.salaryMin, detailJob.salaryMax, detailJob.hideSalary)}
                  </strong>
                </p>
                <p>
                  <span className="text-[#64748B]">Lokasi:</span>{' '}
                  <strong className="text-[#182338]">
                    {detailJob.workAddress}, {detailJob.district}, {detailJob.city},{' '}
                    {detailJob.province}
                  </strong>
                </p>
                <p>
                  <span className="text-[#64748B]">WhatsApp Pelamar:</span>{' '}
                  <strong className="font-mono text-[#182338]">{detailJob.whatsappNumber}</strong>
                </p>
                <p>
                  <span className="text-[#64748B]">Batas Lamaran:</span>{' '}
                  <strong className="text-[#182338]">{detailJob.deadline}</strong> · Dibuat{' '}
                  {formatIndonesianDate(detailJob.createdAt)}
                </p>
              </div>

              <div>
                <p className="font-bold text-[#082B65] mb-1">Deskripsi Pekerjaan</p>
                <p className="text-[#475569] leading-relaxed whitespace-pre-line">
                  {detailJob.description}
                </p>
              </div>

              <div>
                <p className="font-bold text-[#082B65] mb-1">Persyaratan</p>
                <p className="text-[#475569] leading-relaxed whitespace-pre-line">
                  {detailJob.requirements}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <ReasonModal
        open={Boolean(reasonModal)}
        title={reasonModal?.title || ''}
        subtitle="Alasan ini akan dicatat pada log audit dan dikirimkan ke penerbit lowongan."
        placeholder="Tuliskan alasan penolakan atau penangguhan..."
        value={reasonModal?.reason || ''}
        confirmLabel="Simpan Keputusan"
        loading={processing}
        onChange={(val) => reasonModal && setReasonModal({ ...reasonModal, reason: val })}
        onCancel={() => setReasonModal(null)}
        onSubmit={async () => {
          if (!reasonModal) return;
          setProcessing(true);
          try {
            await adminModerateJob({
              adminUid,
              adminEmail,
              job: reasonModal.job,
              status: reasonModal.targetStatus,
              reason: reasonModal.reason,
            });
            onToast('Status moderasi lowongan diperbarui.');
            setReasonModal(null);
            await onRefresh();
          } finally {
            setProcessing(false);
          }
        }}
      />

      <ConfirmationDialog
        open={Boolean(confirmDelete)}
        title="Hapus Lowongan Permanen"
        description={
          confirmDelete
            ? `Hapus lowongan "${confirmDelete.title}" (${confirmDelete.companyName}) secara permanen?`
            : ''
        }
        confirmLabel="Ya, Hapus"
        destructive
        loading={processing}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={async () => {
          if (!confirmDelete) return;
          setProcessing(true);
          try {
            await adminDeleteJob({ adminUid, adminEmail, job: confirmDelete });
            onToast('Lowongan berhasil dihapus.');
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
