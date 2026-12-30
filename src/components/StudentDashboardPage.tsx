import React from 'react';
import type { PublicMentor } from '../types';
import { AvatarCircle } from './LandingPage';
import { StitchBrandMark } from './StitchShell';
import {
  downloadSessionIcs,
  type BookedSession,
  type StudentProfile,
} from './studentSession';
import { formatMentorShortRole, type AppRoute } from './trackUtils';

interface StudentDashboardPageProps {
  studentProfile: StudentProfile;
  bookedSessions: BookedSession[];
  mentors: PublicMentor[];
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  onSelectMentor: (mentor: PublicMentor) => void;
  onSignOut: () => void;
}

export const StudentDashboardPage: React.FC<StudentDashboardPageProps> = ({
  studentProfile,
  bookedSessions,
  mentors,
  onNavigate,
  onSelectMentor,
  onSignOut,
}) => {
  const featured = mentors.slice(0, 2);

  return (
    <div className="bg-[#F5F7FB] text-[#090D12] font-body min-h-screen flex flex-col">
      {/* Shared App Shell Header */}
      <header className="sticky top-0 z-40 apple-toolbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <StitchBrandMark onClick={() => onNavigate('home', 'top')} />
            <nav aria-label="Student workspace navigation" className="hidden lg:flex items-center gap-6">
              <button type="button" onClick={() => onNavigate('student-dashboard')} className="font-label text-label-lg text-brand-blue cursor-pointer">
                My Sessions
              </button>
              <button type="button" onClick={() => onNavigate('directory')} className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary cursor-pointer">
                Directory &amp; Space
              </button>
              <button
                type="button"
                onClick={() => featured[0] && onSelectMentor(featured[0])}
                className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary cursor-pointer"
              >
                Book Mentor
              </button>
              <button type="button" onClick={() => onNavigate('home', 'blueprint')} className="font-label text-label-lg text-light-on-surface-variant hover:text-light-primary cursor-pointer">
                Blueprint
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-blue-tint text-brand-blue font-label text-label-md max-w-[200px] truncate">
              <span className="material-symbols-outlined text-[15px] shrink-0">school</span>
              <span className="truncate">{studentProfile.college || 'Verified Student'}</span>
            </span>
            <button
              type="button"
              onClick={onSignOut}
              className="apple-press inline-flex items-center gap-1 bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface px-3.5 py-1.5 rounded-lg hover:bg-light-surface-container-low font-label text-label-lg cursor-pointer"
            >
              <span>{studentProfile.name}</span>
              <span className="material-symbols-outlined text-[16px] text-light-outline">logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          {/* Welcome Header */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-md text-brand-blue uppercase tracking-wider">
                Student Workspace
              </span>
              <h1 className="font-headline text-headline-lg text-light-primary">
                Welcome back, {studentProfile.name}.
              </h1>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('directory')}
              className="apple-press mc-btn-sheen inline-flex items-center gap-1.5 bg-[#090D12] text-white px-5 py-2.5 rounded-full hover:bg-brand-blue transition-colors font-label text-label-lg cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span>Book New Session</span>
            </button>
          </div>

          {/* Progress Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="mc-card-lift bg-white border border-black/[0.06] rounded-[24px] p-6 flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface-variant">Booked Sessions</span>
              <span className="font-headline text-headline-lg text-light-primary tabular-nums">
                {bookedSessions.length}
              </span>
              <span className="font-body text-body-sm text-brand-blue">
                {bookedSessions[0]
                  ? `Next: ${bookedSessions[0].dateLabel} · ${bookedSessions[0].timeSlot}`
                  : 'Ready to schedule your first 1:1'}
              </span>
            </div>
            <div className="mc-card-lift bg-white border border-black/[0.06] rounded-[24px] p-6 flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface-variant">Selected Tracks</span>
              <span className="font-headline text-headline-lg text-light-primary tabular-nums">
                {studentProfile.tracks.length || 1}
              </span>
              <span className="font-body text-body-sm text-brand-blue truncate">
                {studentProfile.tracks.join(', ') || 'Artificial Intelligence'}
              </span>
            </div>
            <div className="mc-card-lift bg-white border border-black/[0.06] rounded-[24px] p-6 flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface-variant">Onboarding Status</span>
              <span className="font-headline text-headline-lg text-[#090D12]">Verified</span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Instant mentor booking unlocked
              </span>
            </div>
          </div>

          {/* Upcoming Bookings + Portfolio Checklist */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 flex flex-col gap-4">
              <h2 className="font-headline text-headline-md text-light-primary">
                Upcoming Mentorship Sessions
              </h2>

              {bookedSessions.length === 0 ? (
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-8 text-center flex flex-col items-center gap-4">
                  <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-brand-blue-tint text-brand-blue">
                    <span className="material-symbols-outlined text-[24px]">event_available</span>
                  </span>
                  <div className="flex flex-col gap-1 max-w-md">
                    <h3 className="font-headline text-title-lg text-light-primary">
                      No sessions booked yet
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      Your onboarding is complete! Pick any verified mentor from the directory to book your first free 1:1 session.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('directory')}
                    className="apple-press mc-btn-sheen inline-flex items-center gap-2 bg-brand-blue text-white px-5 py-2.5 rounded-xl font-label text-label-lg cursor-pointer"
                  >
                    <span>Browse Mentors &amp; Book</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                </div>
              ) : (
                bookedSessions.map((session) => {
                  const mentorObj = mentors.find((m) => m.id === session.mentorId);
                  return (
                    <article
                      key={session.id}
                      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <AvatarCircle
                          mentor={
                            mentorObj || {
                              id: session.mentorId,
                              name: session.mentorName,
                              role: session.mentorRole,
                              track: session.mentorTrack,
                              trackLabel: session.mentorTrack,
                              initials: session.mentorInitials,
                              highlight: '',
                              bio: '',
                              topics: [],
                              sessionsTaken: 0,
                              color: session.mentorColor,
                              image: session.mentorImage,
                            }
                          }
                          size="w-14 h-14"
                        />
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-title text-title-md text-light-primary">
                              {session.formatLabel}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-brand-blue-tint text-brand-blue font-label text-label-md">
                              {session.status}
                            </span>
                          </div>
                          <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                            with {session.mentorName} · {formatMentorShortRole(session.mentorRole)}
                          </span>
                          <span className="font-mono text-mono-sm text-brand-blue tabular-nums">
                            {session.dateLabel} · {session.timeSlot} ({session.durationMinutes} mins)
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => downloadSessionIcs(session)}
                          className="apple-press inline-flex items-center gap-1 bg-light-surface-container-low border border-light-outline-variant text-light-primary px-3 py-2 rounded-lg hover:bg-light-surface-container font-label text-label-md cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">calendar_add_on</span>
                          <span>.ics</span>
                        </button>
                        {mentorObj && (
                          <button
                            type="button"
                            onClick={() => onSelectMentor(mentorObj)}
                            className="apple-press inline-flex items-center gap-1 bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface px-3.5 py-2 rounded-lg hover:bg-light-surface-container-low font-label text-label-md cursor-pointer"
                          >
                            Book Again
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </div>

            <aside className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-5">
              <h2 className="font-headline text-title-lg text-light-primary">Portfolio Readiness</h2>
              <ul className="flex flex-col gap-3.5">
                <li className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-[18px] text-brand-blue shrink-0">check_circle</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Student onboarding verified ({studentProfile.email})
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className={`material-symbols-outlined text-[18px] shrink-0 ${studentProfile.github ? 'text-brand-blue' : 'text-brand-blue'}`}>
                    {studentProfile.github ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {studentProfile.github
                      ? 'GitHub / portfolio repository linked'
                      : 'Add a GitHub link to get deeper code feedback'}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-[18px] text-brand-blue shrink-0">check_circle</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {studentProfile.college || 'Campus chapter'} membership active
                  </span>
                </li>
              </ul>
              <button
                type="button"
                onClick={() => onNavigate('student-onboarding')}
                className="apple-press inline-flex items-center justify-center gap-1 bg-light-surface-container-low border border-light-outline-variant text-light-primary px-4 py-2 rounded-lg font-label text-label-md hover:bg-light-surface-container cursor-pointer"
              >
                Edit Profile &amp; Tracks
              </button>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
};
