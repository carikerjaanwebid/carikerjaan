import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Briefcase,
  ExternalLink,
  FileText,
  GraduationCap,
  MapPin,
  MessageCircle,
  Search,
  Send,
  User,
  X,
} from 'lucide-react';
import type {
  JobPosting,
  JobSeekerProfile,
  NotificationType,
  UserAccount,
} from '../../types/models';
import {
  calculateAge,
  formatIndonesianDate,
  isJobExpired,
  normalizeWhatsappNumber,
} from '../../utils/format';
import { StatusBadge } from '../common/StatusBadge';
import { InlinePdfPreview } from './InlinePdfPreview';

interface JobSeekerDetailModalProps {
  user: UserAccount;
  profile: JobSeekerProfile | null;
  jobs: JobPosting[];
  initialTab?: 'profile' | 'cv' | 'recommend';
  onClose: () => void;
  onSendRecommendation: (params: {
    recipientUid: string;
    title: string;
    message: string;
    type: NotificationType;
    link: string;
  }) => Promise<void>;
}

const inputCls =
  'w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-100 text-sm focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400';

const labelCls = 'block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1';

export function JobSeekerDetailModal({
  user,
  profile,
  jobs,
  initialTab = 'profile',
  onClose,
  onSendRecommendation,
}: JobSeekerDetailModalProps) {
  const [modalTab, setModalTab] = useState<'profile' | 'cv' | 'recommend'>(initialTab);
  const [jobSearch, setJobSearch] = useState('');
  const [selectedJobId, setSelectedJobId] = useState('');
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMessage, setNotifMessage] = useState('');
  const [notifLink, setNotifLink] = useState('');
  const [notifType, setNotifType] = useState<NotificationType>('success');
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [sentSuccess, setSentSuccess] = useState<string | null>(null);

  useEffect(() => {
    setModalTab(initialTab);
  }, [initialTab, user.uid]);

  const activeJobs = useMemo(
    () =>
      jobs.filter((j) => j.status === 'approved' && !isJobExpired(j.deadline)),
    [jobs]
  );

  const filteredJobs = useMemo(() => {
    const needle = jobSearch.trim().toLowerCase();
    if (!needle) return activeJobs.slice(0, 40);
    return activeJobs
      .filter((j) =>
        `${j.title} ${j.position} ${j.companyName} ${j.city} ${j.province} ${j.category} ${j.minEducation}`
          .toLowerCase()
          .includes(needle)
      )
      .slice(0, 40);
  }, [activeJobs, jobSearch]);

  const displayName = profile?.fullName || user.displayName;
  const age = profile?.birthDate ? calculateAge(profile.birthDate) : 0;
  const waHref = profile?.whatsapp
    ? `https://wa.me/${normalizeWhatsappNumber(profile.whatsapp)}`
    : '';

  const cvFormatLower = (profile?.cvFormat || '').toLowerCase();
  const cvUrlLower = (profile?.cvUrl || '').toLowerCase();
  const cvFileNameLower = (profile?.cvFileName || '').toLowerCase();
  const isImageCv =
    ['jpg', 'jpeg', 'png', 'webp'].includes(cvFormatLower) ||
    /\.(jpg|jpeg|png|webp)(\?|$)/i.test(cvUrlLower) ||
    /\.(jpg|jpeg|png|webp)$/i.test(cvFileNameLower);
  const isPdfCv =
    !isImageCv &&
    (cvFormatLower === 'pdf' ||
      /\.pdf(\?|$)/i.test(cvUrlLower) ||
      /\.pdf$/i.test(cvFileNameLower) ||
      (profile?.cvResourceType || '').toLowerCase() === 'raw');

  const handleSelectJob = (job: JobPosting) => {
    setSelectedJobId(job.id);
    setFormError(null);
    setSentSuccess(null);
    setNotifTitle(`Rekomendasi Lowongan: ${job.title}`.slice(0, 160));
    setNotifMessage(
      `Halo ${displayName}, berdasarkan profil dan CV Anda di CariKerjaan.web.id, admin merekomendasikan lowongan "${job.title}" di ${job.companyName} (${job.city}, ${job.province}). Klik tautan untuk melihat detail dan melamar.`
        .slice(0, 1000)
    );
    setNotifLink(`/lowongan/${job.slug}`);
    setNotifType('success');
  };

  const handleSubmitRecommendation = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSentSuccess(null);

    const cleanTitle = notifTitle.trim();
    const cleanMessage = notifMessage.trim();
    if (cleanTitle.length < 2) {
      setFormError('Judul notifikasi wajib diisi minimal 2 karakter.');
      return;
    }
    if (cleanMessage.length < 2) {
      setFormError('Pesan rekomendasi wajib diisi minimal 2 karakter.');
      return;
    }

    setSending(true);
    try {
      await onSendRecommendation({
        recipientUid: user.uid,
        title: cleanTitle.slice(0, 160),
        message: cleanMessage.slice(0, 1000),
        type: notifType,
        link: notifLink.trim().slice(0, 300),
      });
      setSentSuccess(`Notifikasi rekomendasi berhasil dikirim ke ${displayName}.`);
      setSelectedJobId('');
      setNotifTitle('');
      setNotifMessage('');
      setNotifLink('');
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Gagal mengirim notifikasi rekomendasi.'
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#182338]/70 dark:bg-black/80"
      role="dialog"
      aria-modal="true"
      aria-label={`Detail Pencari Kerja ${displayName}`}
    >
      <div className="bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-xl">
        {/* Modal Header */}
        <div className="p-5 border-b border-[#E5EAF1] dark:border-slate-800 flex items-start justify-between gap-4 bg-[#F8FAFC] dark:bg-slate-900/90">
          <div className="flex items-center gap-3.5 min-w-0">
            {profile?.photoUrl || user.photoURL ? (
              <img
                src={profile?.photoUrl || user.photoURL}
                alt={displayName}
                className="w-14 h-14 rounded-full object-cover border border-[#E5EAF1] dark:border-slate-700 shrink-0"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-[#E5EAF1] dark:bg-slate-800 text-[#082B65] dark:text-blue-400 flex items-center justify-center shrink-0">
                <User className="w-6 h-6" />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg font-bold text-[#082B65] dark:text-white truncate">
                  {displayName}
                </h3>
                <StatusBadge status={user.status} />
              </div>
              <p className="text-xs text-[#687386] dark:text-slate-400 truncate mt-0.5">
                {user.email} · Kelengkapan Profil:{' '}
                <strong className="text-[#182338] dark:text-white tabular-nums">
                  {profile?.completeness ?? 0}%
                </strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal detail pencari kerja"
            className="p-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#687386] hover:text-[#182338] dark:hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Tabs */}
        <div className="px-5 pt-3 border-b border-[#E5EAF1] dark:border-slate-800 flex items-center gap-2 overflow-x-auto bg-white dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setModalTab('profile')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              modalTab === 'profile'
                ? 'border-[#082B65] text-[#082B65] dark:border-blue-400 dark:text-blue-400'
                : 'border-transparent text-[#687386] dark:text-slate-400 hover:text-[#182338] dark:hover:text-white'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Profil Lengkap</span>
          </button>
          <button
            type="button"
            onClick={() => setModalTab('cv')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              modalTab === 'cv'
                ? 'border-[#082B65] text-[#082B65] dark:border-blue-400 dark:text-blue-400'
                : 'border-transparent text-[#687386] dark:text-slate-400 hover:text-[#182338] dark:hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Pratinjau CV / PDF</span>
          </button>
          <button
            type="button"
            onClick={() => setModalTab('recommend')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              modalTab === 'recommend'
                ? 'border-[#FF8A00] text-[#FF8A00]'
                : 'border-transparent text-[#687386] dark:text-slate-400 hover:text-[#182338] dark:hover:text-white'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>Rekomendasikan Loker (Notifikasi)</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto space-y-6">
          {modalTab === 'profile' ? (
            <>
              {!profile ? (
                <div className="border border-[#FDE68A] dark:border-amber-800 bg-[#FFFBEB] dark:bg-amber-950/30 rounded-xl p-5 text-sm text-[#B45309] dark:text-amber-300">
                  Pencari kerja ini telah mendaftar akun Google, tetapi belum melengkapi biodata profil pencari kerja.
                </div>
              ) : (
                <>
                  {/* Quick Action Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#F3F6FA] dark:bg-slate-800/70 border border-[#E5EAF1] dark:border-slate-700">
                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#182338] dark:text-slate-200">
                      <span className="inline-flex items-center gap-1.5">
                        <GraduationCap className="w-4 h-4 text-[#082B65] dark:text-blue-400" />
                        <strong>{profile.education}</strong>
                      </span>
                      {profile.whatsapp && (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-semibold text-[#15803D] dark:text-emerald-400 hover:underline tabular-nums"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>{profile.whatsapp}</span>
                        </a>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setModalTab('recommend')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold hover:bg-[#E67C00]"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Kirim Rekomendasi Loker</span>
                    </button>
                  </div>

                  {/* Personal Information Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-4 space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wide text-[#687386] dark:text-slate-400">
                        Biodata Pribadi
                      </h4>
                      <div>
                        <span className="text-xs text-[#687386] dark:text-slate-400 block">Nama Lengkap</span>
                        <span className="font-semibold text-[#182338] dark:text-white">{profile.fullName}</span>
                      </div>
                      <div>
                        <span className="text-xs text-[#687386] dark:text-slate-400 block">Tempat, Tanggal Lahir</span>
                        <span className="font-medium text-[#182338] dark:text-white">
                          {profile.birthPlace}, {formatIndonesianDate(profile.birthDate)}
                          {age > 0 ? ` (${age} tahun)` : ''}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-[#687386] dark:text-slate-400 block">Jenis Kelamin</span>
                        <span className="font-medium text-[#182338] dark:text-white">{profile.gender}</span>
                      </div>
                    </div>

                    <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-4 space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wide text-[#687386] dark:text-slate-400">
                        Pendidikan & Domisili
                      </h4>
                      <div>
                        <span className="text-xs text-[#687386] dark:text-slate-400 block">Pendidikan Terakhir</span>
                        <span className="font-semibold text-[#182338] dark:text-white">{profile.education}</span>
                      </div>
                      <div>
                        <span className="text-xs text-[#687386] dark:text-slate-400 block">Nomor WhatsApp</span>
                        <span className="font-medium text-[#182338] dark:text-white tabular-nums">{profile.whatsapp}</span>
                      </div>
                      <div>
                        <span className="text-xs text-[#687386] dark:text-slate-400 block">Alamat Lengkap</span>
                        <span className="font-medium text-[#182338] dark:text-white flex items-start gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#082B65] dark:text-blue-400 mt-0.5 shrink-0" />
                          <span>{profile.address}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Skills, Experience & Bio */}
                  <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-4 space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wide text-[#687386] dark:text-slate-400">
                      Keahlian, Pengalaman & Ringkasan Diri
                    </h4>

                    <div>
                      <span className="text-xs text-[#687386] dark:text-slate-400 block mb-1.5">Keahlian</span>
                      {profile.skills && profile.skills.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {profile.skills.map((skill) => (
                            <span
                              key={skill}
                              className="px-2.5 py-1 rounded-md bg-[#F3F6FA] dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#182338] dark:text-slate-200"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-[#687386] dark:text-slate-400">Belum dicantumkan.</p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#E5EAF1] dark:border-slate-800">
                      <div>
                        <span className="text-xs text-[#687386] dark:text-slate-400 block mb-1">
                          Pengalaman Kerja
                        </span>
                        <p className="text-sm text-[#182338] dark:text-slate-200 whitespace-pre-line leading-relaxed">
                          {profile.workExperience || 'Belum dicantumkan.'}
                        </p>
                      </div>
                      <div>
                        <span className="text-xs text-[#687386] dark:text-slate-400 block mb-1">
                          Pengalaman Magang
                        </span>
                        <p className="text-sm text-[#182338] dark:text-slate-200 whitespace-pre-line leading-relaxed">
                          {profile.internshipExperience || 'Belum dicantumkan.'}
                        </p>
                      </div>
                    </div>

                    {profile.bio && (
                      <div className="pt-2 border-t border-[#E5EAF1] dark:border-slate-800">
                        <span className="text-xs text-[#687386] dark:text-slate-400 block mb-1">
                          Deskripsi Singkat Diri
                        </span>
                        <p className="text-sm text-[#182338] dark:text-slate-200 whitespace-pre-line leading-relaxed">
                          {profile.bio}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* CV Viewer Section */}
                  <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-4 space-y-4">
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] dark:bg-slate-800 text-[#082B65] dark:text-blue-400 flex items-center justify-center shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-[#082B65] dark:text-white">
                            Dokumen CV Pelamar
                          </h4>
                          <p className="text-xs text-[#687386] dark:text-slate-400">
                            {profile.cvUrl
                              ? `${profile.cvFileName || 'Dokumen CV'} · Format ${(profile.cvFormat || 'PDF').toUpperCase()}`
                              : 'Pelamar belum mengunggah dokumen CV'}
                          </p>
                        </div>
                      </div>

                      {profile.cvUrl && (
                        <a
                          href={profile.cvUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C]"
                        >
                          <span>Buka / Unduh CV</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>

                    {profile.cvUrl ? (
                      isImageCv ? (
                        <div className="border border-[#E5EAF1] dark:border-slate-700 rounded-lg bg-[#F8FAFC] dark:bg-slate-950 p-3 flex justify-center">
                          <img
                            src={profile.cvUrl}
                            alt={`CV ${profile.fullName}`}
                            className="max-h-[460px] w-auto object-contain rounded"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      ) : isPdfCv ? (
                        <InlinePdfPreview
                          cvUrl={profile.cvUrl}
                          fileName={profile.cvFileName || 'CV-Pelamar.pdf'}
                          applicantName={displayName}
                          heightClass="max-h-[480px]"
                        />
                      ) : (
                        <div className="border border-[#E5EAF1] dark:border-slate-700 rounded-lg bg-[#F3F6FA] dark:bg-slate-800 p-4 text-xs text-[#687386] dark:text-slate-300">
                          Klik tombol &quot;Buka / Unduh CV&quot; untuk memeriksa dokumen pelamar ini di tab baru.
                        </div>
                      )
                    ) : (
                      <div className="border border-dashed border-[#E5EAF1] dark:border-slate-700 rounded-lg p-4 text-xs text-[#687386] dark:text-slate-400">
                        Pelamar belum mengunggah file CV di menu Upload CV.
                      </div>
                    )}
                  </div>
                </>
              )}
            </>
          ) : modalTab === 'cv' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-base font-bold text-[#082B65] dark:text-white">
                    Pratinjau Dokumen CV — {displayName}
                  </h4>
                  <p className="text-xs text-[#687386] dark:text-slate-400">
                    {profile?.cvUrl
                      ? `${profile.cvFileName || 'Dokumen CV'} · Format ${(profile.cvFormat || 'PDF').toUpperCase()}`
                      : 'Pelamar belum mengunggah dokumen CV'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModalTab('recommend')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold hover:bg-[#E67C00]"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Rekomendasikan Loker</span>
                  </button>
                </div>
              </div>

              {!profile?.cvUrl ? (
                <div className="border border-dashed border-[#E5EAF1] dark:border-slate-700 rounded-xl p-6 text-center text-sm text-[#687386] dark:text-slate-400">
                  Pelamar ini belum mengunggah file CV di menu Upload CV.
                </div>
              ) : isImageCv ? (
                <div className="border border-[#E5EAF1] dark:border-slate-700 rounded-xl bg-[#F8FAFC] dark:bg-slate-950 p-4 flex flex-col items-center gap-3">
                  <img
                    src={profile.cvUrl}
                    alt={`CV ${displayName}`}
                    className="max-h-[560px] w-auto object-contain rounded"
                    referrerPolicy="no-referrer"
                  />
                  <a
                    href={profile.cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C]"
                  >
                    <span>Buka Gambar Penuh</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ) : (
                <InlinePdfPreview
                  cvUrl={profile.cvUrl}
                  fileName={profile.cvFileName || 'CV-Pelamar.pdf'}
                  applicantName={displayName}
                  heightClass="max-h-[560px]"
                />
              )}
            </div>
          ) : (
            <div className="space-y-5">
              <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-4 bg-[#F8FAFC] dark:bg-slate-800/50 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h4 className="text-sm font-bold text-[#082B65] dark:text-white flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-[#FF8A00]" />
                    <span>Pilih Lowongan Aktif untuk Direkomendasikan</span>
                  </h4>
                  <span className="text-xs text-[#687386] dark:text-slate-400 tabular-nums">
                    {activeJobs.length} lowongan aktif
                  </span>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-[#687386] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={jobSearch}
                    onChange={(e) => setJobSearch(e.target.value)}
                    placeholder="Cari lowongan berdasarkan posisi, perusahaan, kota, atau pendidikan..."
                    className={`${inputCls} pl-9`}
                  />
                </div>

                {filteredJobs.length === 0 ? (
                  <p className="text-xs text-[#687386] dark:text-slate-400 py-2">
                    Tidak ada lowongan aktif yang cocok dengan pencarian Anda.
                  </p>
                ) : (
                  <div className="max-h-52 overflow-y-auto divide-y divide-[#E5EAF1] dark:divide-slate-700 border border-[#E5EAF1] dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900">
                    {filteredJobs.map((job) => {
                      const isSelected = selectedJobId === job.id;
                      return (
                        <button
                          key={job.id}
                          type="button"
                          onClick={() => handleSelectJob(job)}
                          className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                            isSelected
                              ? 'bg-[#EFF6FF] dark:bg-blue-950/40'
                              : 'hover:bg-[#F8FAFC] dark:hover:bg-slate-800'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#182338] dark:text-white truncate">
                              {job.title}
                            </p>
                            <p className="text-xs text-[#687386] dark:text-slate-400 truncate">
                              {job.companyName} · {job.city}, {job.province} · Min. {job.minEducation}
                            </p>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded text-xs font-semibold shrink-0 ${
                              isSelected
                                ? 'bg-[#082B65] text-white'
                                : 'border border-[#E5EAF1] dark:border-slate-700 text-[#082B65] dark:text-blue-300'
                            }`}
                          >
                            {isSelected ? 'Dipilih' : 'Pilih'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <form onSubmit={handleSubmitRecommendation} className="space-y-4">
                <div>
                  <label className={labelCls}>Penerima Notifikasi</label>
                  <input
                    type="text"
                    readOnly
                    value={`${displayName} (${user.email})`}
                    className={`${inputCls} bg-[#F3F6FA] dark:bg-slate-800/60`}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className={labelCls}>Judul Notifikasi *</label>
                    <input
                      type="text"
                      required
                      maxLength={160}
                      value={notifTitle}
                      onChange={(e) => setNotifTitle(e.target.value)}
                      placeholder="Contoh: Rekomendasi Lowongan: Staff Administrasi"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Tipe Notifikasi</label>
                    <select
                      value={notifType}
                      onChange={(e) => setNotifType(e.target.value as NotificationType)}
                      className={inputCls}
                    >
                      <option value="success">Rekomendasi (Hijau)</option>
                      <option value="info">Informasi (Biru)</option>
                      <option value="warning">Penting (Kuning)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Pesan Rekomendasi untuk Pelamar *</label>
                  <textarea
                    rows={4}
                    required
                    maxLength={1000}
                    value={notifMessage}
                    onChange={(e) => setNotifMessage(e.target.value)}
                    placeholder="Tuliskan alasan rekomendasi dan ajakan untuk melamar lowongan tersebut..."
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Tautan Tujuan (Opsional, misal /lowongan/slug)</label>
                  <input
                    type="text"
                    maxLength={300}
                    value={notifLink}
                    onChange={(e) => setNotifLink(e.target.value)}
                    placeholder="/lowongan/nama-lowongan"
                    className={`${inputCls} font-mono`}
                  />
                </div>

                {formError && (
                  <p className="text-xs font-medium text-[#B91C1C] dark:text-red-300 bg-[#FEF2F2] dark:bg-red-950/40 border border-[#FECACA] dark:border-red-900 rounded-lg px-3.5 py-2.5">
                    {formError}
                  </p>
                )}

                {sentSuccess && (
                  <p className="text-xs font-medium text-[#15803D] dark:text-emerald-300 bg-[#F0FDF4] dark:bg-emerald-950/40 border border-[#BBF7D0] dark:border-emerald-800 rounded-lg px-3.5 py-2.5">
                    {sentSuccess}
                  </p>
                )}

                <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E5EAF1] dark:border-slate-800">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold"
                  >
                    Tutup
                  </button>
                  <button
                    type="submit"
                    disabled={sending}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#FF8A00] text-white text-xs sm:text-sm font-semibold hover:bg-[#E67C00] disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    <span>{sending ? 'Mengirim...' : 'Kirim Notifikasi Rekomendasi'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
