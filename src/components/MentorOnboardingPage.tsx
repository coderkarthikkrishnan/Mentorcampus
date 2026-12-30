import React, { useState } from 'react';
import { api } from '../api';
import { AppleSelect } from './AppleSelect';
import { StitchBrandMark } from './StitchShell';
import type { AppRoute } from './trackUtils';

interface MentorOnboardingPageProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
}

const FORMAT_OPTIONS = [
  '1:1 Architecture Diagnostics',
  'Campus Masterclasses',
  'Hackathon Jury & Sprints',
  'Executive Leadership Panels',
];

export const MentorOnboardingPage: React.FC<MentorOnboardingPageProps> = ({ onNavigate }) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [track, setTrack] = useState('Artificial Intelligence');
  const [experience, setExperience] = useState('10–15 Years (Staff / Principal / Director)');
  const [selectedFormats, setSelectedFormats] = useState<string[]>([
    '1:1 Architecture Diagnostics',
    'Campus Masterclasses',
  ]);
  const [capacity, setCapacity] = useState('2 Sessions / Month (~90 mins)');
  const [mode, setMode] = useState('Virtual Video + Campus Visits (Hybrid)');
  const [bio, setBio] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const toggleFormat = (fmt: string) => {
    setSelectedFormats((prev) =>
      prev.includes(fmt) ? prev.filter((item) => item !== fmt) : [...prev, fmt]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !company.trim()) {
      setStep(1);
      setError('Please enter your name, work email, and organization in Step 1.');
      return;
    }
    setSubmitting(true);
    try {
      await api.submitApplication({
        name: name.trim(),
        institution: company.trim(),
        email: email.trim(),
        role: 'mentor',
        preferredTrack: `${track} (${selectedFormats.length} formats · ${capacity})`,
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit mentor application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F5F7FB] text-[#090D12] font-body min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 apple-toolbar">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-4">
          <StitchBrandMark onClick={() => onNavigate('home', 'top')} />
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex px-3.5 py-1 rounded-full bg-[#090D12] text-white font-label text-[12px]">
              Industry Mentor Track
            </span>
            <button
              type="button"
              onClick={() => onNavigate('home', 'mentors')}
              className="apple-press px-4 py-1.5 rounded-full bg-white border border-black/[0.08] font-label text-[13px] text-[#090D12] hover:border-brand-blue/35 transition-colors cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 py-10 lg:py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 flex flex-col gap-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-col gap-1 max-w-2xl">
              <span className="font-label text-label-md text-brand-blue uppercase tracking-wider">
                Join 500+ Enterprise Leaders
              </span>
              <h1 className="font-headline text-headline-lg text-light-primary">
                Onboard as an Industry Mentor.
              </h1>
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums px-3 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant">
              Step {step} of 3
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="tablist" aria-label="Mentor onboarding steps">
            {[
              { num: 1 as const, title: 'Industry Role', sub: 'Company & LinkedIn' },
              { num: 2 as const, title: 'Expertise & Formats', sub: 'Domain & session types' },
              { num: 3 as const, title: 'Capacity & Schedule', sub: 'Hours per month' },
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
                      active ? 'bg-brand-blue text-white' : 'bg-[#F5F7FB] text-[#57606A]'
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

          <form
            onSubmit={handleSubmit}
            className="bg-white border border-black/[0.06] rounded-[28px] shadow-[0_18px_46px_-22px_rgba(9,13,18,0.14)] p-6 lg:p-8 flex flex-col gap-6"
          >
            {step === 1 && (
              <div className="flex flex-col gap-5 animate-fade-in">
                <div className="flex flex-col gap-1 pb-3 border-b border-light-outline-variant">
                  <h2 className="font-headline text-headline-md text-light-primary">Industry Identity</h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Tell campus chapters about your current leadership role and engineering domain.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-light-on-surface">Full Name</span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Aravind Narayanan"
                      className="w-full rounded bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 font-body text-body-md focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-light-on-surface">Work Email</span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full rounded bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 font-body text-body-md focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-light-on-surface">Organization &amp; Title</span>
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Director, AI Science · Verizon"
                      className="w-full rounded bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 font-body text-body-md focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-light-on-surface">LinkedIn Profile URL</span>
                    <input
                      type="url"
                      value={linkedin}
                      onChange={(e) => setLinkedin(e.target.value)}
                      placeholder="https://linkedin.com/in/your-profile"
                      className="w-full rounded bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 font-body text-body-md focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none"
                    />
                  </label>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-2 bg-light-primary-container text-light-on-primary-container px-6 py-2.5 rounded hover:bg-light-primary font-label text-label-lg cursor-pointer"
                  >
                    <span>Continue to Expertise</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="flex flex-col gap-5 animate-fade-in">
                <div className="flex flex-col gap-1 pb-3 border-b border-light-outline-variant">
                  <h2 className="font-headline text-headline-md text-light-primary">Domain &amp; Session Formats</h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Choose the formats you&apos;d like to host for students and partner colleges.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-light-on-surface">Primary Directory Track</span>
                    <AppleSelect
                      ariaLabel="Primary Directory Track"
                      value={track}
                      onChange={setTrack}
                      options={[
                        'Artificial Intelligence',
                        'Founders & Startups',
                        'Human Resources',
                        'Gov & Angel Investors',
                        'IoT & Cybersecurity',
                      ]}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-light-on-surface">Years of Industry Experience</span>
                    <AppleSelect
                      ariaLabel="Years of Industry Experience"
                      value={experience}
                      onChange={setExperience}
                      options={[
                        '10–15 Years (Staff / Principal / Director)',
                        '15+ Years (VP / Chief Architect / Founder)',
                        '5–10 Years (Senior / Lead Engineer)',
                      ]}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {FORMAT_OPTIONS.map((fmt) => {
                    const selected = selectedFormats.includes(fmt);
                    return (
                      <button
                        key={fmt}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleFormat(fmt)}
                        className={`p-4 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                          selected
                            ? 'border-brand-blue bg-brand-blue-tint/55'
                            : 'border-black/[0.08] bg-white hover:border-black/20'
                        }`}
                      >
                        <span className="font-label text-label-lg text-[#090D12]">{fmt}</span>
                        <span className={`material-symbols-outlined text-[20px] ${selected ? 'text-brand-blue' : 'text-black/25'}`}>
                          {selected ? 'check_circle' : 'radio_button_unchecked'}
                        </span>
                      </button>
                    );
                  })}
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
                    <span>Continue to Capacity</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="flex flex-col gap-5 animate-fade-in">
                <div className="flex flex-col gap-1 pb-3 border-b border-light-outline-variant">
                  <h2 className="font-headline text-headline-md text-light-primary">Monthly Capacity &amp; Bio</h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Set a sustainable cadence — most mentors host 2 to 4 sessions per month.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-light-on-surface">Monthly Session Capacity</span>
                    <AppleSelect
                      ariaLabel="Monthly Session Capacity"
                      value={capacity}
                      onChange={setCapacity}
                      options={[
                        '2 Sessions / Month (~90 mins)',
                        '4 Sessions / Month (~3 hours)',
                        '1 Campus Masterclass / Quarter',
                      ]}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-lg text-light-on-surface">Preferred Mode</span>
                    <AppleSelect
                      ariaLabel="Preferred Mode"
                      value={mode}
                      onChange={setMode}
                      options={[
                        'Virtual Video + Campus Visits (Hybrid)',
                        'Virtual Only',
                      ]}
                    />
                  </div>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-lg text-light-on-surface">Short Directory Bio</span>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Summarize what students can learn from your engineering or leadership journey..."
                    className="w-full rounded bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 font-body text-body-md focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none"
                  />
                </label>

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
                    <span>{submitting ? 'Submitting...' : 'Submit Mentor Application'}</span>
                    <span className="material-symbols-outlined text-[18px]">verified</span>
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
                      Thank you for applying as an industry mentor! Your login credentials (username &amp; password) will be issued by <strong>MentorCampus</strong> once our team completes verification.
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate('directory')}
                    className="apple-press inline-flex items-center gap-1.5 bg-[#090D12] text-white px-5 py-2 rounded-full font-label text-[13px] hover:bg-brand-blue transition-colors cursor-pointer"
                  >
                    <span>Explore Directory</span>
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('home', 'top')}
                    className="apple-press inline-flex items-center gap-1.5 bg-white border border-black/[0.1] text-[#090D12] px-4 py-2 rounded-full font-label text-[13px] hover:border-brand-blue/40 cursor-pointer"
                  >
                    <span>Back to Home</span>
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
