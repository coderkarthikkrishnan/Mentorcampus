import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { api } from './api';
import { LandingPage } from './components/LandingPage';

// Code-split secondary routes so initial load only downloads the Landing Page
const AdminPanel = lazy(() =>
  import('./components/AdminPanel').then((m) => ({ default: m.AdminPanel }))
);
const DirectorySpacePage = lazy(() =>
  import('./components/DirectorySpacePage').then((m) => ({ default: m.DirectorySpacePage }))
);
const MentorOnboardingPage = lazy(() =>
  import('./components/MentorOnboardingPage').then((m) => ({ default: m.MentorOnboardingPage }))
);
const MentorProfilePage = lazy(() =>
  import('./components/MentorProfilePage').then((m) => ({ default: m.MentorProfilePage }))
);
const SignInPage = lazy(() =>
  import('./components/SignInPage').then((m) => ({ default: m.SignInPage }))
);
const StudentDashboardPage = lazy(() =>
  import('./components/StudentDashboardPage').then((m) => ({ default: m.StudentDashboardPage }))
);
const StudentOnboardingPage = lazy(() =>
  import('./components/StudentOnboardingPage').then((m) => ({ default: m.StudentOnboardingPage }))
);

function RouteFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-light-background">
      <div className="w-7 h-7 border-[3px] border-brand-blue border-t-transparent rounded-full animate-spin" />
    </div>
  );
}
import {
  clearStudentProfile,
  loadBookedSessions,
  loadStudentProfile,
  saveBookedSessions,
  saveStudentProfile,
  type BookedSession,
  type StudentProfile,
} from './components/studentSession';
import type { AppRoute } from './components/trackUtils';
import type {
  AdminDashboardPayload,
  AdminUser,
  PublicBootstrap,
  PublicMentor,
} from './types';

const ROUTE_TITLES: Record<AppRoute, string> = {
  home: 'MentorCampus — Connect Students with 500+ Industry Mentors & Campus Chapters',
  directory: 'Mentor Directory & Campus Space — MentorCampus',
  'mentor-profile': 'Mentor Profile & Booking — MentorCampus',
  'student-onboarding': 'Student Onboarding — MentorCampus',
  'mentor-onboarding': 'Mentor Onboarding — MentorCampus',
  signin: 'Sign In — MentorCampus',
  'student-dashboard': 'Student Dashboard — MentorCampus',
  admin: 'Admin Control Center — MentorCampus',
};

function parseHash(): { route: AppRoute; param: string | null } {
  const cleaned = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  const [rawRoute, rawParam] = cleaned.split('/');
  const routeKey = (rawRoute || 'home').toLowerCase();
  const valid: AppRoute[] = [
    'home',
    'directory',
    'mentor-profile',
    'student-onboarding',
    'mentor-onboarding',
    'signin',
    'student-dashboard',
    'admin',
  ];
  return {
    route: valid.includes(routeKey as AppRoute) ? (routeKey as AppRoute) : 'home',
    param: rawParam ? decodeURIComponent(rawParam) : null,
  };
}

