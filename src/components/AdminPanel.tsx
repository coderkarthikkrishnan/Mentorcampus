import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api';
import {
  findIssuedCredentialsByEmail,
  generateAndSaveCredentials,
  type GeneratedCredentials,
} from './studentSession';
import type {
  AdminDashboardPayload,
  AdminMentor,
  AdminUser,
  ApplicationItem,
  SessionFormatItem,
  SessionItem,
  TestimonialItem,
} from '../types';

const TRACK_LABELS_MAP: Record<string, string> = {
  ai: 'Artificial Intelligence',
  hr: 'Human Resources',
  entrepreneur: 'Founders & Startups',
  gov: 'Gov & Angel Investors',
  cyber: 'IoT & Cybersecurity',
};

function getInitials(name = ''): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function toCSV<T extends Record<string, unknown>>(rows: T[], columns: Array<{ key: keyof T; label: string }>) {
  const esc = (val: unknown) => {
    const str = String(val ?? '');
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  return [
    columns.map((c) => esc(c.label)).join(','),
    ...rows.map((row) => columns.map((c) => esc(row[c.key])).join(',')),
  ].join('\n');
}

function getBrandStatusClass(status: string): string {
  switch (status) {
    case 'Approved':
    case 'Live':
      return 'bg-[#0969DA] text-white border border-[#0969DA]';
    case 'Scheduled':
    case 'In Review':
      return 'bg-[#EFF6FF] text-[#0969DA] border border-[#0969DA]/25';
    case 'Completed':
      return 'bg-[#090D12] text-white border border-[#090D12]';
    case 'Pending':
      return 'bg-white text-[#090D12] border border-[#090D12]/25';
    default:
      return 'bg-[#F8FAFC] text-[#45474B] border border-[#D0D7DE]';
  }
}

type AdminTab = 'overview' | 'mentors' | 'applications' | 'sessions' | 'formats' | 'testimonials' | 'settings';

export function AdminPanel({
  data,
  setData,
  currentAdmin,
  onSyncPublic,
  onExitToSite,
  onLogout,
}: {
  data: AdminDashboardPayload;
  setData: React.Dispatch<React.SetStateAction<AdminDashboardPayload | null>>;
  currentAdmin: AdminUser;
  onSyncPublic: () => Promise<void>;
  onExitToSite: () => Promise<void>;
  onLogout: () => Promise<void>;
}) {
  const { mentors, applications, sessions, sessionFormats, testimonials, siteSettings, admins } = data;
  const canManageAdmins = currentAdmin.role === 'Owner' || currentAdmin.role === 'Co-Admin';

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  };

  // Mentor states
  const [mentorSearch, setMentorSearch] = useState('');
  const [mentorTrackFilter, setMentorTrackFilter] = useState('all');
  const [showMentorForm, setShowMentorForm] = useState(false);
  const [editingMentor, setEditingMentor] = useState<AdminMentor | null>(null);
  const [confirmDeleteMentor, setConfirmDeleteMentor] = useState<AdminMentor | null>(null);
  const [mentorForm, setMentorForm] = useState({
    name: '',
    role: '',
    company: '',
    track: 'ai',
    initials: '',
    highlight: '',
    bio: '',
    topicsText: '',
    sessionsTaken: 1,
    image: '',
    phone: '',
    email: '',
    address: '',
  });

  // Application states
  const [appSearch, setAppSearch] = useState('');
  const [appStatusFilter, setAppStatusFilter] = useState('all');
  const [appRoleFilter, setAppRoleFilter] = useState('all');
  const [selectedApp, setSelectedApp] = useState<ApplicationItem | null>(null);
  const [spotlightAppId, setSpotlightAppId] = useState<string | null>(null);
  const [spotlightNote, setSpotlightNote] = useState('');
  const [spotlightSearch, setSpotlightSearch] = useState('');
  const [appNoteDraft, setAppNoteDraft] = useState('');
  const [issuedCreds, setIssuedCreds] = useState<GeneratedCredentials | null>(null);
  const [credsCopied, setCredsCopied] = useState(false);

  const spotlightApp = useMemo(() => {
    if (!applications.length) return null;
    if (spotlightAppId) {
      const found = applications.find((a) => a.id === spotlightAppId);
      if (found) return found;
    }
    return applications[0];
  }, [applications, spotlightAppId]);

  const spotlightFeed = useMemo(() => {
    const q = spotlightSearch.trim().toLowerCase();
    if (!q) return applications.slice(0, 8);
    return applications
      .filter((a) =>
        `${a.name} ${a.institution} ${a.email} ${a.role} ${a.preferredTrack} ${a.status}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 8);
  }, [applications, spotlightSearch]);

  const spotlightCreds = useMemo(() => {
    if (!spotlightApp) return null;
    const roleKey: 'student' | 'mentor' = spotlightApp.role === 'mentor' ? 'mentor' : 'student';
    return findIssuedCredentialsByEmail(spotlightApp.email, roleKey);
  }, [spotlightApp, issuedCreds]);

  const handleIssueForApp = async (target: ApplicationItem) => {
    const roleKey: 'student' | 'mentor' = target.role === 'mentor' ? 'mentor' : 'student';
    const cred = generateAndSaveCredentials({
      name: target.name,
      email: target.email,
      role: roleKey,
      profile:
        roleKey === 'student'
          ? {
              name: target.name,
              email: target.email,
              college: target.institution,
              gradYear: 'Verified Student',
              tracks: target.preferredTrack ? [target.preferredTrack] : ['Artificial Intelligence'],
              goal: '1:1 Mentorship & Career Direction',
              github: '',
              slot: 'Weekday Evenings (5:00 PM – 8:30 PM)',
              onboardedAt: new Date().toISOString(),
            }
          : undefined,
    });
    setIssuedCreds(cred);
    showToast(`Issued credentials for ${cred.username}`);
    try {
      const noteLine = `[Verified Credentials Issued] Username: ${cred.username}`;
      const existingNotes = target.notes || '';
      const nextNotes = existingNotes.includes(noteLine)
        ? existingNotes
        : existingNotes
        ? `${existingNotes}\n${noteLine}`
        : noteLine;
      const updated = await api.updateApplication(target.id, { status: 'Approved', notes: nextNotes });
      setData((prev) => prev && { ...prev, applications: prev.applications.map((a) => (a.id === target.id ? updated : a)) });
      if (selectedApp?.id === target.id) {
        setSelectedApp(updated);
        setAppNoteDraft(nextNotes);
      }
    } catch {
      // keep local issued credentials visible even if note save fails
    }
  };

  const handleSendSpotlightNote = async () => {
    if (!spotlightApp || !spotlightNote.trim()) return;
    const line = spotlightNote.trim();
    const nextNotes = spotlightApp.notes ? `${spotlightApp.notes}\n${line}` : line;
    try {
      const updated = await api.updateApplication(spotlightApp.id, { notes: nextNotes });
      setData((prev) => prev && { ...prev, applications: prev.applications.map((a) => (a.id === spotlightApp.id ? updated : a)) });
      setSpotlightNote('');
      showToast('Review note saved');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save note');
    }
  };

  useEffect(() => {
    if (!selectedApp) {
      setIssuedCreds(null);
      setCredsCopied(false);
      return;
    }
    const roleKey: 'student' | 'mentor' = selectedApp.role === 'mentor' ? 'mentor' : 'student';
    setIssuedCreds(findIssuedCredentialsByEmail(selectedApp.email, roleKey));
    setCredsCopied(false);
  }, [selectedApp]);

  const handleIssueCredentials = async () => {
    if (!selectedApp) return;
    const roleKey: 'student' | 'mentor' = selectedApp.role === 'mentor' ? 'mentor' : 'student';
    const cred = generateAndSaveCredentials({
      name: selectedApp.name,
      email: selectedApp.email,
      role: roleKey,
      profile:
        roleKey === 'student'
          ? {
              name: selectedApp.name,
              email: selectedApp.email,
              college: selectedApp.institution,
              gradYear: 'Verified Student',
              tracks: selectedApp.preferredTrack ? [selectedApp.preferredTrack] : ['Artificial Intelligence'],
              goal: '1:1 Mentorship & Career Direction',
              github: '',
              slot: 'Weekday Evenings (5:00 PM – 8:30 PM)',
              onboardedAt: new Date().toISOString(),
            }
          : undefined,
    });
    setIssuedCreds(cred);
    showToast(`Issued credentials for ${cred.username}`);
    try {
      const noteLine = `[Verified Credentials Issued] Username: ${cred.username}`;
      const nextNotes = appNoteDraft?.includes(noteLine)
        ? appNoteDraft
        : appNoteDraft
        ? `${appNoteDraft}\n${noteLine}`
        : noteLine;
      setAppNoteDraft(nextNotes);
      const updated = await api.updateApplication(selectedApp.id, { status: 'Approved', notes: nextNotes });
      setData((prev) => prev && { ...prev, applications: prev.applications.map((a) => (a.id === selectedApp.id ? updated : a)) });
      setSelectedApp(updated);
    } catch {
      // keep local issued credentials visible even if note save fails
    }
  };

  // Session states
  const [sessionSearch, setSessionSearch] = useState('');
  const [sessionStatusFilter, setSessionStatusFilter] = useState('all');
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [editingSession, setEditingSession] = useState<SessionItem | null>(null);
  const [sessionForm, setSessionForm] = useState({
    title: '',
    mentorName: '',
    track: 'Artificial Intelligence',
    format: 'Expert Talk',
    institution: '',
    date: '',
    time: '10:30 AM IST',
    status: 'Scheduled',
  });

  // Format states
  const [showFormatForm, setShowFormatForm] = useState(false);
  const [editingFormat, setEditingFormat] = useState<SessionFormatItem | null>(null);
  const [formatForm, setFormatForm] = useState<Omit<SessionFormatItem, 'id'>>({
    label: '',
    eyebrow: 'Interactive Experience',
    title: '',
    description: '',
    duration: '45 - 90 Minutes',
    format: 'Interactive Q&A + Live Teardown',
    attendeeCap: 'Strictly Capped for Quality',
    outcome: 'Direct Takeaways & Action Plan',
    ctaLabel: 'Request this format for your college',
  });

  // Testimonial states
  const [showTestimonialForm, setShowTestimonialForm] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<TestimonialItem | null>(null);
  const [testimonialForm, setTestimonialForm] = useState<Omit<TestimonialItem, 'id'>>({
    quote: '',
    author: '',
    role: '',
    highlight: false,
  });

  // Settings & Admin Access states
  const [settingsDraft, setSettingsDraft] = useState(siteSettings);
  const [confirmReset, setConfirmReset] = useState(false);
  const [showAdminForm, setShowAdminForm] = useState(false);
  const [editingAdminUser, setEditingAdminUser] = useState<AdminUser | null>(null);
  const [adminUserError, setAdminUserError] = useState('');
  const [adminUserForm, setAdminUserForm] = useState({ name: '', email: '', password: '', role: 'Co-Admin' });

  useEffect(() => setSettingsDraft(siteSettings), [siteSettings]);

  const pendingAppsCount = useMemo(() => applications.filter((a) => a.status === 'Pending').length, [applications]);
  const approvedAppsCount = useMemo(() => applications.filter((a) => a.status === 'Approved').length, [applications]);
  const scheduledSessionsCount = useMemo(
    () => sessions.filter((s) => s.status === 'Scheduled' || s.status === 'Live').length,
    [sessions]
  );
  const totalVerifiedSessions = useMemo(
    () => mentors.reduce((sum, m) => sum + (Number(m.sessionsTaken) || 0), 0),
    [mentors]
  );

  const trackDistribution = useMemo(() => {
    const counts: Record<string, number> = { ai: 0, hr: 0, entrepreneur: 0, gov: 0, cyber: 0 };
    mentors.forEach((m) => {
      if (counts[m.track] !== undefined) counts[m.track] += 1;
    });
    const maxVal = Math.max(1, ...Object.values(counts));
    return Object.keys(counts).map((key) => ({
      id: key,
      label: TRACK_LABELS_MAP[key],
      count: counts[key],
      pct: Math.round((counts[key] / maxVal) * 100),
    }));
  }, [mentors]);

  const filteredMentorsList = useMemo(() => {
    const q = mentorSearch.trim().toLowerCase();
    return mentors.filter((m) => {
      const matchTrack = mentorTrackFilter === 'all' || m.track === mentorTrackFilter;
      const matchQuery =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.company.toLowerCase().includes(q) ||
        (m.email && m.email.toLowerCase().includes(q)) ||
        (m.phone && m.phone.toLowerCase().includes(q)) ||
        (m.address && m.address.toLowerCase().includes(q));
      return matchTrack && matchQuery;
    });
  }, [mentors, mentorSearch, mentorTrackFilter]);

  const filteredAppsList = useMemo(() => {
    const q = appSearch.trim().toLowerCase();
    return applications.filter((a) => {
      const matchStatus = appStatusFilter === 'all' || a.status === appStatusFilter;
      const matchRole = appRoleFilter === 'all' || a.role === appRoleFilter;
      const matchQuery =
        !q ||
        a.name.toLowerCase().includes(q) ||
        a.institution.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q);
      return matchStatus && matchRole && matchQuery;
    });
  }, [applications, appSearch, appStatusFilter, appRoleFilter]);

  const filteredSessionsList = useMemo(() => {
    const q = sessionSearch.trim().toLowerCase();
    return sessions.filter((s) => {
      const matchStatus = sessionStatusFilter === 'all' || s.status === sessionStatusFilter;
      const matchQuery =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.mentorName.toLowerCase().includes(q) ||
        s.institution.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [sessions, sessionSearch, sessionStatusFilter]);

  // ---------- MENTOR HANDLERS ----------
  const openAddMentor = () => {
    setEditingMentor(null);
    setMentorForm({
      name: '',
      role: '',
      company: '',
      track: 'ai',
      initials: '',
      highlight: '',
      bio: '',
      topicsText: '',
      sessionsTaken: 1,
      image: '',
      phone: '',
      email: '',
      address: '',
    });
    setShowMentorForm(true);
  };

  const openEditMentor = (m: AdminMentor) => {
    setEditingMentor(m);
    setMentorForm({
      name: m.name || '',
      role: m.role || '',
      company: m.company || '',
      track: m.track || 'ai',
      initials: m.initials || getInitials(m.name),
      highlight: m.highlight || '',
      bio: m.bio || '',
      topicsText: Array.isArray(m.topics) ? m.topics.join(', ') : '',
      sessionsTaken: m.sessionsTaken || 0,
      image: m.image || '',
      phone: m.phone || '',
      email: m.email || '',
      address: m.address || '',
    });
    setShowMentorForm(true);
  };

  const handleMentorImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setMentorForm((prev) => ({ ...prev, image: String(reader.result || '') }));
    reader.readAsDataURL(file);
  };

  const handleSaveMentor = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const topics = mentorForm.topicsText.split(',').map((t) => t.trim()).filter(Boolean);
      const payload = {
        name: mentorForm.name.trim(),
        role: mentorForm.role.trim(),
        company: mentorForm.company.trim(),
        track: mentorForm.track,
        initials: mentorForm.initials.trim() || getInitials(mentorForm.name),
        highlight: mentorForm.highlight.trim() || TRACK_LABELS_MAP[mentorForm.track],
        bio: mentorForm.bio.trim(),
        topics: topics.length ? topics : ['Industry Mentorship', 'Career Guidance'],
        sessionsTaken: Math.max(0, Number(mentorForm.sessionsTaken) || 0),
        image: mentorForm.image.trim(),
        phone: mentorForm.phone.trim(),
        email: mentorForm.email.trim(),
        address: mentorForm.address.trim(),
      };
      if (editingMentor) {
        const saved = await api.updateMentor(editingMentor.id, payload);
        setData((prev) => prev && { ...prev, mentors: prev.mentors.map((m) => (m.id === saved.id ? saved : m)) });
        showToast(`Updated ${saved.name}`);
      } else {
        const created = await api.createMentor(payload);
        setData((prev) => prev && { ...prev, mentors: [created, ...prev.mentors] });
        showToast(`Added ${created.name} to database`);
      }
      await onSyncPublic();
      setShowMentorForm(false);
      setEditingMentor(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save mentor');
    }
  };

  const handleDeleteMentor = async (id: string) => {
    try {
      await api.deleteMentor(id);
      setData((prev) => prev && { ...prev, mentors: prev.mentors.filter((m) => m.id !== id) });
      await onSyncPublic();
      setConfirmDeleteMentor(null);
      showToast('Mentor removed');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to remove mentor');
    }
  };

  // ---------- APPLICATION HANDLERS ----------
  const updateAppStatus = async (id: string, status: string) => {
    try {
      const updated = await api.updateApplication(id, { status });
      setData((prev) => prev && { ...prev, applications: prev.applications.map((a) => (a.id === id ? updated : a)) });
      if (selectedApp?.id === id) setSelectedApp(updated);
      showToast(`Application marked as ${status}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed');
    }
  };

  const handleSaveAppNote = async () => {
    if (!selectedApp) return;
    try {
      const updated = await api.updateApplication(selectedApp.id, { notes: appNoteDraft });
      setData((prev) => prev && { ...prev, applications: prev.applications.map((a) => (a.id === updated.id ? updated : a)) });
      setSelectedApp(updated);
      showToast('Internal notes saved');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const handleDeleteApp = async (id: string) => {
    try {
      await api.deleteApplication(id);
      setData((prev) => prev && { ...prev, applications: prev.applications.filter((a) => a.id !== id) });
      if (selectedApp?.id === id) setSelectedApp(null);
      showToast('Application deleted');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  // ---------- SESSION HANDLERS ----------
  const openAddSession = () => {
    setEditingSession(null);
    setSessionForm({
      title: '',
      mentorName: mentors[0]?.name || '',
      track: 'Artificial Intelligence',
      format: 'Expert Talk',
      institution: '',
      date: new Date().toISOString().slice(0, 10),
      time: '10:30 AM IST',
      status: 'Scheduled',
    });
    setShowSessionForm(true);
  };

  const openEditSession = (ses: SessionItem) => {
    setEditingSession(ses);
    setSessionForm({
      title: ses.title,
      mentorName: ses.mentorName,
      track: ses.track,
      format: ses.format,
      institution: ses.institution,
      date: ses.date,
      time: ses.time,
      status: ses.status,
    });
    setShowSessionForm(true);
  };

  const handleSaveSession = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingSession) {
        const saved = await api.updateSession(editingSession.id, sessionForm);
        setData((prev) => prev && { ...prev, sessions: prev.sessions.map((s) => (s.id === saved.id ? saved : s)) });
        showToast('Session updated');
      } else {
        const created = await api.createSession(sessionForm);
        setData((prev) => prev && { ...prev, sessions: [created, ...prev.sessions] });
        showToast('Session scheduled');
      }
      setShowSessionForm(false);
      setEditingSession(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save session');
    }
  };

  const handleDeleteSession = async (id: string) => {
    try {
      await api.deleteSession(id);
      setData((prev) => prev && { ...prev, sessions: prev.sessions.filter((s) => s.id !== id) });
      showToast('Session removed');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete session');
    }
  };

  // ---------- SESSION FORMAT HANDLERS ----------
  const openAddFormat = () => {
    setEditingFormat(null);
    setFormatForm({
      label: '',
      eyebrow: 'Interactive Experience',
      title: '',
      description: '',
      duration: '45 - 90 Minutes',
      format: 'Interactive Q&A + Live Teardown',
      attendeeCap: 'Strictly Capped for Quality',
      outcome: 'Direct Takeaways & Action Plan',
      ctaLabel: 'Request this format for your college',
    });
    setShowFormatForm(true);
  };

  const openEditFormat = (fmt: SessionFormatItem) => {
    setEditingFormat(fmt);
    setFormatForm({
      label: fmt.label,
      eyebrow: fmt.eyebrow,
      title: fmt.title,
      description: fmt.description,
      duration: fmt.duration,
      format: fmt.format,
      attendeeCap: fmt.attendeeCap,
      outcome: fmt.outcome,
      ctaLabel: fmt.ctaLabel,
    });
    setShowFormatForm(true);
  };

  const handleSaveFormat = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingFormat) {
        const saved = await api.updateFormat(editingFormat.id, formatForm);
        setData((prev) => prev && { ...prev, sessionFormats: prev.sessionFormats.map((f) => (f.id === saved.id ? saved : f)) });
        showToast(`Updated "${saved.label}" format`);
      } else {
        const created = await api.createFormat(formatForm);
        setData((prev) => prev && { ...prev, sessionFormats: [...prev.sessionFormats, created] });
        showToast(`Added "${created.label}" format`);
      }
      await onSyncPublic();
      setShowFormatForm(false);
      setEditingFormat(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save format');
    }
  };

  const handleDeleteFormat = async (id: string) => {
    try {
      await api.deleteFormat(id);
      setData((prev) => prev && { ...prev, sessionFormats: prev.sessionFormats.filter((f) => f.id !== id) });
      await onSyncPublic();
      showToast('Session format removed');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete format');
    }
  };

  // ---------- TESTIMONIAL HANDLERS ----------
  const openAddTestimonial = () => {
    setEditingTestimonial(null);
    setTestimonialForm({ quote: '', author: '', role: '', highlight: false });
    setShowTestimonialForm(true);
  };

  const openEditTestimonial = (item: TestimonialItem) => {
    setEditingTestimonial(item);
    setTestimonialForm({ quote: item.quote, author: item.author, role: item.role, highlight: item.highlight });
    setShowTestimonialForm(true);
  };

  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingTestimonial) {
        const saved = await api.updateTestimonial(editingTestimonial.id, testimonialForm);
        setData((prev) => prev && { ...prev, testimonials: prev.testimonials.map((t) => (t.id === saved.id ? saved : t)) });
        showToast(`Updated quote from ${saved.author}`);
      } else {
        const created = await api.createTestimonial(testimonialForm);
        setData((prev) => prev && { ...prev, testimonials: [...prev.testimonials, created] });
        showToast(`Added testimonial from ${created.author}`);
      }
      await onSyncPublic();
      setShowTestimonialForm(false);
      setEditingTestimonial(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save testimonial');
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    try {
      await api.deleteTestimonial(id);
      setData((prev) => prev && { ...prev, testimonials: prev.testimonials.filter((t) => t.id !== id) });
      await onSyncPublic();
      showToast('Testimonial removed');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete testimonial');
    }
  };

  // ---------- SETTINGS, BACKUP, ADMIN ACCESS ----------
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const saved = await api.saveSettings(settingsDraft);
      setData((prev) => prev && { ...prev, siteSettings: saved });
      await onSyncPublic();
      showToast('Live site settings saved');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save settings');
    }
  };

  const openAddAdminUser = () => {
    setEditingAdminUser(null);
    setAdminUserError('');
    setAdminUserForm({ name: '', email: '', password: '', role: 'Co-Admin' });
    setShowAdminForm(true);
  };

  const openEditAdminUser = (adm: AdminUser) => {
    setEditingAdminUser(adm);
    setAdminUserError('');
    setAdminUserForm({ name: adm.name, email: adm.email, password: '', role: adm.role });
    setShowAdminForm(true);
  };

  const handleSaveAdminUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminUserError('');
    try {
      if (editingAdminUser) {
        const saved = await api.updateAdmin(editingAdminUser.id, {
          name: adminUserForm.name.trim(),
          email: adminUserForm.email.trim(),
          password: adminUserForm.password.trim() || undefined,
          role: adminUserForm.role,
        });
        setData((prev) => prev && { ...prev, admins: prev.admins.map((a) => (a.id === saved.id ? saved : a)) });
        showToast(`Updated access for ${saved.name}`);
      } else {
        const created = await api.createAdmin({
          name: adminUserForm.name.trim(),
          email: adminUserForm.email.trim(),
          password: adminUserForm.password,
          role: adminUserForm.role,
        });
        setData((prev) => prev && { ...prev, admins: [...prev.admins, created] });
        showToast(`Granted ${created.role} access to ${created.name}`);
      }
      setShowAdminForm(false);
      setEditingAdminUser(null);
    } catch (err) {
      setAdminUserError(err instanceof Error ? err.message : 'Could not save admin account.');
    }
  };

  const handleRemoveAdminUser = async (adm: AdminUser) => {
    try {
      await api.deleteAdmin(adm.id);
      setData((prev) => prev && { ...prev, admins: prev.admins.filter((a) => a.id !== adm.id) });
      showToast(`Revoked access for ${adm.name}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not remove admin');
    }
  };

  const exportMentorsCSV = () => {
    const csv = toCSV(
      mentors.map((m) => ({ ...m })),
      [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Name' },
        { key: 'role', label: 'Role' },
        { key: 'company', label: 'Company' },
        { key: 'trackLabel', label: 'Track' },
        { key: 'sessionsTaken', label: 'Sessions Taken' },
        { key: 'highlight', label: 'Highlight' },
        { key: 'phone', label: 'Phone (Admin Only)' },
        { key: 'email', label: 'Email (Admin Only)' },
        { key: 'address', label: 'Address (Admin Only)' },
      ]
    );
    downloadFile(csv, 'mentorcampus-mentors.csv', 'text/csv;charset=utf-8;');
    showToast('Exported mentors CSV');
  };

  const exportAppsCSV = () => {
    const csv = toCSV(
      applications.map((a) => ({ ...a })),
      [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Applicant' },
        { key: 'institution', label: 'Institution' },
        { key: 'email', label: 'Email' },
        { key: 'phone', label: 'Phone' },
        { key: 'role', label: 'Role' },
        { key: 'preferredTrack', label: 'Domain' },
        { key: 'status', label: 'Status' },
        { key: 'submittedAt', label: 'Date' },
        { key: 'notes', label: 'Notes' },
      ]
    );
    downloadFile(csv, 'mentorcampus-applications.csv', 'text/csv;charset=utf-8;');
    showToast('Exported applications CSV');
  };

  const exportAllJSON = async () => {
    try {
      const backup = await api.exportBackup();
      downloadFile(JSON.stringify(backup, null, 2), 'mentorcampus-backup.json', 'application/json');
      showToast('Downloaded JSON backup');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Export failed');
    }
  };

  const handleResetAll = async () => {
    try {
      const fresh = await api.resetDefaults();
      setData(fresh);
      await onSyncPublic();
      setConfirmReset(false);
      showToast('Restored default database content');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Reset failed');
    }
  };

  const navItems: Array<{ id: AdminTab; label: string; count?: number; badge?: number | null; icon: React.ReactNode }> = [
    {
      id: 'overview',
      label: 'Overview',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      ),
    },
    {
      id: 'mentors',
      label: 'Mentors',
      count: mentors.length,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
    },
    {
      id: 'applications',
      label: 'Applications',
      badge: pendingAppsCount > 0 ? pendingAppsCount : null,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      ),
    },
    {
      id: 'sessions',
      label: 'Sessions',
      count: sessions.length,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      ),
    },
    {
      id: 'formats',
      label: 'Session Formats',
      count: sessionFormats.length,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <line x1="3" y1="10" x2="21" y2="10" />
          <line x1="9" y1="15" x2="15" y2="15" />
        </svg>
      ),
    },
    {
      id: 'testimonials',
      label: 'Testimonials',
      count: testimonials.length,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      ),
    },
    {
      id: 'settings',
      label: 'Settings & Data',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      ),
    },
  ];

  const tabMeta: Record<AdminTab, { title: string; subtitle: string }> = {
    overview: { title: 'Dashboard Overview', subtitle: 'Real-time SQLite database snapshot of mentors, chapters & sessions.' },
    mentors: { title: 'Mentor Directory', subtitle: 'Private company & contact details are stored securely and hidden from public endpoints.' },
    applications: { title: 'Chapter & Mentorship Applications', subtitle: 'Incoming submissions from colleges, students, and mentors.' },
    sessions: { title: 'Sessions & Events', subtitle: 'Schedule and manage mentor talks, roundtables, and office hours.' },
    formats: { title: 'Curated Session Formats', subtitle: 'Edit the interactive format tabs and specification card on the live site.' },
    testimonials: { title: 'Testimonials', subtitle: 'Add, edit, or remove featured student, dean, and mentor quotes.' },
    settings: { title: 'Settings & Data', subtitle: 'Configure live hero copy, backups, and who can access the Admin Console.' },
  };

  const renderSidebar = () => (
    <div className="flex flex-col h-full bg-white text-[#090D12] border-r border-black/[0.06]">
      <div className="px-6 py-5 border-b border-black/[0.06] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#F5F7FB] border border-black/[0.06] flex items-center justify-center p-1 flex-shrink-0">
            <img src="/Mentor Campus Handshake Logo.png" alt="MentorCampus" className="w-full h-full object-contain" />
          </div>
          <div>
            <div className="font-headline font-bold text-sm tracking-tight text-[#090D12] leading-none">
              Mentor<span className="text-[#0969DA]">Campus</span>
            </div>
            <div className="text-[10px] text-[#57606A] font-semibold uppercase tracking-widest mt-1">Admin Console</div>
          </div>
        </div>
        <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1.5 rounded-full text-[#57606A] hover:bg-[#F5F7FB] hover:text-[#090D12] cursor-pointer" aria-label="Close sidebar">
          ✕
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#090D12] text-white shadow-sm'
                  : 'text-[#45474B] hover:bg-[#F5F7FB] hover:text-[#090D12]'
              }`}
            >
              <span className="flex items-center gap-3">
                {item.icon}
                <span>{item.label}</span>
              </span>
              {item.badge ? (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isActive ? 'bg-white text-[#090D12]' : 'bg-[#EFF6FF] text-[#0969DA]'}`}>
                  {item.badge}
                </span>
              ) : item.count !== undefined ? (
                <span className={`text-[10px] font-mono tabular-nums ${isActive ? 'text-white/80' : 'text-[#8E95A2]'}`}>{item.count}</span>
              ) : null}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-black/[0.06] space-y-2">
        <button onClick={() => onExitToSite()} className="apple-press w-full py-2 rounded-full bg-[#F5F7FB] hover:bg-[#EFF6FF] hover:text-[#0969DA] text-xs font-semibold text-[#090D12] transition-colors cursor-pointer">
          ← View Live Site
        </button>
        <button onClick={() => onLogout()} className="apple-press w-full py-2 rounded-full border border-black/[0.1] hover:border-black/25 bg-white text-xs font-semibold text-[#57606A] hover:text-[#090D12] transition-colors cursor-pointer">
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#EDF4FC] via-[#F7F9FC] to-[#EEF4FB] text-[#090D12] flex font-body">
      {/* Slim Floating Left Icon Rail (Desktop — Reference Style) */}
      <aside className="hidden lg:flex w-[76px] flex-shrink-0 fixed inset-y-0 left-0 z-30 flex-col items-center justify-between py-5">
        <button
          type="button"
          onClick={() => onExitToSite()}
          title="Back to Live Site"
          className="apple-press w-11 h-11 rounded-2xl bg-white border border-black/[0.06] shadow-[0_6px_18px_-8px_rgba(9,13,18,0.14)] flex items-center justify-center p-1.5 cursor-pointer"
        >
          <img src="/Mentor Campus Handshake Logo.png" alt="MentorCampus" className="w-full h-full object-contain" />
        </button>

        <nav aria-label="Admin Console Rail" className="flex flex-col items-center gap-2.5">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                aria-label={item.label}
                onClick={() => setActiveTab(item.id)}
                className={`apple-press relative w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#090D12] text-white shadow-[0_10px_24px_-8px_rgba(9,13,18,0.45)]'
                    : 'bg-white text-[#57606A] border border-black/[0.06] hover:text-[#0969DA] hover:border-[#0969DA]/30 shadow-[0_4px_14px_-8px_rgba(9,13,18,0.12)]'
                }`}
              >
                {item.icon}
                {item.badge ? (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#0969DA] text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-[#F4F8FD]">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="flex flex-col items-center gap-2.5">
          <button
            type="button"
            title="Sign Out"
            aria-label="Sign Out"
            onClick={() => onLogout()}
            className="apple-press w-10 h-10 rounded-full bg-white border border-black/[0.06] text-[#57606A] hover:text-[#090D12] hover:border-black/20 flex items-center justify-center shadow-sm cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h5a2 2 0 012 2v1" />
            </svg>
          </button>
          <div
            title={`${currentAdmin.name} (${currentAdmin.email})`}
            className="w-10 h-10 rounded-full bg-[#0969DA] text-white font-bold text-xs flex items-center justify-center shadow-[0_6px_16px_-6px_rgba(9,105,218,0.55)] ring-2 ring-white"
          >
            {getInitials(currentAdmin.name)}
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
          <aside className="relative w-64 max-w-[82vw] h-full z-10 shadow-2xl">{renderSidebar()}</aside>
        </div>
      )}

      <div className="flex-1 lg:pl-[76px] flex flex-col min-h-screen w-full min-w-0">
        {/* Top Floating Search & Action Bar (Reference Style) */}
        <header className="sticky top-0 z-20 px-4 sm:px-6 lg:pr-7 lg:pl-2 py-4 flex items-center justify-between gap-3 bg-gradient-to-b from-[#EFF5FC]/90 via-[#F5F8FD]/75 to-transparent backdrop-blur-md">
          <div className="flex items-center gap-2.5 flex-1 min-w-0 max-w-md">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-10 h-10 rounded-full bg-white border border-black/[0.08] text-[#090D12] flex items-center justify-center cursor-pointer flex-shrink-0 shadow-sm"
              aria-label="Open menu"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="relative flex-1 min-w-0">
              <svg className="w-4 h-4 text-[#8E95A2] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
              </svg>
              <input
                type="search"
                value={activeTab === 'overview' ? spotlightSearch : activeTab === 'mentors' ? mentorSearch : activeTab === 'applications' ? appSearch : sessionSearch}
                onChange={(e) => {
                  const v = e.target.value;
                  if (activeTab === 'overview') setSpotlightSearch(v);
                  else if (activeTab === 'mentors') setMentorSearch(v);
                  else if (activeTab === 'applications') setAppSearch(v);
                  else setSessionSearch(v);
                }}
                placeholder={activeTab === 'overview' ? 'Search applicants, tracks...' : `Search ${tabMeta[activeTab].title.toLowerCase()}...`}
                className="w-full h-11 pl-10 pr-4 rounded-full bg-white border border-black/[0.06] text-[13px] text-[#090D12] placeholder:text-[#8E95A2] shadow-[0_6px_18px_-12px_rgba(9,13,18,0.14)] focus:outline-none focus:border-[#0969DA]/40"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('mentors')}
              title="Mentors"
              className="apple-press hidden sm:inline-flex w-10 h-10 rounded-full bg-white border border-black/[0.06] text-[#45474B] hover:text-[#0969DA] items-center justify-center shadow-[0_4px_14px_-8px_rgba(9,13,18,0.12)] cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('sessions')}
              title="Sessions"
              className="apple-press hidden sm:inline-flex w-10 h-10 rounded-full bg-white border border-black/[0.06] text-[#45474B] hover:text-[#0969DA] items-center justify-center shadow-[0_4px_14px_-8px_rgba(9,13,18,0.12)] cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              title="Settings"
              className="apple-press hidden sm:inline-flex w-10 h-10 rounded-full bg-white border border-black/[0.06] text-[#45474B] hover:text-[#0969DA] items-center justify-center shadow-[0_4px_14px_-8px_rgba(9,13,18,0.12)] cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
            <button
              type="button"
              onClick={openAddMentor}
              className="apple-press h-10 inline-flex items-center gap-1.5 px-5 rounded-full bg-[#090D12] text-white text-xs font-semibold hover:bg-[#0969DA] transition-colors shadow-[0_8px_20px_-8px_rgba(9,13,18,0.45)] cursor-pointer whitespace-nowrap"
            >
              <span>+ New Mentor</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:pr-7 lg:pl-2 pb-8 max-w-[1480px] w-full mx-auto space-y-5">
          {/* OVERVIEW — 3-Column Bento Workspace (Reference Style) */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start animate-fade-in">
              {/* LEFT FEED COLUMN: Incoming Applications Queue */}
              <div className="lg:col-span-4 xl:col-span-3 space-y-3.5">
                {spotlightFeed.map((app) => {
                  const isSelected = spotlightApp?.id === app.id;
                  return (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => {
                        setSpotlightAppId(app.id);
                        setSpotlightNote('');
                        setCredsCopied(false);
                      }}
                      className={`w-full text-left bg-white rounded-[26px] p-4 border transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#0969DA]/40 shadow-[0_14px_34px_-16px_rgba(9,105,218,0.22)] ring-2 ring-[#0969DA]/10'
                          : 'border-black/[0.05] shadow-[0_8px_24px_-18px_rgba(9,13,18,0.14)] hover:border-black/15'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-8 h-8 rounded-full bg-[#EFF6FF] text-[#0969DA] font-bold text-[11px] flex items-center justify-center shrink-0">
                            {getInitials(app.name)}
                          </span>
                          <div className="min-w-0">
                            <p className="text-[12px] font-semibold text-[#090D12] truncate">{app.name}</p>
                            <p className="text-[10px] text-[#8E95A2] capitalize truncate">{app.role}</p>
                          </div>
                        </div>
                        <span className="text-[#8E95A2] text-xs shrink-0">↗</span>
                      </div>
                      <p className="font-headline font-semibold text-[13.5px] text-[#090D12] leading-snug line-clamp-1">
                        {app.institution}
                      </p>
                      <p className="text-[11px] text-[#57606A] line-clamp-1 mt-0.5">{app.preferredTrack}</p>
                      <div className="flex items-center justify-between mt-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${getBrandStatusClass(app.status)}`}>
                          {app.status}
                        </span>
                        <span className="text-[10px] font-mono text-[#8E95A2]">
                          {app.submittedAt ? new Date(app.submittedAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }) : 'Recent'}
                        </span>
                      </div>
                    </button>
                  );
                })}
                {spotlightFeed.length === 0 && (
                  <div className="bg-white rounded-[26px] p-6 border border-black/[0.05] text-center text-xs text-[#57606A]">
                    No applications match your search.
                  </div>
                )}
              </div>

              {/* CENTER SPOTLIGHT COLUMN: Applicant Verification & Credential Issuance */}
              <div className="lg:col-span-8 xl:col-span-6 bg-white rounded-[30px] p-6 sm:p-8 border border-black/[0.05] shadow-[0_18px_46px_-26px_rgba(9,13,18,0.16)] flex flex-col gap-6 min-h-[560px]">
                {spotlightApp ? (
                  <>
                    {/* Top meta bar */}
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold ${getBrandStatusClass(spotlightApp.status)}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
                        {spotlightApp.status}
                      </span>
                      <div className="flex items-center gap-3 text-[#8E95A2]">
                        <span>
                          {spotlightApp.submittedAt
                            ? new Date(spotlightApp.submittedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
                            : 'Live Submission'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedApp(spotlightApp);
                            setAppNoteDraft(spotlightApp.notes || '');
                          }}
                          title="Open Full Details"
                          className="text-[#57606A] hover:text-[#0969DA] cursor-pointer"
                        >
                          ↗
                        </button>
                      </div>
                    </div>

                    {/* Centered Hero Identity */}
                    <div className="flex flex-col items-center text-center gap-2.5 pt-2">
                      <div className="relative">
                        <div className="w-20 h-20 rounded-full bg-[#EFF6FF] border-4 border-white shadow-[0_12px_28px_-10px_rgba(9,105,218,0.28)] flex items-center justify-center font-headline text-2xl font-bold text-[#0969DA]">
                          {getInitials(spotlightApp.name)}
                        </div>
                        <span className="w-7 h-7 rounded-full bg-[#090D12] text-white text-[11px] font-bold flex items-center justify-center ring-2 ring-white absolute -bottom-0.5 -right-0.5">
                          {spotlightApp.status === 'Approved' ? '✓' : spotlightApp.role[0]?.toUpperCase()}
                        </span>
                      </div>
                      <h2 className="font-headline text-xl font-semibold text-[#090D12] tracking-[-0.02em]">
                        {spotlightApp.name}
                      </h2>
                      <p className="text-xs text-[#57606A]">
                        {spotlightApp.institution} · <span className="capitalize">{spotlightApp.role}</span>
                      </p>
                    </div>

                    {/* Crisp Action Pill Toolbar */}
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateAppStatus(spotlightApp.id, 'Approved')}
                        className={`apple-press px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                          spotlightApp.status === 'Approved'
                            ? 'bg-[#0969DA] text-white'
                            : 'bg-[#F5F7FB] text-[#090D12] hover:bg-[#EFF6FF] hover:text-[#0969DA]'
                        }`}
                      >
                        ✓ Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => updateAppStatus(spotlightApp.id, 'In Review')}
                        className="apple-press px-4 py-1.5 rounded-full bg-[#F5F7FB] text-[#45474B] hover:text-[#090D12] text-xs font-semibold cursor-pointer"
                      >
                        In Review
                      </button>
                      <button
                        type="button"
                        disabled={spotlightApp.status !== 'Approved'}
                        onClick={() => handleIssueForApp(spotlightApp)}
                        className="apple-press px-4 py-1.5 rounded-full bg-[#090D12] text-white hover:bg-[#0969DA] disabled:opacity-35 disabled:cursor-not-allowed text-xs font-semibold cursor-pointer"
                      >
                        {spotlightCreds ? 'Re-issue Credentials' : 'Issue Credentials'}
                      </button>
                      <button
                        type="button"
                        onClick={() => updateAppStatus(spotlightApp.id, 'Archived')}
                        className="apple-press px-3.5 py-1.5 rounded-full bg-white border border-black/[0.08] text-[#57606A] hover:text-[#090D12] text-xs font-semibold cursor-pointer"
                      >
                        Archive
                      </button>
                    </div>

                    {/* Body: Notes & Issued Credentials */}
                    <div className="flex-1 space-y-4 text-[13px] leading-relaxed text-[#45474B] pt-2 border-t border-black/[0.05]">
                      {spotlightCreds ? (
                        <div className="rounded-2xl bg-[#EFF6FF]/70 border border-[#0969DA]/20 p-4 flex flex-col gap-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0969DA]">
                              Verified Login Credentials Issued
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(`Username: ${spotlightCreds.username}\nPassword: ${spotlightCreds.password}`);
                                setCredsCopied(true);
                                window.setTimeout(() => setCredsCopied(false), 2000);
                              }}
                              className="px-3 py-1 rounded-full bg-white border border-[#0969DA]/20 text-[11px] font-semibold text-[#0969DA] cursor-pointer"
                            >
                              {credsCopied ? '✓ Copied' : 'Copy'}
                            </button>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white rounded-xl p-3 border border-black/[0.05]">
                            <div>
                              <p className="text-[10px] uppercase font-bold text-[#8E95A2]">Username</p>
                              <p className="font-mono text-sm font-semibold text-[#090D12] select-all">{spotlightCreds.username}</p>
                            </div>
                            <div>
                              <p className="text-[10px] uppercase font-bold text-[#8E95A2]">Password</p>
                              <p className="font-mono text-sm font-semibold text-[#0969DA] select-all">{spotlightCreds.password}</p>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-2xl bg-[#F7F9FC] border border-black/[0.05] p-4 text-xs text-[#57606A]">
                          MentorCampus issues username &amp; password credentials only after verification. Click <strong>Approve</strong>, then <strong>Issue Credentials</strong> above.
                        </div>
                      )}

                      <div className="whitespace-pre-line text-xs text-[#45474B] min-h-[56px]">
                        {spotlightApp.notes || 'No internal review notes added yet. Use the composer below to log verification remarks.'}
                      </div>

                      {/* Attachment-style Metadata Chips */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                        <div className="rounded-2xl bg-[#F7F9FC] border border-black/[0.05] px-4 py-3">
                          <p className="text-[10px] uppercase font-bold text-[#8E95A2]">Contact Email</p>
                          <p className="text-xs font-semibold text-[#090D12] truncate mt-0.5">{spotlightApp.email}</p>
                        </div>
                        <div className="rounded-2xl bg-[#F7F9FC] border border-black/[0.05] px-4 py-3">
                          <p className="text-[10px] uppercase font-bold text-[#8E95A2]">Preferred Track</p>
                          <p className="text-xs font-semibold text-[#090D12] truncate mt-0.5">{spotlightApp.preferredTrack}</p>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Rounded Review Note Composer */}
                    <div className="rounded-2xl bg-[#F5F7FB] border border-black/[0.05] p-2.5 pl-4 flex items-center gap-2">
                      <input
                        type="text"
                        value={spotlightNote}
                        onChange={(e) => setSpotlightNote(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSendSpotlightNote();
                        }}
                        placeholder="Add an internal verification note..."
                        className="flex-1 bg-transparent text-xs text-[#090D12] placeholder:text-[#8E95A2] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleSendSpotlightNote}
                        aria-label="Save note"
                        className="apple-press w-9 h-9 rounded-full bg-[#090D12] text-white hover:bg-[#0969DA] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                      >
                        ↑
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-sm text-[#57606A]">
                    No applications submitted yet.
                  </div>
                )}
              </div>

              {/* RIGHT UTILITY COLUMN: 3 Stacked Bento Widgets */}
              <div className="lg:col-span-12 xl:col-span-3 grid grid-cols-1 md:grid-cols-3 xl:grid-cols-1 gap-4">
                {/* Widget 1: Upcoming Sessions */}
                <div className="bg-white rounded-[26px] p-5 border border-black/[0.05] shadow-[0_10px_28px_-18px_rgba(9,13,18,0.14)] flex flex-col gap-3.5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-headline font-semibold text-sm text-[#090D12]">Sessions</h3>
                    <button onClick={() => setActiveTab('sessions')} className="text-[11px] font-mono text-[#0969DA] font-semibold hover:underline cursor-pointer">
                      {scheduledSessionsCount} live ↗
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {sessions.slice(0, 2).map((sess) => (
                      <div key={sess.id} className="rounded-2xl bg-[#F5F7FB] border border-black/[0.04] p-3 flex flex-col gap-1.5">
                        <span className="font-mono text-[10px] font-semibold text-[#0969DA]">{sess.time || '10:30'}</span>
                        <p className="font-headline font-semibold text-[12px] text-[#090D12] line-clamp-2 leading-tight">{sess.title}</p>
                        <p className="text-[10px] text-[#8E95A2] truncate">{sess.mentorName}</p>
                      </div>
                    ))}
                    {sessions.length === 0 && (
                      <div className="col-span-2 rounded-2xl bg-[#F5F7FB] p-3 text-[11px] text-[#57606A]">
                        No upcoming sessions yet.
                      </div>
                    )}
                  </div>
                  <button onClick={() => setActiveTab('sessions')} className="text-[11px] font-semibold text-[#57606A] hover:text-[#0969DA] text-left cursor-pointer">
                    View All Sessions →
                  </button>
                </div>

                {/* Widget 2: Track Balance */}
                <div className="bg-white rounded-[26px] p-5 border border-black/[0.05] shadow-[0_10px_28px_-18px_rgba(9,13,18,0.14)] flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-headline font-semibold text-sm text-[#090D12]">Tracks</h3>
                    <span className="text-[11px] font-mono text-[#0969DA] font-semibold">{mentors.length} live</span>
                  </div>
                  <div className="space-y-2.5">
                    {trackDistribution.slice(0, 4).map((item) => (
                      <div key={item.id}>
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-[#45474B] truncate pr-2">{item.label}</span>
                          <span className="font-mono font-semibold text-[#090D12] tabular-nums">{item.count}</span>
                        </div>
                        <div className="h-1.5 w-full bg-[#EFF6FF] rounded-full overflow-hidden">
                          <div className="h-full bg-[#0969DA] rounded-full" style={{ width: `${Math.max(8, item.pct)}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <button onClick={() => setActiveTab('mentors')} className="text-[11px] font-semibold text-[#57606A] hover:text-[#0969DA] text-left cursor-pointer">
                    Manage Mentors →
                  </button>
                </div>

                {/* Widget 3: Action Queue / Quick Tasks */}
                <div className="bg-white rounded-[26px] p-5 border border-black/[0.05] shadow-[0_10px_28px_-18px_rgba(9,13,18,0.14)] flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-headline font-semibold text-sm text-[#090D12]">Tasks</h3>
                    <button onClick={openAddSession} className="w-6 h-6 rounded-full bg-[#F5F7FB] text-[#090D12] text-xs font-bold hover:bg-[#EFF6FF] hover:text-[#0969DA] cursor-pointer">+</button>
                  </div>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('applications')}
                      className="w-full rounded-2xl bg-[#F7F9FC] hover:bg-[#EFF6FF]/70 px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                    >
                      <div>
                        <p className="text-[12px] font-semibold text-[#090D12]">Pending Reviews</p>
                        <p className="text-[10px] text-[#8E95A2]">{approvedAppsCount} verified so far</p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#0969DA] text-white text-[10px] font-bold tabular-nums">
                        {pendingAppsCount}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={exportAllJSON}
                      className="w-full rounded-2xl bg-[#F7F9FC] hover:bg-[#EFF6FF]/70 px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                    >
                      <div>
                        <p className="text-[12px] font-semibold text-[#090D12]">Backup Database</p>
                        <p className="text-[10px] text-[#8E95A2]">{totalVerifiedSessions}+ verified sessions</p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#090D12] text-white text-[10px] font-bold">
                        JSON
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MENTORS */}
          {activeTab === 'mentors' && (
            <div className="space-y-5 animate-fade-in">
              <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm flex flex-col md:flex-row gap-3 md:items-center justify-between">
                <div className="flex flex-col sm:flex-row gap-3 flex-1">
                  <input
                    type="text"
                    placeholder="Search name, role, company, email, phone..."
                    value={mentorSearch}
                    onChange={(e) => setMentorSearch(e.target.value)}
                    className="flex-1 max-w-md px-4 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#0969DA]"
                  />
                  <select
                    value={mentorTrackFilter}
                    onChange={(e) => setMentorTrackFilter(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 bg-white focus:outline-none focus:border-[#0969DA]"
                  >
                    <option value="all">All Tracks ({mentors.length})</option>
                    <option value="ai">Artificial Intelligence</option>
                    <option value="hr">Human Resources</option>
                    <option value="entrepreneur">Founders & Startups</option>
                    <option value="gov">Gov & Angel Investors</option>
                    <option value="cyber">IoT & Cybersecurity</option>
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={exportMentorsCSV} className="px-3.5 py-2 rounded-xl border border-gray-200 hover:border-[#0969DA] hover:text-[#0969DA] text-xs font-bold text-gray-700 cursor-pointer bg-white">
                    Export CSV
                  </button>
                  <button onClick={openAddMentor} className="px-4 py-2 rounded-xl bg-[#0969DA] hover:bg-[#1550c0] text-white text-xs font-bold shadow-sm cursor-pointer">
                    + Add Mentor
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#f8fafc] border-b border-gray-100 text-[11px] uppercase tracking-wider text-gray-500">
                        <th className="py-3 px-6 font-bold">Mentor</th>
                        <th className="py-3 px-4 font-bold">Role & Company</th>
                        <th className="py-3 px-4 font-bold">Contact (Admin)</th>
                        <th className="py-3 px-4 font-bold">Track</th>
                        <th className="py-3 px-4 font-bold">Sessions</th>
                        <th className="py-3 px-6 font-bold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredMentorsList.map((m) => (
                        <tr key={m.id} className="hover:bg-[#f8fafc]">
                          <td className="py-3.5 px-6">
                            <div className="flex items-center gap-3">
                              {m.image ? (
                                <img
                                  src={m.image}
                                  alt={m.name}
                                  className="w-10 h-10 rounded-full object-cover object-top border border-[#0969DA]/25 bg-gray-50 flex-shrink-0"
                                  onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = '/images/mentors/mentor-campus-logo.png';
                                  }}
                                />
                              ) : (
                                <div className="w-10 h-10 rounded-full bg-[#eff5ff] text-[#0969DA] font-bold text-xs flex items-center justify-center border border-[#0969DA]/25 flex-shrink-0">
                                  {m.initials || getInitials(m.name)}
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="font-bold text-gray-950 truncate">{m.name}</p>
                                <p className="text-[11px] text-gray-500 truncate max-w-[210px]">{m.highlight}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-gray-800">{m.role}</p>
                            <p className="text-[11px] text-[#0969DA] font-semibold">{m.company}</p>
                          </td>
                          <td className="py-3.5 px-4 max-w-[230px]">
                            {m.phone || m.email || m.address ? (
                              <div className="space-y-0.5 text-[11px]">
                                {m.phone && <p className="font-mono font-semibold text-gray-800 truncate">{m.phone}</p>}
                                {m.email && <p className="text-[#0969DA] truncate">{m.email}</p>}
                                {m.address && <p className="text-gray-500 truncate" title={m.address}>{m.address}</p>}
                              </div>
                            ) : (
                              <button onClick={() => openEditMentor(m)} className="text-[11px] text-gray-400 hover:text-[#0969DA] font-medium cursor-pointer">
                                + Add contact
                              </button>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="px-2.5 py-1 rounded-full bg-[#eff5ff] text-[#0969DA] font-semibold text-[10px] border border-[#0969DA]/20 whitespace-nowrap">
                              {m.trackLabel}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 font-mono font-bold text-[#090D12]">{m.sessionsTaken}</td>
                          <td className="py-3.5 px-6 text-right whitespace-nowrap space-x-2">
                            <button onClick={() => openEditMentor(m)} className="px-3 py-1 rounded-full border border-gray-200 hover:border-[#0969DA] hover:text-[#0969DA] text-[11px] font-bold text-gray-700 cursor-pointer">
                              Edit
                            </button>
                            <button onClick={() => setConfirmDeleteMentor(m)} className="px-3 py-1 rounded-full border border-gray-200 hover:bg-[#090D12] hover:text-white text-[11px] font-bold text-gray-600 cursor-pointer">
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                      {filteredMentorsList.length === 0 && (
                        <tr><td colSpan={6} className="py-12 text-center text-gray-500 text-xs">No mentors match your search criteria.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* APPLICATIONS */}
          {activeTab === 'applications' && (
            <div className="space-y-5 animate-fade-in">
              <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm space-y-3">
                <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
                  <div className="flex flex-col sm:flex-row gap-3 flex-1">
                    <input
                      type="text"
                      placeholder="Search applicant, institution, or email..."
                      value={appSearch}
                      onChange={(e) => setAppSearch(e.target.value)}
                      className="flex-1 max-w-md px-4 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#0969DA]"
                    />
                    <select
                      value={appRoleFilter}
                      onChange={(e) => setAppRoleFilter(e.target.value)}
                      className="px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 bg-white focus:outline-none focus:border-[#0969DA]"
                    >
                      <option value="all">All Roles</option>
                      <option value="college">College / Faculty</option>
                      <option value="student">Student</option>
                      <option value="mentor">Mentor</option>
                    </select>
                  </div>
                  <button onClick={exportAppsCSV} className="px-3.5 py-2 rounded-xl border border-gray-200 hover:border-[#0969DA] hover:text-[#0969DA] text-xs font-bold text-gray-700 cursor-pointer bg-white self-start md:self-auto">
                    Export CSV
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {['all', 'Pending', 'In Review', 'Approved', 'Archived'].map((status) => {
                    const count = status === 'all' ? applications.length : applications.filter((a) => a.status === status).length;
                    return (
                      <button
                        key={status}
                        onClick={() => setAppStatusFilter(status)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                          appStatusFilter === status ? 'bg-[#090D12] text-white' : 'bg-[#eaecef] text-gray-600 hover:text-gray-950'
                        }`}
                      >
                        {status === 'all' ? 'All' : status} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#f8fafc] border-b border-gray-100 text-[11px] uppercase tracking-wider text-gray-500">
                        <th className="py-3 px-6 font-bold">Applicant</th>
                        <th className="py-3 px-4 font-bold">Institution</th>
                        <th className="py-3 px-4 font-bold">Role & Track</th>
                        <th className="py-3 px-4 font-bold">Submitted</th>
                        <th className="py-3 px-4 font-bold">Status</th>
                        <th className="py-3 px-6 font-bold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredAppsList.map((app) => (
                        <tr key={app.id} className="hover:bg-[#f8fafc]">
                          <td className="py-3.5 px-6">
                            <p className="font-bold text-gray-950">{app.name}</p>
                            <p className="text-[11px] text-gray-500">{app.email}</p>
                          </td>
                          <td className="py-3.5 px-4 text-gray-800 font-medium">{app.institution}</td>
                          <td className="py-3.5 px-4">
                            <p className="capitalize font-semibold text-gray-700">{app.role}</p>
                            <p className="text-[11px] text-[#0969DA]">{app.preferredTrack}</p>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[11px] text-gray-500">{app.submittedAt}</td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${getBrandStatusClass(app.status)}`}>{app.status}</span>
                          </td>
                          <td className="py-3.5 px-6 text-right whitespace-nowrap space-x-1.5">
                            <button
                              onClick={() => {
                                setSelectedApp(app);
                                setAppNoteDraft(app.notes || '');
                              }}
                              className="px-2.5 py-1 rounded-full border border-gray-200 hover:border-[#0969DA] hover:text-[#0969DA] text-[10px] font-bold text-gray-700 cursor-pointer"
                            >
                              View
                            </button>
                            {app.status !== 'Approved' && (
                              <button onClick={() => updateAppStatus(app.id, 'Approved')} className="px-2.5 py-1 rounded-full bg-[#0969DA] text-white hover:bg-[#1550c0] text-[10px] font-bold cursor-pointer">
                                Approve
                              </button>
                            )}
                            {app.status !== 'Archived' && (
                              <button onClick={() => updateAppStatus(app.id, 'Archived')} className="px-2.5 py-1 rounded-full border border-gray-200 text-gray-500 hover:bg-gray-100 text-[10px] font-bold cursor-pointer">
                                Archive
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                      {filteredAppsList.length === 0 && (
                        <tr><td colSpan={6} className="py-12 text-center text-gray-500 text-xs">No applications match your filters.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* SESSIONS (No seat registration, no Complete / Set Live buttons) */}
          {activeTab === 'sessions' && (
            <div className="space-y-5 animate-fade-in">
              <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm flex flex-col md:flex-row gap-3 md:items-center justify-between">
                <div className="flex flex-col sm:flex-row gap-3 flex-1">
                  <input
                    type="text"
                    placeholder="Search session title, mentor, or college..."
                    value={sessionSearch}
                    onChange={(e) => setSessionSearch(e.target.value)}
                    className="flex-1 max-w-md px-4 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#0969DA]"
                  />
                  <select
                    value={sessionStatusFilter}
                    onChange={(e) => setSessionStatusFilter(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 bg-white focus:outline-none focus:border-[#0969DA]"
                  >
                    <option value="all">All Statuses</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Live">Live</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
                <button onClick={openAddSession} className="px-4 py-2 rounded-xl bg-[#0969DA] hover:bg-[#1550c0] text-white text-xs font-bold shadow-sm cursor-pointer self-start md:self-auto">
                  + Schedule Session
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredSessionsList.map((ses) => (
                  <div key={ses.id} className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex flex-wrap gap-1.5">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#eff5ff] text-[#0969DA] font-bold text-[10px] border border-[#0969DA]/20">{ses.format}</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${getBrandStatusClass(ses.status)}`}>{ses.status}</span>
                        </div>
                        <span className="font-mono text-[11px] text-gray-500 whitespace-nowrap">{ses.date}</span>
                      </div>
                      <h3 className="text-sm sm:text-base font-extrabold text-[#090D12] leading-snug">{ses.title}</h3>
                      <p className="text-xs text-[#0969DA] font-semibold mt-1">{ses.mentorName}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{ses.institution} · {ses.time}</p>
                    </div>
                    <div className="flex items-center justify-end gap-1.5 pt-3 border-t border-gray-100">
                      <button onClick={() => openEditSession(ses)} className="px-3 py-1 rounded-full border border-gray-200 text-gray-700 hover:border-[#0969DA] hover:text-[#0969DA] text-[11px] font-bold cursor-pointer">
                        Edit
                      </button>
                      <button onClick={() => handleDeleteSession(ses.id)} className="px-3 py-1 rounded-full border border-gray-200 text-gray-500 hover:bg-gray-100 text-[11px] font-bold cursor-pointer">
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
                {filteredSessionsList.length === 0 && (
                  <div className="md:col-span-2 bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-500 text-xs">
                    No sessions found. Click &ldquo;+ Schedule Session&rdquo; to create one.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SESSION FORMATS */}
          {activeTab === 'formats' && (
            <div className="space-y-5 animate-fade-in">
              <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-[#090D12]">Interactive Format Tabs ({sessionFormats.length})</h2>
                  <p className="text-xs text-gray-500">Updates persist to SQLite and sync with the landing page.</p>
                </div>
                <button onClick={openAddFormat} className="px-4 py-2 rounded-xl bg-[#0969DA] hover:bg-[#1550c0] text-white text-xs font-bold shadow-sm cursor-pointer self-start sm:self-auto whitespace-nowrap">
                  + Add Format
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {sessionFormats.map((fmt) => (
                  <div key={fmt.id} className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <span className="px-3 py-1 rounded-full bg-[#0969DA] text-white text-[11px] font-bold">{fmt.label}</span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{fmt.eyebrow}</span>
                      </div>
                      <h3 className="text-base font-extrabold text-[#090D12] leading-snug mb-2">{fmt.title}</h3>
                      <p className="text-xs text-gray-600 leading-relaxed mb-4">{fmt.description}</p>
                      <div className="bg-[#f8fafc] rounded-xl p-3.5 border border-gray-100 space-y-2 text-[11px]">
                        <div className="flex justify-between gap-2"><span className="text-gray-500 font-semibold">Duration</span><span className="font-bold text-gray-900">{fmt.duration}</span></div>
                        <div className="flex justify-between gap-2 pt-2 border-t border-gray-200/70"><span className="text-gray-500 font-semibold">Format</span><span className="font-bold text-gray-900">{fmt.format}</span></div>
                        <div className="flex justify-between gap-2 pt-2 border-t border-gray-200/70"><span className="text-gray-500 font-semibold">Attendee Cap</span><span className="font-bold text-[#0969DA]">{fmt.attendeeCap}</span></div>
                        <div className="flex justify-between gap-2 pt-2 border-t border-gray-200/70"><span className="text-gray-500 font-semibold">Outcome</span><span className="font-bold text-gray-900">{fmt.outcome}</span></div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-gray-100">
                      <span className="text-[11px] text-[#0969DA] font-semibold truncate">{fmt.ctaLabel} →</span>
                      <div className="flex gap-1.5 flex-shrink-0">
                        <button onClick={() => openEditFormat(fmt)} className="px-3 py-1 rounded-full border border-gray-200 hover:border-[#0969DA] hover:text-[#0969DA] text-[11px] font-bold text-gray-700 cursor-pointer">Edit</button>
                        <button onClick={() => handleDeleteFormat(fmt.id)} className="px-3 py-1 rounded-full border border-gray-200 text-gray-500 hover:bg-[#090D12] hover:text-white text-[11px] font-bold cursor-pointer">Delete</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TESTIMONIALS */}
          {activeTab === 'testimonials' && (
            <div className="space-y-5 animate-fade-in">
              <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-[#090D12]">Featured Testimonials ({testimonials.length})</h2>
                  <p className="text-xs text-gray-500">Quotes displayed in the Join MentorCampus section.</p>
                </div>
                <button onClick={openAddTestimonial} className="px-4 py-2 rounded-xl bg-[#0969DA] hover:bg-[#1550c0] text-white text-xs font-bold shadow-sm cursor-pointer self-start sm:self-auto whitespace-nowrap">
                  + Add Testimonial
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {testimonials.map((item) => (
                  <div key={item.id} className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm flex flex-col">
                    <div className="text-[#0969DA] text-2xl font-serif leading-none mb-2">&ldquo;</div>
                    <p className="text-xs text-gray-700 leading-relaxed italic mb-5">{item.quote}</p>
                    <div className="mt-auto border-t border-gray-100 pt-3 flex items-end justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-bold text-xs text-gray-950 truncate">{item.author}</p>
                        <p className={`text-[11px] truncate ${item.highlight ? 'text-[#0969DA] font-semibold' : 'text-gray-500'}`}>{item.role}</p>
                      </div>
                      <div className="flex gap-1.5 flex-shrink-0">
                        <button onClick={() => openEditTestimonial(item)} className="px-2.5 py-1 rounded-full border border-gray-200 hover:border-[#0969DA] hover:text-[#0969DA] text-[10px] font-bold text-gray-700 cursor-pointer">Edit</button>
                        <button onClick={() => handleDeleteTestimonial(item.id)} className="px-2.5 py-1 rounded-full border border-gray-200 text-gray-500 hover:bg-[#090D12] hover:text-white text-[10px] font-bold cursor-pointer">Delete</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SETTINGS & DATA + ADMIN ACCESS */}
          {activeTab === 'settings' && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form onSubmit={handleSaveSettings} className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-200 shadow-sm space-y-5">
                  <div>
                    <h2 className="text-sm font-bold text-[#090D12]">Live Landing Page Content</h2>
                    <p className="text-xs text-gray-500 mt-0.5">Saved in SQLite and applied immediately to the public hero section.</p>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Hero Eyebrow Label</label>
                    <input type="text" value={settingsDraft.eyebrow} onChange={(e) => setSettingsDraft({ ...settingsDraft, eyebrow: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#0969DA]" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Hero Primary Button Text</label>
                    <input type="text" value={settingsDraft.heroCta} onChange={(e) => setSettingsDraft({ ...settingsDraft, heroCta: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#0969DA]" />
                  </div>
                  <div className="p-4 rounded-2xl bg-[#f8fafc] border border-gray-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-[#090D12]">Top Announcement Strip</p>
                        <p className="text-[11px] text-gray-500">Show a sleek brand-blue banner beneath the navbar</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSettingsDraft({ ...settingsDraft, bannerEnabled: !settingsDraft.bannerEnabled })}
                        className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer flex items-center ${settingsDraft.bannerEnabled ? 'bg-[#0969DA] justify-end' : 'bg-gray-300 justify-start'}`}
                        aria-label="Toggle announcement banner"
                      >
                        <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
                      </button>
                    </div>
                    <input type="text" value={settingsDraft.bannerText} onChange={(e) => setSettingsDraft({ ...settingsDraft, bannerText: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:border-[#0969DA]" />
                  </div>
                  <div className="flex justify-end gap-3 pt-2">
                    <button type="button" onClick={() => onExitToSite()} className="px-5 py-2.5 rounded-full border border-gray-200 text-xs font-bold text-gray-700 hover:border-[#0969DA] cursor-pointer">Preview Site</button>
                    <button type="submit" className="px-6 py-2.5 rounded-full bg-[#0969DA] hover:bg-[#1550c0] text-white text-xs font-bold shadow-sm cursor-pointer">Save Changes</button>
                  </div>
                </form>

                <div className="space-y-5">
                  <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm space-y-3">
                    <h2 className="text-sm font-bold text-[#090D12]">Export & Backup</h2>
                    <p className="text-xs text-gray-500">Download live SQLite records as JSON or CSV.</p>
                    <div className="space-y-2 pt-1">
                      <button onClick={exportAllJSON} className="w-full py-2.5 rounded-xl bg-[#eff5ff] text-[#0969DA] border border-[#0969DA]/25 text-xs font-bold hover:bg-[#0969DA] hover:text-white transition-colors cursor-pointer">Export Full Backup (JSON)</button>
                      <button onClick={exportMentorsCSV} className="w-full py-2.5 rounded-xl border border-gray-200 text-gray-700 text-xs font-bold hover:border-[#0969DA] cursor-pointer">Export Mentors (CSV)</button>
                      <button onClick={exportAppsCSV} className="w-full py-2.5 rounded-xl border border-gray-200 text-gray-700 text-xs font-bold hover:border-[#0969DA] cursor-pointer">Export Applications (CSV)</button>
                    </div>
                  </div>
                  <div className="bg-[#090D12] text-white rounded-2xl p-6 shadow-sm space-y-3">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#0969DA]">Backend Security</span>
                    <p className="text-xs text-gray-300 leading-relaxed">
                      Passwords are salted & hashed with <code className="text-white bg-white/10 px-1 rounded">scrypt</code>. Sessions use DB-hashed <code className="text-white bg-white/10 px-1 rounded">HttpOnly</code> cookies.
                    </p>
                    {canManageAdmins && (
                      <button onClick={() => setConfirmReset(true)} className="w-full py-2.5 rounded-xl border border-white/25 hover:bg-white/10 text-xs font-bold text-white cursor-pointer mt-2">
                        Reset Content to Brochure Defaults
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-[#090D12]">Admin Panel Access ({admins.length})</h2>
                    <p className="text-xs text-gray-500 mt-0.5">Who can sign in to the MentorCampus Admin Console.</p>
                  </div>
                  {canManageAdmins && (
                    <button onClick={openAddAdminUser} className="px-4 py-2 rounded-xl bg-[#0969DA] hover:bg-[#1550c0] text-white text-xs font-bold shadow-sm cursor-pointer self-start sm:self-auto whitespace-nowrap">
                      + Add Admin
                    </button>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#f8fafc] border-b border-gray-100 text-[11px] uppercase tracking-wider text-gray-500">
                        <th className="py-3 px-6 font-bold">Member</th>
                        <th className="py-3 px-4 font-bold">Email</th>
                        <th className="py-3 px-4 font-bold">Role</th>
                        <th className="py-3 px-4 font-bold">Added</th>
                        <th className="py-3 px-6 font-bold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {admins.map((adm) => {
                        const isSelf = currentAdmin.id === adm.id;
                        return (
                          <tr key={adm.id} className="hover:bg-[#f8fafc]">
                            <td className="py-3.5 px-6">
                              <div className="flex items-center gap-3">
                                <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-[11px] flex-shrink-0 ${adm.role === 'Owner' ? 'bg-[#090D12] text-white' : 'bg-[#eff5ff] text-[#0969DA] border border-[#0969DA]/20'}`}>
                                  {getInitials(adm.name)}
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-gray-950">{adm.name}</span>
                                  {isSelf && <span className="px-2 py-0.5 rounded-full bg-[#eff5ff] text-[#0969DA] border border-[#0969DA]/20 text-[10px] font-bold">You</span>}
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 font-mono text-[11px] text-gray-700">{adm.email}</td>
                            <td className="py-3.5 px-4">
                              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${adm.role === 'Owner' ? 'bg-[#090D12] text-white' : adm.role === 'Co-Admin' ? 'bg-[#0969DA] text-white' : 'bg-[#eff5ff] text-[#0969DA] border border-[#0969DA]/25'}`}>
                                {adm.role}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-mono text-[11px] text-gray-500">{adm.addedAt}</td>
                            <td className="py-3.5 px-6 text-right whitespace-nowrap space-x-2">
                              {canManageAdmins && (
                                <button onClick={() => openEditAdminUser(adm)} className="px-3 py-1 rounded-full border border-gray-200 hover:border-[#0969DA] hover:text-[#0969DA] text-[11px] font-bold text-gray-700 cursor-pointer">Edit</button>
                              )}
                              {canManageAdmins && adm.id !== 'adm-owner' && !isSelf && (
                                <button onClick={() => handleRemoveAdminUser(adm)} className="px-3 py-1 rounded-full border border-gray-200 text-gray-500 hover:bg-[#090D12] hover:text-white text-[11px] font-bold cursor-pointer">Remove</button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* MODALS */}
      {showMentorForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-5 sm:p-7 shadow-2xl border border-gray-100 relative max-h-[90svh] overflow-y-auto animate-slide-up">
            <button onClick={() => setShowMentorForm(false)} className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:text-gray-950 font-bold text-sm cursor-pointer">✕</button>
            <h3 className="text-lg font-extrabold text-[#090D12] mb-1">{editingMentor ? 'Edit Mentor Profile' : 'Add New Mentor'}</h3>
            <p className="text-xs text-gray-500 mb-5">Saved to SQLite; public site hides company and contact fields.</p>
            <form onSubmit={handleSaveMentor} className="space-y-4 text-xs">
              <div className="flex items-center gap-4 p-3 rounded-2xl bg-[#f8fafc] border border-gray-200">
                {mentorForm.image ? (
                  <img src={mentorForm.image} alt="Preview" className="w-14 h-14 rounded-full object-cover object-top border-2 border-[#0969DA]/30 flex-shrink-0" />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-[#eff5ff] text-[#0969DA] font-extrabold text-base flex items-center justify-center border-2 border-[#0969DA]/30 flex-shrink-0">
                    {mentorForm.initials || getInitials(mentorForm.name)}
                  </div>
                )}
                <div className="flex-1 min-w-0 space-y-1.5">
                  <input type="text" placeholder="/images/mentors/photo.png or URL" value={mentorForm.image} onChange={(e) => setMentorForm({ ...mentorForm, image: e.target.value })} className="w-full px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-[11px] focus:outline-none focus:border-[#0969DA]" />
                  <label className="inline-block text-[11px] font-bold text-[#0969DA] cursor-pointer hover:underline">
                    Upload photo from device
                    <input type="file" accept="image/*" onChange={handleMentorImageUpload} className="hidden" />
                  </label>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div><label className="block font-bold text-gray-700 mb-1">Full Name *</label><input type="text" required value={mentorForm.name} onChange={(e) => setMentorForm({ ...mentorForm, name: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#0969DA]" /></div>
                <div><label className="block font-bold text-gray-700 mb-1">Company (Admin Only)</label><input type="text" value={mentorForm.company} onChange={(e) => setMentorForm({ ...mentorForm, company: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#0969DA]" /></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div><label className="block font-bold text-gray-700 mb-1">Role / Title *</label><input type="text" required value={mentorForm.role} onChange={(e) => setMentorForm({ ...mentorForm, role: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#0969DA]" /></div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Track *</label>
                  <select value={mentorForm.track} onChange={(e) => setMentorForm({ ...mentorForm, track: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-white focus:outline-none focus:border-[#0969DA]">
                    <option value="ai">Artificial Intelligence</option>
                    <option value="hr">Human Resources</option>
                    <option value="entrepreneur">Founders & Startups</option>
                    <option value="gov">Gov & Angel Investors</option>
                    <option value="cyber">IoT & Cybersecurity</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div><label className="block font-bold text-gray-700 mb-1">Highlight Tagline</label><input type="text" value={mentorForm.highlight} onChange={(e) => setMentorForm({ ...mentorForm, highlight: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#0969DA]" /></div>
                <div><label className="block font-bold text-gray-700 mb-1">Sessions Taken</label><input type="number" min="0" value={mentorForm.sessionsTaken} onChange={(e) => setMentorForm({ ...mentorForm, sessionsTaken: Number(e.target.value) })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#0969DA]" /></div>
              </div>
              <div><label className="block font-bold text-gray-700 mb-1">Executive Bio *</label><textarea rows={3} required value={mentorForm.bio} onChange={(e) => setMentorForm({ ...mentorForm, bio: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#0969DA]" /></div>
              <div><label className="block font-bold text-gray-700 mb-1">Topics (comma-separated)</label><input type="text" value={mentorForm.topicsText} onChange={(e) => setMentorForm({ ...mentorForm, topicsText: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#0969DA]" /></div>
              <div className="p-4 rounded-2xl bg-[#eff5ff]/70 border border-[#0969DA]/20 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#090D12]">Private Contact Details</span>
                  <span className="px-2 py-0.5 rounded-full bg-white text-[#0969DA] border border-[#0969DA]/20 text-[10px] font-bold">Admin Only</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div><label className="block font-bold text-gray-700 mb-1">Phone</label><input type="tel" value={mentorForm.phone} onChange={(e) => setMentorForm({ ...mentorForm, phone: e.target.value })} placeholder="+91 98765 43210" className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-white focus:outline-none focus:border-[#0969DA]" /></div>
                  <div><label className="block font-bold text-gray-700 mb-1">Email</label><input type="email" value={mentorForm.email} onChange={(e) => setMentorForm({ ...mentorForm, email: e.target.value })} placeholder="name@company.com" className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-white focus:outline-none focus:border-[#0969DA]" /></div>
                </div>
                <div><label className="block font-bold text-gray-700 mb-1">Address</label><textarea rows={2} value={mentorForm.address} onChange={(e) => setMentorForm({ ...mentorForm, address: e.target.value })} placeholder="Street, City, State, PIN" className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-white focus:outline-none focus:border-[#0969DA]" /></div>
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setShowMentorForm(false)} className="px-5 py-2.5 rounded-full border border-gray-200 font-bold text-gray-600 cursor-pointer">Cancel</button>
                <button type="submit" className="px-6 py-2.5 rounded-full bg-[#0969DA] hover:bg-[#1550c0] text-white font-bold shadow-sm cursor-pointer">{editingMentor ? 'Save Changes' : 'Add Mentor'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmDeleteMentor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-gray-100 text-center animate-slide-up">
            <h3 className="text-base font-extrabold text-[#090D12]">Remove Mentor?</h3>
            <p className="text-xs text-gray-600 mt-2 mb-6">Remove <strong>{confirmDeleteMentor.name}</strong> from the database?</p>
            <div className="flex gap-2.5">
              <button onClick={() => setConfirmDeleteMentor(null)} className="flex-1 py-2.5 rounded-full border border-gray-200 text-xs font-bold text-gray-700 cursor-pointer">Cancel</button>
              <button onClick={() => handleDeleteMentor(confirmDeleteMentor.id)} className="flex-1 py-2.5 rounded-full bg-[#090D12] text-white text-xs font-bold cursor-pointer">Delete</button>
            </div>
          </div>
        </div>
      )}

      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl border border-gray-100 relative max-h-[90svh] overflow-y-auto animate-slide-up">
            <button onClick={() => setSelectedApp(null)} className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 text-gray-500 font-bold text-sm cursor-pointer">✕</button>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${getBrandStatusClass(selectedApp.status)}`}>{selectedApp.status}</span>
            <h3 className="text-lg font-extrabold text-[#090D12] mt-2">{selectedApp.name}</h3>
            <p className="text-xs text-[#0969DA] font-semibold">{selectedApp.institution}</p>
            <div className="grid grid-cols-2 gap-3 my-5 text-xs bg-[#f8fafc] p-4 rounded-2xl border border-gray-200">
              <div><p className="text-[10px] uppercase font-bold text-gray-400">Email</p><p className="font-semibold text-gray-800 break-all">{selectedApp.email}</p></div>
              <div><p className="text-[10px] uppercase font-bold text-gray-400">Phone</p><p className="font-semibold text-gray-800">{selectedApp.phone || 'Not provided'}</p></div>
              <div><p className="text-[10px] uppercase font-bold text-gray-400">Role</p><p className="font-semibold text-gray-800 capitalize">{selectedApp.role}</p></div>
              <div><p className="text-[10px] uppercase font-bold text-gray-400">Track</p><p className="font-semibold text-gray-800">{selectedApp.preferredTrack}</p></div>
            </div>
            <div className="mb-4 p-4 rounded-2xl bg-[#F5F7FB] border border-black/[0.06]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#090D12]">
                  Login Credentials (Issued After Verification)
                </span>
                {selectedApp.status !== 'Approved' && !issuedCreds && (
                  <span className="text-[10px] font-semibold text-[#57606A]">Approve first to issue</span>
                )}
              </div>

              {issuedCreds ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-white rounded-xl border border-black/[0.06] p-3">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-[#57606A]">Username</p>
                      <p className="font-mono text-xs font-semibold text-[#090D12] select-all">{issuedCreds.username}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-[#57606A]">Password</p>
                      <p className="font-mono text-xs font-semibold text-[#0969DA] select-all">{issuedCreds.password}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(`Username: ${issuedCreds.username}\nPassword: ${issuedCreds.password}`);
                      setCredsCopied(true);
                      window.setTimeout(() => setCredsCopied(false), 2000);
                    }}
                    className="apple-press px-3.5 py-1.5 rounded-full bg-white border border-black/[0.1] text-[#090D12] text-[11px] font-semibold hover:border-[#0969DA]/40 cursor-pointer"
                  >
                    {credsCopied ? '✓ Credentials Copied' : 'Copy Username & Password'}
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[11px] text-[#57606A]">
                    MentorCampus issues login credentials only after verification is completed.
                  </p>
                  <button
                    type="button"
                    onClick={handleIssueCredentials}
                    disabled={selectedApp.status !== 'Approved'}
                    className="apple-press px-4 py-1.5 rounded-full bg-[#0969DA] text-white text-[11px] font-semibold hover:bg-[#0550AE] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Issue Credentials
                  </button>
                </div>
              )}
            </div>

            <div className="mb-4">
              <label className="block text-xs font-bold text-gray-700 mb-1.5">Internal Review Notes</label>
              <textarea rows={3} value={appNoteDraft} onChange={(e) => setAppNoteDraft(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#0969DA]" />
              <button onClick={handleSaveAppNote} className="mt-2 px-4 py-1.5 rounded-full bg-[#eff5ff] text-[#0969DA] border border-[#0969DA]/25 text-[11px] font-bold hover:bg-[#0969DA] hover:text-white cursor-pointer">Save Notes</button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-gray-100">
              <div className="flex flex-wrap gap-1.5">
                {['Pending', 'In Review', 'Approved', 'Archived'].map((st) => (
                  <button key={st} onClick={() => updateAppStatus(selectedApp.id, st)} className={`px-3 py-1.5 rounded-full text-[11px] font-bold cursor-pointer ${selectedApp.status === st ? 'bg-[#0969DA] text-white' : 'bg-[#eaecef] text-gray-700'}`}>
                    {st}
                  </button>
                ))}
              </div>
              <button onClick={() => handleDeleteApp(selectedApp.id)} className="px-3 py-1.5 rounded-full border border-gray-200 text-[11px] font-bold text-gray-500 hover:bg-[#090D12] hover:text-white cursor-pointer">Delete</button>
            </div>
          </div>
        </div>
      )}

      {showSessionForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl border border-gray-100 relative max-h-[90svh] overflow-y-auto animate-slide-up">
            <button onClick={() => setShowSessionForm(false)} className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 text-gray-500 font-bold text-sm cursor-pointer">✕</button>
            <h3 className="text-lg font-extrabold text-[#090D12] mb-1">{editingSession ? 'Edit Session' : 'Schedule New Session'}</h3>
            <p className="text-xs text-gray-500 mb-5">Plan mentor talks, roundtables, and office hours.</p>
            <form onSubmit={handleSaveSession} className="space-y-4 text-xs">
              <div><label className="block font-bold text-gray-700 mb-1">Session Title *</label><input type="text" required value={sessionForm.title} onChange={(e) => setSessionForm({ ...sessionForm, title: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#0969DA]" /></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div><label className="block font-bold text-gray-700 mb-1">Mentor *</label><select value={sessionForm.mentorName} onChange={(e) => setSessionForm({ ...sessionForm, mentorName: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-white">{mentors.map((m) => <option key={m.id} value={m.name}>{m.name}</option>)}</select></div>
                <div><label className="block font-bold text-gray-700 mb-1">Format</label><select value={sessionForm.format} onChange={(e) => setSessionForm({ ...sessionForm, format: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-white"><option value="Expert Talk">Expert Talk</option><option value="Roundtable">Roundtable</option><option value="Office Hours">Office Hours</option><option value="Campus Launch">Campus Launch</option></select></div>
              </div>
              <div><label className="block font-bold text-gray-700 mb-1">College / Institution *</label><input type="text" required value={sessionForm.institution} onChange={(e) => setSessionForm({ ...sessionForm, institution: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#0969DA]" /></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div><label className="block font-bold text-gray-700 mb-1">Date *</label><input type="date" required value={sessionForm.date} onChange={(e) => setSessionForm({ ...sessionForm, date: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#0969DA]" /></div>
                <div><label className="block font-bold text-gray-700 mb-1">Time</label><input type="text" value={sessionForm.time} onChange={(e) => setSessionForm({ ...sessionForm, time: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-[#0969DA]" /></div>
              </div>
              <div><label className="block font-bold text-gray-700 mb-1">Status</label><select value={sessionForm.status} onChange={(e) => setSessionForm({ ...sessionForm, status: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-white"><option value="Scheduled">Scheduled</option><option value="Live">Live</option><option value="Completed">Completed</option><option value="Cancelled">Cancelled</option></select></div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setShowSessionForm(false)} className="px-5 py-2.5 rounded-full border border-gray-200 font-bold text-gray-600 cursor-pointer">Cancel</button>
                <button type="submit" className="px-6 py-2.5 rounded-full bg-[#0969DA] hover:bg-[#1550c0] text-white font-bold shadow-sm cursor-pointer">{editingSession ? 'Save Session' : 'Schedule'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showFormatForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-5 sm:p-7 shadow-2xl border border-gray-100 relative max-h-[90svh] overflow-y-auto animate-slide-up">
            <button onClick={() => setShowFormatForm(false)} className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 text-gray-500 font-bold text-sm cursor-pointer">✕</button>
            <h3 className="text-lg font-extrabold text-[#090D12] mb-1">{editingFormat ? 'Edit Session Format' : 'Add Session Format'}</h3>
            <p className="text-xs text-gray-500 mb-5">Update the tab label, description, and spec table.</p>
            <form onSubmit={handleSaveFormat} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div><label className="block font-bold text-gray-700 mb-1">Tab Label *</label><input type="text" required value={formatForm.label} onChange={(e) => setFormatForm({ ...formatForm, label: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200" /></div>
                <div><label className="block font-bold text-gray-700 mb-1">Eyebrow Label</label><input type="text" value={formatForm.eyebrow} onChange={(e) => setFormatForm({ ...formatForm, eyebrow: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200" /></div>
              </div>
              <div><label className="block font-bold text-gray-700 mb-1">Heading Title *</label><input type="text" required value={formatForm.title} onChange={(e) => setFormatForm({ ...formatForm, title: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200" /></div>
              <div><label className="block font-bold text-gray-700 mb-1">Description *</label><textarea rows={3} required value={formatForm.description} onChange={(e) => setFormatForm({ ...formatForm, description: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200" /></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div><label className="block font-bold text-gray-700 mb-1">Duration</label><input type="text" value={formatForm.duration} onChange={(e) => setFormatForm({ ...formatForm, duration: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200" /></div>
                <div><label className="block font-bold text-gray-700 mb-1">Format Detail</label><input type="text" value={formatForm.format} onChange={(e) => setFormatForm({ ...formatForm, format: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200" /></div>
                <div><label className="block font-bold text-gray-700 mb-1">Attendee Cap</label><input type="text" value={formatForm.attendeeCap} onChange={(e) => setFormatForm({ ...formatForm, attendeeCap: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200" /></div>
                <div><label className="block font-bold text-gray-700 mb-1">Outcome</label><input type="text" value={formatForm.outcome} onChange={(e) => setFormatForm({ ...formatForm, outcome: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200" /></div>
              </div>
              <div><label className="block font-bold text-gray-700 mb-1">CTA Link Text</label><input type="text" value={formatForm.ctaLabel} onChange={(e) => setFormatForm({ ...formatForm, ctaLabel: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200" /></div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setShowFormatForm(false)} className="px-5 py-2.5 rounded-full border border-gray-200 font-bold text-gray-600 cursor-pointer">Cancel</button>
                <button type="submit" className="px-6 py-2.5 rounded-full bg-[#0969DA] hover:bg-[#1550c0] text-white font-bold shadow-sm cursor-pointer">{editingFormat ? 'Save Format' : 'Add Format'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showTestimonialForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl border border-gray-100 relative max-h-[90svh] overflow-y-auto animate-slide-up">
            <button onClick={() => setShowTestimonialForm(false)} className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 text-gray-500 font-bold text-sm cursor-pointer">✕</button>
            <h3 className="text-lg font-extrabold text-[#090D12] mb-1">{editingTestimonial ? 'Edit Testimonial' : 'Add Testimonial'}</h3>
            <p className="text-xs text-gray-500 mb-5">Shown in the testimonial highlights grid.</p>
            <form onSubmit={handleSaveTestimonial} className="space-y-4 text-xs">
              <div><label className="block font-bold text-gray-700 mb-1">Quote *</label><textarea rows={4} required value={testimonialForm.quote} onChange={(e) => setTestimonialForm({ ...testimonialForm, quote: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200" /></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div><label className="block font-bold text-gray-700 mb-1">Author Name *</label><input type="text" required value={testimonialForm.author} onChange={(e) => setTestimonialForm({ ...testimonialForm, author: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200" /></div>
                <div><label className="block font-bold text-gray-700 mb-1">Role & Organization *</label><input type="text" required value={testimonialForm.role} onChange={(e) => setTestimonialForm({ ...testimonialForm, role: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200" /></div>
              </div>
              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#f8fafc] border border-gray-200 cursor-pointer">
                <input type="checkbox" checked={testimonialForm.highlight} onChange={(e) => setTestimonialForm({ ...testimonialForm, highlight: e.target.checked })} className="w-4 h-4 accent-[#0969DA]" />
                <span className="font-semibold text-gray-700">Highlight role text in Brand Blue</span>
              </label>
              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setShowTestimonialForm(false)} className="px-5 py-2.5 rounded-full border border-gray-200 font-bold text-gray-600 cursor-pointer">Cancel</button>
                <button type="submit" className="px-6 py-2.5 rounded-full bg-[#0969DA] hover:bg-[#1550c0] text-white font-bold shadow-sm cursor-pointer">{editingTestimonial ? 'Save Quote' : 'Add Quote'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAdminForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-7 shadow-2xl border border-gray-100 relative max-h-[90svh] overflow-y-auto animate-slide-up">
            <button onClick={() => setShowAdminForm(false)} className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 text-gray-500 font-bold text-sm cursor-pointer">✕</button>
            <h3 className="text-lg font-extrabold text-[#090D12] mb-1">{editingAdminUser ? 'Edit Admin Access' : 'Add Admin Member'}</h3>
            <p className="text-xs text-gray-500 mb-5">Passwords are hashed with scrypt on the server.</p>
            <form onSubmit={handleSaveAdminUser} className="space-y-4 text-xs">
              <div><label className="block font-bold text-gray-700 mb-1">Full Name *</label><input type="text" required value={adminUserForm.name} onChange={(e) => setAdminUserForm({ ...adminUserForm, name: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200" /></div>
              <div><label className="block font-bold text-gray-700 mb-1">Email *</label><input type="email" required value={adminUserForm.email} onChange={(e) => setAdminUserForm({ ...adminUserForm, email: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200" /></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div><label className="block font-bold text-gray-700 mb-1">{editingAdminUser ? 'New Password (opt.)' : 'Password *'}</label><input type="password" required={!editingAdminUser} value={adminUserForm.password} onChange={(e) => setAdminUserForm({ ...adminUserForm, password: e.target.value })} placeholder="Min 6 chars" className="w-full px-3.5 py-2 rounded-xl border border-gray-200" /></div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Role</label>
                  <select value={adminUserForm.role} disabled={editingAdminUser?.id === 'adm-owner'} onChange={(e) => setAdminUserForm({ ...adminUserForm, role: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-white disabled:bg-gray-50">
                    <option value="Co-Admin">Co-Admin</option>
                    <option value="Moderator">Moderator</option>
                    <option value="Owner">Owner</option>
                  </select>
                </div>
              </div>
              {adminUserError && <p className="text-[11px] font-semibold text-[#090D12] bg-gray-100 border border-gray-300 px-3 py-2 rounded-xl">{adminUserError}</p>}
              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setShowAdminForm(false)} className="px-5 py-2.5 rounded-full border border-gray-200 font-bold text-gray-600 cursor-pointer">Cancel</button>
                <button type="submit" className="px-6 py-2.5 rounded-full bg-[#0969DA] hover:bg-[#1550c0] text-white font-bold shadow-sm cursor-pointer">{editingAdminUser ? 'Save Changes' : 'Grant Access'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-gray-100 text-center animate-slide-up">
            <h3 className="text-base font-extrabold text-[#090D12]">Reset Database Content?</h3>
            <p className="text-xs text-gray-600 mt-2 mb-6">Restores default mentors, applications, sessions, formats, testimonials, and settings. Admin accounts stay intact.</p>
            <div className="flex gap-2.5">
              <button onClick={() => setConfirmReset(false)} className="flex-1 py-2.5 rounded-full border border-gray-200 text-xs font-bold text-gray-700 cursor-pointer">Cancel</button>
              <button onClick={handleResetAll} className="flex-1 py-2.5 rounded-full bg-[#090D12] text-white text-xs font-bold cursor-pointer">Reset Data</button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-[60] bg-[#090D12] text-white px-4 py-3 rounded-2xl shadow-xl border border-white/10 flex items-center gap-2.5 text-xs font-semibold animate-slide-up">
          <span className="w-5 h-5 rounded-full bg-[#0969DA] text-white flex items-center justify-center text-[10px] font-bold">✓</span>
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
