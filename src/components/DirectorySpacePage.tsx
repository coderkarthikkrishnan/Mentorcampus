import React, { useMemo, useState } from 'react';
import type { PublicMentor, SiteSettings } from '../types';
import { AvatarCircle } from './LandingPage';
import { OnboardingGateModal } from './OnboardingGateModal';
import { StitchFooter, StitchHeader } from './StitchShell';
import {
  TRACK_FILTERS,
  formatMentorShortRole,
  getTrackBadgeStyle,
  type AppRoute,
} from './trackUtils';

interface DirectorySpacePageProps {
  mentors: PublicMentor[];
  siteSettings: SiteSettings;
  isAdminAuthenticated: boolean;
  onOpenAdminPanel: () => void;
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  onSelectMentor: (mentor: PublicMentor) => void;
  onRequestOnboardingForMentor: (mentor: PublicMentor) => void;
  isStudentOnboarded: boolean;
  studentName?: string | null;
}

export const DirectorySpacePage: React.FC<DirectorySpacePageProps> = ({
  mentors,
  siteSettings,
  isAdminAuthenticated,
  onOpenAdminPanel,
  onNavigate,
  onSelectMentor,
  onRequestOnboardingForMentor,
  isStudentOnboarded,
  studentName,
}) => {
  const [query, setQuery] = useState('');
  const [activeTrack, setActiveTrack] = useState('all');
  const [gateMentor, setGateMentor] = useState<PublicMentor | null>(null);

  const handleBookClick = (mentor: PublicMentor) => {
    if (!isStudentOnboarded) {
      setGateMentor(mentor);
      return;
    }
    onSelectMentor(mentor);
  };

  const filteredMentors = useMemo(() => {
    const q = query.toLowerCase().trim();
    return mentors.filter((m) => {
      const matchesTrack =
        activeTrack === 'all' || m.track.toLowerCase().includes(activeTrack);
      const haystack = `${m.name} ${m.role} ${m.trackLabel} ${m.highlight} ${m.bio} ${(m.topics || []).join(' ')}`.toLowerCase();
      const matchesQuery = !q || haystack.includes(q);
      return matchesTrack && matchesQuery;
    });
  }, [mentors, query, activeTrack]);

  return (
    <div className="bg-light-background text-light-on-background font-body min-h-screen flex flex-col">
      <StitchHeader
        activeRoute="directory"
        onNavigate={onNavigate}
        isAdminAuthenticated={isAdminAuthenticated}
        onOpenAdmin={onOpenAdminPanel}
        bannerEnabled={siteSettings.bannerEnabled}
        bannerText={siteSettings.bannerText}
        studentName={studentName}
      />

      <main className="flex-1 bg-[#F5F7FB]">
        {/* Search Header Banner */}
        <section className="bg-white border-b border-black/[0.06] py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
            {!isStudentOnboarded ? (
              <div className="p-4 rounded-xl bg-brand-blue-tint/55 border border-brand-blue/25 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-brand-blue text-white shrink-0">
                    <span className="material-symbols-outlined text-[18px]">lock</span>
                  </span>
                  <div className="flex flex-col">
                    <span className="font-label text-label-lg text-light-primary">
                      Student onboarding required to book mentor sessions
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      Browse the full staff directory below — complete the 60-second onboarding to unlock instant 1:1 booking.
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('student-onboarding')}
                  className="apple-press min-h-[40px] inline-flex items-center gap-1.5 bg-brand-blue text-white px-4 py-2 rounded-lg font-label text-label-md shrink-0 cursor-pointer"
                >
                  <span>Get Onboarded</span>
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </button>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-brand-blue-tint/70 border border-brand-blue/20 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-brand-blue font-label text-label-md">
                  <span className="material-symbols-outlined material-symbols-filled text-[18px]">verified</span>
                  <span>Onboarded as {studentName} — Instant session booking is unlocked across all mentors.</span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('student-dashboard')}
                  className="font-label text-label-md text-brand-blue hover:underline cursor-pointer"
                >
                  View My Bookings →
                </button>
              </div>
            )}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-col gap-1 max-w-2xl">
                <span className="font-label text-label-md text-brand-blue uppercase tracking-wider">
                  Live Campus Space
                </span>
                <h1 className="font-headline text-headline-lg text-light-primary">
                  Search Mentors &amp; Industry Tracks.
                </h1>
              </div>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                Showing {filteredMentors.length} of {mentors.length} live mentor{mentors.length === 1 ? '' : 's'}
              </span>
            </div>

            {/* Search Input */}
            <div className="relative max-w-2xl">
              <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                search
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by mentor name, company (Ford, Verizon, StartupTN), skill, or topic..."
                className="w-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant pl-10 pr-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none"
              />
            </div>

            {/* Track Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1" role="group" aria-label="Filter by track">
              {TRACK_FILTERS.map((filter) => {
                const active = activeTrack === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveTrack(filter.id)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-full font-label text-label-md whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-light-primary-container text-light-on-primary-container'
                        : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-primary'
                    }`}
                  >
                    {filter.id === 'all' ? `All Tracks (${mentors.length})` : filter.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Results Grid */}
        <section className="py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-12">
            <div className="flex flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-headline text-headline-md text-light-primary">
                    Verified Industry Mentors
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('mentor-onboarding')}
                    className="inline-flex items-center gap-1 text-brand-blue hover:underline font-label text-label-lg cursor-pointer"
                  >
                    <span>Apply as Mentor</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                </div>

                {filteredMentors.length === 0 ? (
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-10 text-center">
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      No mentors match your current filter. Try clearing the search or selecting another track.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                    {filteredMentors.map((mentor) => {
                      const badge = getTrackBadgeStyle(mentor.trackLabel || mentor.track);
                      return (
                        <article
                          key={mentor.id}
                          className="mc-card-lift bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 flex flex-col justify-between gap-5"
                        >
                          <div className="flex flex-col gap-4">
                            <header className="flex items-center gap-3.5">
                              <AvatarCircle mentor={mentor} size="w-14 h-14" />
                              <div className="flex flex-col gap-0.5 min-w-0">
                                <h3 className="font-headline text-title-lg text-light-on-surface truncate">
                                  {mentor.name}
                                </h3>
                                <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                                  {formatMentorShortRole(mentor.role)}
                                </p>
                              </div>
                            </header>
                            <p className="font-body text-body-md text-light-on-surface-variant line-clamp-3">
                              {mentor.highlight || mentor.bio}
                            </p>
                          </div>
                          <footer className="pt-4 border-t border-light-outline-variant flex items-center justify-between gap-2">
                            <span className={`px-2 py-0.5 rounded-full font-label text-label-md truncate ${badge.bg} ${badge.text}`}>
                              {mentor.trackLabel || badge.label}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleBookClick(mentor)}
                              className={`inline-flex items-center gap-1 font-label text-label-lg shrink-0 cursor-pointer ${
                                isStudentOnboarded
                                  ? 'text-brand-blue hover:underline'
                                  : 'text-light-on-surface-variant hover:text-brand-blue'
                              }`}
                            >
                              {!isStudentOnboarded && (
                                <span className="material-symbols-outlined text-[15px]">lock</span>
                              )}
                              <span>{isStudentOnboarded ? 'Book Session' : 'Onboard to Book'}</span>
                              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                            </button>
                          </footer>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
          </div>
        </section>
      </main>

      <StitchFooter onNavigate={onNavigate} />

      <OnboardingGateModal
        open={Boolean(gateMentor)}
        mentor={gateMentor}
        onClose={() => setGateMentor(null)}
        onStartOnboarding={() => {
          const target = gateMentor;
          setGateMentor(null);
          if (target) {
            onRequestOnboardingForMentor(target);
          } else {
            onNavigate('student-onboarding');
          }
        }}
        onSignIn={() => {
          setGateMentor(null);
          onNavigate('signin');
        }}
      />
    </div>
  );
};
