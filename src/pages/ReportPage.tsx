import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { REPORT_CATEGORIES } from '../config/site';
import { useAuth } from '../hooks/useAuth';
import { submitReport } from '../services/firestoreService';
import type { ReportCategory } from '../types/models';
import { isValidCkwiId } from '../utils/format';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { ImageUploadField } from '../components/common/FileUploadField';
import { SeoHead } from '../components/common/SeoHead';

export function ReportPage() {
  const [searchParams] = useSearchParams();
  const { firebaseUser, userAccount } = useAuth();

  const [companyId, setCompanyId] = useState(searchParams.get('companyId') || '');
  const [jobId, setJobId] = useState(searchParams.get('jobId') || '');
  const [reporterName, setReporterName] = useState(userAccount?.displayName || '');
  const [reporterEmail, setReporterEmail] = useState(firebaseUser?.email || '');
  const [category, setCategory] = useState<ReportCategory>(REPORT_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [mathAnswer, setMathAnswer] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reportId, setReportId] = useState<string | null>(null);

  const mathChallenge = useMemo(() => ({ a: 7, b: 5, sum: 12 }), []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (honeypot.trim() !== '') {
      setError('Permintaan tidak valid.');
      return;
    }

    const normalizedCkwi = companyId.trim().toUpperCase();
    if (!isValidCkwiId(normalizedCkwi)) {
      setError('ID perusahaan harus menggunakan format CKWI-XXXXXXXX (8 digit angka).');
      return;
    }
    if (reporterName.trim().length < 2) {
      setError('Nama pelapor wajib diisi.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reporterEmail.trim())) {
      setError('Alamat email pelapor tidak valid.');
      return;
    }
    if (description.trim().length < 20) {
      setError('Kronologi atau deskripsi laporan minimal 20 karakter.');
      return;
    }
    if (Number(mathAnswer.trim()) !== mathChallenge.sum) {
      setError('Jawaban verifikasi keamanan belum benar.');
      return;
    }

    setSubmitting(true);
    try {
      const checkRes = await fetch('/api/reports/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyId: normalizedCkwi,
          reporterEmail: reporterEmail.trim(),
        }),
      });
      if (!checkRes.ok) {
        const checkData = await checkRes.json().catch(() => ({}));
        throw new Error(checkData.error || 'Terlalu banyak pengiriman laporan. Coba lagi nanti.');
      }

      const id = await submitReport({
        companyId: normalizedCkwi,
        jobId: jobId.trim(),
        reporterUid: firebaseUser?.uid || '',
        reporterName: reporterName.trim(),
        reporterEmail: reporterEmail.trim(),
        category,
        description: description.trim(),
        evidenceUrl,
      });
      setReportId(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim laporan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Laporkan Dugaan Penipuan atau Lowongan Bermasalah"
        description="Laporkan indikasi lowongan palsu, penipuan biaya administrasi, atau penyalahgunaan data kepada tim moderasi CariKerjaan.web.id."
        canonicalPath="/laporan"
      />

      <section className="bg-[#F3F6FA] border-b border-[#E5EAF1] py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: 'Beranda', to: '/beranda' }, { label: 'Pelaporan' }]} />
          <h1 className="text-2xl sm:text-3xl font-bold text-[#082B65]">
            Sistem Pelaporan & Keamanan
          </h1>
          <p className="text-sm text-[#687386] mt-1">
            Bantu kami menjaga keamanan ekosistem kerja dengan melaporkan dugaan penipuan atau perusahaan bermasalah.
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {reportId ? (
          <div className="border border-[#BBF7D0] rounded-xl bg-[#F0FDF4] p-8 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-[#15803D] mx-auto" />
            <h2 className="text-xl font-bold text-[#15803D]">Laporan Berhasil Diterima</h2>
            <p className="text-sm text-[#182338]">
              Terima kasih telah melaporkan. Tim administrator akan meninjau laporan Anda dengan nomor referensi:
            </p>
            <p className="text-base font-mono font-bold text-[#082B65]">{reportId}</p>
          </div>
        ) : (
          <div className="border border-[#E5EAF1] rounded-xl bg-white p-6 sm:p-8 space-y-6">
            <div className="border border-[#E5EAF1] rounded-xl p-4 bg-[#F3F6FA] flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-[#FF8A00] shrink-0 mt-0.5" />
              <p className="text-xs text-[#687386] leading-relaxed">
                Laporan yang masuk bersifat rahasia dan hanya dapat ditinjau oleh administrator resmi CariKerjaan.web.id untuk kepentingan investigasi serta penindakan akun.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="hidden" aria-hidden="true">
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="rep-companyId" className="block text-sm font-semibold text-[#182338] mb-1.5">
                    ID Perusahaan (CKWI-XXXXXXXX) *
                  </label>
                  <input
                    id="rep-companyId"
                    type="text"
                    required
                    value={companyId}
                    onChange={(e) => setCompanyId(e.target.value.toUpperCase())}
                    placeholder="CKWI-12345678"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm font-mono"
                  />
                </div>

                <div>
                  <label htmlFor="rep-jobId" className="block text-sm font-semibold text-[#182338] mb-1.5">
                    ID Lowongan (Opsional)
                  </label>
                  <input
                    id="rep-jobId"
                    type="text"
                    value={jobId}
                    onChange={(e) => setJobId(e.target.value)}
                    placeholder="ID lowongan terkait jika ada"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="rep-name" className="block text-sm font-semibold text-[#182338] mb-1.5">
                    Nama Pelapor *
                  </label>
                  <input
                    id="rep-name"
                    type="text"
                    required
                    value={reporterName}
                    onChange={(e) => setReporterName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="rep-email" className="block text-sm font-semibold text-[#182338] mb-1.5">
                    Email Pelapor *
                  </label>
                  <input
                    id="rep-email"
                    type="email"
                    required
                    value={reporterEmail}
                    onChange={(e) => setReporterEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="rep-category" className="block text-sm font-semibold text-[#182338] mb-1.5">
                  Kategori Laporan *
                </label>
                <select
                  id="rep-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ReportCategory)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm bg-white"
                >
                  {REPORT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="rep-desc" className="block text-sm font-semibold text-[#182338] mb-1.5">
                  Deskripsi Laporan & Kronologi *
                </label>
                <textarea
                  id="rep-desc"
                  rows={5}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan kronologi kejadian, bukti percakapan, atau ketidaksesuaian informasi secara rinci..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
                />
              </div>

              <ImageUploadField
                label="Bukti Gambar (Opsional)"
                helperText="Unggah tangkapan layar bukti percakapan atau dokumen pendukung (maksimal 5 MB)."
                valueUrl={evidenceUrl}
                subFolder="reports"
                enableCrop={false}
                onUploaded={({ secureUrl }) => setEvidenceUrl(secureUrl)}
              />

              <div className="max-w-xs">
                <label htmlFor="rep-math" className="block text-sm font-semibold text-[#182338] mb-1.5">
                  Verifikasi Keamanan: Berapa {mathChallenge.a} + {mathChallenge.b}? *
                </label>
                <input
                  id="rep-math"
                  type="number"
                  required
                  value={mathAnswer}
                  onChange={(e) => setMathAnswer(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm tabular-nums"
                />
              </div>

              {error && (
                <p className="text-sm text-[#B91C1C] font-medium bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-4 py-3">
                  {error}
                </p>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] disabled:opacity-60 transition-colors"
                >
                  {submitting ? 'Mengirim Laporan...' : 'Kirim Laporan'}
                </button>
              </div>
            </form>
          </div>
        )}
      </section>
    </>
  );
}
