import React, { useEffect } from 'react';
import type { PublicMentor } from '../types';
import { AvatarCircle } from './LandingPage';
import { formatMentorShortRole } from './trackUtils';

interface OnboardingGateModalProps {
  open: boolean;
  mentor: PublicMentor | null;
  onClose: () => void;
  onStartOnboarding: () => void;
  onSignIn: () => void;
}

export const OnboardingGateModal: React.FC<OnboardingGateModalProps> = ({
  open,
  mentor,
  onClose,
  onStartOnboarding,
  onSignIn,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-gate-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white/95 backdrop-blur-2xl border border-black/10 shadow-[0_24px_60px_-15px_rgba(9,13,18,0.35)] p-6 sm:p-7 flex flex-col gap-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-blue-tint text-brand-blue font-label text-label-md">
            <span className="material-symbols-outlined text-[15px]">lock</span>
            <span>Student Onboarding Required</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <h2 id="onboarding-gate-title" className="font-headline text-headline-md text-light-primary">
            Complete your quick onboarding to book a session.
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
            To protect our mentors&apos; time and give you a high-impact 1:1, booking is unlocked right after the 60-second Student Onboarding.
          </p>
        </div>

        {mentor && (
          <div className="p-3.5 rounded-xl bg-light-surface-container-low border border-light-outline-variant flex items-center gap-3">
            <AvatarCircle mentor={mentor} size="w-11 h-11" />
            <div className="flex flex-col min-w-0">
              <span className="font-label text-label-lg text-light-primary truncate">
                {mentor.name}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant truncate">
                {formatMentorShortRole(mentor.role)}
              </span>
            </div>
          </div>
        )}

        <ul className="flex flex-col gap-2 font-body text-body-sm text-light-on-surface-variant">
          <li className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px] text-brand-blue">check_circle</span>
            Takes less than 60 seconds · Free for students
          </li>
          <li className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px] text-brand-blue">check_circle</span>
            Unlocks direct booking with all verified mentors
          </li>
          <li className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px] text-brand-blue">check_circle</span>
            {mentor ? `Returns you straight to ${mentor.name.split(' ')[0]}'s calendar` : 'Auto-fills your booking details'}
          </li>
        </ul>

        <div className="flex flex-col gap-2.5 pt-1">
          <button
            type="button"
            onClick={onStartOnboarding}
            className="apple-press mc-btn-sheen w-full min-h-[46px] inline-flex items-center justify-center gap-2 bg-brand-blue text-white px-5 py-2.5 rounded-full font-label text-label-lg cursor-pointer"
          >
            <span>Start Student Onboarding</span>
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
          <button
            type="button"
            onClick={onSignIn}
            className="apple-press w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 bg-[#F5F7FB] hover:bg-[#EFF6FF] text-[#090D12] border border-black/[0.08] px-5 py-2.5 rounded-full font-label text-label-md cursor-pointer"
          >
            Already verified? Sign In
          </button>
        </div>
      </div>
    </div>
  );
};
