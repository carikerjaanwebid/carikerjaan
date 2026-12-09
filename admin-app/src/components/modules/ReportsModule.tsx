import { useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { adminUpdateReportStatus } from '../../services/adminFirestoreService';
import type { ReportItem, ReportStatus } from '../../types/models';
import { formatIndonesianDateTime } from '../../utils/format';
import { ResponsiveCollection } from '../common/ResponsiveCollection';
import { StatusBadge } from '../common/StatusBadge';

export function ReportsModule({
  adminUid,
  adminEmail,
  reports,
  onRefresh,
  onToast,
}: {
  adminUid: string;
  adminEmail: string;
  reports: ReportItem[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const [reportModal, setReportModal] = useState<{
    report: ReportItem;
    status: ReportStatus;
    adminNote: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  return (
    <div className="space-y-4">
      <ResponsiveCollection
        rows={reports}
        keyExtractor={(r) => r.id}
        searchPlaceholder="Cari ID perusahaan (CKWI-), pelapor, atau kategori aduan..."
        getSearchableText={(r) =>
          `${r.companyId} ${r.category} ${r.reporterName} ${r.reporterEmail} ${r.description}`
        }
        filterOptions={[
          { value: 'baru', label: 'Baru' },
          { value: 'sedang_diperiksa', label: 'Sedang Diperiksa' },
          { value: 'ditindaklanjuti', label: 'Ditindaklanjuti' },
          { value: 'selesai', label: 'Selesai' },
          { value: 'ditolak', label: 'Ditolak' },
        ]}
        getFilterValue={(r) => r.status}
        emptyText="Belum ada laporan pelanggaran masuk."
        columns={[
          {
            key: 'target',
            header: 'Target & Pelapor',
            render: (rep) => (
              <div>
                <p className="font-mono font-bold text-[#082B65]">{rep.companyId}</p>
                <p className="text-xs font-semibold text-[#182338] mt-0.5">{rep.category}</p>
                <p className="text-xs text-[#64748B]">
                  {rep.reporterName} ({rep.reporterEmail})
                </p>
              </div>
            ),
          },
          {
            key: 'desc',
            header: 'Kronologi',
            render: (rep) => (
              <div className="max-w-sm space-y-1">
                <p className="text-xs text-[#182338] line-clamp-3">{rep.description}</p>
                {rep.evidenceUrl && (
                  <a
                    href={rep.evidenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] underline"
                  >
                    <ExternalLink className="w-3 h-3" />
                    Lihat Bukti
                  </a>
                )}
              </div>
            ),
          },
          {
            key: 'status',
            header: 'Status',
            render: (rep) => <StatusBadge status={rep.status} />,
          },
          {
            key: 'action',
            header: 'Tindak Lanjut',
            align: 'right',
            render: (rep) => (
              <button
                type="button"
                onClick={() =>
                  setReportModal({
                    report: rep,
                    status: rep.status,
                    adminNote: rep.adminNote || '',
                  })
                }
                className="px-3 py-1.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold"
              >
                Proses Aduan
              </button>
            ),
          },
        ]}
        renderMobileCard={(rep) => (
          <>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-mono text-xs font-bold text-[#082B65]">{rep.companyId}</p>
                <p className="font-bold text-sm text-[#182338] mt-0.5">{rep.category}</p>
                <p className="text-[11px] text-[#64748B]">
                  {rep.reporterName} · {formatIndonesianDateTime(rep.createdAt)}
                </p>
              </div>
              <StatusBadge status={rep.status} />
            </div>

            <p className="text-xs text-[#475569] leading-relaxed line-clamp-3">{rep.description}</p>

            <div className="flex items-center gap-2 pt-2 border-t border-[#E5EAF1]">
              {rep.evidenceUrl && (
                <a
                  href={rep.evidenceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-11 px-3 rounded-lg border border-[#E5EAF1] text-xs font-semibold text-[#082B65] inline-flex items-center gap-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Bukti
                </a>
              )}
              <button
                type="button"
                onClick={() =>
                  setReportModal({
                    report: rep,
                    status: rep.status,
                    adminNote: rep.adminNote || '',
                  })
                }
                className="flex-1 min-h-11 rounded-lg bg-[#082B65] text-white text-xs font-semibold"
              >
                Proses & Perbarui Status
              </button>
            </div>
          </>
        )}
      />

      {reportModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#082B65]/40 backdrop-blur-[1px] sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E5EAF1] rounded-t-2xl sm:rounded-xl max-w-lg w-full max-h-[88vh] flex flex-col shadow-xl safe-pb">
            <div className="p-4 sm:p-5 border-b border-[#E5EAF1] flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-[#082B65]">
                  Proses Aduan · {reportModal.report.companyId}
                </h3>
                <p className="text-xs text-[#64748B]">{reportModal.report.category}</p>
              </div>
              <button
                type="button"
                onClick={() => setReportModal(null)}
                className="min-w-10 min-h-10 rounded-lg border border-[#E5EAF1] flex items-center justify-center text-[#64748B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E5EAF1] text-xs space-y-1.5">
                <p className="text-[#64748B]">
                  Pelapor:{' '}
                  <strong className="text-[#182338]">
                    {reportModal.report.reporterName} ({reportModal.report.reporterEmail})
                  </strong>
                </p>
                <p className="text-[#182338] leading-relaxed whitespace-pre-line">
                  {reportModal.report.description}
                </p>
                {reportModal.report.evidenceUrl && (
                  <a
                    href={reportModal.report.evidenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#2563EB] font-semibold underline pt-1"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Buka Bukti Gambar
                  </a>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#182338] mb-1.5">
                  Status Penanganan *
                </label>
                <select
                  value={reportModal.status}
                  onChange={(e) =>
                    setReportModal({
                      ...reportModal,
                      status: e.target.value as ReportStatus,
                    })
                  }
                  className="w-full min-h-11 px-3.5 rounded-lg border border-[#E5EAF1] text-sm"
                >
                  <option value="baru">Baru</option>
                  <option value="sedang_diperiksa">Sedang Diperiksa</option>
                  <option value="ditindaklanjuti">Ditindaklanjuti</option>
                  <option value="selesai">Selesai</option>
                  <option value="ditolak">Ditolak</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#182338] mb-1.5">
                  Catatan Investigasi Admin
                </label>
                <textarea
                  rows={3}
                  value={reportModal.adminNote}
                  onChange={(e) =>
                    setReportModal({ ...reportModal, adminNote: e.target.value })
                  }
                  placeholder="Tuliskan hasil pemeriksaan atau tindakan yang telah diambil..."
                  className="w-full p-3 rounded-lg border border-[#E5EAF1] text-sm"
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setReportModal(null)}
                  className="min-h-11 px-4 rounded-lg border border-[#E5EAF1] text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    setSaving(true);
                    try {
                      await adminUpdateReportStatus({
                        adminUid,
                        adminEmail,
                        report: reportModal.report,
                        status: reportModal.status,
                        adminNote: reportModal.adminNote,
                      });
                      setReportModal(null);
                      onToast('Status laporan berhasil diperbarui.');
                      await onRefresh();
                    } finally {
                      setSaving(false);
                    }
                  }}
                  className="min-h-11 px-5 rounded-lg bg-[#082B65] text-white text-xs font-semibold"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Status Aduan'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
