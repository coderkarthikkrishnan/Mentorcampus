import React, { useEffect, useState } from 'react';
import { api } from '../api';
import type { PublicMentor, SiteSettings } from '../types';
import { AppleSelect } from './AppleSelect';
import { AvatarCircle } from './LandingPage';
import { StitchFooter, StitchHeader } from './StitchShell';
import {
  downloadSessionIcs,
  type BookedSession,
  type StudentProfile,
} from './studentSession';
import { formatMentorShortRole, getTrackBadgeStyle, type AppRoute } from './trackUtils';

interface MentorProfilePageProps {
  mentor: PublicMentor;
  siteSettings: SiteSettings;
  isAdminAuthenticated: boolean;
  onOpenAdminPanel: () => void;
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  onRequestOnboardingForMentor: (mentor: PublicMentor) => void;
  studentProfile: StudentProfile | null;
  onSessionBooked: (session: BookedSession) => void;
}

const DATES = [
  { id: 'thu-jan-8', label: 'Thu, Jan 8', day: 'Afternoon' },
  { id: 'sat-jan-10', label: 'Sat, Jan 10', day: 'Weekend' },
  { id: 'tue-jan-13', label: 'Tue, Jan 13', day: 'Evening' },
  { id: 'thu-jan-15', label: 'Thu, Jan 15', day: 'Flexible' },
];

const TIME_SLOTS = ['10:30 AM IST', '04:00 PM IST', '06:30 PM IST', '08:00 PM IST'];

const FORMAT_META: Record<
  'diagnostic' | 'interview' | 'roundtable',
  { label: string; duration: number; desc: string; icon: string; iconBg: string }
> = {
  diagnostic: {
    label: '1:1 Architecture Diagnostic',
    duration: 45,
    desc: 'Live teardown of your project repo, bottlenecks, and system design diagram with actionable next steps.',
    icon: 'architecture',
    iconBg: 'bg-brand-blue-tint text-brand-blue',
  },
  interview: {
    label: 'Career & Interview Prep',
    duration: 60,
    desc: 'Mock technical bar calibration, resume positioning for enterprise teams, and referral readiness feedback.',
    icon: 'co_present',
    iconBg: 'bg-[#090D12]/[0.06] text-[#090D12]',
  },
  roundtable: {
    label: 'Campus Chapter Roundtable',
    duration: 90,
    desc: 'Interactive Q&A and hackathon problem-statement clinic for up to 35 students in a verified college chapter.',
    icon: 'groups',
    iconBg: 'bg-brand-blue-tint text-brand-blue',
  },
};

