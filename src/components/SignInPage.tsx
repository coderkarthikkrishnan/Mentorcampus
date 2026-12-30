import React, { useMemo, useState } from 'react';
import { api } from '../api';
import type { PublicMentor } from '../types';
import { findAccountByCredentials, type StudentProfile } from './studentSession';
import type { AppRoute } from './trackUtils';

interface SignInPageProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  onAdminLoginSuccess: () => Promise<void>;
  onStudentSignIn: (profile: StudentProfile) => void;
  mentors?: PublicMentor[];
}

export const SignInPage: React.FC<SignInPageProps> = ({
  onNavigate,
  onAdminLoginSuccess,
  onStudentSignIn,
  mentors = [],
}) => {
  const [role, setRole] = useState<'student' | 'mentor' | 'admin'>('student');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  const avatars = useMemo(() => {
    const withImg = mentors.filter((m) => Boolean(m.image));
    return withImg.length >= 3 ? withImg.slice(0, 3) : mentors.slice(0, 3);
  }, [mentors]);

  const roleLabels = {
    student: 'Sign in as Student',
    mentor: 'Sign in as Mentor',
    admin: 'Sign in to Admin',
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMouse({
      x: (e.clientX - rect.left) / rect.width - 0.5,
      y: (e.clientY - rect.top) / rect.height - 0.5,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanUser = username.trim();
    if (!cleanUser || !password) {
      setError('Please enter your username and password.');
      return;
    }

    if (role === 'admin') {
      setSubmitting(true);
      try {
        await api.login(cleanUser, password);
        await onAdminLoginSuccess();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Invalid username or password.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const account = findAccountByCredentials(cleanUser, password, role);
    if (!account) {
      setError(
        `No verified ${role} account matched those credentials. MentorCampus issues your username and password after verification.`
      );
      return;
    }

    if (role === 'student') {
      onStudentSignIn(
        account.profile || {
          name: account.name,
          email: account.email,
          college: 'MentorCampus Chapter',
          gradYear: 'Verified Student',
          tracks: ['Artificial Intelligence'],
          goal: '1:1 Mentorship & Career Direction',
          github: '',
          slot: 'Weekday Evenings (5:00 PM – 8:30 PM)',
          onboardedAt: account.createdAt,
          username: account.username,
        }
      );
      return;
    }

    onNavigate('directory');
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setMouse({ x: 0, y: 0 })}
      className="relative min-h-screen w-full bg-[#F5F7FB] text-[#090D12] font-body flex flex-col items-center justify-center overflow-hidden px-4 py-12"
    >
      {/* Subtle Top-Left Back Link */}
      <button
        type="button"
        onClick={() => onNavigate('home', 'top')}
        className="apple-press fixed top-5 left-5 z-30 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/85 backdrop-blur-xl border border-black/[0.08] text-[13px] font-label text-[#090D12] hover:border-brand-blue/40 hover:text-brand-blue shadow-sm cursor-pointer"
      >
        <span className="material-symbols-outlined text-[16px]">arrow_back</span>
        <span>Back</span>
      </button>

      {/* Center Stage: Floating Card + Tightly Packed Layered Collage */}
      <div className="relative w-full max-w-[410px] flex flex-col items-center">
        <div className="relative w-full">
          {/* Tight Collage Layer Hugging Card Perimeter */}
          <div aria-hidden="true" className="hidden sm:block pointer-events-none select-none">
            {/* Top-left tilted dark card */}
            <div
              style={{ transform: `translate3d(${mouse.x * -10}px, ${mouse.y * -8}px, 0) rotate(-10deg)` }}
              className="absolute -top-7 -left-9 w-36 h-24 rounded-2xl bg-[#090D12] shadow-xl p-3.5 flex flex-col justify-between transition-transform duration-300 ease-out"
            >
              <span className="w-6 h-6 rounded-lg bg-brand-blue text-white inline-flex items-center justify-center">
                <span className="material-symbols-outlined text-[15px]">school</span>
              </span>
              <span className="font-mono text-[9px] text-white/65 uppercase tracking-wider">Campus Hub</span>
            </div>

            {/* Top-right tilted blue ring card */}
            <div
              style={{ transform: `translate3d(${mouse.x * 12}px, ${mouse.y * -8}px, 0) rotate(9deg)` }}
              className="absolute -top-6 -right-9 w-32 h-28 rounded-2xl bg-brand-blue shadow-xl flex items-center justify-center transition-transform duration-300 ease-out"
            >
              <div className="w-14 h-14 rounded-full border-[5px] border-white/85 flex items-center justify-center">
                <div className="w-4 h-4 rounded-full bg-white" />
              </div>
            </div>

            {/* Left upper tactile frosted tile */}
            <div
              style={{ transform: `translate3d(${mouse.x * -14}px, ${mouse.y * -4}px, 0) rotate(-7deg)` }}
              className="absolute top-20 -left-14 w-24 h-24 rounded-3xl bg-white border border-black/[0.08] shadow-[0_18px_40px_-14px_rgba(9,13,18,0.18)] flex items-center justify-center transition-transform duration-300 ease-out"
            >
              <div className="w-14 h-14 rounded-full bg-[#F1F5F9] border border-black/[0.06] flex items-center justify-center shadow-inner">
                <span className="material-symbols-outlined text-[22px] text-brand-blue">co_present</span>
              </div>
            </div>

            {/* Left lower soft blue dotted tile */}
            <div
              style={{ transform: `translate3d(${mouse.x * -12}px, ${mouse.y * 8}px, 0) rotate(-10deg)` }}
              className="absolute bottom-14 -left-12 w-24 h-32 rounded-2xl bg-[#DBEAFE] border border-brand-blue/20 shadow-lg p-2.5 transition-transform duration-300 ease-out"
            >
              <div
                className="w-full h-full rounded-xl opacity-75"
                style={{
                  backgroundImage: 'radial-gradient(#0969DA 1.4px, transparent 1.4px)',
                  backgroundSize: '10px 10px',
                }}
              />
            </div>

            {/* Right upper crisp white geometric card */}
            <div
              style={{ transform: `translate3d(${mouse.x * 14}px, ${mouse.y * 2}px, 0) rotate(8deg)` }}
              className="absolute top-24 -right-14 w-24 h-28 rounded-2xl bg-white border border-black/[0.08] shadow-[0_18px_40px_-14px_rgba(9,13,18,0.18)] p-2.5 flex flex-col justify-between transition-transform duration-300 ease-out"
            >
              <span className="w-7 h-7 rounded-full bg-[#090D12] text-white inline-flex items-center justify-center">
                <span className="material-symbols-outlined text-[15px]">verified</span>
              </span>
              <div className="space-y-1.5">
                <div className="h-2 w-12 rounded-full bg-brand-blue/25" />
                <div className="h-2 w-8 rounded-full bg-black/10" />
              </div>
            </div>

            {/* Right lower dark diagonal card */}
            <div
              style={{ transform: `translate3d(${mouse.x * 12}px, ${mouse.y * 10}px, 0) rotate(10deg)` }}
              className="absolute bottom-10 -right-12 w-28 h-24 rounded-2xl bg-[#090D12] shadow-xl p-2.5 flex flex-col justify-between overflow-hidden transition-transform duration-300 ease-out"
            >
              <div className="absolute -right-4 -top-4 w-14 h-14 rounded-full bg-brand-blue/50 blur-xl" />
              <span className="font-mono text-[9px] text-white/60 uppercase">Live 1:1</span>
              <span className="font-headline text-[16px] text-white font-semibold tabular-nums">
                {mentors.length || 40}+
              </span>
            </div>

            {/* Bottom-left floating pill badge */}
            <div
              style={{ transform: `translate3d(${mouse.x * -8}px, ${mouse.y * 12}px, 0) rotate(-5deg)` }}
              className="absolute -bottom-4 left-4 px-3 py-1.5 rounded-2xl bg-white border border-black/[0.08] shadow-lg flex items-center gap-1.5 transition-transform duration-300 ease-out"
            >
              <span className="w-2 h-2 rounded-full bg-brand-blue animate-mc-pulse-dot" />
              <span className="font-label text-[10px] text-[#090D12]">Instant booking</span>
            </div>

            {/* Bottom-right soft blue coin disc */}
            <div
              style={{ transform: `translate3d(${mouse.x * 8}px, ${mouse.y * 12}px, 0) rotate(8deg)` }}
              className="absolute -bottom-5 right-3 w-12 h-12 rounded-full bg-white border-[3px] border-[#DBEAFE] shadow-lg flex items-center justify-center transition-transform duration-300 ease-out"
            >
              <span className="material-symbols-outlined text-[20px] text-brand-blue">handshake</span>
            </div>
          </div>

          {/* Main Floating White Card (Exact Reference Anatomy) */}
          <div className="relative z-10 w-full rounded-[24px] bg-white border border-black/[0.06] shadow-[0_28px_70px_-20px_rgba(9,13,18,0.16)] p-6 sm:p-7 flex flex-col gap-4 animate-fade-in">
          {/* Top Brand Line */}
          <button
            type="button"
            onClick={() => onNavigate('home', 'top')}
            className="inline-flex items-center gap-2 w-fit cursor-pointer group"
          >
            <img
              src="/Mentor Campus Handshake Logo.png"
              alt="MentorCampus"
              className="h-5 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
            />
            <span className="font-label text-[13px] font-semibold text-[#090D12]">
              MentorCampus
            </span>
          </button>

          {/* Bold Editorial Headline + Subcopy */}
          <div className="flex flex-col gap-2">
            <h1 className="font-headline text-[27px] sm:text-[29px] font-bold tracking-[-0.03em] leading-[1.12] text-[#090D12]">
              Learn directly beyond buttons, slides, and classrooms.
            </h1>
            <p className="font-body text-[14px] leading-[1.55] text-light-on-surface-variant">
              Sign in to book live 1:1 sessions, access verified mentors, or manage your campus chapter.
            </p>
          </div>

          {/* Clean 3-Row Circled-Plus Checklist */}
          <ul className="flex flex-col gap-1.5 font-body text-[13px] text-[#090D12]/80">
            <li className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-light-on-surface-variant">add_circle</span>
              <span>Book live 1:1 diagnostic sessions</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-light-on-surface-variant">add_circle</span>
              <span>Connect with verified industry leaders</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px] text-light-on-surface-variant">add_circle</span>
              <span>Free for onboarded students</span>
            </li>
          </ul>

          {/* Compact Role Switcher */}
          <div
            className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F3F4F6]"
            role="radiogroup"
            aria-label="Account role"
          >
            {(['student', 'mentor', 'admin'] as const).map((r) => {
              const active = role === r;
              return (
                <button
                  key={r}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setRole(r);
                    setError('');
                  }}
                  className={`py-1.5 px-2 rounded-lg font-label text-[12px] capitalize transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-[#090D12] shadow-sm'
                      : 'text-light-on-surface-variant hover:text-[#090D12]'
                  }`}
                >
                  {r}
                </button>
              );
            })}
          </div>

          {/* Soft Filled Borderless Inputs (Username + Password) */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
            <input
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={role === 'admin' ? 'Username (e.g. admin)' : 'Username'}
              aria-label="Username"
              className="w-full min-h-[44px] rounded-xl bg-[#F3F4F6] border border-transparent px-3.5 py-2.5 font-body text-[14px] text-[#090D12] placeholder:text-[#8E95A2] focus:bg-white focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15 focus:outline-none transition-all"
            />

            <div className="relative">
              <input
                id="signin-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                aria-label="Password"
                className="w-full min-h-[44px] rounded-xl bg-[#F3F4F6] border border-transparent px-3.5 py-2.5 pr-10 font-body text-[14px] text-[#090D12] placeholder:text-[#8E95A2] focus:bg-white focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15 focus:outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E95A2] hover:text-[#090D12] cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>

            {error && (
              <p className="font-body text-[12px] text-[#090D12] bg-[#F1F5F9] border border-black/[0.08] rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="apple-press mc-btn-sheen mt-1 w-full min-h-[46px] inline-flex items-center justify-center gap-2 bg-brand-blue hover:bg-brand-blue-dark text-white px-5 py-2.5 rounded-xl font-label text-[14px] shadow-[0_10px_24px_-10px_rgba(9,105,218,0.55)] transition-colors disabled:opacity-60 cursor-pointer"
            >
              <span>{submitting ? 'Signing in...' : roleLabels[role]}</span>
            </button>
          </form>

          {/* Bottom Avatar Proof Row */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2.5 min-w-0">
              {avatars.length > 0 && (
                <div className="flex -space-x-2 shrink-0">
                  {avatars.map((m) => (
                    <img
                      key={m.id}
                      src={m.image}
                      alt={m.name}
                      className="w-6 h-6 rounded-full object-cover object-top ring-2 ring-white bg-[#F1F5F9]"
                    />
                  ))}
                </div>
              )}
              <span className="font-body text-[12px] text-light-on-surface-variant truncate">
                <strong className="text-[#090D12] font-semibold">{mentors.length || 40}+</strong> mentors live
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                onNavigate(role === 'mentor' ? 'mentor-onboarding' : 'student-onboarding')
              }
              className="font-label text-[12px] text-brand-blue hover:underline shrink-0 cursor-pointer"
            >
              New here? Join
            </button>
          </div>
        </div>

          {/* Tiny Attribution Below Card */}
        </div>

        <div className="relative z-10 mt-8 inline-flex items-center gap-2 font-body text-[12px] text-light-on-surface-variant">
          <span>Hosted by</span>
          <img
            src="/Mentor Campus Handshake Logo.png"
            alt=""
            className="h-4 w-auto object-contain"
          />
          <strong className="text-[#090D12] font-semibold">MentorCampus</strong>
        </div>
      </div>
    </div>
  );
};
