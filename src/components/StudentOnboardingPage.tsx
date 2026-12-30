import React, { useState } from 'react';
import { api } from '../api';
import type { PublicMentor } from '../types';
import { AppleSelect } from './AppleSelect';
import { StitchBrandMark } from './StitchShell';
import { type StudentProfile } from './studentSession';
import type { AppRoute } from './trackUtils';

interface StudentOnboardingPageProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  onComplete?: (profile: StudentProfile) => void;
  pendingMentor?: PublicMentor | null;
}

const TRACK_OPTIONS = [
  { id: 'Artificial Intelligence', label: 'Artificial Intelligence & ML', icon: 'neurology', color: 'text-brand-blue' },
  { id: 'Founders & Startups', label: 'Founders & Startups', icon: 'rocket_launch', color: 'text-[#090D12]' },
  { id: 'IoT & Cybersecurity', label: 'IoT & Cybersecurity', icon: 'security', color: 'text-brand-blue' },
  { id: 'Cloud & Enterprise Systems', label: 'Cloud & Enterprise Systems', icon: 'cloud', color: 'text-[#090D12]' },
];

export const StudentOnboardingPage: React.FC<StudentOnboardingPageProps> = ({
  onNavigate,
  onComplete,
  pendingMentor,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [college, setCollege] = useState('');
  const [gradYear, setGradYear] = useState('B.E. Computer Science · Class of 2027');
  const [selectedTracks, setSelectedTracks] = useState<string[]>(['Artificial Intelligence']);
  const [goal, setGoal] = useState('Portfolio & Architecture Review with a Principal Engineer');
  const [github, setGithub] = useState('');
  const [slot, setSlot] = useState('Weekday Evenings (5:00 PM – 8:30 PM)');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const toggleTrack = (id: string) => {
    setSelectedTracks((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !college.trim()) {
      setStep(1);
      setError('Please complete your name, college email, and institution in Step 1.');
      return;
    }
    setSubmitting(true);
    try {
      await api.submitApplication({
        name: name.trim(),
        institution: `${college.trim()} (${gradYear})`,
        email: email.trim(),
        role: 'student',
        preferredTrack: selectedTracks.join(', ') || 'Artificial Intelligence',
      });
      const baseProfile: StudentProfile = {
        name: name.trim(),
        email: email.trim(),
        college: college.trim(),
        gradYear,
        tracks: selectedTracks.length ? selectedTracks : ['Artificial Intelligence'],
        goal,
        github: github.trim(),
        slot,
        onboardedAt: new Date().toISOString(),
      };
      setDone(true);
      onComplete?.(baseProfile);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save student profile.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F5F7FB] text-[#090D12] font-body min-h-screen flex flex-col">
      {/* Unified Apple Liquid Glass Onboarding Header */}
      <header className="sticky top-0 z-40 apple-toolbar">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-4">
          <StitchBrandMark onClick={() => onNavigate('home', 'top')} />
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex px-3.5 py-1 rounded-full bg-brand-blue-tint text-brand-blue font-label text-[12px]">
              Student Track
            </span>
            <button
              type="button"
              onClick={() => onNavigate('directory')}
              className="apple-press px-4 py-1.5 rounded-full bg-white border border-black/[0.08] font-label text-[13px] text-[#090D12] hover:border-brand-blue/35 transition-colors cursor-pointer"
            >
              Skip to Directory
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 py-10 lg:py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 flex flex-col gap-8">
          <div className="flex flex-col gap-5">
            {pendingMentor && (
              <div className="p-3.5 rounded-xl bg-brand-blue-tint/70 border border-brand-blue/25 flex flex-wrap items-center justify-between gap-2 animate-fade-in">
                <div className="flex items-center gap-2 text-brand-blue font-label text-label-md">
                  <span className="material-symbols-outlined text-[18px]">event_available</span>
                  <span>
                    Complete onboarding to unlock your session booking with <strong>{pendingMentor.name}</strong>.
                  </span>
                </div>
                <span className="font-mono text-mono-sm text-brand-blue/80">Auto-returns after step 3</span>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-md text-brand-blue uppercase tracking-wider">
                  Student Onboarding
                </span>
                <h1 className="font-headline text-headline-lg text-light-primary">
                  Set up your campus mentorship profile.
                </h1>
              </div>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant">
                Step {step} of 3
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="tablist" aria-label="Student onboarding steps">
              {[
                { num: 1 as const, title: 'Academic Profile', sub: 'College & degree' },
                { num: 2 as const, title: 'Tracks & Goals', sub: 'Topics & mentors' },
                { num: 3 as const, title: 'Portfolio & Chapter', sub: 'GitHub & availability' },
              ].map((s) => {
                const active = step === s.num;
                return (
                  <button
                    key={s.num}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStep(s.num)}
                    className={`text-left p-4 rounded-2xl border bg-white flex items-center gap-3 transition-all shadow-[0_8px_24px_-16px_rgba(9,13,18,0.12)] cursor-pointer ${
                      active ? 'border-brand-blue ring-2 ring-brand-blue/15' : 'border-black/[0.07] hover:border-black/20'
                    }`}
                  >
                    <span
                      className={`inline-flex items-center justify-center w-7 h-7 rounded-full font-mono text-mono-sm tabular-nums shrink-0 ${
                        active ? 'bg-brand-blue text-white' : 'bg-light-surface-container text-light-on-surface-variant'
                      }`}
                    >
                      {s.num}
                    </span>
                    <div className="flex flex-col">
                      <span className="font-label text-label-lg text-light-primary">{s.title}</span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">{s.sub}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-sm p-6 lg:p-8 flex flex-col gap-6"
          >
            {step === 1 && (
              <div className="flex flex-col gap-5 animate-fade-in">
                <div className="flex flex-col gap-1 pb-3 border-b border-light-outline-variant">
                  <h2 className="font-headline text-headline-md text-light-primary">Academic Identity</h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    We use your institution details to connect you with your campus chapter and verified mentors.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-light-on-surface">Full Name</span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Karthik Subramanian"
                      className="w-full rounded bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 font-body text-body-md focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-light-on-surface">College Email</span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="karthik@annauniv.edu.in"
                      className="w-full rounded bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 font-body text-body-md focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-light-on-surface">Institution / University</span>
                    <input
                      type="text"
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      placeholder="College of Engineering, Guindy"
                      className="w-full rounded bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 font-body text-body-md focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none"
                    />
                  </label>
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-light-on-surface">Department &amp; Graduation Year</span>
                    <AppleSelect
                      ariaLabel="Department and Graduation Year"
                      value={gradYear}
                      onChange={setGradYear}
                      options={[
                        'B.E. Computer Science · Class of 2027',
                        'B.Tech AI & Data Science · Class of 2027',
                        'B.E. Electronics & Comm · Class of 2028',
                        'M.Tech / MCA · Class of 2026',
                      ]}
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-2 bg-light-primary-container text-light-on-primary-container px-6 py-2.5 rounded hover:bg-light-primary font-label text-label-lg cursor-pointer"
                  >
                    <span>Continue to Tracks</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="flex flex-col gap-5 animate-fade-in">
                <div className="flex flex-col gap-1 pb-3 border-b border-light-outline-variant">
                  <h2 className="font-headline text-headline-md text-light-primary">Select Your Target Tracks</h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Pick up to three tracks so we surface matching industry mentors and live roundtables.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {TRACK_OPTIONS.map((t) => {
                    const selected = selectedTracks.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleTrack(t.id)}
                        className={`p-4 rounded-md border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                          selected
                            ? 'border-brand-blue bg-brand-blue-tint/40'
                            : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-outline'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`material-symbols-outlined text-[22px] ${t.color}`}>{t.icon}</span>
                          <span className="font-label text-label-lg text-light-primary">{t.label}</span>
                        </div>
                        <span className={`material-symbols-outlined text-[20px] ${selected ? 'text-brand-blue' : 'text-light-outline'}`}>
                          {selected ? 'check_circle' : 'radio_button_unchecked'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-lg text-light-on-surface">Primary 90-Day Outcome</span>
                  <AppleSelect
                    ariaLabel="Primary 90-Day Outcome"
                    value={goal}
                    onChange={setGoal}
                    options={[
                      'Portfolio & Architecture Review with a Principal Engineer',
                      'Internship / Placement Interview Readiness',
                      'Startup MVP Validation & Hackathon Sprint',
                    ]}
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1.5 bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface px-4 py-2.5 rounded hover:bg-light-surface-container-low font-label text-label-lg cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="inline-flex items-center gap-2 bg-light-primary-container text-light-on-primary-container px-6 py-2.5 rounded hover:bg-light-primary font-label text-label-lg cursor-pointer"
                  >
                    <span>Continue to Portfolio</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="flex flex-col gap-5 animate-fade-in">
                <div className="flex flex-col gap-1 pb-3 border-b border-light-outline-variant">
                  <h2 className="font-headline text-headline-md text-light-primary">Portfolio &amp; Campus Chapter</h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Share your GitHub or project link so mentors can review your work before your first 1:1.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-light-on-surface">GitHub / Portfolio URL</span>
                    <input
                      type="url"
                      value={github}
                      onChange={(e) => setGithub(e.target.value)}
                      placeholder="https://github.com/karthik-dev"
                      className="w-full rounded bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 font-body text-body-md focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none"
                    />
                  </label>
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-light-on-surface">Preferred Weekly Window (IST)</span>
                    <AppleSelect
                      ariaLabel="Preferred Weekly Window"
                      value={slot}
                      onChange={setSlot}
                      options={[
                        'Weekday Evenings (5:00 PM – 8:30 PM)',
                        'Saturday Mornings (10:00 AM – 1:00 PM)',
                        'Flexible / Campus Chapter Hours',
                      ]}
                    />
                  </div>
                </div>

                {error && (
                  <p className="font-body text-body-sm text-light-error bg-light-error-container/50 rounded px-3 py-2">
                    {error}
                  </p>
                )}

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-1.5 bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface px-4 py-2.5 rounded hover:bg-light-surface-container-low font-label text-label-lg cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                    <span>Back</span>
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 bg-light-primary-container text-light-on-primary-container px-6 py-3 rounded hover:bg-light-primary font-label text-label-lg disabled:opacity-60 cursor-pointer"
                  >
                    <span>{submitting ? 'Saving...' : 'Complete Student Profile'}</span>
                    <span className="material-symbols-outlined text-[18px]">check_circle</span>
                  </button>
                </div>
              </div>
            )}

            {done && (
              <div className="p-6 rounded-[24px] bg-brand-blue-tint/60 border border-brand-blue/25 flex flex-col gap-4 animate-fade-in">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined material-symbols-filled text-[26px] text-brand-blue shrink-0">
                    hourglass_top
                  </span>
                  <div className="flex flex-col gap-1">
                    <span className="font-headline font-semibold text-[16px] text-[#090D12]">
                      Submitted for MentorCampus Verification
                    </span>
                    <span className="font-body text-[13px] text-[#45474B] leading-relaxed">
                      Thank you for completing onboarding! Your profile is now under review. Login credentials (username &amp; password) will be issued by <strong>MentorCampus</strong> once verification is completed.
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate('student-dashboard')}
                    className="apple-press inline-flex items-center gap-1.5 bg-brand-blue text-white px-5 py-2 rounded-full font-label text-[13px] hover:bg-brand-blue-dark cursor-pointer"
                  >
                    <span>Open Dashboard</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('directory')}
                    className="apple-press inline-flex items-center gap-1.5 bg-[#090D12] text-white px-5 py-2 rounded-full font-label text-[13px] hover:bg-brand-blue transition-colors cursor-pointer"
                  >
                    <span>Explore Directory</span>
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </main>
    </div>
  );
};
