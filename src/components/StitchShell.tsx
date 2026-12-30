import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { AppRoute } from './trackUtils';

interface StitchHeaderProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  isAdminAuthenticated?: boolean;
  onOpenAdmin?: () => void;
  bannerText?: string;
  bannerEnabled?: boolean;
  studentName?: string | null;
}

interface NavItem {
  id: string;
  label: string;
  route: AppRoute;
  sectionId?: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', route: 'home', sectionId: 'top' },
  { id: 'about', label: 'About', route: 'home', sectionId: 'about' },
  { id: 'blueprint', label: 'How it works', route: 'home', sectionId: 'blueprint' },
  { id: 'directory', label: 'Directory', route: 'directory' },
  { id: 'benefits', label: 'Benefits', route: 'home', sectionId: 'benefits' },
  { id: 'join', label: 'Chapters', route: 'home', sectionId: 'join' },
];

export const StitchBrandMark: React.FC<{ onClick?: () => void }> = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex items-center gap-2 text-[#090D12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue rounded-lg cursor-pointer group shrink-0"
  >
    <img
      src="/Mentor Campus Handshake Logo.png"
      alt="MentorCampus logo"
      className="h-8 w-auto object-contain shrink-0 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3"
    />
    <span className="font-headline text-[18px] sm:text-[19px] text-[#090D12] tracking-tight leading-none font-bold">
      Mentor<span className="text-brand-blue">Campus</span>
    </span>
  </button>
);

