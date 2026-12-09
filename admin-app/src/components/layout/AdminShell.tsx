import React, { useState } from 'react';
import {
  Activity,
  Bell,
  BellRing,
  Briefcase,
  Building2,
  FilePlus2,
  FileText,
  Flag,
  FolderKanban,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MonitorPlay,
  Newspaper,
  RefreshCw,
  Send,
  Settings,
  ShieldCheck,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import type { AdminIdentity } from '../../hooks/useAuth';
import type { AdminModuleKey } from '../../types/models';
import { PWAInstallButton } from '../common/PWAInstallButton';

export interface NavItemConfig {
  key: AdminModuleKey;
  label: string;
  shortLabel: string;
  group: 'Utama' | 'Operasional' | 'Konten & CMS' | 'Sistem';
  icon: typeof LayoutDashboard;
  badge?: number;
}

interface AdminShellProps {
  activeModule: AdminModuleKey;
  onSelectModule: (key: AdminModuleKey) => void;
  adminIdentity: AdminIdentity;
  onLogout: () => Promise<void>;
  onRefresh: () => Promise<void>;
  refreshing: boolean;
  isOnline: boolean;
  sessionExpired: boolean;
  onReverifySession: () => Promise<void>;
  pendingJobsCount: number;
  pendingEmployersCount: number;
  openReportsCount: number;
  children: React.ReactNode;
}

export function AdminShell({
  activeModule,
  onSelectModule,
  adminIdentity,
  onLogout,
  onRefresh,
  refreshing,
  isOnline,
  sessionExpired,
  onReverifySession,
  pendingJobsCount,
  pendingEmployersCount,
  openReportsCount,
  children,
}: AdminShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);

  const navItems: NavItemConfig[] = [
    { key: 'dashboard', label: 'Dashboard Admin', shortLabel: 'Dashboard', group: 'Utama', icon: LayoutDashboard },
    { key: 'post_job', label: 'Terbitkan Lowongan', shortLabel: 'Terbitkan', group: 'Operasional', icon: FilePlus2 },
    { key: 'moderation', label: 'Moderasi Lowongan', shortLabel: 'Moderasi', group: 'Operasional', icon: ShieldCheck, badge: pendingJobsCount },
    { key: 'verification', label: 'Verifikasi Perusahaan', shortLabel: 'Verifikasi', group: 'Operasional', icon: Building2, badge: pendingEmployersCount },
    { key: 'all_jobs', label: 'Semua Lowongan', shortLabel: 'Lowongan', group: 'Operasional', icon: Briefcase },
    { key: 'job_seekers', label: 'Manajemen Pencari Kerja', shortLabel: 'Pencari Kerja', group: 'Operasional', icon: Users },
    { key: 'employers', label: 'Manajemen Penerbit', shortLabel: 'Penerbit', group: 'Operasional', icon: Building2 },
    { key: 'reports', label: 'Inbox Laporan', shortLabel: 'Laporan', group: 'Operasional', icon: Flag, badge: openReportsCount },
    { key: 'news', label: 'CMS CariKabar', shortLabel: 'CariKabar', group: 'Konten & CMS', icon: Newspaper },
    { key: 'news_categories', label: 'Kategori CariKabar', shortLabel: 'Kat. Berita', group: 'Konten & CMS', icon: FolderKanban },
    { key: 'articles', label: 'CMS Artikel', shortLabel: 'Artikel', group: 'Konten & CMS', icon: FileText },
    { key: 'announcements', label: 'CMS Pengumuman', shortLabel: 'Pengumuman', group: 'Konten & CMS', icon: Megaphone },
    { key: 'ads', label: 'Manajemen Iklan', shortLabel: 'Iklan', group: 'Konten & CMS', icon: MonitorPlay },
    { key: 'categories', label: 'Kategori Pekerjaan', shortLabel: 'Kategori', group: 'Konten & CMS', icon: FolderTree },
    { key: 'notifications', label: 'Kirim Notifikasi', shortLabel: 'Notifikasi', group: 'Sistem', icon: Send },
    { key: 'logs', label: 'Riwayat Aktivitas', shortLabel: 'Aktivitas', group: 'Sistem', icon: Activity },
    { key: 'settings', label: 'Pengaturan Website', shortLabel: 'Pengaturan', group: 'Sistem', icon: Settings },
  ];

  const activeItem = navItems.find((n) => n.key === activeModule) || navItems[0];
  const totalAlerts = pendingJobsCount + pendingEmployersCount + openReportsCount;
  const groups: Array<NavItemConfig['group']> = ['Utama', 'Operasional', 'Konten & CMS', 'Sistem'];

  const handleNavigate = (key: AdminModuleKey) => {
    onSelectModule(key);
    setDrawerOpen(false);
    setAlertsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F6F8FC] text-[#182338] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-[#E5EAF1] z-30">
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#E5EAF1] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <img src={SITE_CONFIG.appIcon} alt="CK Admin" className="w-8 h-8 rounded-lg shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-extrabold text-[#082B65] truncate">CariKerjaan</p>
              <p className="text-[11px] font-semibold text-[#2563EB] truncate">Admin Console</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {groups.map((grp) => (
            <div key={grp} className="space-y-1">
              <p className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                {grp}
              </p>
              {navItems
                .filter((item) => item.group === grp)
                .map((item) => {
                  const Icon = item.icon;
                  const active = item.key === activeModule;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => handleNavigate(item.key)}
                      className={`w-full min-h-10 px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#082B65] text-white'
                          : 'text-[#334155] hover:bg-[#F6F8FC] hover:text-[#082B65]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5 min-w-0">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {typeof item.badge === 'number' && item.badge > 0 && (
                        <span
                          className={`px-1.5 py-0.5 rounded text-[11px] font-bold tabular-nums ${
                            active ? 'bg-[#2563EB] text-white' : 'bg-[#EFF6FF] text-[#082B65]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-[#E5EAF1] space-y-2.5 shrink-0 bg-[#F8FAFC]">
          <div className="flex items-center gap-2.5">
            {adminIdentity.photoURL ? (
              <img
                src={adminIdentity.photoURL}
                alt={adminIdentity.displayName}
                className="w-9 h-9 rounded-full object-cover border border-[#E5EAF1]"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-[#082B65] text-white text-xs font-bold flex items-center justify-center shrink-0">
                CK
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#182338] truncate">{adminIdentity.displayName}</p>
              <p className="text-[11px] text-[#64748B] truncate">{adminIdentity.email}</p>
            </div>
          </div>

          <PWAInstallButton />

          <button
            type="button"
            onClick={() => onLogout()}
            className="w-full min-h-10 px-3 rounded-lg border border-[#FECACA] bg-white text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] inline-flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar Sesi Admin</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Compact Sticky Top Header (Mobile <= 56px, Desktop <= 64px) */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-[#E5EAF1] safe-pt">
          <div className="h-14 lg:h-16 px-3 sm:px-6 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Buka menu navigasi admin"
                className="lg:hidden min-w-11 min-h-11 rounded-lg flex items-center justify-center text-[#082B65] hover:bg-[#F6F8FC]"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-extrabold text-[#082B65] truncate">
                  {activeItem.label}
                </h1>
                <p className="hidden sm:block text-[11px] text-[#64748B] truncate">
                  {SITE_CONFIG.name} · {adminIdentity.email}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <div className="hidden sm:block">
                <PWAInstallButton compact />
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAlertsOpen((prev) => !prev)}
                  aria-label="Antrian pending admin"
                  className="min-w-11 min-h-11 px-2.5 rounded-lg border border-[#E5EAF1] bg-white text-[#082B65] hover:bg-[#F6F8FC] inline-flex items-center justify-center gap-1.5 relative"
                >
                  {totalAlerts > 0 ? (
                    <BellRing className="w-4 h-4 text-[#2563EB]" />
                  ) : (
                    <Bell className="w-4 h-4" />
                  )}
                  {totalAlerts > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-[#082B65] text-white text-[10px] font-bold tabular-nums">
                      {totalAlerts}
                    </span>
                  )}
                </button>

                {alertsOpen && (
                  <div className="absolute right-0 mt-2 w-72 bg-white border border-[#E5EAF1] rounded-xl shadow-lg p-3 space-y-2 z-40">
                    <div className="flex items-center justify-between border-b border-[#E5EAF1] pb-2">
                      <p className="text-xs font-bold text-[#082B65]">Antrian Tugas Realtime</p>
                      <button
                        type="button"
                        onClick={() => setAlertsOpen(false)}
                        className="text-[#64748B]"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleNavigate('moderation')}
                      className="w-full p-2.5 rounded-lg hover:bg-[#F6F8FC] flex items-center justify-between text-xs"
                    >
                      <span className="font-medium text-[#182338]">Lowongan Menunggu Moderasi</span>
                      <span className="font-bold text-[#082B65] tabular-nums">{pendingJobsCount}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavigate('verification')}
                      className="w-full p-2.5 rounded-lg hover:bg-[#F6F8FC] flex items-center justify-between text-xs"
                    >
                      <span className="font-medium text-[#182338]">Perusahaan Menunggu Verifikasi</span>
                      <span className="font-bold text-[#082B65] tabular-nums">{pendingEmployersCount}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavigate('reports')}
                      className="w-full p-2.5 rounded-lg hover:bg-[#F6F8FC] flex items-center justify-between text-xs"
                    >
                      <span className="font-medium text-[#182338]">Laporan Belum Selesai</span>
                      <span className="font-bold text-[#B91C1C] tabular-nums">{openReportsCount}</span>
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={refreshing}
                onClick={() => onRefresh()}
                aria-label="Segarkan data"
                className="min-w-11 min-h-11 px-3 rounded-lg border border-[#E5EAF1] bg-white text-[#082B65] hover:bg-[#F6F8FC] inline-flex items-center justify-center gap-1.5 text-xs font-semibold disabled:opacity-60"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">{refreshing ? 'Memuat...' : 'Refresh'}</span>
              </button>
            </div>
          </div>
        </header>

        {!isOnline && (
          <div className="bg-[#FEF2F2] border-b border-[#FECACA] px-4 py-2 text-xs font-semibold text-[#B91C1C] flex items-center gap-2">
            <WifiOff className="w-4 h-4 shrink-0" />
            <span>Koneksi internet terputus. Periksa jaringan Anda sebelum menyimpan perubahan.</span>
          </div>
        )}

        {sessionExpired && (
          <div className="bg-[#FFFBEB] border-b border-[#FDE68A] px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-[#92400E]">
            <span className="font-semibold">Sesi autentikasi perlu diperbarui.</span>
            <button
              type="button"
              onClick={() => onReverifySession()}
              className="px-3 py-1.5 rounded-md bg-[#082B65] text-white font-semibold shrink-0"
            >
              Verifikasi Ulang
            </button>
          </div>
        )}

        <main className="flex-1 p-3.5 sm:p-6 pb-24 lg:pb-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Android Mobile Bottom Tab Bar */}
      <nav
        aria-label="Navigasi cepat admin"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#E5EAF1] safe-pb"
      >
        <div className="grid grid-cols-5 h-16">
          {[
            { key: 'dashboard' as AdminModuleKey, label: 'Beranda', icon: LayoutDashboard, badge: 0 },
            {
              key: 'moderation' as AdminModuleKey,
              label: 'Moderasi',
              icon: ShieldCheck,
              badge: pendingJobsCount + pendingEmployersCount,
            },
            { key: 'all_jobs' as AdminModuleKey, label: 'Lowongan', icon: Briefcase, badge: 0 },
            { key: 'reports' as AdminModuleKey, label: 'Laporan', icon: Flag, badge: openReportsCount },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeModule === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleNavigate(tab.key)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold relative ${
                  active ? 'text-[#082B65]' : 'text-[#64748B]'
                }`}
              >
                <div className="relative">
                  <Icon className={`w-5 h-5 ${active ? 'text-[#2563EB]' : ''}`} />
                  {tab.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-4 h-4 px-1 rounded-full bg-[#B91C1C] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                      {tab.badge > 99 ? '99+' : tab.badge}
                    </span>
                  )}
                </div>
                <span className="truncate max-w-full px-1">{tab.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
              drawerOpen ? 'text-[#082B65]' : 'text-[#64748B]'
            }`}
          >
            <Menu className="w-5 h-5" />
            <span>Menu (17)</span>
          </button>
        </div>
      </nav>

      {/* Mobile Full Slide-Over Drawer for All 17 Modules */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#082B65]/40 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative w-[86%] max-w-sm bg-white h-full flex flex-col shadow-2xl z-10">
            <div className="p-4 border-b border-[#E5EAF1] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <img src={SITE_CONFIG.appIcon} alt="CK Admin" className="w-9 h-9 rounded-lg shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-[#082B65] truncate">CariKerjaan Admin</p>
                  <p className="text-[11px] text-[#64748B] truncate">{adminIdentity.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup menu"
                className="min-w-10 min-h-10 rounded-lg border border-[#E5EAF1] flex items-center justify-center text-[#182338]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3.5 space-y-5">
              {groups.map((grp) => (
                <div key={grp} className="space-y-1.5">
                  <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                    {grp}
                  </p>
                  <div className="space-y-1">
                    {navItems
                      .filter((item) => item.group === grp)
                      .map((item) => {
                        const Icon = item.icon;
                        const active = item.key === activeModule;
                        return (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => handleNavigate(item.key)}
                            className={`w-full min-h-11 px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-sm font-semibold ${
                              active
                                ? 'bg-[#082B65] text-white'
                                : 'text-[#182338] hover:bg-[#F6F8FC]'
                            }`}
                          >
                            <span className="inline-flex items-center gap-3 min-w-0">
                              <Icon className="w-4 h-4 shrink-0" />
                              <span className="truncate">{item.label}</span>
                            </span>
                            {typeof item.badge === 'number' && item.badge > 0 && (
                              <span
                                className={`px-2 py-0.5 rounded text-xs font-bold tabular-nums ${
                                  active
                                    ? 'bg-[#2563EB] text-white'
                                    : 'bg-[#EFF6FF] text-[#082B65]'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-[#E5EAF1] bg-[#F8FAFC] space-y-2.5 safe-pb">
              <PWAInstallButton />
              <button
                type="button"
                onClick={() => onLogout()}
                className="w-full min-h-11 px-4 rounded-xl border border-[#FECACA] bg-white text-sm font-semibold text-[#B91C1C] inline-flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Keluar Sesi Admin</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
