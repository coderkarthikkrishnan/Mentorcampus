export interface StudentProfile {
  name: string;
  email: string;
  college: string;
  gradYear: string;
  tracks: string[];
  goal: string;
  github: string;
  slot: string;
  onboardedAt: string;
  username?: string;
}

export interface GeneratedCredentials {
  username: string;
  password: string;
  role: 'student' | 'mentor';
  name: string;
  email: string;
  profile?: StudentProfile;
  createdAt: string;
}

const ACCOUNTS_KEY = 'mc_registered_accounts_v1';

export function loadRegisteredAccounts(): GeneratedCredentials[] {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function findIssuedCredentialsByEmail(
  email: string,
  role: 'student' | 'mentor'
): GeneratedCredentials | null {
  const cleanEmail = email.trim().toLowerCase();
  return (
    loadRegisteredAccounts().find(
      (acc) => acc.email.toLowerCase() === cleanEmail && acc.role === role
    ) || null
  );
}

export function generateAndSaveCredentials(input: {
  name: string;
  email: string;
  role: 'student' | 'mentor';
  profile?: StudentProfile;
}): GeneratedCredentials {
  const existing = loadRegisteredAccounts();
  const baseSlug =
    input.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '.')
      .replace(/^\.+|\.+$/g, '')
      .slice(0, 14) || input.role;
  const suffix = Math.floor(10 + Math.random() * 89);
  const username = `${baseSlug}${suffix}`;
  const digits = Math.floor(1000 + Math.random() * 9000);
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const c1 = letters[Math.floor(Math.random() * letters.length)];
  const c2 = letters[Math.floor(Math.random() * letters.length)];
  const password = `MC-${digits}-${c1}${c2}`;

  const cred: GeneratedCredentials = {
    username,
    password,
    role: input.role,
    name: input.name.trim(),
    email: input.email.trim(),
    profile: input.profile ? { ...input.profile, username } : undefined,
    createdAt: new Date().toISOString(),
  };

  try {
    const next = [
      cred,
      ...existing.filter(
        (acc) => !(acc.email.toLowerCase() === cred.email.toLowerCase() && acc.role === cred.role)
      ),
    ];
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }

  return cred;
}

export function findAccountByCredentials(
  username: string,
  password: string,
  role: 'student' | 'mentor'
): GeneratedCredentials | null {
  const cleanUser = username.trim().toLowerCase();
  const cleanPass = password.trim();
  const all = loadRegisteredAccounts();
  return (
    all.find(
      (acc) =>
        acc.role === role &&
        acc.username.toLowerCase() === cleanUser &&
        acc.password === cleanPass
    ) || null
  );
}

export interface BookedSession {
  id: string;
  mentorId: string;
  mentorName: string;
  mentorRole: string;
  mentorTrack: string;
  mentorImage: string;
  mentorInitials: string;
  mentorColor: string;
  formatId: 'diagnostic' | 'interview' | 'roundtable';
  formatLabel: string;
  durationMinutes: number;
  dateId: string;
  dateLabel: string;
  timeSlot: string;
  note: string;
  status: 'Confirmed' | 'Pending Confirmation';
  bookedAt: string;
}

const PROFILE_KEY = 'mc_student_profile_v1';
const BOOKINGS_KEY = 'mc_booked_sessions_v1';

export function loadStudentProfile(): StudentProfile | null {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StudentProfile;
    return parsed && parsed.name && parsed.email ? parsed : null;
  } catch {
    return null;
  }
}

export function saveStudentProfile(profile: StudentProfile): void {
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
}

export function clearStudentProfile(): void {
  try {
    window.localStorage.removeItem(PROFILE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function loadBookedSessions(): BookedSession[] {
  try {
    const raw = window.localStorage.getItem(BOOKINGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBookedSessions(sessions: BookedSession[]): void {
  try {
    window.localStorage.setItem(BOOKINGS_KEY, JSON.stringify(sessions));
  } catch {
    // ignore storage errors
  }
}

export function downloadSessionIcs(session: BookedSession): void {
  const now = new Date();
  let year = now.getFullYear();
  let month = now.getMonth();
  let day = now.getDate() + 2;
  let hours = 16;
  let minutes = 0;

  // Parse dateLabel like "Thu, Jan 8"
  const dateMatch = session.dateLabel.match(/([A-Za-z]{3})\s+(\d{1,2})/);
  if (dateMatch) {
    const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    const parsedMonth = months.indexOf(dateMatch[1].toLowerCase());
    if (parsedMonth >= 0) {
      month = parsedMonth;
      day = Number(dateMatch[2]);
      if (month < now.getMonth() - 1) year += 1;
    }
  }

  // Parse timeSlot like "06:30 PM IST"
  const timeMatch = session.timeSlot.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (timeMatch) {
    hours = Number(timeMatch[1]) % 12;
    minutes = Number(timeMatch[2]);
    if (timeMatch[3].toUpperCase() === 'PM') hours += 12;
  }

  // Build exact IST (+05:30) timestamp converted to UTC Date
  const pad = (n: number) => String(n).padStart(2, '0');
  const istIso = `${year}-${pad(month + 1)}-${pad(day)}T${pad(hours)}:${pad(minutes)}:00+05:30`;
  const parsedStart = new Date(istIso);
  const start = Number.isNaN(parsedStart.getTime())
    ? new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000)
    : parsedStart;
  const end = new Date(start.getTime() + session.durationMinutes * 60 * 1000);

  const fmt = (d: Date) =>
    d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MentorCampus//Session Booking//EN',
    'BEGIN:VEVENT',
    `UID:${session.id}@mentorcampus`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${session.formatLabel} with ${session.mentorName}`,
    `DESCRIPTION:MentorCampus session (${session.dateLabel} · ${session.timeSlot}).${session.note ? ' Goal: ' + session.note.replace(/\n/g, ' ') : ''}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mentorcampus-${session.mentorName.toLowerCase().replace(/\s+/g, '-')}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
