export type TrackId = 'ai' | 'hr' | 'entrepreneur' | 'gov' | 'cyber';
export type AdminRole = 'Owner' | 'Co-Admin' | 'Moderator';
export type ApplicationStatus = 'Pending' | 'In Review' | 'Approved' | 'Archived';
export type ApplicationRole = 'college' | 'student' | 'mentor';
export type SessionStatus = 'Scheduled' | 'Live' | 'Completed' | 'Cancelled';

export interface PublicMentor {
  id: string;
  name: string;
  role: string;
  track: string;
  trackLabel: string;
  initials: string;
  highlight: string;
  bio: string;
  topics: string[];
  sessionsTaken: number;
  color: string;
  image: string;
}

export interface AdminMentor extends PublicMentor {
  company: string;
  phone: string;
  email: string;
  address: string;
}

export interface ApplicationItem {
  id: string;
  name: string;
  institution: string;
  email: string;
  phone: string;
  role: string;
  preferredTrack: string;
  status: ApplicationStatus | string;
  submittedAt: string;
  notes: string;
}

export interface SessionItem {
  id: string;
  title: string;
  mentorName: string;
  track: string;
  format: string;
  institution: string;
  date: string;
  time: string;
  status: SessionStatus | string;
}

export interface SessionFormatItem {
  id: string;
  label: string;
  eyebrow: string;
  title: string;
  description: string;
  duration: string;
  format: string;
  attendeeCap: string;
  outcome: string;
  ctaLabel: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  highlight: boolean;
}

export interface SiteSettings {
  eyebrow: string;
  heroCta: string;
  bannerEnabled: boolean;
  bannerText: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  addedAt: string;
}

export interface PublicBootstrap {
  mentors: PublicMentor[];
  sessionFormats: SessionFormatItem[];
  testimonials: TestimonialItem[];
  siteSettings: SiteSettings;
}

export interface AdminDashboardPayload {
  mentors: AdminMentor[];
  applications: ApplicationItem[];
  sessions: SessionItem[];
  sessionFormats: SessionFormatItem[];
  testimonials: TestimonialItem[];
  siteSettings: SiteSettings;
  admins: AdminUser[];
}
