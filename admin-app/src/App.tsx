import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { useAuth } from './hooks/useAuth';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { LoginPage } from './pages/LoginPage';
import { AdminShell } from './components/layout/AdminShell';
import { DashboardModule } from './components/modules/DashboardModule';
import { DirectJobPostModule } from './components/modules/DirectJobPostModule';
import { JobSeekersModule } from './components/modules/JobSeekersModule';
import { EmployersModules } from './components/modules/EmployersModules';
import { JobsManagementModule } from './components/modules/JobsManagementModule';
import { NewsCategoriesModule, NewsCmsModule } from './components/modules/NewsModules';
import { AdsModule } from './components/modules/AdsModule';
import { ReportsModule } from './components/modules/ReportsModule';
import { AnnouncementsModule, ArticlesModule } from './components/modules/EditorialModules';
import { JobCategoriesModule } from './components/modules/JobCategoriesModule';
import {
  LogsModule,
  NotificationsModule,
  SettingsModule,
} from './components/modules/SystemModules';
import {
  fetchAllAdminWorkspaceData,
  subscribeLiveAdminPulse,
  type AdminWorkspaceDataset,
} from './services/adminFirestoreService';
import type { AdminModuleKey, JobPosting } from './types/models';

export default function App() {
  const {
    isAuthorizedAdmin,
    adminIdentity,
    loading: authLoading,
    sessionExpired,
    verifyActiveSession,
    logout,
  } = useAuth();
  const isOnline = useOnlineStatus();

  const [activeModule, setActiveModule] = useState<AdminModuleKey>('dashboard');
  const [editingJob, setEditingJob] = useState<JobPosting | null>(null);
  const [dataset, setDataset] = useState<AdminWorkspaceDataset | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [livePendingJobs, setLivePendingJobs] = useState<number | null>(null);
  const [livePendingEmployers, setLivePendingEmployers] = useState<number | null>(null);
  const [liveOpenReports, setLiveOpenReports] = useState<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const loadWorkspace = useCallback(async () => {
    if (!isAuthorizedAdmin) return;
    setLoadingData(true);
    setDataError(null);
    try {
      const next = await fetchAllAdminWorkspaceData();
      setDataset(next);
    } catch (err) {
      let readable = err instanceof Error ? err.message : 'Gagal memuat data admin.';
      try {
        const parsed = JSON.parse(readable) as { error?: string };
        if (parsed.error) readable = parsed.error;
      } catch {
        // Keep readable fallback
      }
      setDataError(readable);
    } finally {
      setLoadingData(false);
    }
  }, [isAuthorizedAdmin]);

  useEffect(() => {
    if (!isAuthorizedAdmin) {
      setDataset(null);
      return;
    }
    loadWorkspace();

    const unsubscribe = subscribeLiveAdminPulse((pulse) => {
      if (typeof pulse.pendingJobsCount === 'number') {
        setLivePendingJobs(pulse.pendingJobsCount);
      }
      if (typeof pulse.pendingEmployersCount === 'number') {
        setLivePendingEmployers(pulse.pendingEmployersCount);
      }
      if (typeof pulse.openReportsCount === 'number') {
        setLiveOpenReports(pulse.openReportsCount);
      }
      if (pulse.recentLogs) {
        setDataset((prev) => {
          if (!prev) return prev;
          const existingIds = new Set(pulse.recentLogs!.map((l) => l.id));
          const remainder = prev.logs.filter((l) => !existingIds.has(l.id));
          return { ...prev, logs: [...pulse.recentLogs!, ...remainder] };
        });
      }
    });

    return () => unsubscribe();
  }, [isAuthorizedAdmin, loadWorkspace]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F6F8FC] flex items-center justify-center p-6">
        <div className="bg-white border border-[#E5EAF1] rounded-2xl p-6 max-w-sm w-full text-center space-y-3">
          <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] mx-auto flex items-center justify-center">
            <span className="text-xs font-extrabold text-[#082B65]">CK</span>
          </div>
          <p className="text-sm font-bold text-[#082B65]">Memverifikasi Sesi Administrator...</p>
          <p className="text-xs text-[#64748B]">Menghubungkan ke server autentikasi Firebase.</p>
        </div>
      </div>
    );
  }

  if (!isAuthorizedAdmin || !adminIdentity) {
    return <LoginPage />;
  }

  const pendingJobsCount =
    livePendingJobs ?? (dataset ? dataset.jobs.filter((j) => j.status === 'pending').length : 0);
  const pendingEmployersCount =
    livePendingEmployers ??
    (dataset ? dataset.employers.filter((e) => e.verificationStatus === 'pending').length : 0);
  const openReportsCount =
    liveOpenReports ??
    (dataset
      ? dataset.reports.filter((r) => r.status === 'baru' || r.status === 'sedang_diperiksa').length
      : 0);

  return (
    <AdminShell
      activeModule={activeModule}
      onSelectModule={(key) => {
        if (key !== 'post_job') setEditingJob(null);
        setActiveModule(key);
      }}
      adminIdentity={adminIdentity}
      onLogout={logout}
      onRefresh={loadWorkspace}
      refreshing={loadingData}
      isOnline={isOnline}
      sessionExpired={sessionExpired}
      onReverifySession={async () => {
        await verifyActiveSession();
      }}
      pendingJobsCount={pendingJobsCount}
      pendingEmployersCount={pendingEmployersCount}
      openReportsCount={openReportsCount}
    >
      {toast && (
        <div className="mb-4 p-3.5 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] text-xs font-semibold text-[#15803D] flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
          </span>
          <button type="button" onClick={() => setToast(null)} className="text-[#15803D]">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {dataError && (
        <div className="mb-4 p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span>{dataError}</span>
          <button
            type="button"
            onClick={() => loadWorkspace()}
            className="px-3 py-1.5 rounded-lg bg-[#B91C1C] text-white font-semibold shrink-0"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {!dataset ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 rounded-xl border border-[#E5EAF1] bg-white p-4 flex flex-col justify-between"
            >
              <div className="w-8 h-8 rounded-lg bg-[#F1F5F9]" />
              <div className="space-y-1.5">
                <div className="w-16 h-5 rounded bg-[#E2E8F0]" />
                <div className="w-28 h-3 rounded bg-[#F1F5F9]" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {activeModule === 'dashboard' && (
            <DashboardModule data={dataset} onNavigate={setActiveModule} />
          )}

          {activeModule === 'post_job' && (
            <DirectJobPostModule
              key={editingJob?.id || 'new-job'}
              adminUid={adminIdentity.uid}
              adminEmail={adminIdentity.email}
              employers={dataset.employers}
              categories={dataset.categories}
              editingJob={editingJob}
              onCancelEdit={() => {
                setEditingJob(null);
                setActiveModule('all_jobs');
              }}
              onSaved={async (msg) => {
                setEditingJob(null);
                showToast(msg);
                await loadWorkspace();
                setActiveModule('all_jobs');
              }}
            />
          )}

          {activeModule === 'job_seekers' && (
            <JobSeekersModule
              adminUid={adminIdentity.uid}
              adminEmail={adminIdentity.email}
              users={dataset.users}
              onRefresh={loadWorkspace}
              onToast={showToast}
            />
          )}

          {activeModule === 'employers' && (
            <EmployersModules
              mode="employers"
              adminUid={adminIdentity.uid}
              adminEmail={adminIdentity.email}
              employers={dataset.employers}
              onRefresh={loadWorkspace}
              onToast={showToast}
            />
          )}

          {activeModule === 'verification' && (
            <EmployersModules
              mode="verification"
              adminUid={adminIdentity.uid}
              adminEmail={adminIdentity.email}
              employers={dataset.employers}
              onRefresh={loadWorkspace}
              onToast={showToast}
            />
          )}

          {activeModule === 'moderation' && (
            <JobsManagementModule
              mode="moderation"
              adminUid={adminIdentity.uid}
              adminEmail={adminIdentity.email}
              jobs={dataset.jobs}
              onEditJob={(job) => {
                setEditingJob(job);
                setActiveModule('post_job');
              }}
              onRefresh={loadWorkspace}
              onToast={showToast}
            />
          )}

          {activeModule === 'all_jobs' && (
            <JobsManagementModule
              mode="all_jobs"
              adminUid={adminIdentity.uid}
              adminEmail={adminIdentity.email}
              jobs={dataset.jobs}
              onEditJob={(job) => {
                setEditingJob(job);
                setActiveModule('post_job');
              }}
              onRefresh={loadWorkspace}
              onToast={showToast}
            />
          )}

          {activeModule === 'news' && (
            <NewsCmsModule
              adminUid={adminIdentity.uid}
              adminEmail={adminIdentity.email}
              newsList={dataset.newsList}
              newsCategories={dataset.newsCategories}
              onRefresh={loadWorkspace}
              onToast={showToast}
            />
          )}

          {activeModule === 'news_categories' && (
            <NewsCategoriesModule
              adminUid={adminIdentity.uid}
              adminEmail={adminIdentity.email}
              newsCategories={dataset.newsCategories}
              onRefresh={loadWorkspace}
              onToast={showToast}
            />
          )}

          {activeModule === 'ads' && (
            <AdsModule
              adminUid={adminIdentity.uid}
              adminEmail={adminIdentity.email}
              adsList={dataset.ads}
              onRefresh={loadWorkspace}
              onToast={showToast}
            />
          )}

          {activeModule === 'reports' && (
            <ReportsModule
              adminUid={adminIdentity.uid}
              adminEmail={adminIdentity.email}
              reports={dataset.reports}
              onRefresh={loadWorkspace}
              onToast={showToast}
            />
          )}

          {activeModule === 'articles' && (
            <ArticlesModule
              adminUid={adminIdentity.uid}
              adminEmail={adminIdentity.email}
              articles={dataset.articles}
              onRefresh={loadWorkspace}
              onToast={showToast}
            />
          )}

          {activeModule === 'announcements' && (
            <AnnouncementsModule
              adminUid={adminIdentity.uid}
              adminEmail={adminIdentity.email}
              announcements={dataset.announcements}
              onRefresh={loadWorkspace}
              onToast={showToast}
            />
          )}

          {activeModule === 'categories' && (
            <JobCategoriesModule
              adminUid={adminIdentity.uid}
              adminEmail={adminIdentity.email}
              categories={dataset.categories}
              onRefresh={loadWorkspace}
              onToast={showToast}
            />
          )}

          {activeModule === 'notifications' && (
            <NotificationsModule
              adminUid={adminIdentity.uid}
              adminEmail={adminIdentity.email}
              users={dataset.users}
              onRefresh={loadWorkspace}
              onToast={showToast}
            />
          )}

          {activeModule === 'logs' && <LogsModule logs={dataset.logs} />}

          {activeModule === 'settings' && (
            <SettingsModule
              adminUid={adminIdentity.uid}
              adminEmail={adminIdentity.email}
              initialSettings={dataset.settings}
              onRefresh={loadWorkspace}
              onToast={showToast}
            />
          )}
        </>
      )}
    </AdminShell>
  );
}