export default function App() {
  const [publicData, setPublicData] = useState<PublicBootstrap | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [currentAdmin, setCurrentAdmin] = useState<AdminUser | null>(null);
  const [adminData, setAdminData] = useState<AdminDashboardPayload | null>(null);

  const initialHash = parseHash();
  const [activeRoute, setActiveRoute] = useState<AppRoute>(initialHash.route);
  const [routeMentorId, setRouteMentorId] = useState<string | null>(initialHash.param);
  const [selectedMentor, setSelectedMentor] = useState<PublicMentor | null>(null);

  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(() => loadStudentProfile());
  const [bookedSessions, setBookedSessions] = useState<BookedSession[]>(() => loadBookedSessions());
  const [pendingMentor, setPendingMentor] = useState<PublicMentor | null>(null);

  const isAdminRef = useRef(false);
  const activeRouteRef = useRef<AppRoute>(activeRoute);
  isAdminRef.current = Boolean(currentAdmin);
  activeRouteRef.current = activeRoute;

  const loadPublicData = useCallback(async () => {
    const data = await api.getPublicBootstrap();
    setPublicData(data);
  }, []);

  const loadAdminData = useCallback(async () => {
    const data = await api.getDashboard();
    setAdminData(data);
  }, []);

  // Realtime SSE subscription + window-focus re-sync
  useEffect(() => {
    let source: EventSource | null = null;
    let connected = false;

    const refresh = (scope: 'public' | 'admin' | 'all') => {
      if (scope === 'public' || scope === 'all') {
        loadPublicData().catch(() => undefined);
      }
      if ((scope === 'admin' || scope === 'all') && isAdminRef.current && activeRouteRef.current === 'admin') {
        loadAdminData().catch(() => undefined);
      }
    };

    try {
      source = new EventSource('/api/public/events');
      source.addEventListener('connected', () => {
        connected = true;
      });
      source.addEventListener('update', (ev) => {
        try {
          const msg = JSON.parse((ev as MessageEvent).data) as { scope?: 'public' | 'admin' | 'all' };
          refresh(msg.scope || 'all');
        } catch {
          refresh('all');
        }
      });
      source.onerror = () => {
        connected = false;
      };
    } catch {
      connected = false;
    }

    const onFocus = () => refresh('all');
    window.addEventListener('focus', onFocus);

    // Gentle fallback poll only while SSE is disconnected
    const fallbackTimer = window.setInterval(() => {
      if (!connected) refresh('all');
    }, 30000);

    return () => {
      source?.close();
      window.removeEventListener('focus', onFocus);
      window.clearInterval(fallbackTimer);
    };
  }, [loadPublicData, loadAdminData]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [pub, auth] = await Promise.all([
          api.getPublicBootstrap(),
          api.me().catch(() => ({ authenticated: false, admin: null })),
        ]);
        if (!active) return;
        setPublicData(pub);
        if (auth.authenticated && auth.admin) {
          setCurrentAdmin(auth.admin);
          if (parseHash().route === 'admin') {
            const dash = await api.getDashboard().catch(() => null);
            if (active && dash) setAdminData(dash);
          }
        }
      } catch (err) {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Unable to reach MentorCampus API.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const parsed = parseHash();
      setActiveRoute(parsed.route);
      setRouteMentorId(parsed.param);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (activeRoute === 'mentor-profile' && selectedMentor) {
      document.title = `${selectedMentor.name} — MentorCampus`;
    } else {
      document.title = ROUTE_TITLES[activeRoute] || ROUTE_TITLES.home;
    }
  }, [activeRoute, selectedMentor]);

  useEffect(() => {
    if (!publicData || activeRoute !== 'mentor-profile' || !routeMentorId) return;
    const match = publicData.mentors.find((m) => m.id === routeMentorId);
    if (match) setSelectedMentor(match);
  }, [publicData, activeRoute, routeMentorId]);

  const handleNavigate = (route: AppRoute, sectionId?: string) => {
    setActiveRoute(route);
    setRouteMentorId(null);
    window.location.hash = route === 'home' ? '' : `#/${route}`;
    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleSelectMentor = (mentor: PublicMentor) => {
    setSelectedMentor(mentor);
    setRouteMentorId(mentor.id);
    setActiveRoute('mentor-profile');
    window.location.hash = `#/mentor-profile/${encodeURIComponent(mentor.id)}`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleRequestOnboardingForMentor = (mentor: PublicMentor) => {
    setPendingMentor(mentor);
    setActiveRoute('student-onboarding');
    window.location.hash = '#/student-onboarding';
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleStudentOnboardingComplete = (_profile: StudentProfile) => {
    // Keep student pending until MentorCampus verifies & issues login credentials
    setPendingMentor(null);
  };

  const handleStudentSignIn = (profile: StudentProfile) => {
    setStudentProfile(profile);
    saveStudentProfile(profile);
    if (pendingMentor) {
      const target = pendingMentor;
      setPendingMentor(null);
      handleSelectMentor(target);
      return;
    }
    handleNavigate('student-dashboard');
  };

  const handleStudentSignOut = () => {
    clearStudentProfile();
    setStudentProfile(null);
    setPendingMentor(null);
    handleNavigate('home', 'top');
  };

  const handleSessionBooked = (session: BookedSession) => {
    setBookedSessions((prev) => {
      const next = [session, ...prev];
      saveBookedSessions(next);
      return next;
    });
  };

  const handleOpenAdminPanel = async () => {
    try {
      await loadAdminData();
      setActiveRoute('admin');
      window.location.hash = '#/admin';
      window.scrollTo({ top: 0, behavior: 'auto' });
    } catch {
      setCurrentAdmin(null);
      setAdminData(null);
      setActiveRoute('signin');
      window.location.hash = '#/signin';
    }
  };

  const handleAdminLoginSuccess = async () => {
    const auth = await api.me();
    if (auth.authenticated && auth.admin) {
      setCurrentAdmin(auth.admin);
      await loadAdminData();
      setActiveRoute('admin');
      window.location.hash = '#/admin';
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } finally {
      setCurrentAdmin(null);
      setAdminData(null);
      setActiveRoute('home');
      window.location.hash = '';
      await loadPublicData().catch(() => undefined);
    }
  };

  const handleExitToSite = async () => {
    await loadPublicData().catch(() => undefined);
    setActiveRoute('home');
    window.location.hash = '';
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-background">
        <div className="w-8 h-8 border-[3px] border-brand-blue border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (loadError || !publicData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-surface-container-low p-6">
        <div className="bg-light-surface-container-lowest rounded-lg p-8 max-w-md w-full border border-light-outline-variant shadow-sm text-center space-y-4">
          <h1 className="font-headline text-title-lg text-light-primary">
            Unable to connect to MentorCampus API
          </h1>
          <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
            {loadError || 'Make sure the backend server is running with npm run dev or npm start.'}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2.5 rounded bg-light-primary-container hover:bg-light-primary text-white font-label text-label-lg cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (activeRoute === 'admin') {
    if (currentAdmin && adminData) {
      return (
        <Suspense fallback={<RouteFallback />}>
          <AdminPanel
            data={adminData}
            setData={setAdminData}
            currentAdmin={currentAdmin}
            onSyncPublic={loadPublicData}
            onExitToSite={handleExitToSite}
            onLogout={handleLogout}
          />
        </Suspense>
      );
    }
    return (
      <Suspense fallback={<RouteFallback />}>
        <SignInPage
          onNavigate={handleNavigate}
          onAdminLoginSuccess={handleAdminLoginSuccess}
          onStudentSignIn={handleStudentSignIn}
          mentors={publicData.mentors}
        />
      </Suspense>
    );
  }

  if (activeRoute === 'directory') {
    return (
      <Suspense fallback={<RouteFallback />}>
        <DirectorySpacePage
          mentors={publicData.mentors}
          siteSettings={publicData.siteSettings}
          isAdminAuthenticated={Boolean(currentAdmin)}
          onOpenAdminPanel={handleOpenAdminPanel}
          onNavigate={handleNavigate}
          onSelectMentor={handleSelectMentor}
          onRequestOnboardingForMentor={handleRequestOnboardingForMentor}
          isStudentOnboarded={Boolean(studentProfile)}
          studentName={studentProfile?.name || null}
        />
      </Suspense>
    );
  }

  if (activeRoute === 'mentor-profile') {
    const mentor =
      (routeMentorId && publicData.mentors.find((m) => m.id === routeMentorId)) ||
      selectedMentor ||
      publicData.mentors[0];
    if (mentor) {
      return (
        <Suspense fallback={<RouteFallback />}>
          <MentorProfilePage
            mentor={mentor}
            siteSettings={publicData.siteSettings}
            isAdminAuthenticated={Boolean(currentAdmin)}
            onOpenAdminPanel={handleOpenAdminPanel}
            onNavigate={handleNavigate}
            onRequestOnboardingForMentor={handleRequestOnboardingForMentor}
            studentProfile={studentProfile}
            onSessionBooked={handleSessionBooked}
          />
        </Suspense>
      );
    }
  }

  if (activeRoute === 'student-onboarding') {
    return (
      <Suspense fallback={<RouteFallback />}>
        <StudentOnboardingPage
          onNavigate={handleNavigate}
          onComplete={handleStudentOnboardingComplete}
          pendingMentor={pendingMentor}
        />
      </Suspense>
    );
  }

  if (activeRoute === 'mentor-onboarding') {
    return (
      <Suspense fallback={<RouteFallback />}>
        <MentorOnboardingPage onNavigate={handleNavigate} />
      </Suspense>
    );
  }

  if (activeRoute === 'signin') {
    return (
      <Suspense fallback={<RouteFallback />}>
        <SignInPage
          onNavigate={handleNavigate}
          onAdminLoginSuccess={handleAdminLoginSuccess}
          onStudentSignIn={handleStudentSignIn}
          mentors={publicData.mentors}
        />
      </Suspense>
    );
  }

  if (activeRoute === 'student-dashboard') {
    if (!studentProfile) {
      return (
        <Suspense fallback={<RouteFallback />}>
          <StudentOnboardingPage
            onNavigate={handleNavigate}
            onComplete={handleStudentOnboardingComplete}
            pendingMentor={pendingMentor}
          />
        </Suspense>
      );
    }
    return (
      <Suspense fallback={<RouteFallback />}>
        <StudentDashboardPage
          studentProfile={studentProfile}
          bookedSessions={bookedSessions}
          mentors={publicData.mentors}
          onNavigate={handleNavigate}
          onSelectMentor={handleSelectMentor}
          onSignOut={handleStudentSignOut}
        />
      </Suspense>
    );
  }

  return (
    <LandingPage
      mentors={publicData.mentors}
      sessionFormats={publicData.sessionFormats}
      testimonials={publicData.testimonials}
      siteSettings={publicData.siteSettings}
      isAdminAuthenticated={Boolean(currentAdmin)}
      onOpenAdminPanel={handleOpenAdminPanel}
      onNavigate={handleNavigate}
      onSelectMentor={handleSelectMentor}
      studentName={studentProfile?.name || null}
    />
  );
}
