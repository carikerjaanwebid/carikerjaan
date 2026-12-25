import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Calendar,
  ExternalLink,
  MapPin,
  MessageCircle,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { VirtualJoystick } from '../components/corridor3d/VirtualJoystick';
import { SeoHead } from '../components/common/SeoHead';
import { SITE_CONFIG } from '../config/site';
import { CorridorScene } from '../features/corridor3d/CorridorScene';
import { buildCorridorPlan } from '../features/corridor3d/posterLayout';
import type { CorridorPosterItem, JoystickVector } from '../features/corridor3d/types';
import { getPublicCompanies, getPublicJobs } from '../services/firestoreService';
import type { JobPosting } from '../types/models';
import {
  formatIndonesianDate,
  formatSalaryRange,
  isJobExpired,
  isSafeHttpUrl,
  stripHtml,
} from '../utils/format';

export function Lorong3DPage() {
  const [jobsLoading, setJobsLoading] = useState(true);
  const [sceneReady, setSceneReady] = useState(false);
  const [sceneError, setSceneError] = useState<string | null>(null);
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [nearbyPoster, setNearbyPoster] = useState<CorridorPosterItem | null>(null);
  const [selectedPoster, setSelectedPoster] = useState<CorridorPosterItem | null>(null);
  const [resetCameraNonce, setResetCameraNonce] = useState(0);

  const joystickRef = useRef<JoystickVector>({ x: 0, y: 0 });

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      getPublicJobs({ pageSize: 24 }),
      getPublicCompanies({ pageLimit: 100 }),
    ])
      .then(([jobsResult, companiesResult]) => {
        if (!active) return;

        const logoBySlug = new Map<string, string>();
        const logoByCkwi = new Map<string, string>();
        const logoByName = new Map<string, string>();

        if (companiesResult.status === 'fulfilled') {
          for (const emp of companiesResult.value) {
            const logo = String(emp.logoUrl || '').trim();
            if (!logo) continue;
            if (emp.slug) logoBySlug.set(emp.slug.toLowerCase(), logo);
            if (emp.companyId) logoByCkwi.set(emp.companyId.trim().toUpperCase(), logo);
            if (emp.companyName) logoByName.set(emp.companyName.trim().toLowerCase(), logo);
          }
        }

        if (jobsResult.status === 'fulfilled') {
          const fresh = jobsResult.value.jobs
            .filter((j) => !isJobExpired(j.deadline))
            .map((j) => {
              if (j.companyLogoUrl && j.companyLogoUrl.trim()) return j;
              const matchedLogo =
                (j.companySlug && logoBySlug.get(j.companySlug.toLowerCase())) ||
                (j.companyId && logoByCkwi.get(j.companyId.trim().toUpperCase())) ||
                (j.companyName && logoByName.get(j.companyName.trim().toLowerCase())) ||
                '';
              return matchedLogo ? { ...j, companyLogoUrl: matchedLogo } : j;
            });
          setJobs(fresh);
        } else {
          setJobs([]);
        }
      })
      .finally(() => {
        if (active) setJobsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const { posters, bounds } = useMemo(() => buildCorridorPlan(jobs), [jobs]);

  const handleNearbyChange = useCallback((poster: CorridorPosterItem | null) => {
    setNearbyPoster(poster);
  }, []);

  const handleSelectPoster = useCallback((poster: CorridorPosterItem) => {
    joystickRef.current.x = 0;
    joystickRef.current.y = 0;
    setSelectedPoster(poster);
  }, []);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const handleSceneError = useCallback((msg: string) => {
    setSceneError(msg);
    setSceneReady(true);
  }, []);

  // Keyboard shortcut: E / Enter opens nearby poster, Escape closes modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape' && selectedPoster) {
        setSelectedPoster(null);
        return;
      }
      if (
        (e.code === 'KeyE' || e.code === 'Enter') &&
        !selectedPoster &&
        nearbyPoster &&
        document.activeElement?.tagName !== 'BUTTON' &&
        document.activeElement?.tagName !== 'A'
      ) {
        e.preventDefault();
        handleSelectPoster(nearbyPoster);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [nearbyPoster, selectedPoster, handleSelectPoster]);

  const selectedJob = selectedPoster?.job ?? null;
  const activeJobCount = jobs.length;

  return (
    <div className="fixed inset-0 z-50 h-[100dvh] w-screen overflow-hidden select-none bg-[#EFF4F9]">
      <SeoHead
        title="Lorong Loker 3D Interaktif — CariKerjaan.web.id"
        description="Jelajahi pameran lowongan kerja terbaru dalam ruang lorong 3D interaktif CariKerjaan.web.id menggunakan joystick atau keyboard WASD."
        canonicalPath="/lorong-3d"
      />

      {/* Full-screen WebGL 3D Canvas Container */}
      {!jobsLoading && !sceneError && (
        <CorridorScene
          posters={posters}
          bounds={bounds}
          joystickRef={joystickRef}
          resetCameraNonce={resetCameraNonce}
          paused={Boolean(selectedPoster)}
          onNearbyPosterChange={handleNearbyChange}
          onSelectPoster={handleSelectPoster}
          onReady={handleSceneReady}
          onError={handleSceneError}
        />
      )}

      {/* Loading Overlay */}
      {(jobsLoading || (!sceneReady && !sceneError)) && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-[#EFF4F9] px-6 text-center">
          <div className="w-12 h-12 rounded-full border-4 border-[#DBEAFE] border-t-[#1D4ED8] animate-spin mb-4" />
          <h1 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
            Memuat Lorong Loker 3D...
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-[#64748B] max-w-sm">
            Menyiapkan ruang pameran kerja interaktif dan poster lowongan aktif terbaru.
          </p>
        </div>
      )}

      {/* WebGL Error Fallback */}
      {sceneError && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-[#F8FAFC] px-6 text-center">
          <div className="max-w-md bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-sm space-y-4">
            <h1 className="text-lg font-bold text-[#0F172A]">Mode 3D Tidak Tersedia</h1>
            <p className="text-sm text-[#64748B] leading-relaxed">{sceneError}</p>
            <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
              <Link
                to="/"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D4ED8] text-white text-sm font-semibold hover:bg-[#1E40AF] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Kembali ke Beranda</span>
              </Link>
              <Link
                to="/lowongan"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl border border-[#E5E7EB] text-[#0F172A] text-sm font-semibold hover:bg-slate-50 transition-colors"
              >
                Lihat Semua Loker
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Top HUD Bar (solid translucent surfaces, zero backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute top-0 inset-x-0 z-20 p-3 sm:p-4 flex items-start justify-between gap-2">
        <Link
          to="/"
          className="pointer-events-auto inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl border border-[#CBD5E1] text-[#0F172A] hover:text-[#1D4ED8] hover:border-[#1D4ED8] text-xs sm:text-sm font-bold shadow-sm transition-colors whitespace-nowrap"
          style={{ backgroundColor: 'rgba(255, 255, 255, 0.94)' }}
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Kembali ke Tampilan Normal</span>
          <span className="sm:hidden">Kembali</span>
        </Link>

        {/* Minimal static center title badge */}
        <div
          className="hidden md:flex items-center gap-2.5 px-4 py-2 rounded-xl border border-[#CBD5E1] text-[#0F172A] shadow-sm"
          style={{ backgroundColor: 'rgba(255, 255, 255, 0.92)' }}
        >
          <span className="text-sm font-extrabold tracking-tight">Lorong Loker 3D</span>
          <span className="text-[#CBD5E1]">|</span>
          <span className="text-xs font-semibold text-[#1D4ED8]">
            {activeJobCount > 0 ? `${activeJobCount} lowongan aktif` : 'Ruang Pameran'}
          </span>
        </div>

        {/* Camera reset & subtle control hint */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div
            className="hidden lg:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#CBD5E1] text-[11px] font-semibold text-[#475569] shadow-sm"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.9)' }}
          >
            <span>WASD / Panah: Jalan</span>
            <span className="text-[#CBD5E1]">•</span>
            <span>Seret: Kamera</span>
            <span className="text-[#CBD5E1]">•</span>
            <span>E: Buka Poster</span>
          </div>
          <button
            type="button"
            onClick={() => setResetCameraNonce((n) => n + 1)}
            title="Reset arah kamera"
            aria-label="Reset arah kamera"
            className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-[#CBD5E1] text-[#334155] hover:text-[#1D4ED8] hover:border-[#1D4ED8] shadow-sm transition-colors"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.94)' }}
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Bottom-Left Virtual Joystick */}
      {!sceneError && sceneReady && (
        <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 z-20">
          <VirtualJoystick vectorRef={joystickRef} disabled={Boolean(selectedPoster)} />
        </div>
      )}

      {/* Bottom-Center Proximity Action Button (shown when close to a poster) */}
      {!sceneError && sceneReady && nearbyPoster && !selectedPoster && (
        <div className="absolute bottom-5 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 w-[calc(100vw-164px)] sm:w-auto max-w-[420px] flex justify-center pointer-events-none">
          <button
            type="button"
            onClick={() => handleSelectPoster(nearbyPoster)}
            className={`pointer-events-auto inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 rounded-2xl text-white text-xs sm:text-sm font-bold shadow-lg border border-white/25 transition-colors max-w-full ${
              nearbyPoster.kind === 'whatsapp_group'
                ? 'bg-[#059669] hover:bg-[#047857]'
                : 'bg-[#1D4ED8] hover:bg-[#1E40AF]'
            }`}
          >
            <span className="truncate">
              {nearbyPoster.kind === 'job'
                ? `Lihat Detail: ${nearbyPoster.title}`
                : nearbyPoster.kind === 'post_slot'
                  ? 'Pasang Loker di Sini'
                  : 'Gabung Grup WhatsApp Loker'}
            </span>
            <kbd className="hidden sm:inline-flex items-center justify-center px-1.5 py-0.5 rounded bg-white/20 text-[10px] font-bold">
              E
            </kbd>
          </button>
        </div>
      )}

      {/* Interactive Detail Modal Overlay */}
      {selectedPoster && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.56)' }}
          onClick={() => setSelectedPoster(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedPoster.title}
        >
          <div
            className="w-full max-w-lg max-h-[86dvh] bg-white border border-[#E5E7EB] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[#E5E7EB] bg-[#F8FAFC]">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center font-extrabold text-sm shrink-0 border ${
                    selectedPoster.kind === 'whatsapp_group'
                      ? 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]'
                      : 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]'
                  }`}
                >
                  {selectedJob ? (
                    selectedJob.companyLogoUrl ? (
                      <img
                        src={selectedJob.companyLogoUrl}
                        alt={selectedJob.companyName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain rounded-xl p-1 bg-white"
                      />
                    ) : (
                      <Building2 className="w-5 h-5" aria-hidden="true" />
                    )
                  ) : selectedPoster.kind === 'whatsapp_group' ? (
                    <MessageCircle className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <Building2 className="w-5 h-5" aria-hidden="true" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-bold text-[#334155] truncate">
                      {selectedJob ? selectedJob.companyName : selectedPoster.subtitle}
                    </span>
                    {selectedJob?.companyVerified && (
                      <ShieldCheck
                        className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0"
                        aria-label="Perusahaan Terverifikasi"
                      />
                    )}
                    {selectedJob?.companyId && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] text-[10px] font-bold">
                        {selectedJob.companyId}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-1 text-base sm:text-lg font-extrabold text-[#0F172A] leading-snug">
                    {selectedJob ? selectedJob.title || selectedJob.position : selectedPoster.title}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPoster(null)}
                aria-label="Tutup detail"
                className="w-8 h-8 rounded-lg border border-[#E5E7EB] bg-white text-[#64748B] hover:text-[#0F172A] hover:border-[#CBD5E1] flex items-center justify-center shrink-0 transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-4 text-sm text-[#334155]">
              {selectedJob ? (
                <>
                  {/* Key Meta Chips */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] text-xs font-bold">
                      {formatSalaryRange(
                        selectedJob.salaryMin,
                        selectedJob.salaryMax,
                        selectedJob.hideSalary
                      )}
                    </span>
                    {selectedJob.jobType && (
                      <span className="px-2.5 py-1 rounded-lg bg-[#F1F5F9] text-[#334155] border border-[#E2E8F0] text-xs font-semibold">
                        {selectedJob.jobType}
                      </span>
                    )}
                    {selectedJob.workSystem && (
                      <span className="px-2.5 py-1 rounded-lg bg-[#EFF6FF] text-[#1D4ED8] border border-[#DBEAFE] text-xs font-semibold">
                        {selectedJob.workSystem}
                      </span>
                    )}
                    {selectedJob.minEducation && (
                      <span className="px-2.5 py-1 rounded-lg bg-[#F1F5F9] text-[#334155] border border-[#E2E8F0] text-xs font-semibold">
                        {selectedJob.minEducation}
                      </span>
                    )}
                  </div>

                  {/* Location & Deadline */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs bg-[#F8FAFC] border border-[#E5E7EB] rounded-xl p-3">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
                      <span className="text-[#334155]">
                        {selectedJob.workAddress ||
                          [selectedJob.city, selectedJob.province].filter(Boolean).join(', ') ||
                          'Indonesia'}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Calendar className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" aria-hidden="true" />
                      <span className="text-[#334155]">
                        Batas: {selectedJob.deadline ? formatIndonesianDate(selectedJob.deadline) : 'Selama aktif'}
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="space-y-1.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                      Deskripsi Pekerjaan
                    </h3>
                    <p className="text-sm text-[#334155] leading-relaxed whitespace-pre-line">
                      {stripHtml(selectedJob.description || '').slice(0, 750) ||
                        'Lihat halaman detail reguler untuk membaca informasi lengkap lowongan ini.'}
                    </p>
                  </div>

                  {selectedJob.requirements && (
                    <div className="space-y-1.5">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                        Persyaratan
                      </h3>
                      <p className="text-sm text-[#334155] leading-relaxed whitespace-pre-line">
                        {stripHtml(selectedJob.requirements).slice(0, 500)}
                      </p>
                    </div>
                  )}
                </>
              ) : selectedPoster.kind === 'post_slot' ? (
                <div className="space-y-3 text-center py-2">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] flex items-center justify-center">
                    <Briefcase className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    Daftarkan perusahaan atau UMKM Anda untuk menampilkan lowongan kerja di halaman utama sekaligus di Lorong Loker 3D CariKerjaan.web.id dengan ID perusahaan CKWI unik.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 text-center py-2">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] flex items-center justify-center">
                    <MessageCircle className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    Gabung grup WhatsApp resmi CariKerjaan.web.id untuk mendapatkan pemberitahuan lowongan kerja terbaru setiap hari langsung ke HP Anda secara gratis.
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer Actions */}
            <div className="px-5 py-4 border-t border-[#E5E7EB] bg-[#F8FAFC] flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              {selectedJob ? (
                <>
                  {selectedJob.applyMethod === 'link' && isSafeHttpUrl(selectedJob.applyUrl) ? (
                    <a
                      href={selectedJob.applyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-bold transition-colors"
                    >
                      <span>Lamar Sekarang</span>
                      <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      to={`/lowongan/${selectedJob.slug}#lamar`}
                      className="flex-1 inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-bold transition-colors"
                    >
                      <span>Lamar Sekarang</span>
                    </Link>
                  )}

                  <Link
                    to={`/lowongan/${selectedJob.slug}`}
                    className="inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-xl border border-[#CBD5E1] bg-white hover:border-[#1D4ED8] hover:text-[#1D4ED8] text-[#334155] text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    <span>Detail Reguler</span>
                  </Link>
                </>
              ) : selectedPoster.kind === 'post_slot' ? (
                <Link
                  to="/daftar"
                  className="flex-1 inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-bold transition-colors"
                >
                  <span>Daftar & Pasang Lowongan</span>
                </Link>
              ) : (
                <a
                  href={SITE_CONFIG.whatsappGroupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-bold transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Gabung Grup WhatsApp</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default Lorong3DPage;
