import React, { useMemo, useState } from 'react';
import { api } from '../api';
import type {
  PublicMentor,
  SessionFormatItem,
  SiteSettings,
  TestimonialItem,
} from '../types';
import { AppleSelect } from './AppleSelect';
import { CountUp } from './CountUp';
import { Parallax, useGlobalParallax } from './Parallax';
import { Reveal } from './Reveal';
import { StitchFooter, StitchHeader } from './StitchShell';
import {
  PARTNER_COMPANIES,
  TRACK_FILTERS,
  formatMentorShortRole,
  getTrackBadgeStyle,
  type AppRoute,
} from './trackUtils';

interface LandingPageProps {
  mentors: PublicMentor[];
  sessionFormats: SessionFormatItem[];
  testimonials: TestimonialItem[];
  siteSettings: SiteSettings;
  isAdminAuthenticated: boolean;
  onOpenAdminPanel: () => void;
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  onSelectMentor: (mentor: PublicMentor) => void;
  studentName?: string | null;
}

const FAQ_ITEMS = [
  {
    q: 'Is MentorCampus really free for students?',
    a: 'Yes. Verified students can browse mentors, complete onboarding, and book 1:1 diagnostic sessions at zero cost.',
  },
  {
    q: 'How fast can our college launch a Campus Chapter?',
    a: 'Submit the chapter form below with your institution details. Our onboarding team schedules a kickoff call and matches relevant track leaders within 48 hours.',
  },
  {
    q: 'Who are the mentors on MentorCampus?',
    a: 'Mentors are vetted practitioners, principal engineers, HR leaders, startup founders, and policy executives from Ford Motor Company, Verizon, Capgemini, Deloitte, PayPal, Flipkart, IBM, HCLTech, StartupTN, and ELCOT.',
  },
  {
    q: 'How does MentorCampus differ from recorded courses?',
    a: 'There are no generic videos or fluff certificates. Every interaction is live — architecture teardowns, mock hiring bars, hackathon critiques, and direct referral pathways.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  mentors,
  sessionFormats,
  testimonials,
  siteSettings,
  isAdminAuthenticated,
  onOpenAdminPanel,
  onNavigate,
  onSelectMentor,
  studentName,
}) => {
  const [activeFormatId, setActiveFormatId] = useState<string>(sessionFormats[0]?.id || '1on1');
  const [activeTrack, setActiveTrack] = useState<string>('all');
  const [spotlightIdx, setSpotlightIdx] = useState<number>(0);
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  useGlobalParallax();

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMouseOffset({ x, y });
  };

  const handleHeroMouseLeave = () => {
    setMouseOffset({ x: 0, y: 0 });
  };

  // Chapter Application Form state
  const [fullName, setFullName] = useState('');
  const [institution, setInstitution] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'college' | 'student' | 'mentor' | 'other'>('college');
  const [preferredTrack, setPreferredTrack] = useState('Artificial Intelligence');
  const [customTrack, setCustomTrack] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [submitError, setSubmitError] = useState('');

  const shouldAskTrack = role === 'other' || role === 'mentor';

  const activeFormat = useMemo(
    () => sessionFormats.find((f) => f.id === activeFormatId) || sessionFormats[0],
    [sessionFormats, activeFormatId]
  );

  const featuredAvatars = useMemo(() => {
    const withImages = mentors.filter((m) => Boolean(m.image));
    return withImages.length >= 5 ? withImages.slice(0, 5) : mentors.slice(0, 5);
  }, [mentors]);

  const filteredMentors = useMemo(() => {
    const list =
      activeTrack === 'all'
        ? mentors
        : mentors.filter((m) => m.track.toLowerCase().includes(activeTrack));
    return list.slice(0, 6);
  }, [mentors, activeTrack]);

  const handleSubmitChapterForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitMessage('');
    if (!fullName.trim() || !institution.trim() || !email.trim()) {
      setSubmitError('Please fill in your name, institution, and official email.');
      return;
    }
    const resolvedTrack = !shouldAskTrack
      ? role === 'student'
        ? 'Student Onboarding'
        : 'Campus Chapter'
      : preferredTrack === 'Other'
      ? customTrack.trim() || 'Other'
      : preferredTrack;

    if (shouldAskTrack && preferredTrack === 'Other' && !customTrack.trim()) {
      setSubmitError('Please enter your preferred track.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.submitApplication({
        name: fullName.trim(),
        institution: institution.trim(),
        email: email.trim(),
        role: role === 'other' ? 'college' : role,
        preferredTrack: resolvedTrack,
      });
      setSubmitMessage(
        res.message || 'Application received — onboarding call scheduled within 48h.'
      );
      setFullName('');
      setInstitution('');
      setEmail('');
      setCustomTrack('');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to submit application right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const marqueeItems = [...PARTNER_COMPANIES, ...PARTNER_COMPANIES];

  return (
    <div className="bg-white text-[#090D12] font-body min-h-screen flex flex-col">
      <StitchHeader
        activeRoute="home"
        onNavigate={onNavigate}
        isAdminAuthenticated={isAdminAuthenticated}
        onOpenAdmin={onOpenAdminPanel}
        bannerEnabled={siteSettings.bannerEnabled}
        bannerText={siteSettings.bannerText}
        studentName={studentName}
      />

      <main id="top" className="flex-1">
        {/* 1. Unified Full-Bleed Editorial Hero (Fits 100% Above the Fold) */}
        <section
          onMouseMove={handleHeroMouseMove}
          onMouseLeave={handleHeroMouseLeave}
          className="relative overflow-hidden bg-gradient-to-b from-white via-[#F7FAFF] to-[#EAF3FF]/80 lg:h-[calc(100svh-72px)] lg:min-h-[580px] flex flex-col pt-20 sm:pt-16 lg:pt-14 pb-0 border-b border-black/[0.06]"
        >
          {/* Seamless Atmospheric Radial Dot Grid + Soft Blue Horizon Glow */}
          <div
            aria-hidden="true"
            className="mc-parallax-hero-bg pointer-events-none absolute inset-0 opacity-70"
            style={{
              backgroundImage: 'radial-gradient(rgba(9, 105, 218, 0.14) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
              maskImage: 'radial-gradient(ellipse 75% 70% at 50% 62%, black 25%, transparent 100%)',
              WebkitMaskImage: 'radial-gradient(ellipse 75% 70% at 50% 62%, black 25%, transparent 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="mc-parallax-hero-bg pointer-events-none absolute left-1/2 bottom-[-120px] -translate-x-1/2 w-[900px] h-[420px] rounded-full bg-brand-blue/14 blur-3xl animate-mc-aura"
          />

          <div className="relative z-10 w-full flex-1 min-h-0 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col items-center justify-between">
            {/* Staggered Centered Display Headline, Copy & CTAs */}
            <div className="mc-parallax-hero-text max-w-3xl mx-auto text-center flex flex-col items-center gap-3 sm:gap-3.5 shrink-0">
              <h1
                className="font-headline font-semibold tracking-[-0.04em] leading-[1.03] text-[#090D12] text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4.6vw, 4rem)' }}
              >
                <span className="block mc-intro-1">The world is bigger than</span>
                <span className="block mc-intro-2 text-brand-blue italic">your classroom.</span>
              </h1>

              <p className="mc-intro-3 font-body text-[14px] sm:text-[16px] leading-[1.52] text-light-on-surface-variant max-w-lg text-pretty">
                Connect with real industry leaders, live 1:1 conversations, and campus exposure beyond textbooks.
              </p>

              <div className="mc-intro-4 flex items-center justify-center pt-0.5">
                <button
                  type="button"
                  onClick={() => onNavigate('student-onboarding')}
                  className="apple-press mc-btn-sheen min-h-[46px] inline-flex items-center justify-center gap-2 bg-brand-blue text-white px-7 py-2.5 rounded-full font-label text-[14px] sm:text-[15px] hover:bg-brand-blue-dark whitespace-nowrap cursor-pointer shadow-[0_14px_30px_-10px_rgba(9,105,218,0.52)]"
                >
                  <span>
                    {siteSettings.heroCta && siteSettings.heroCta !== 'JOIN MENTORCAMPUS'
                      ? siteSettings.heroCta
                      : 'Join MentorCampus'}
                  </span>
                  <span className="mc-arrow-slide material-symbols-outlined text-[17px]" aria-hidden="true">arrow_forward</span>
                </button>
              </div>

              {/* Clean Inline Live Mentor Trust Line */}
              {featuredAvatars.length > 0 && (
                <div className="mc-intro-4 flex flex-wrap items-center justify-center gap-2 pt-0.5 text-[12px] sm:text-[13px] text-light-on-surface-variant">
                  <div className="flex -space-x-2">
                    {featuredAvatars.map((m) => (
                      <AvatarCircle key={m.id} mentor={m} size="w-6 h-6 sm:w-7 sm:h-7" className="ring-2 ring-white" />
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-blue animate-mc-pulse-dot" />
                    <strong className="font-semibold text-[#090D12]">{mentors.length}+</strong> verified mentors live
                  </span>
                  <span className="hidden sm:inline text-black/20">·</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('directory')}
                    className="hidden sm:inline-flex items-center gap-1 font-label text-[12px] sm:text-[13px] text-brand-blue hover:underline cursor-pointer"
                  >
                    <span>Browse directory</span>
                    <span className="mc-arrow-slide material-symbols-outlined text-[15px]">arrow_forward</span>
                  </button>
                </div>
              )}
            </div>

            {/* Seamless Edge-Grounded Illustration Stage (Auto-fits remaining height!) */}
            <div className="mc-intro-stage mc-parallax-hero-art relative w-full flex-1 min-h-0 max-w-[1000px] mt-3 sm:mt-4 flex items-end justify-center">
              {/* Left harmonious Apple Liquid Glass pill — Live 1:1 booking */}
              <button
                type="button"
                onClick={() => onNavigate('directory')}
                style={{ ['--chip-rot' as string]: '0deg' }}
                className="mc-float-chip apple-press hidden lg:flex items-center gap-2.5 absolute left-2 xl:left-0 top-10 xl:top-12 z-10 pl-2 pr-4 py-2 rounded-full bg-white/80 backdrop-blur-2xl border border-white/90 shadow-[0_14px_34px_-12px_rgba(9,13,18,0.12),0_0_0_1px_rgba(9,13,18,0.06)] hover:bg-white hover:border-brand-blue/30 transition-all duration-300 cursor-pointer group text-left"
              >
                <span className="w-8 h-8 rounded-full bg-brand-blue text-white inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[16px]">co_present</span>
                </span>
                <div className="flex flex-col leading-[1.18]">
                  <span className="font-headline font-semibold text-[12.5px] text-[#090D12] inline-flex items-center gap-1.5">
                    1:1 Live
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-blue animate-mc-pulse-dot" />
                  </span>
                  <span className="font-body text-[11px] text-light-on-surface-variant">
                    {mentors.length}+ mentors
                  </span>
                </div>
              </button>

              {/* Right harmonious Apple Liquid Glass pill — Free Student Access */}
              <button
                type="button"
                onClick={() => onNavigate('student-onboarding')}
                style={{ ['--chip-rot' as string]: '0deg', animationDelay: '1.2s' }}
                className="mc-float-chip apple-press hidden lg:flex items-center gap-2.5 absolute right-2 xl:right-0 top-10 xl:top-12 z-10 pl-2 pr-4 py-2 rounded-full bg-white/80 backdrop-blur-2xl border border-white/90 shadow-[0_14px_34px_-12px_rgba(9,13,18,0.12),0_0_0_1px_rgba(9,13,18,0.06)] hover:bg-white hover:border-[#090D12]/25 transition-all duration-300 cursor-pointer group text-left"
              >
                <span className="w-8 h-8 rounded-full bg-[#090D12] text-white inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[16px]">verified</span>
                </span>
                <div className="flex flex-col leading-[1.18]">
                  <span className="font-headline font-semibold text-[12.5px] text-[#090D12]">
                    Free for Students
                  </span>
                  <span className="font-body text-[11px] text-light-on-surface-variant">
                    60s onboarding
                  </span>
                </div>
              </button>

              <img
                src="/images/hero-community-illustration.png"
                alt="Students and mentors collaborating on a laptop with MentorCampus"
                fetchPriority="high"
                decoding="async"
                style={{
                  transform: `translate3d(${mouseOffset.x * 10}px, ${mouseOffset.y * 4}px, 0)`,
                }}
                className="block max-h-full w-auto max-w-full object-contain object-bottom select-none mix-blend-multiply transition-transform duration-300 ease-out"
              />
            </div>
          </div>
        </section>

        {/* Double Counter-Scrolling Real Partner Companies Marquee */}
        <section className="bg-white border-y border-light-outline-variant/60 py-8 overflow-hidden">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col gap-3">
            <span className="text-center font-label text-[11px] text-light-on-surface-variant uppercase tracking-[0.16em]">
              Mentors hailing from
            </span>
            <div className="mc-marquee-wrapper py-1">
              <div className="mc-marquee-track items-center gap-12 pr-12">
                {marqueeItems.map((company, idx) => (
                  <span
                    key={`${company}-a-${idx}`}
                    className="font-headline text-title-lg text-[#090D12]/60 hover:text-[#090D12] transition-colors whitespace-nowrap"
                  >
                    {company}
                  </span>
                ))}
              </div>
            </div>
            <div className="mc-marquee-wrapper py-1">
              <div className="mc-marquee-track-reverse items-center gap-12 pr-12">
                {[...marqueeItems].reverse().map((company, idx) => (
                  <span
                    key={`${company}-b-${idx}`}
                    className="font-headline text-title-md text-brand-blue/55 hover:text-brand-blue transition-colors whitespace-nowrap"
                  >
                    {company}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 2. Oversized Numbered 3-Card Showcase (01 / 02 / 03 — Reference Video Frame 9) */}
        <section className="relative overflow-hidden py-20 sm:py-28 bg-white">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col gap-12 sm:gap-16">
            <Reveal>
              <div className="text-center max-w-2xl mx-auto flex flex-col gap-3">
                <h2
                  className="font-headline font-semibold tracking-[-0.03em] leading-[1.1] text-[#090D12]"
                  style={{ fontSize: 'clamp(2rem, 4.2vw, 3.35rem)' }}
                >
                  Connect, Learn, <span className="text-brand-blue">Scale.</span>
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Three direct pathways designed to get students, colleges, and industry mentors onboarded in under 2 minutes.
                </p>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7 items-stretch">
              {/* 01 — For Students */}
              <Parallax speed={-18} className="h-full">
                <Reveal delay={0} className="h-full">
                  <button
                    type="button"
                    onClick={() => onNavigate('student-onboarding')}
                    className="group mc-card-lift h-full w-full text-left bg-[#F7F8FA] border border-black/[0.06] rounded-[28px] p-5 sm:p-6 flex flex-col justify-between gap-8 cursor-pointer"
                  >
                    <div className="flex flex-col gap-2 px-1">
                      <h3 className="font-headline text-headline-md font-medium text-[#090D12] leading-snug">
                        For Ambitious Students
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        Free 1:1 teardowns, hiring bars &amp; direct mentor referrals.
                      </p>
                    </div>
                    <div className="relative rounded-[22px] bg-brand-blue text-white p-6 min-h-[190px] flex flex-col justify-between overflow-hidden">
                      <span className="font-label text-label-md text-white/85">Student Onboarding</span>
                      <div className="flex items-end justify-between">
                        <span className="mc-bento-num font-headline text-white tabular-nums">01</span>
                        <span className="w-10 h-10 rounded-full bg-white text-brand-blue inline-flex items-center justify-center transition-transform duration-200 group-hover:translate-x-1">
                          <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                        </span>
                      </div>
                    </div>
                  </button>
                </Reveal>
              </Parallax>

              {/* 02 — For Colleges & Deans (Raised Center Feature) */}
              <Parallax speed={24} className="h-full">
                <Reveal delay={80} className="h-full">
                  <button
                    type="button"
                    onClick={() => onNavigate('home', 'join')}
                    className="group mc-card-lift h-full w-full text-left bg-[#F7F8FA] border border-black/[0.08] rounded-[28px] p-5 sm:p-6 flex flex-col justify-between gap-8 cursor-pointer"
                  >
                    <div className="flex flex-col gap-2 px-1">
                      <h3 className="font-headline text-headline-md font-medium text-[#090D12] leading-snug">
                        For Colleges &amp; Deans
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        Launch a Campus Chapter in 48 hours with semester masterclasses.
                      </p>
                    </div>
                    <div className="relative rounded-[22px] bg-[#090D12] text-white p-6 min-h-[190px] flex flex-col justify-between overflow-hidden">
                      <span className="font-label text-label-md text-white/75">Most Popular · Chapters</span>
                      <div className="flex items-end justify-between">
                        <span className="mc-bento-num font-headline text-white tabular-nums">02</span>
                        <span className="w-10 h-10 rounded-full bg-white text-[#090D12] inline-flex items-center justify-center transition-transform duration-200 group-hover:translate-x-1">
                          <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                        </span>
                      </div>
                    </div>
                  </button>
                </Reveal>
              </Parallax>

              {/* 03 — For Industry Mentors */}
              <Parallax speed={-18} className="h-full">
                <Reveal delay={160} className="h-full">
                  <button
                    type="button"
                    onClick={() => onNavigate('mentor-onboarding')}
                    className="group mc-card-lift h-full w-full text-left bg-[#F7F8FA] border border-black/[0.06] rounded-[28px] p-5 sm:p-6 flex flex-col justify-between gap-8 cursor-pointer"
                  >
                    <div className="flex flex-col gap-2 px-1">
                      <h3 className="font-headline text-headline-md font-medium text-[#090D12] leading-snug">
                        For Industry Mentors
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        Host 2–4 sessions monthly and scout top-percentile talent early.
                      </p>
                    </div>
                    <div className="relative rounded-[22px] bg-brand-blue-tint text-[#090D12] border border-brand-blue/20 p-6 min-h-[190px] flex flex-col justify-between overflow-hidden">
                      <span className="font-label text-label-md text-brand-blue">Apply as Mentor</span>
                      <div className="flex items-end justify-between">
                        <span className="mc-bento-num font-headline text-brand-blue tabular-nums">03</span>
                        <span className="w-10 h-10 rounded-full bg-brand-blue text-white inline-flex items-center justify-center transition-transform duration-200 group-hover:translate-x-1">
                          <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                        </span>
                      </div>
                    </div>
                  </button>
                </Reveal>
              </Parallax>
            </div>
          </div>
        </section>

        {/* 3. About MentorCampus + Giant Editorial Metric Rows */}
        <section id="about" className="bg-white border-y border-light-outline-variant/60 py-16 sm:py-24">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
            {/* Who is MentorCampus Intro */}
            <Reveal>
              <div className="max-w-3xl flex flex-col gap-4 pb-12 sm:pb-16 border-b border-light-outline-variant/60">
                <span className="font-label text-label-md uppercase tracking-widest text-brand-blue">
                  About MentorCampus
                </span>
                <h2
                  className="font-headline font-semibold tracking-[-0.03em] leading-[1.08] text-[#090D12] text-balance"
                  style={{ fontSize: 'clamp(2rem, 4.2vw, 3.35rem)' }}
                >
                  Bridging the chasm between classrooms and industry reality.
                </h2>
                <p className="font-body text-body-lg text-light-on-surface-variant leading-relaxed text-pretty">
                  Higher education teaches theory. Industry demands instincts. MentorCampus embeds battle-tested practitioners directly into college life so students graduate with proven direction.
                </p>
              </div>
            </Reveal>

            <div className="divide-y divide-light-outline-variant/60">
              {/* Row 1: 500+ */}
              <Reveal>
                <div className="py-10 sm:py-12 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div
                    data-mc-parallax=""
                    style={{ ['--mc-x-speed' as string]: '-26px' }}
                    className="mc-scroll-x md:col-span-6 relative flex items-center"
                  >
                    <span
                      style={{ ['--chip-rot' as string]: '-6deg' }}
                      className="mc-float-chip hidden sm:inline-block absolute -top-3 left-14 px-3 py-1 rounded-full bg-brand-blue text-white font-label text-[11px] shadow-sm"
                    >
                      Enterprise Leaders
                    </span>
                    <CountUp end={500} suffix="+" className="mc-giant-num font-headline text-[#090D12] tabular-nums" />
                  </div>
                  <p className="md:col-span-6 font-body text-body-lg text-light-on-surface-variant leading-relaxed">
                    Vetted leaders across Ford Motor Company, Verizon, Capgemini, Deloitte, PayPal, StartupTN, and ELCOT mentoring students directly.
                  </p>
                </div>
              </Reveal>

              {/* Row 2: 10K+ */}
              <Reveal delay={60}>
                <div className="py-10 sm:py-12 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div
                    data-mc-parallax=""
                    style={{ ['--mc-x-speed' as string]: '26px' }}
                    className="mc-scroll-x md:col-span-6 relative flex items-center"
                  >
                    <span
                      style={{ ['--chip-rot' as string]: '3deg' }}
                      className="mc-float-chip hidden sm:inline-block absolute -top-3 left-16 px-3 py-1 rounded-full bg-[#090D12] text-white font-label text-[11px] shadow-sm"
                    >
                      Mentorship Minutes
                    </span>
                    <CountUp end={10} suffix="K+" className="mc-giant-num font-headline text-[#090D12] tabular-nums" />
                  </div>
                  <p className="md:col-span-6 font-body text-body-lg text-light-on-surface-variant leading-relaxed">
                    Live 1:1 diagnostics, architecture reviews, and executive campus roundtables delivered with zero theoretical fluff.
                  </p>
                </div>
              </Reveal>

              {/* Row 3: 100% */}
              <Reveal delay={120}>
                <div className="py-10 sm:py-12 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div
                    data-mc-parallax=""
                    style={{ ['--mc-x-speed' as string]: '-22px' }}
                    className="mc-scroll-x md:col-span-6 relative flex items-center"
                  >
                    <span
                      style={{ ['--chip-rot' as string]: '-3deg' }}
                      className="mc-float-chip hidden sm:inline-block absolute -top-3 left-12 px-3 py-1 rounded-full bg-brand-blue-tint text-brand-blue border border-brand-blue/20 font-label text-[11px]"
                    >
                      Direct Exposure
                    </span>
                    <CountUp end={100} suffix="%" className="mc-giant-num font-headline text-[#090D12] tabular-nums" />
                  </div>
                  <p className="md:col-span-6 font-body text-body-lg text-light-on-surface-variant leading-relaxed">
                    Real conversations with hiring managers and founders — helping campuses elevate placements and student confidence.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 4. Curated Session Formats — Editorial Bento Showcase */}
        {activeFormat && (
          <section id="blueprint" className="relative overflow-hidden py-20 sm:py-24 bg-[#F5F6F8] border-b border-light-outline-variant/60">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col gap-10">
              <Reveal>
                <div className="text-center max-w-2xl mx-auto flex flex-col gap-3">
                  <span className="font-label text-label-md uppercase tracking-widest text-brand-blue">
                    Curated Session Formats
                  </span>
                  <h2
                    className="font-headline font-semibold tracking-[-0.03em] leading-[1.08] text-[#090D12]"
                    style={{ fontSize: 'clamp(1.9rem, 3.8vw, 3rem)' }}
                  >
                    Built for real dialogue &amp; growth.
                  </h2>
                </div>
              </Reveal>

              {/* Polyroc-Style 4-Card Bento Grid (Black / Blue / White) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                {/* LEFT 2/3 COLUMN */}
                <div className="lg:col-span-8 flex flex-col gap-5">
                  {/* Top Row: Pathways + Mentorship Tree */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Card 1: Session Pathways Selector */}
                    <Reveal delay={0} className="h-full">
                      <div className="mc-card-lift h-full bg-white rounded-[28px] border border-black/[0.06] shadow-[0_12px_36px_-20px_rgba(9,13,18,0.14)] overflow-hidden flex flex-col justify-between min-h-[300px]">
                        <div className="p-6 sm:p-7 flex flex-col gap-2">
                          <h3 className="font-headline text-[28px] font-medium tracking-[-0.02em] text-[#090D12] leading-tight">
                            Formats
                          </h3>
                          <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
                            Pick a <strong className="font-semibold text-[#090D12]">live session format</strong> tailored to your campus goals.
                          </p>
                        </div>

                        {/* Dark Editorial Strip with Overlaid Format Pills */}
                        <div className="relative mx-3 mb-3 rounded-[20px] bg-[#090D12] overflow-hidden p-5 pt-12 flex flex-col justify-end min-h-[146px]">
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -right-10 -top-10 w-40 h-40 rounded-full bg-brand-blue/40 blur-2xl"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute left-4 top-4 font-mono text-[11px] text-white/55 uppercase tracking-wider"
                          >
                            {sessionFormats.length} live formats
                          </div>

                          <div
                            role="tablist"
                            aria-label="Curated session formats"
                            className="relative z-10 flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
                          >
                            {sessionFormats.map((fmt) => {
                              const active = fmt.id === activeFormat.id;
                              return (
                                <button
                                  key={fmt.id}
                                  type="button"
                                  role="tab"
                                  aria-selected={active}
                                  onClick={() => setActiveFormatId(fmt.id)}
                                  className={`apple-press shrink-0 px-3.5 py-2 rounded-full font-label text-[12px] whitespace-nowrap transition-all cursor-pointer ${
                                    active
                                      ? 'bg-brand-blue text-white shadow-md'
                                      : 'bg-white/90 text-[#090D12] hover:bg-white'
                                  }`}
                                >
                                  {fmt.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </Reveal>

                    {/* Card 2: Mentorship — Interactive Spotlight Showcase */}
                    <Reveal delay={80} className="h-full">
                      {(() => {
                        const rail = featuredAvatars.slice(0, 4);
                        const activeMentor = rail[spotlightIdx] || rail[0] || mentors[0];
                        const remaining = Math.max(0, mentors.length - rail.length);
                        const badge = activeMentor
                          ? getTrackBadgeStyle(activeMentor.trackLabel || activeMentor.track)
                          : null;

                        return (
                          <div className="mc-card-lift h-full bg-white rounded-[28px] border border-black/[0.06] shadow-[0_12px_36px_-20px_rgba(9,13,18,0.14)] overflow-hidden flex flex-col justify-between min-h-[300px]">
                            <div className="p-6 sm:p-7 pb-4 flex flex-col gap-2">
                              <h3 className="font-headline text-[28px] font-medium tracking-[-0.02em] text-[#090D12] leading-tight">
                                Mentorship
                              </h3>
                              <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
                                Direct access to <strong className="font-semibold text-[#090D12]">verified leaders</strong> across every track.
                              </p>
                            </div>

                            {/* Inset Soft-Blue Stage (mirrors Formats card symmetry) */}
                            <div className="relative mx-3 mb-3 rounded-[20px] bg-gradient-to-b from-[#EFF6FF] to-[#E3EEFF] border border-brand-blue/15 p-3.5 flex flex-col justify-between gap-3 min-h-[146px]">
                              {/* Top Interactive Avatar Rail */}
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5">
                                  {rail.map((m, idx) => {
                                    const selected = idx === spotlightIdx;
                                    return (
                                      <button
                                        key={m.id}
                                        type="button"
                                        onMouseEnter={() => setSpotlightIdx(idx)}
                                        onFocus={() => setSpotlightIdx(idx)}
                                        onClick={() => setSpotlightIdx(idx)}
                                        aria-label={`Preview ${m.name}`}
                                        className={`relative rounded-full transition-all duration-200 cursor-pointer ${
                                          selected
                                            ? 'scale-110 ring-2 ring-brand-blue ring-offset-2 ring-offset-[#EFF6FF] z-10'
                                            : 'opacity-70 hover:opacity-100 hover:scale-105'
                                        }`}
                                      >
                                        <AvatarCircle mentor={m} size="w-9 h-9" />
                                      </button>
                                    );
                                  })}
                                  {remaining > 0 && (
                                    <button
                                      type="button"
                                      onClick={() => onNavigate('directory')}
                                      title="View all mentors"
                                      className="w-9 h-9 rounded-full bg-white border border-brand-blue/20 text-brand-blue font-mono text-[11px] font-semibold inline-flex items-center justify-center hover:bg-brand-blue hover:text-white transition-colors cursor-pointer"
                                    >
                                      +{remaining}
                                    </button>
                                  )}
                                </div>
                                <span className="hidden sm:inline-flex w-2 h-2 rounded-full bg-brand-blue animate-mc-pulse-dot" aria-hidden="true" />
                              </div>

                              {/* Dynamic Elevated Mentor Spotlight Pill Card */}
                              {activeMentor && (
                                <button
                                  key={activeMentor.id}
                                  type="button"
                                  onClick={() => onSelectMentor(activeMentor)}
                                  className="group apple-press animate-fade-in w-full flex items-center justify-between gap-3 rounded-2xl bg-white border border-black/[0.06] shadow-[0_6px_18px_-8px_rgba(9,13,18,0.16)] px-3.5 py-2.5 text-left cursor-pointer hover:border-brand-blue/30 transition-colors"
                                >
                                  <div className="flex flex-col min-w-0 gap-0.5">
                                    <div className="flex items-center gap-2 min-w-0">
                                      <span className="font-label text-[13px] font-semibold text-[#090D12] truncate">
                                        {activeMentor.name}
                                      </span>
                                      {badge && (
                                        <span className="hidden sm:inline-flex shrink-0 px-1.5 py-0.5 rounded bg-brand-blue-tint text-brand-blue font-label text-[10px]">
                                          {activeMentor.track.toUpperCase()}
                                        </span>
                                      )}
                                    </div>
                                    <span className="font-body text-[11px] text-light-on-surface-variant truncate">
                                      {formatMentorShortRole(activeMentor.role)}
                                    </span>
                                  </div>
                                  <span className="w-8 h-8 rounded-full bg-[#090D12] group-hover:bg-brand-blue text-white inline-flex items-center justify-center shrink-0 transition-colors">
                                    <span className="mc-arrow-slide material-symbols-outlined text-[16px]">arrow_forward</span>
                                  </span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </Reveal>
                  </div>

                  {/* Card 3: Wide Active Session Format Feature Card */}
                  <Reveal delay={140}>
                    <div
                      key={activeFormat.id}
                      className="animate-fade-in relative rounded-[28px] bg-gradient-to-br from-[#090D12] via-[#0B2248] to-[#0969DA] text-white p-6 sm:p-8 lg:p-9 overflow-hidden shadow-[0_24px_60px_-24px_rgba(9,13,18,0.42)] grid grid-cols-1 md:grid-cols-12 gap-8 items-center min-h-[250px]"
                    >
                      <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-20 w-64 h-64 rounded-full bg-brand-blue/35 blur-3xl" />

                      {/* Left Copy + Dual Pills */}
                      <div className="relative z-10 md:col-span-6 flex flex-col gap-3.5">
                        <span className="font-mono text-[11px] uppercase tracking-widest text-white/70">
                          {activeFormat.eyebrow}
                        </span>
                        <h3 className="font-headline text-[26px] sm:text-[30px] font-medium tracking-[-0.025em] leading-[1.1] text-white">
                          {activeFormat.title}
                        </h3>
                        <p className="font-body text-body-sm sm:text-body-md text-white/80 leading-relaxed line-clamp-3">
                          {activeFormat.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-2.5 pt-1">
                          <button
                            type="button"
                            onClick={() => onNavigate('home', 'join')}
                            className="apple-press min-h-[40px] inline-flex items-center gap-1.5 bg-white text-[#090D12] px-5 py-2 rounded-full font-label text-[13px] hover:bg-brand-blue-tint cursor-pointer"
                          >
                            <span>{activeFormat.ctaLabel || 'Request Format'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onNavigate('directory')}
                            className="apple-press min-h-[40px] inline-flex items-center gap-1.5 bg-white/15 text-white border border-white/25 px-5 py-2 rounded-full font-label text-[13px] hover:bg-white/25 cursor-pointer"
                          >
                            <span>Explore Mentors</span>
                          </button>
                        </div>
                      </div>

                      {/* Right Stacked Tilted Metric Sheet (Curled Document Vibe) */}
                      <div className="relative z-10 md:col-span-6 flex items-center justify-center md:justify-end">
                        <div className="relative w-full max-w-[300px] h-[200px]">
                          {/* Back tilted card */}
                          <div
                            aria-hidden="true"
                            className="absolute right-0 top-2 w-[210px] h-[175px] rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 rotate-[7deg] p-4 flex flex-col justify-between"
                          >
                            <span className="font-mono text-[10px] text-white/75 uppercase">Outcome</span>
                            <span className="font-headline text-[15px] text-white font-medium leading-snug">
                              {activeFormat.outcome}
                            </span>
                          </div>
                          {/* Front crisp white spec sheet */}
                          <div className="relative w-[225px] rounded-2xl bg-white text-[#090D12] shadow-2xl p-5 -rotate-[3deg] hover:rotate-0 transition-transform duration-300 flex flex-col gap-3">
                            <div className="flex items-center justify-between border-b border-black/[0.06] pb-2">
                              <span className="font-label text-[11px] font-semibold text-brand-blue uppercase tracking-wider">
                                Session Brief
                              </span>
                              <span className="w-2 h-2 rounded-full bg-brand-blue" />
                            </div>
                            <div className="flex flex-col gap-2 text-[12px]">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-light-on-surface-variant">Duration</span>
                                <span className="font-semibold text-[#090D12]">{activeFormat.duration}</span>
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-light-on-surface-variant">Format</span>
                                <span className="font-semibold text-[#090D12] text-right truncate max-w-[115px]">{activeFormat.format}</span>
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-light-on-surface-variant">Capacity</span>
                                <span className="font-semibold text-[#090D12] text-right truncate max-w-[115px]">{activeFormat.attendeeCap}</span>
                              </div>
                            </div>
                            <div className="pt-1 border-t border-black/[0.06] font-body text-[11px] text-light-on-surface-variant truncate">
                              Goal: <strong className="text-[#090D12]">{activeFormat.outcome}</strong>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Reveal>
                </div>

                {/* RIGHT 1/3 TALL CARD: Discover Your Path + Blue Topographic Wave */}
                <Reveal delay={100} className="lg:col-span-4 h-full">
                  <div className="mc-card-lift h-full bg-white rounded-[28px] border border-black/[0.06] shadow-[0_12px_36px_-20px_rgba(9,13,18,0.14)] overflow-hidden flex flex-col justify-between min-h-[460px]">
                    {/* Top Mini Brand Chrome */}
                    <div className="px-6 py-4 border-b border-black/[0.05] flex items-center justify-between">
                      <div className="inline-flex items-center gap-2">
                        <img
                          src="/Mentor Campus Handshake Logo.png"
                          alt=""
                          className="h-4 w-auto object-contain"
                        />
                        <span className="font-label text-[12px] font-semibold text-[#090D12]">
                          MentorCampus
                        </span>
                      </div>
                      <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant">
                        tune
                      </span>
                    </div>

                    {/* Center Copy + Jump Search Pill */}
                    <div className="px-6 pt-8 pb-4 text-center flex flex-col items-center gap-3">
                      <h3 className="font-headline text-[28px] font-medium tracking-[-0.025em] leading-[1.12] text-[#090D12]">
                        Discover your mentorship path
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant max-w-[260px]">
                        Stay organized with your <strong className="font-semibold text-[#090D12]">live</strong> session schedule.
                      </p>

                      <button
                        type="button"
                        onClick={() => onNavigate('directory')}
                        className="apple-press mt-2 w-full max-w-[260px] flex items-center justify-between gap-2 pl-4 pr-1.5 py-1.5 rounded-full bg-[#F5F6F8] border border-black/[0.07] hover:border-brand-blue/40 transition-colors cursor-pointer"
                      >
                        <span className="font-body text-[12px] text-light-on-surface-variant truncate">
                          Search mentors &amp; tracks...
                        </span>
                        <span className="w-8 h-8 rounded-full bg-brand-blue text-white inline-flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-[16px]">search</span>
                        </span>
                      </button>
                    </div>

                    {/* Bottom Layered Blue Wave Visual + Real Company Names */}
                    <div className="relative mt-auto pt-8">
                      <svg
                        viewBox="0 0 400 210"
                        fill="none"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                        className="w-full h-[180px] sm:h-[210px] block"
                      >
                        <path d="M0 110 C90 40, 170 150, 270 75 C330 30, 365 65, 400 45 L400 210 L0 210 Z" fill="#EFF6FF" />
                        <path d="M0 128 C95 62, 175 162, 275 94 C335 52, 370 84, 400 66 L400 210 L0 210 Z" fill="#DBEAFE" />
                        <path d="M0 146 C100 84, 180 176, 280 114 C338 78, 372 106, 400 90 L400 210 L0 210 Z" fill="#93C5FD" fillOpacity="0.6" />
                        <path d="M0 164 C110 110, 190 186, 290 132 C342 104, 375 128, 400 118 L400 210 L0 210 Z" fill="#0969DA" fillOpacity="0.82" />
                        <path d="M0 182 C115 138, 200 198, 300 154 C350 132, 378 150, 400 144 L400 210 L0 210 Z" fill="#090D12" />
                      </svg>
                      <div className="absolute bottom-3 inset-x-4 flex items-center justify-between text-white/75 font-label text-[10px] uppercase tracking-wider">
                        <span>Ford</span>
                        <span>Verizon</span>
                        <span>Deloitte</span>
                        <span>StartupTN</span>
                      </div>
                    </div>
                  </div>
                </Reveal>
              </div>
            </div>
          </section>
        )}

        {/* 5. Distinguished Mentors Directory Preview (Live API Data) */}
        <section id="mentors" className="py-20 sm:py-24 bg-white border-b border-light-outline-variant/60">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col gap-10">
            <Reveal>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="flex flex-col gap-2 max-w-2xl">
                  <span className="font-label text-label-md uppercase tracking-widest text-brand-blue">
                    Distinguished Mentors
                  </span>
                  <h2
                    className="font-headline font-semibold tracking-[-0.03em] leading-[1.1] text-[#090D12]"
                    style={{ fontSize: 'clamp(1.9rem, 3.8vw, 3rem)' }}
                  >
                    Meet the leaders mentoring on campus.
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('directory')}
                  className="apple-press min-h-[44px] inline-flex items-center justify-center gap-1.5 bg-[#090D12] text-white px-5 py-2.5 rounded-full font-label text-[13px] shrink-0 cursor-pointer"
                >
                  <span>Full Directory ({mentors.length})</span>
                  <span className="mc-arrow-slide material-symbols-outlined text-[16px]">arrow_forward</span>
                </button>
              </div>
            </Reveal>

            <div role="tablist" aria-label="Mentor industry tracks" className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {TRACK_FILTERS.map((filter) => {
                const active = activeTrack === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTrack(filter.id)}
                    className={`min-h-[40px] px-4 py-2 rounded-full font-label text-[13px] whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-brand-blue text-white'
                        : 'bg-[#F7F8FA] border border-black/[0.06] text-light-on-surface-variant hover:text-[#090D12]'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {filteredMentors.map((mentor, idx) => {
                const badge = getTrackBadgeStyle(mentor.trackLabel || mentor.track);
                return (
                  <Reveal key={mentor.id} delay={(idx % 3) * 60}>
                    <article className="mc-card-lift h-full bg-[#F7F8FA] border border-black/[0.05] rounded-[24px] p-6 flex flex-col justify-between gap-5">
                      <div className="flex flex-col gap-4">
                        <header className="flex items-center gap-3.5">
                          <AvatarCircle mentor={mentor} size="w-14 h-14" />
                          <div className="flex flex-col gap-0.5 min-w-0">
                            <h3 className="font-headline text-title-lg font-medium text-[#090D12] truncate">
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
                      <footer className="pt-4 border-t border-black/[0.06] flex items-center justify-between gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full font-label text-label-md truncate ${badge.bg} ${badge.text}`}>
                          {mentor.trackLabel || badge.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectMentor(mentor)}
                          className="inline-flex items-center gap-1 text-brand-blue hover:underline font-label text-[13px] shrink-0 cursor-pointer"
                        >
                          <span>View Profile</span>
                          <span className="mc-arrow-slide material-symbols-outlined text-[16px]">arrow_forward</span>
                        </button>
                      </footer>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. Staggered Testimonials (Reference Video Frame 12) */}
        {testimonials.length > 0 && (
          <section id="benefits" className="py-20 sm:py-28 bg-white">
            <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col gap-14">
              <Reveal>
                <div className="text-center max-w-xl mx-auto">
                  <h2
                    className="font-headline font-semibold tracking-[-0.03em] leading-[1.1] text-[#090D12]"
                    style={{ fontSize: 'clamp(1.9rem, 3.8vw, 3rem)' }}
                  >
                    See What Students &amp; Deans Have To Say!
                  </h2>
                </div>
              </Reveal>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7 items-center">
                {testimonials.slice(0, 3).map((t, i) => (
                  <Reveal key={t.id} delay={i * 80} className={i === 1 ? 'md:-translate-y-4' : ''}>
                    <blockquote
                      className={`mc-card-lift rounded-[26px] p-7 sm:p-8 flex flex-col justify-between gap-6 border ${
                        i === 1
                          ? 'bg-[#090D12] text-white border-[#090D12] shadow-[0_24px_60px_-24px_rgba(9,13,18,0.45)]'
                          : 'bg-[#F7F8FA] text-[#090D12] border-black/[0.05]'
                      }`}
                    >
                      <div className="flex flex-col gap-3">
                        <span
                          aria-hidden="true"
                          className={`font-headline text-[54px] leading-none font-bold select-none ${
                            i === 1 ? 'text-[#60A5FA]' : 'text-brand-blue'
                          }`}
                        >
                          “
                        </span>
                        <p className={`font-body text-body-md leading-relaxed ${i === 1 ? 'text-white/90' : 'text-[#090D12]/85'}`}>
                          {t.quote}
                        </p>
                      </div>
                      <footer className="flex flex-col pt-3 border-t border-current/10">
                        <span className="font-label text-label-lg">{t.author}</span>
                        <span className={`font-body text-body-sm ${i === 1 ? 'text-white/65' : 'text-light-on-surface-variant'}`}>
                          {t.role}
                        </span>
                      </footer>
                    </blockquote>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 7. Minimal Hairline FAQ (Reference Video Frame 13) */}
        <section id="faq" className="py-16 sm:py-24 bg-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 flex flex-col gap-12">
            <Reveal>
              <h2
                className="text-center font-headline font-semibold tracking-[-0.03em] leading-[1.1] text-[#090D12]"
                style={{ fontSize: 'clamp(1.9rem, 3.8vw, 3rem)' }}
              >
                Frequently Asked Questions
              </h2>
            </Reveal>

            <div
              className="divide-y divide-black/[0.08] border-y border-black/[0.08]"
              onMouseLeave={() => setOpenFaq(-1)}
            >
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    onMouseEnter={() => setOpenFaq(idx)}
                    className={`transition-colors duration-200 ${
                      isOpen ? 'bg-brand-blue-tint/35 px-4 -mx-4 rounded-xl' : ''
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      onFocus={() => setOpenFaq(idx)}
                      className="w-full py-5 sm:py-6 text-left flex items-center justify-between gap-4 transition-colors cursor-pointer"
                    >
                      <span
                        className={`font-body text-title-md font-medium transition-colors duration-200 ${
                          isOpen ? 'text-brand-blue' : 'text-[#090D12]'
                        }`}
                      >
                        {item.q}
                      </span>
                      <span
                        className={`material-symbols-outlined text-[20px] shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isOpen ? 'rotate-180 text-brand-blue' : 'text-light-on-surface-variant'
                        }`}
                      >
                        expand_more
                      </span>
                    </button>
                    <div
                      className="grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={{
                        gridTemplateRows: isOpen ? '1fr' : '0fr',
                        opacity: isOpen ? 1 : 0,
                      }}
                    >
                      <div className="overflow-hidden">
                        <p className="pb-6 font-body text-body-md text-light-on-surface-variant leading-relaxed">
                          {item.a}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 8. Large Rounded Blue Banner CTA + Full-Screen Start a Chapter Form (Reference Video Frame 14) */}
        <section id="join" className="relative z-20 bg-white py-10 sm:py-16 px-4 sm:px-6 lg:px-10">
          <div
            data-mc-parallax=""
            className="mc-scroll-scale max-w-[1360px] mx-auto rounded-[32px] sm:rounded-[40px] bg-brand-blue text-white p-6 sm:p-10 lg:p-16 relative"
          >
            {/* Clip only decorative shapes so dropdowns can overflow freely */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[32px] sm:rounded-[40px]">
              <div className="absolute -right-28 -top-28 w-[420px] h-[420px] rounded-full border-[40px] border-white/10" />
              <div className="absolute -left-24 -bottom-24 w-[320px] h-[320px] rounded-full bg-white/10 blur-3xl" />
            </div>

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <div className="lg:col-span-5 flex flex-col gap-5">
                <span className="font-label text-label-md uppercase tracking-widest text-white/80">
                  Start a Chapter
                </span>
                <h2
                  className="font-headline font-semibold tracking-[-0.03em] leading-[1.08] text-white text-balance"
                  style={{ fontSize: 'clamp(2rem, 3.8vw, 3.25rem)' }}
                >
                  Bring MentorCampus to your institution.
                </h2>
                <p className="font-body text-body-lg text-white/85 leading-relaxed">
                  Tell us about your college or background. We will schedule a personalized onboarding call and match track leaders within 48 hours.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('student-onboarding')}
                    className="apple-press min-h-[44px] px-4 py-2 rounded-full border border-white/35 bg-white/10 text-white font-label text-[13px] hover:bg-white/20 cursor-pointer"
                  >
                    Student Onboarding →
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('mentor-onboarding')}
                    className="apple-press min-h-[44px] px-4 py-2 rounded-full border border-white/35 bg-white/10 text-white font-label text-[13px] hover:bg-white/20 cursor-pointer"
                  >
                    Mentor Onboarding →
                  </button>
                </div>
              </div>

              <form
                onSubmit={handleSubmitChapterForm}
                className="lg:col-span-7 bg-white text-[#090D12] rounded-[24px] p-6 sm:p-8 lg:p-10 shadow-[0_24px_60px_-20px_rgba(9,13,18,0.35)] flex flex-col gap-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-[#090D12]">Your Full Name</span>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Dr. K. Karthik"
                      className="w-full min-h-[46px] rounded-xl bg-white border border-light-outline-variant px-3.5 py-2.5 text-body-md text-[#090D12] placeholder:text-light-outline focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-[#090D12]">Institution / Organization</span>
                    <input
                      type="text"
                      required
                      value={institution}
                      onChange={(e) => setInstitution(e.target.value)}
                      placeholder="College or Enterprise Name"
                      className="w-full min-h-[46px] rounded-xl bg-white border border-light-outline-variant px-3.5 py-2.5 text-body-md text-[#090D12] placeholder:text-light-outline focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-[#090D12]">Official Email</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="dean@institution.edu.in"
                    className="w-full min-h-[46px] rounded-xl bg-white border border-light-outline-variant px-3.5 py-2.5 text-body-md text-[#090D12] placeholder:text-light-outline focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none"
                  />
                </label>

                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-[#090D12]">Role / Affiliation</span>
                  <AppleSelect
                    ariaLabel="Role or Affiliation"
                    value={role}
                    onChange={(val) => setRole(val as 'college' | 'student' | 'mentor' | 'other')}
                    options={[
                      { value: 'college', label: 'College Faculty / Placement Dean', description: 'Launch a Campus Chapter' },
                      { value: 'student', label: 'Student Chapter Lead', description: 'Represent your college' },
                      { value: 'mentor', label: 'Industry Practitioner / Mentor', description: 'Host sessions & clinics' },
                      { value: 'other', label: 'Other', description: 'Specify your preferred track' },
                    ]}
                  />
                </div>

                {shouldAskTrack && (
                  <div className="flex flex-col gap-3 animate-fade-in">
                    <div className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-[#090D12]">Preferred Track</span>
                      <AppleSelect
                        ariaLabel="Preferred Track"
                        value={preferredTrack}
                        onChange={setPreferredTrack}
                        options={[
                          'Artificial Intelligence',
                          'Human Resources',
                          'Founders & Startups',
                          'Gov & Policy',
                          'IoT & Cybersecurity',
                          'Other',
                        ]}
                      />
                    </div>

                    {preferredTrack === 'Other' && (
                      <label className="flex flex-col gap-1.5 animate-fade-in">
                        <span className="font-label text-label-md text-[#090D12]">Specify Track</span>
                        <input
                          type="text"
                          required
                          value={customTrack}
                          onChange={(e) => setCustomTrack(e.target.value)}
                          placeholder="e.g., Product Design, FinTech, Robotics"
                          className="w-full min-h-[46px] rounded-xl bg-white border border-light-outline-variant px-3.5 py-2.5 text-body-md text-[#090D12] placeholder:text-light-outline focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none"
                        />
                      </label>
                    )}
                  </div>
                )}

                {submitError && (
                  <p className="font-body text-body-sm text-[#090D12] bg-[#F1F5F9] border border-light-outline-variant rounded-xl px-3.5 py-2.5">
                    {submitError}
                  </p>
                )}

                {submitMessage && (
                  <p className="font-body text-body-sm text-brand-blue bg-brand-blue-tint border border-brand-blue/25 rounded-xl px-3.5 py-2.5 flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">check_circle</span>
                    <span>{submitMessage}</span>
                  </p>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="apple-press mc-btn-sheen w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 bg-[#090D12] text-white px-8 py-3 rounded-full hover:bg-[#1F2328] font-label text-label-lg disabled:opacity-60 cursor-pointer"
                  >
                    <span>{submitting ? 'Submitting...' : 'Submit Chapter Application'}</span>
                    <span className="mc-arrow-slide material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>
      </main>

      <StitchFooter onNavigate={onNavigate} />
    </div>
  );
};

export const AvatarCircle: React.FC<{ mentor: PublicMentor; size?: string; className?: string }> = ({
  mentor,
  size = 'w-12 h-12',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (mentor.image && !failed) {
    return (
      <img
        src={mentor.image}
        alt={mentor.name}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={`${size} rounded-full object-cover object-top border border-light-outline-variant bg-light-surface-container-low shrink-0 shadow-sm ${className}`}
      />
    );
  }

  return (
    <span
      className={`${size} rounded-full inline-flex items-center justify-center font-headline text-label-lg text-white shrink-0 border border-light-outline-variant shadow-sm ${className}`}
      style={{ backgroundColor: mentor.color || '#0969DA' }}
    >
      {mentor.initials || mentor.name.slice(0, 2).toUpperCase()}
    </span>
  );
};
