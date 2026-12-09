import {
  Activity,
  ArrowUpRight,
  Briefcase,
  Building2,
  Clock,
  Eye,
  Flag,
  Newspaper,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { formatIndonesianDateTime } from '../../utils/format';
import { StatusBadge } from '../common/StatusBadge';
import type {
  AdminWorkspaceDataset,
} from '../../services/adminFirestoreService';
import type { AdminModuleKey } from '../../types/models';

interface DashboardModuleProps {
  data: AdminWorkspaceDataset;
  onNavigate: (module: AdminModuleKey) => void;
}

export function DashboardModule({ data, onNavigate }: DashboardModuleProps) {
  const totalJobSeekers = data.users.filter((u) => u.role === 'job_seeker').length;
  const totalEmployers = data.employers.length;
  const totalJobs = data.jobs.length;
  const pendingJobs = data.jobs.filter((j) => j.status === 'pending');
  const pendingEmployers = data.employers.filter((e) => e.verificationStatus === 'pending');
  const openReports = data.reports.filter(
    (r) => r.status === 'baru' || r.status === 'sedang_diperiksa'
  );
  const totalNewsAndArticles = data.articles.length + data.newsList.length;

  const approvedJobsCount = data.jobs.filter((j) => j.status === 'approved').length;
  const verifiedEmployersCount = data.employers.filter(
    (e) => e.verificationStatus === 'verified'
  ).length;
  const totalJobViews = data.jobs.reduce((acc, j) => acc + (j.viewsCount || 0), 0);
  const totalJobSaves = data.jobs.reduce((acc, j) => acc + (j.savedCount || 0), 0);
  const activeAdsCount = data.ads.filter((a) => a.isActive).length;
  const activeAnnouncementsCount = data.announcements.filter(
    (a) => a.status === 'published'
  ).length;

  const kpis: Array<{
    label: string;
    value: number;
    subtext: string;
    icon: typeof Users;
    target: AdminModuleKey;
    highlight?: boolean;
  }> = [
    {
      label: 'Total Pencari Kerja',
      value: totalJobSeekers,
      subtext: `${data.users.filter((u) => u.role === 'job_seeker' && u.status === 'active').length} akun aktif`,
      icon: Users,
      target: 'job_seekers',
    },
    {
      label: 'Total Perusahaan / Penerbit',
      value: totalEmployers,
      subtext: `${verifiedEmployersCount} terverifikasi resmi`,
      icon: Building2,
      target: 'employers',
    },
    {
      label: 'Total Lowongan Pekerjaan',
      value: totalJobs,
      subtext: `${approvedJobsCount} tayang aktif`,
      icon: Briefcase,
      target: 'all_jobs',
    },
    {
      label: 'Menunggu Moderasi Loker',
      value: pendingJobs.length,
      subtext: 'Perlu persetujuan admin',
      icon: Clock,
      target: 'moderation',
      highlight: pendingJobs.length > 0,
    },
    {
      label: 'Verifikasi Perusahaan Pending',
      value: pendingEmployers.length,
      subtext: 'Perlu tinjauan identitas',
      icon: ShieldCheck,
      target: 'verification',
      highlight: pendingEmployers.length > 0,
    },
    {
      label: 'Laporan Belum Selesai',
      value: openReports.length,
      subtext: `${data.reports.length} total aduan`,
      icon: Flag,
      target: 'reports',
      highlight: openReports.length > 0,
    },
    {
      label: 'Artikel & Berita CariKabar',
      value: totalNewsAndArticles,
      subtext: `${data.newsList.length} CariKabar · ${data.articles.length} Artikel`,
      icon: Newspaper,
      target: 'news',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Primary KPI Grid */}
      <section aria-label="Ringkasan statistik utama" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onNavigate(item.target)}
              className={`text-left bg-white border rounded-xl p-4 transition-colors hover:border-[#2563EB] flex flex-col justify-between gap-3 ${
                item.highlight ? 'border-[#2563EB] bg-[#EFF6FF]/40' : 'border-[#E5EAF1]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                    item.highlight ? 'bg-[#082B65] text-white' : 'bg-[#F6F8FC] text-[#082B65]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#94A3B8]" />
              </div>

              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-[#082B65] tabular-nums leading-none">
                  {item.value.toLocaleString('id-ID')}
                </p>
                <p className="mt-1.5 text-xs font-bold text-[#182338] leading-snug">{item.label}</p>
                <p className="mt-0.5 text-[11px] text-[#64748B] tabular-nums">{item.subtext}</p>
              </div>
            </button>
          );
        })}
      </section>

      {/* Website Activity Telemetry */}
      <section className="bg-white border border-[#E5EAF1] rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-[#2563EB]" />
            <h2 className="text-sm font-extrabold text-[#082B65]">Statistik Aktivitas Website</h2>
          </div>
          <span className="text-[11px] font-medium text-[#64748B]">
            {data.settings.maintenanceMode ? 'Mode Pemeliharaan Aktif' : 'Website Operasional'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E5EAF1]">
            <p className="text-[11px] font-semibold text-[#64748B]">Total Penayangan Loker</p>
            <p className="mt-1 text-xl font-extrabold text-[#082B65] tabular-nums">
              {totalJobViews.toLocaleString('id-ID')}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E5EAF1]">
            <p className="text-[11px] font-semibold text-[#64748B]">Total Loker Disimpan</p>
            <p className="mt-1 text-xl font-extrabold text-[#082B65] tabular-nums">
              {totalJobSaves.toLocaleString('id-ID')}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E5EAF1]">
            <p className="text-[11px] font-semibold text-[#64748B]">Kategori Pekerjaan</p>
            <p className="mt-1 text-xl font-extrabold text-[#082B65] tabular-nums">
              {data.categories.filter((c) => c.isActive).length}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E5EAF1]">
            <p className="text-[11px] font-semibold text-[#64748B]">Iklan & Pengumuman Aktif</p>
            <p className="mt-1 text-xl font-extrabold text-[#082B65] tabular-nums">
              {activeAdsCount} / {activeAnnouncementsCount}
            </p>
          </div>
        </div>
      </section>

      {/* Two-Column Priority Queues & Recent Admin Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        {/* Priority Action Queue */}
        <section className="bg-white border border-[#E5EAF1] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[#082B65]">Antrian Tindakan Cepat</h2>
            <button
              type="button"
              onClick={() => onNavigate('post_job')}
              className="px-3 py-1.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C]"
            >
              + Terbitkan Loker
            </button>
          </div>

          <div className="space-y-2.5">
            {pendingJobs.slice(0, 3).map((job) => (
              <button
                key={job.id}
                type="button"
                onClick={() => onNavigate('moderation')}
                className="w-full text-left p-3 rounded-lg border border-[#E5EAF1] hover:border-[#2563EB] bg-[#F8FAFC] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#182338] truncate">{job.title}</p>
                  <p className="text-[11px] text-[#64748B] truncate">
                    {job.companyName} · {job.city}
                  </p>
                </div>
                <StatusBadge status={job.status} />
              </button>
            ))}

            {pendingEmployers.slice(0, 2).map((emp) => (
              <button
                key={emp.uid}
                type="button"
                onClick={() => onNavigate('verification')}
                className="w-full text-left p-3 rounded-lg border border-[#E5EAF1] hover:border-[#2563EB] bg-[#F8FAFC] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#182338] truncate">{emp.companyName}</p>
                  <p className="text-[11px] text-[#64748B] font-mono truncate">
                    {emp.companyId} · {emp.city}
                  </p>
                </div>
                <StatusBadge status={emp.verificationStatus} />
              </button>
            ))}

            {pendingJobs.length === 0 && pendingEmployers.length === 0 && openReports.length === 0 && (
              <p className="text-xs text-[#64748B] py-6 text-center">
                Semua antrian moderasi, verifikasi, dan laporan saat ini sudah tertangani.
              </p>
            )}
          </div>
        </section>

        {/* Recent Admin Activity Logs */}
        <section className="bg-white border border-[#E5EAF1] rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#2563EB]" />
              <h2 className="text-sm font-extrabold text-[#082B65]">Riwayat Aktivitas Admin Terbaru</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('logs')}
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Lihat Semua
            </button>
          </div>

          <div className="divide-y divide-[#E5EAF1]">
            {data.logs.slice(0, 6).map((log) => (
              <div key={log.id} className="py-2.5 first:pt-0 last:pb-0 space-y-0.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#182338] truncate">{log.action}</p>
                  <span className="text-[10px] text-[#64748B] shrink-0 tabular-nums">
                    {formatIndonesianDateTime(log.createdAt)}
                  </span>
                </div>
                <p className="text-[11px] text-[#475569] line-clamp-1">{log.details}</p>
              </div>
            ))}
            {data.logs.length === 0 && (
              <p className="text-xs text-[#64748B] py-6 text-center">Belum ada log aktivitas.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