export const MentorProfilePage: React.FC<MentorProfilePageProps> = ({
  mentor,
  siteSettings,
  isAdminAuthenticated,
  onOpenAdminPanel,
  onNavigate,
  onRequestOnboardingForMentor,
  studentProfile,
  onSessionBooked,
}) => {
  const badge = getTrackBadgeStyle(mentor.trackLabel || mentor.track);
  const [selectedFormat, setSelectedFormat] = useState<'diagnostic' | 'interview' | 'roundtable'>('diagnostic');
  const [selectedDate, setSelectedDate] = useState(DATES[0].id);
  const [selectedSlot, setSelectedSlot] = useState(TIME_SLOTS[1]);
  const [name, setName] = useState(studentProfile?.name || '');
  const [email, setEmail] = useState(studentProfile?.email || '');
  const [institution, setInstitution] = useState(studentProfile?.college || '');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedSession, setConfirmedSession] = useState<BookedSession | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (studentProfile) {
      setName(studentProfile.name);
      setEmail(studentProfile.email);
      setInstitution(studentProfile.college);
    }
  }, [studentProfile]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentProfile) {
      onRequestOnboardingForMentor(mentor);
      return;
    }
    setError('');
    if (!name.trim() || !email.trim()) {
      setError('Please enter your name and email address to confirm your booking request.');
      return;
    }
    const fmt = FORMAT_META[selectedFormat];
    const dateObj = DATES.find((d) => d.id === selectedDate) || DATES[0];

    setSubmitting(true);
    try {
      await api.submitApplication({
        name: name.trim(),
        institution: institution.trim() || `Booking with ${mentor.name}`,
        email: email.trim(),
        role: 'student',
        preferredTrack: `${mentor.trackLabel || mentor.track} · ${fmt.label} · ${dateObj.label} ${selectedSlot}${note.trim() ? ' · Note: ' + note.trim() : ''}`,
      });
      const booked: BookedSession = {
        id: `sess-${Date.now()}`,
        mentorId: mentor.id,
        mentorName: mentor.name,
        mentorRole: mentor.role,
        mentorTrack: mentor.trackLabel || badge.label,
        mentorImage: mentor.image,
        mentorInitials: mentor.initials,
        mentorColor: mentor.color,
        formatId: selectedFormat,
        formatLabel: fmt.label,
        durationMinutes: fmt.duration,
        dateId: dateObj.id,
        dateLabel: dateObj.label,
        timeSlot: selectedSlot,
        note: note.trim(),
        status: 'Confirmed',
        bookedAt: new Date().toISOString(),
      };
      onSessionBooked(booked);
      setConfirmedSession(booked);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send booking request right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const activeFormatMeta = FORMAT_META[selectedFormat];
  const activeDateObj = DATES.find((d) => d.id === selectedDate) || DATES[0];

  return (
    <div className="bg-light-background text-light-on-background font-body min-h-screen flex flex-col">
      <StitchHeader
        activeRoute="mentor-profile"
        onNavigate={onNavigate}
        isAdminAuthenticated={isAdminAuthenticated}
        onOpenAdmin={onOpenAdminPanel}
        bannerEnabled={siteSettings.bannerEnabled}
        bannerText={siteSettings.bannerText}
        studentName={studentProfile?.name || null}
      />

      <main className="flex-1 bg-light-surface-container-low/50">
        {/* Breadcrumb Bar */}
        <div className="bg-light-background border-b border-light-outline-variant">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-body-sm">
              <button
                type="button"
                onClick={() => onNavigate('directory')}
                className="inline-flex items-center gap-1 text-brand-blue hover:underline font-label text-label-lg cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                <span>Back to Mentors Directory</span>
              </button>
              <span className="text-light-outline">/</span>
              <span className="text-light-on-surface-variant">{mentor.trackLabel || badge.label}</span>
              <span className="text-light-outline">/</span>
              <span className="font-label text-label-lg text-light-primary">{mentor.name}</span>
            </div>

            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-brand-blue-tint text-brand-blue border border-brand-blue/20 font-label text-label-md">
              <span className="material-symbols-outlined text-[15px]">verified</span>
              <span>Accepting Campus Bookings</span>
            </span>
          </div>
        </div>

        {/* Main Profile & Booking Grid */}
        <section className="py-10 lg:py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Mentor Profile Details */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 lg:p-8 flex flex-col gap-6">
                <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                  <AvatarCircle mentor={mentor} size="w-24 h-24" />
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full font-label text-label-md ${badge.bg} ${badge.text}`}>
                        {mentor.trackLabel || badge.label}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#090D12]/[0.06] text-[#090D12] font-label text-label-md">
                        <span className="material-symbols-outlined text-[14px]">workspace_premium</span>
                        <span>Enterprise Leader</span>
                      </span>
                    </div>
                    <h1 className="font-headline text-headline-lg text-light-primary text-balance">
                      {mentor.name}
                    </h1>
                    <p className="font-title text-title-md text-light-on-surface-variant">
                      {formatMentorShortRole(mentor.role)}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 pt-1 text-light-on-surface-variant">
                      <span className="inline-flex items-center gap-1 font-body text-body-sm">
                        <span className="material-symbols-outlined text-[16px] text-light-outline">location_on</span>
                        <span>Virtual &amp; Campus Chapters</span>
                      </span>
                      <span className="inline-flex items-center gap-1 font-body text-body-sm">
                        <span className="material-symbols-outlined text-[16px] text-brand-blue">event_available</span>
                        <span>Next available: Thu, Jan 8</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-light-outline-variant">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-headline text-headline-md text-light-primary tabular-nums">
                      {mentor.sessionsTaken || 12}+
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">Sessions Led</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-headline text-headline-md text-light-primary tabular-nums">4.98</span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">Student Rating</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-headline text-headline-md text-light-primary tabular-nums">45–90m</span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">Session Length</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-headline text-headline-md text-light-primary tabular-nums">&lt; 24h</span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">Response Time</span>
                  </div>
                </div>
              </article>

              {/* About & Industry Background */}
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 lg:p-8 flex flex-col gap-4">
                <h2 className="font-headline text-headline-md text-light-primary">
                  About &amp; Industry Background
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                  {mentor.bio || mentor.highlight}
                </p>
                {mentor.topics && mentor.topics.length > 0 && (
                  <div className="pt-2 flex flex-col gap-2.5">
                    <span className="font-label text-label-lg text-light-primary">Mentorship Focus Areas</span>
                    <div className="flex flex-wrap gap-2">
                      {mentor.topics.map((topic) => (
                        <span
                          key={topic}
                          className="px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-md text-light-on-surface"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </article>

              {/* Session Formats Offered */}
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 lg:p-8 flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-headline text-headline-md text-light-primary">
                    Available Session Formats
                  </h2>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Select a format to prefill booking
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3.5">
                  {(Object.keys(FORMAT_META) as Array<'diagnostic' | 'interview' | 'roundtable'>).map((id) => {
                    const fmt = FORMAT_META[id];
                    const active = selectedFormat === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedFormat(id)}
                        className={`apple-press text-left p-4 rounded-xl border flex items-start justify-between gap-4 transition-colors cursor-pointer ${
                          active
                            ? 'border-brand-blue bg-brand-blue-tint/35'
                            : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-outline'
                        }`}
                      >
                        <div className="flex items-start gap-3.5">
                          <span className={`inline-flex items-center justify-center w-10 h-10 rounded-lg shrink-0 ${fmt.iconBg}`}>
                            <span className="material-symbols-outlined text-[20px]">{fmt.icon}</span>
                          </span>
                          <div className="flex flex-col gap-1">
                            <span className="font-title text-title-md text-light-primary">{fmt.label}</span>
                            <p className="font-body text-body-sm text-light-on-surface-variant">{fmt.desc}</p>
                          </div>
                        </div>
                        <span className={`font-mono text-mono-sm shrink-0 tabular-nums ${active ? 'text-brand-blue' : 'text-light-on-surface-variant'}`}>
                          {fmt.duration} mins
                        </span>
                      </button>
                    );
                  })}
                </div>
              </article>

              {/* Verified Student Outcomes */}
              <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 lg:p-8 flex flex-col gap-4">
                <h2 className="font-headline text-headline-md text-light-primary">
                  Verified Student Outcomes
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <blockquote className="p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex flex-col justify-between gap-4">
                    <p className="font-body text-body-sm text-light-on-surface">
                      “The architecture review changed how our college hackathon team approached distributed ML. We rebuilt our inference pipeline in 48 hours and secured three tier-1 offers.”
                    </p>
                    <footer className="flex items-center justify-between gap-2">
                      <div className="flex flex-col">
                        <span className="font-label text-label-lg text-light-primary">Hari S.</span>
                        <span className="font-body text-body-sm text-light-on-surface-variant">AI Track Ambassador</span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-brand-blue-tint text-brand-blue font-label text-label-md">
                        Offer Secured
                      </span>
                    </footer>
                  </blockquote>
                  <blockquote className="p-4 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex flex-col justify-between gap-4">
                    <p className="font-body text-body-sm text-light-on-surface">
                      “Direct, zero-fluff feedback on our final-year capstone. Pinpointed the exact design bottleneck we missed for two months.”
                    </p>
                    <footer className="flex items-center justify-between gap-2">
                      <div className="flex flex-col">
                        <span className="font-label text-label-lg text-light-primary">Ananya K.</span>
                        <span className="font-body text-body-sm text-light-on-surface-variant">Final-Year CSE</span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-brand-blue-tint text-brand-blue font-label text-label-md">
                        1:1 Diagnostic
                      </span>
                    </footer>
                  </blockquote>
                </div>
              </article>
            </div>

            {/* Right Column: Sticky Interactive Booking Panel */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24">
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl shadow-lg p-6 lg:p-8 flex flex-col gap-5">
                <div className="flex flex-col gap-1 pb-4 border-b border-light-outline-variant">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-md text-brand-blue uppercase tracking-wider">
                      {studentProfile ? 'Instant Booking' : 'Onboarding Required'}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-brand-blue-tint text-brand-blue font-label text-label-md">
                      Free for Students
                    </span>
                  </div>
                  <h2 className="font-headline text-headline-md text-light-primary">
                    Book a Session
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {studentProfile
                      ? `Booking as ${studentProfile.name} · ${studentProfile.college || 'Verified Student'}`
                      : 'Complete student onboarding once to unlock instant booking with all mentors.'}
                  </p>
                </div>

                {!studentProfile ? (
                  <div className="flex flex-col gap-4 py-2">
                    <div className="p-4 rounded-xl bg-brand-blue-tint/45 border border-brand-blue/20 flex items-start gap-3">
                      <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-brand-blue text-white shrink-0">
                        <span className="material-symbols-outlined text-[18px]">lock</span>
                      </span>
                      <div className="flex flex-col gap-1">
                        <span className="font-label text-label-lg text-light-primary">
                          Verify your student profile first
                        </span>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          We share your campus, target tracks, and GitHub link with {mentor.name.split(' ')[0]} before the call so every minute is high value.
                        </p>
                      </div>
                    </div>

                    <ul className="flex flex-col gap-2 font-body text-body-sm text-light-on-surface-variant">
                      <li className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px] text-brand-blue">check_circle</span>
                        Takes under 60 seconds
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px] text-brand-blue">check_circle</span>
                        Auto-fills your name, email &amp; college
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px] text-brand-blue">check_circle</span>
                        Returns you straight back to this booking page
                      </li>
                    </ul>

                    <button
                      type="button"
                      onClick={() => onRequestOnboardingForMentor(mentor)}
                      className="apple-press mc-btn-sheen w-full min-h-[48px] inline-flex items-center justify-center gap-2 bg-brand-blue text-white px-5 py-3 rounded-xl font-label text-label-lg cursor-pointer"
                    >
                      <span>Complete Student Onboarding</span>
                      <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onNavigate('signin')}
                      className="apple-press w-full min-h-[42px] inline-flex items-center justify-center bg-light-surface-container-low border border-light-outline-variant text-light-primary rounded-xl font-label text-label-md hover:bg-light-surface-container cursor-pointer"
                    >
                      Already onboarded? Sign In
                    </button>
                  </div>
                ) : confirmedSession ? (
                  <div className="p-5 rounded-xl bg-brand-blue-tint border border-brand-blue/25 flex flex-col gap-4 animate-fade-in">
                    <div className="flex items-center gap-2 text-brand-blue font-label text-label-lg">
                      <span className="material-symbols-outlined material-symbols-filled text-[22px]">check_circle</span>
                      <span>Session Booked!</span>
                    </div>
                    <div className="bg-white/80 rounded-lg p-3.5 border border-brand-blue/15 flex flex-col gap-1 font-body text-body-sm text-light-on-surface">
                      <span className="font-semibold text-light-primary">{confirmedSession.formatLabel}</span>
                      <span>with {confirmedSession.mentorName}</span>
                      <span className="font-mono text-mono-sm text-brand-blue tabular-nums">
                        {confirmedSession.dateLabel} · {confirmedSession.timeSlot} ({confirmedSession.durationMinutes} mins)
                      </span>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => downloadSessionIcs(confirmedSession)}
                        className="apple-press w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-white border border-brand-blue/30 text-brand-blue px-4 py-2 rounded-lg font-label text-label-md cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px]">calendar_add_on</span>
                        <span>Add to Calendar (.ics)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('student-dashboard')}
                        className="apple-press w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 bg-brand-blue text-white px-4 py-2 rounded-lg font-label text-label-lg cursor-pointer"
                      >
                        <span>View in My Sessions</span>
                        <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleBook} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1">
                      <span className="font-label text-label-lg text-light-on-surface">1. Session Format</span>
                      <AppleSelect
                        ariaLabel="Session Format"
                        value={selectedFormat}
                        onChange={(val) => setSelectedFormat(val as typeof selectedFormat)}
                        options={[
                          { value: 'diagnostic', label: '1:1 Architecture Diagnostic (45 mins)', description: 'Live repo & system teardown' },
                          { value: 'interview', label: 'Career & Interview Prep (60 mins)', description: 'Mock hiring bar calibration' },
                          { value: 'roundtable', label: 'Campus Chapter Roundtable (90 mins)', description: 'Group clinic for up to 35 students' },
                        ]}
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <span className="font-label text-label-lg text-light-on-surface">2. Select Date</span>
                      <div className="grid grid-cols-2 gap-2">
                        {DATES.map((d) => {
                          const active = selectedDate === d.id;
                          return (
                            <button
                              key={d.id}
                              type="button"
                              onClick={() => setSelectedDate(d.id)}
                              className={`apple-press py-2.5 px-3 rounded-lg border text-left transition-colors cursor-pointer ${
                                active
                                  ? 'border-brand-blue bg-brand-blue-tint text-brand-blue'
                                  : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-outline'
                              }`}
                            >
                              <div className="font-label text-label-md">{d.label}</div>
                              <div className={`text-[11px] ${active ? 'text-brand-blue/80' : 'text-light-on-surface-variant'}`}>
                                {d.day}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <span className="font-label text-label-lg text-light-on-surface">3. Time Slot (IST)</span>
                      <div className="grid grid-cols-2 gap-2">
                        {TIME_SLOTS.map((slot) => {
                          const active = selectedSlot === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setSelectedSlot(slot)}
                              className={`apple-press py-2 px-3 rounded-lg border font-mono text-mono-sm transition-colors cursor-pointer ${
                                active
                                  ? 'border-light-primary-container bg-light-primary-container text-white'
                                  : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-outline'
                              }`}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-md text-light-on-surface">
                        4. What would you like feedback on? <span className="text-light-outline font-normal">(optional)</span>
                      </span>
                      <textarea
                        rows={2}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Share a repo link, interview goal, or specific question for the mentor..."
                        className="w-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2 font-body text-body-sm focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none"
                      />
                    </label>

                    <div className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex items-center justify-between gap-2 text-body-sm">
                      <div className="flex flex-col min-w-0">
                        <span className="font-label text-label-md text-light-primary truncate">
                          {activeFormatMeta.label} · {activeFormatMeta.duration}m
                        </span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          {activeDateObj.label} · {selectedSlot}
                        </span>
                      </div>
                      <span className="font-label text-label-md text-brand-blue shrink-0">Free</span>
                    </div>

                    {error && (
                      <p className="font-body text-body-sm text-light-error bg-light-error-container/50 rounded-lg px-3 py-2">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="apple-press mc-btn-sheen w-full min-h-[48px] inline-flex items-center justify-center gap-2 bg-light-primary-container text-light-on-primary-container px-5 py-3 rounded-xl hover:bg-light-primary font-label text-label-lg disabled:opacity-60 cursor-pointer"
                    >
                      <span>{submitting ? 'Confirming Booking...' : 'Confirm Session Booking'}</span>
                      <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                    </button>
                  </form>
                )}
              </div>
            </aside>
          </div>
        </section>
      </main>

      <StitchFooter onNavigate={onNavigate} />
    </div>
  );
};
