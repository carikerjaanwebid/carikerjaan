import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { SsrDataProvider, type SsrRouteData } from './ssr/SsrDataContext';
import { AuthProvider } from './hooks/useAuth';
import { ThemeProvider } from './hooks/useTheme';
import { LocationProvider } from './hooks/useUserLocation';
import {
  AdProvider,
  HeaderAdIdentityBar,
  TopScrollDisplayAd,
} from './components/common/AdManager';
import { ButtonBurstEffects } from './components/common/ButtonBurstEffects';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { Footer } from './components/common/Footer';
import { Header } from './components/common/Header';
import { HomePage } from './pages/HomePage';
import { JobsPage } from './pages/JobsPage';
import { JobDetailPage } from './pages/JobDetailPage';
import { LocationPage } from './pages/LocationPage';
import { CategoriesPage, CategoryDetailPage } from './pages/CategoriesPage';
import { CompaniesPage, CompanyDetailPage } from './pages/CompaniesPage';
import { ArticleDetailPage, ArticlesPage } from './pages/ArticlesPage';
import { CariKabarDetailPage, CariKabarPage } from './pages/CariKabarPage';
import { CariAiPage } from './pages/CariAiPage';
import { CariCvPage } from './pages/CariCvPage';
import { CariShopDetailPage } from './pages/CariShopDetailPage';
import { CariShopPage } from './pages/CariShopPage';
import { AnnouncementDetailPage, AnnouncementsPage } from './pages/AnnouncementsPage';
import { ReportPage } from './pages/ReportPage';
import { FounderPage } from './pages/FounderPage';
import {
  AboutPage,
  ContactPage,
  DisclaimerPage,
  NotFoundPage,
  PrivacyPolicyPage,
  ReportingPolicyPage,
  TermsPage,
} from './pages/StaticAndLegalPages';
import {
  EmployerOnboardingPage,
  JobSeekerOnboardingPage,
  LoginPage,
  RegisterPage,
} from './pages/AuthPages';
import { JobSeekerDashboard } from './pages/JobSeekerDashboard';
import { EmployerDashboard } from './pages/EmployerDashboard';
import { AdminPortalPage } from './pages/AdminPortalPage';

const Lorong3DPage = lazy(() => import('./pages/Lorong3DPage'));

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname]);

  return null;
}

function LayoutChromeWrapper() {
  const { pathname } = useLocation();
  const isCariAiRoute = pathname === '/cariai' || pathname === '/cariai/';
  const isLorong3dRoute = pathname === '/lorong-3d' || pathname === '/lorong-3d/';

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0B1220] text-[#182338] dark:text-[#F1F5F9] transition-colors">
      {!isLorong3dRoute && (
        <div className={isCariAiRoute ? 'hidden md:block' : ''}>
          <TopScrollDisplayAd />
          <Header />
          <HeaderAdIdentityBar />
        </div>
      )}
      <div className="flex-1 flex flex-col">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/beranda" element={<HomePage />} />
          <Route path="/lowongan" element={<JobsPage />} />
          <Route path="/lokasi/:slug" element={<LocationPage />} />
          <Route path="/lowongan/lokasi/:slug" element={<JobsPage />} />
          <Route path="/lowongan/:slug" element={<JobDetailPage />} />
          <Route path="/kategori" element={<CategoriesPage />} />
          <Route path="/kategori/:slug" element={<CategoryDetailPage />} />
          <Route path="/perusahaan" element={<CompaniesPage />} />
          <Route path="/perusahaan/:slug" element={<CompanyDetailPage />} />
          <Route path="/carikabar" element={<CariKabarPage />} />
          <Route path="/carikabar/:slug" element={<CariKabarDetailPage />} />
          <Route path="/cariai" element={<CariAiPage />} />
          <Route path="/caricv" element={<CariCvPage />} />
          <Route
            path="/lorong-3d"
            element={
              <Suspense
                fallback={
                  <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#EFF4F9] px-6 text-center">
                    <div className="w-12 h-12 rounded-full border-4 border-[#DBEAFE] border-t-[#1D4ED8] animate-spin mb-4" />
                    <p className="text-base font-extrabold text-[#0F172A]">
                      Memuat Lorong Loker 3D...
                    </p>
                  </div>
                }
              >
                <Lorong3DPage />
              </Suspense>
            }
          />
          <Route path="/carishop" element={<CariShopPage />} />
          <Route path="/carishop/:slug" element={<CariShopDetailPage />} />
          <Route path="/artikel" element={<ArticlesPage />} />
          <Route path="/artikel/:slug" element={<ArticleDetailPage />} />
          <Route path="/pengumuman" element={<AnnouncementsPage />} />
          <Route path="/pengumuman/:slug" element={<AnnouncementDetailPage />} />
          <Route path="/laporan" element={<ReportPage />} />
          <Route path="/tentang-kami" element={<AboutPage />} />
          <Route path="/founder" element={<FounderPage />} />
          <Route path="/kontak" element={<ContactPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms-and-conditions" element={<TermsPage />} />
          <Route path="/disclaimer" element={<DisclaimerPage />} />
          <Route path="/kebijakan-pelaporan" element={<ReportingPolicyPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/daftar" element={<RegisterPage />} />
          <Route path="/onboarding/pencari-kerja" element={<JobSeekerOnboardingPage />} />
          <Route path="/onboarding/penerbit" element={<EmployerOnboardingPage />} />
          <Route path="/dashboard/pencari-kerja" element={<JobSeekerDashboard />} />
          <Route path="/dashboard/penerbit" element={<EmployerDashboard />} />
          <Route path="/admin" element={<AdminPortalPage />} />
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
      {!isLorong3dRoute && (
        <div className={isCariAiRoute ? 'hidden md:block' : ''}>
          <Footer />
        </div>
      )}
    </div>
  );
}

export function AppShell({ initialSsrData }: { initialSsrData?: SsrRouteData | null } = {}) {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <SsrDataProvider initialData={initialSsrData}>
            <LocationProvider>
              <AdProvider>
                <ScrollToTop />
                <ButtonBurstEffects />
                <LayoutChromeWrapper />
              </AdProvider>
            </LocationProvider>
          </SsrDataProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default AppShell;