export const StitchHeader: React.FC<StitchHeaderProps> = ({
  activeRoute,
  onNavigate,
  isAdminAuthenticated = false,
  onOpenAdmin,
  bannerText,
  bannerEnabled = false,
  studentName,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>(activeRoute === 'directory' ? 'directory' : 'home');

  const navContainerRef = useRef<HTMLElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0,
  });

  // Track scrolled state for floating glass capsule morph
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll-spy active section on home route
  useEffect(() => {
    if (activeRoute !== 'home') {
      setActiveId(activeRoute === 'directory' ? 'directory' : '');
      return;
    }

    const sectionIds = ['top', 'about', 'blueprint', 'benefits', 'join'];
    const handleScrollSpy = () => {
      const y = window.scrollY + 180;
      let current = 'home';
      for (const sid of sectionIds) {
        const el = document.getElementById(sid);
        if (el && el.offsetTop <= y) {
          current = sid === 'top' ? 'home' : sid;
        }
      }
      setActiveId(current);
    };

    handleScrollSpy();
    window.addEventListener('scroll', handleScrollSpy, { passive: true });
    return () => window.removeEventListener('scroll', handleScrollSpy);
  }, [activeRoute]);

  // Measure & smoothly slide active pill indicator
  useLayoutEffect(() => {
    const updateIndicator = () => {
      const container = navContainerRef.current;
      const btn = btnRefs.current[activeId];
      if (!container || !btn) {
        setIndicator((prev) => ({ ...prev, opacity: 0 }));
        return;
      }
      const cRect = container.getBoundingClientRect();
      const bRect = btn.getBoundingClientRect();
      setIndicator({
        left: bRect.left - cRect.left,
        width: bRect.width,
        opacity: 1,
      });
    };

    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [activeId, scrolled]);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  const handleNav = (item: NavItem) => {
    setMobileMenuOpen(false);
    setActiveId(item.id);
    if (item.route === 'home' && activeRoute === 'home' && item.sectionId) {
      if (item.sectionId === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById(item.sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    onNavigate(item.route, item.sectionId);
  };

  return (
    <>
      {bannerEnabled && bannerText && (
        <div className="bg-[#090D12] text-white px-4 py-2 text-center text-body-sm font-medium">
          <span>{bannerText}</span>
        </div>
      )}

      <header className="sticky top-0 z-40 w-full h-[72px] flex items-center px-3 sm:px-6 transition-colors duration-300">
        <div
          className={`relative w-full mx-auto flex items-center justify-between gap-4 rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            scrolled
              ? 'max-w-[1220px] h-[58px] px-4 sm:px-5 mc-liquid-bar'
              : 'max-w-[1400px] h-[64px] px-3 sm:px-5 mc-liquid-bar-top'
          }`}
        >
          {/* Left: Official Logo */}
          <StitchBrandMark
            onClick={() => handleNav(NAV_ITEMS[0])}
          />

          {/* Center: Clean Floating Links on Single Fluid Glass Layer */}
          <nav
            ref={navContainerRef}
            aria-label="Primary navigation"
            className="hidden lg:flex items-center relative p-1 lg:absolute lg:left-1/2 lg:-translate-x-1/2"
          >
            {/* Sliding Refractive Liquid Glass Lens */}
            <span
              aria-hidden="true"
              className="mc-liquid-pill pointer-events-none absolute top-1 bottom-1 left-0 rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: `translateX(${indicator.left}px)`,
                width: `${indicator.width}px`,
                opacity: indicator.opacity,
              }}
            />

            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    btnRefs.current[item.id] = el;
                  }}
                  type="button"
                  onClick={() => handleNav(item)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative z-10 px-3.5 py-1.5 rounded-full font-label text-[13px] whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? item.id === 'directory'
                        ? 'text-brand-blue'
                        : 'text-[#090D12]'
                      : 'text-light-on-surface-variant hover:text-[#090D12]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right: Auth / Role Pill CTA (Hides Log in & Join Free when signed in) */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {isAdminAuthenticated && onOpenAdmin ? (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="apple-press inline-flex items-center gap-1.5 bg-[#090D12] text-white px-4 py-2 rounded-full font-label text-[13px] hover:bg-brand-blue transition-colors cursor-pointer whitespace-nowrap shadow-[0_8px_20px_-8px_rgba(9,13,18,0.4)]"
              >
                <span className="material-symbols-outlined text-[15px] text-[#60A5FA]" aria-hidden="true">admin_panel_settings</span>
                <span>Admin</span>
              </button>
            ) : studentName ? (
              <button
                type="button"
                onClick={() => onNavigate('student-dashboard')}
                className="apple-press inline-flex items-center gap-1.5 bg-[#090D12] text-white px-4 py-2 rounded-full font-label text-[13px] hover:bg-brand-blue transition-colors cursor-pointer whitespace-nowrap shadow-[0_8px_20px_-8px_rgba(9,13,18,0.4)]"
              >
                <span className="material-symbols-outlined text-[15px] text-[#60A5FA]" aria-hidden="true">school</span>
                <span>Student</span>
                <span className="hidden sm:inline text-white/60 max-w-[90px] truncate">· {studentName}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('signin')}
                  className="hidden sm:inline-flex font-label text-[13px] text-[#090D12] hover:text-brand-blue px-3 py-1.5 rounded-full hover:bg-black/[0.04] transition-colors cursor-pointer"
                >
                  Log in
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('student-onboarding')}
                  className="apple-press mc-btn-sheen inline-flex items-center justify-center gap-1.5 bg-[#090D12] text-white px-4 sm:px-5 py-2 rounded-full font-label text-[13px] hover:bg-brand-blue transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Join Free</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-black/[0.08] bg-white text-[#090D12] hover:bg-black/[0.04] cursor-pointer transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Floating Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50" role="dialog" aria-modal="true">
            <div
              className="fixed inset-0 bg-black/25 backdrop-blur-sm animate-fade-in"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="fixed top-4 right-4 left-4 rounded-[24px] bg-white/95 backdrop-blur-2xl border border-black/10 shadow-[0_24px_60px_-12px_rgba(9,13,18,0.3)] p-4 flex flex-col gap-1 animate-fade-in">
              <div className="flex items-center justify-between px-2 pb-3 mb-1 border-b border-black/[0.06]">
                <StitchBrandMark onClick={() => handleNav(NAV_ITEMS[0])} />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="w-9 h-9 rounded-full bg-black/[0.05] inline-flex items-center justify-center text-[#090D12] cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>

              {NAV_ITEMS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item)}
                    className={`min-h-[44px] flex items-center justify-between px-3.5 py-2.5 rounded-xl font-label text-label-lg cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-brand-blue-tint text-brand-blue'
                        : 'text-[#090D12] hover:bg-black/[0.04]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && <span className="w-1.5 h-1.5 rounded-full bg-brand-blue" />}
                  </button>
                );
              })}

              <div className="my-2 border-t border-black/[0.06]" />
              {isAdminAuthenticated && onOpenAdmin ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAdmin();
                  }}
                  className="min-h-[44px] rounded-full bg-[#090D12] font-label text-label-md text-white inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px] text-[#60A5FA]" aria-hidden="true">admin_panel_settings</span>
                  <span>Admin Console</span>
                </button>
              ) : studentName ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate('student-dashboard');
                  }}
                  className="min-h-[44px] rounded-full bg-[#090D12] font-label text-label-md text-white inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px] text-[#60A5FA]" aria-hidden="true">school</span>
                  <span>Student · {studentName}</span>
                </button>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onNavigate('signin');
                      }}
                      className="min-h-[44px] rounded-full border border-black/[0.1] bg-white font-label text-label-md text-[#090D12] cursor-pointer"
                    >
                      Log in
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onNavigate('student-onboarding');
                      }}
                      className="min-h-[44px] rounded-full bg-brand-blue font-label text-label-md text-white cursor-pointer"
                    >
                      Join Free
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigate('mentor-onboarding');
                    }}
                    className="min-h-[42px] mt-1 rounded-full bg-[#090D12] font-label text-label-md text-white cursor-pointer"
                  >
                    Apply as Mentor
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
};

export const StitchFooter: React.FC<{ onNavigate: (route: AppRoute, sectionId?: string) => void }> = ({ onNavigate }) => (
  <footer className="bg-white border-t border-light-outline-variant/60 py-10">
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col md:flex-row items-center justify-between gap-6">
      <div className="flex items-center gap-2.5">
        <img
          src="/Mentor Campus Handshake Logo.png"
          alt="MentorCampus logo"
          className="h-7 w-auto object-contain shrink-0"
        />
        <span className="font-body text-body-sm text-light-on-surface-variant">
          © 2026 MentorCampus
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8">
        <button type="button" onClick={() => onNavigate('home', 'about')} className="font-body text-body-sm text-[#090D12]/80 hover:text-brand-blue transition-colors cursor-pointer">
          About
        </button>
        <button type="button" onClick={() => onNavigate('home', 'blueprint')} className="font-body text-body-sm text-[#090D12]/80 hover:text-brand-blue transition-colors cursor-pointer">
          Blueprint
        </button>
        <button type="button" onClick={() => onNavigate('directory')} className="font-body text-body-sm text-[#090D12]/80 hover:text-brand-blue transition-colors cursor-pointer">
          Directory
        </button>
        <button type="button" onClick={() => onNavigate('student-onboarding')} className="font-body text-body-sm text-[#090D12]/80 hover:text-brand-blue transition-colors cursor-pointer">
          Student Join
        </button>
        <button type="button" onClick={() => onNavigate('mentor-onboarding')} className="font-body text-body-sm text-[#090D12]/80 hover:text-brand-blue transition-colors cursor-pointer">
          Mentor Join
        </button>
        <button type="button" onClick={() => onNavigate('signin')} className="font-body text-body-sm text-[#090D12]/80 hover:text-brand-blue transition-colors cursor-pointer">
          Log in
        </button>
      </div>
    </div>
  </footer>
);
