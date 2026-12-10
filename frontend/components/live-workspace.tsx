'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ChangeEvent, FormEvent, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import {
  Activity, AlertCircle, ArrowUpRight, BadgeCheck, BriefcaseBusiness,
  BrainCircuit, Building2, CalendarDays, Check, ClipboardList,
  FileCheck2, FileText, HardHat, LayoutDashboard, LogOut, Menu, Pencil,
  Plus, Search, ShieldCheck, Trash2, Upload, Users, Wallet, X, MessageCircle,
  Store, Handshake,
} from 'lucide-react';
import type { UserRole } from '../lib/auth-types';
import { AiOperationsPanel, QrAttendanceTools } from './attendance-tools';
import { AffiliationsPanel, MarketplacePanel, MessagesPanel } from './marketplace-panels';

type AnyRecord = Record<string, any>;
type Props = {
  user: {
    id: string; email: string; name?: string; role: UserRole;
    contractorType?: 'local' | 'company'; laborType?: 'local' | 'company'; companyName?: string; companyId?: string | null;
    verificationStatus?: string; trade?: string; city?: string;
  };
};
type PanelKey = 'overview' | 'projects' | 'logs' | 'crew' | 'jobs' | 'costs' | 'marketplace' | 'messages' | 'affiliations' | 'verification' | 'users' | 'reviews' | 'activity' | 'profile' | 'ai';

const money = (v: number) => `PKR ${Math.round(Number(v || 0)).toLocaleString('en-PK')}`;
const dateLabel = (v?: string | Date) => v ? new Date(v).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const initials = (n?: string) => (n || 'S').split(' ').slice(0, 2).map(p => p[0]).join('').toUpperCase();

async function request<T = AnyRecord>(url: string, opts: RequestInit = {}): Promise<T> {
  const r = await fetch(url, {
    ...opts, cache: 'no-store',
    headers: { ...(opts.body instanceof FormData ? {} : { 'content-type': 'application/json' }), ...opts.headers },
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(typeof d.error === 'string' ? d.error : 'The request could not be completed.');
  return d as T;
}

const navByRole: Record<UserRole, { group: string; items: { key: PanelKey; label: string; icon: typeof LayoutDashboard }[] }[]> = {
  contractor: [
    { group: 'WORKSPACE', items: [{ key: 'overview', label: 'Overview', icon: LayoutDashboard }, { key: 'projects', label: 'Projects', icon: Building2 }, { key: 'logs', label: 'Site logs & reports', icon: ClipboardList }, { key: 'crew', label: 'Crew & attendance', icon: Users }] },
    { group: 'OPERATIONS', items: [{ key: 'jobs', label: 'Job openings', icon: BriefcaseBusiness }, { key: 'marketplace', label: 'Leftover materials', icon: Store }, { key: 'messages', label: 'Messages', icon: MessageCircle }, { key: 'costs', label: 'Materials & costs', icon: Wallet }, { key: 'ai', label: 'AI operations', icon: BrainCircuit }, { key: 'verification', label: 'Account verification', icon: ShieldCheck }] },
  ],
  labor: [
    { group: 'WORKSPACE', items: [{ key: 'overview', label: 'Overview', icon: LayoutDashboard }, { key: 'jobs', label: 'Find work', icon: BriefcaseBusiness }, { key: 'crew', label: 'Applications & shifts', icon: CalendarDays }, { key: 'affiliations', label: 'Company affiliation', icon: Handshake }, { key: 'messages', label: 'Messages', icon: MessageCircle }, { key: 'profile', label: 'Trade profile', icon: Users }] },
    { group: 'ACCOUNT', items: [{ key: 'verification', label: 'Account verification', icon: ShieldCheck }] },
  ],
  admin: [
    { group: 'ADMIN CONTROL', items: [{ key: 'overview', label: 'Overview', icon: LayoutDashboard }, { key: 'users', label: 'Users & roles', icon: Users }, { key: 'reviews', label: 'Verification reviews', icon: FileCheck2 }] },
    { group: 'PLATFORM', items: [{ key: 'projects', label: 'All projects', icon: Building2 }, { key: 'jobs', label: 'Job board', icon: BriefcaseBusiness }, { key: 'marketplace', label: 'Marketplace & commission', icon: Store }, { key: 'messages', label: 'Messages', icon: MessageCircle }, { key: 'ai', label: 'AI operations', icon: BrainCircuit }, { key: 'activity', label: 'Audit activity', icon: Activity }] },
  ],
};

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="live-field"><span>{label}</span>{children}</label>;
}

// ─── MAIN WORKSPACE ──────────────────────────────────────────────────────────
export function LiveWorkspace({ user }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<PanelKey>('overview');
  const [data, setData] = useState<AnyRecord>({});
  const [projects, setProjects] = useState<AnyRecord[]>([]);
  const [jobs, setJobs] = useState<AnyRecord[]>([]);
  const [reviews, setReviews] = useState<AnyRecord[]>([]);
  const [users, setUsers] = useState<AnyRecord[]>([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [projectWorkers, setProjectWorkers] = useState<AnyRecord[]>([]);
  const [logs, setLogs] = useState<AnyRecord[]>([]);
  const [materials, setMaterials] = useState<AnyRecord[]>([]);
  const [expenses, setExpenses] = useState<AnyRecord[]>([]);
  const [attendance, setAttendance] = useState<AnyRecord[]>([]);
  const [applications, setApplications] = useState<AnyRecord[]>([]);
  const [marketplace, setMarketplace] = useState<AnyRecord[]>([]);
  const [deals, setDeals] = useState<AnyRecord[]>([]);
  const [conversations, setConversations] = useState<AnyRecord[]>([]);
  const [activeConversation, setActiveConversation] = useState<AnyRecord | null>(null);
  const [messages, setMessages] = useState<AnyRecord[]>([]);
  const [affiliations, setAffiliations] = useState<AnyRecord[]>([]);
  const [modal, setModal] = useState<'' | 'project' | 'project-edit' | 'log' | 'job' | 'job-edit' | 'material' | 'expense' | 'attendance' | 'attendance-edit' | 'applicants'>('');
  const [editProject, setEditProject] = useState<AnyRecord | null>(null);
  const [editJob, setEditJob] = useState<AnyRecord | null>(null);
  const [editAttendance, setEditAttendance] = useState<AnyRecord | null>(null);
  const [applicantsList, setApplicantsList] = useState<AnyRecord[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [reviewFilter, setReviewFilter] = useState<'pending' | 'all'>('pending');
  const [laborDirectory, setLaborDirectory] = useState<AnyRecord[]>([]);
  const [showLaborDirectory, setShowLaborDirectory] = useState(false);
  const [verifyStatus, setVerifyStatus] = useState(user.verificationStatus || 'unsubmitted');
  const [showMobileNav, setShowMobileNav] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{ title: string; message: string; onConfirm: () => Promise<void> } | null>(null);

  const activeProject = useMemo(() => projects.find(p => p._id === selectedProject) || projects[0], [projects, selectedProject]);
  const navGroups = user.role === 'contractor' && user.contractorType === 'company'
    ? navByRole[user.role].map(g => ({ ...g, items: g.items.filter(i => i.key !== 'costs') })).filter(g => g.items.length)
    : navByRole[user.role];
  const title = navGroups.flatMap(g => g.items).find(i => i.key === tab)?.label || 'Overview';

  const load = useCallback(async () => {
    setError('');
    try {
      const dash = await request('/api/dashboard'); setData(dash);
      if (user.role !== 'labor') { const pd = await request<{ projects: AnyRecord[] }>('/api/projects'); setProjects(pd.projects || []); }
      else setProjects([]);
      const jd = await request<{ jobs: AnyRecord[] }>('/api/jobs'); setJobs(jd.jobs || []);
      if (user.role === 'contractor' || user.role === 'admin') {
        const [market, dealData] = await Promise.all([request<{ materials: AnyRecord[] }>('/api/marketplace/materials'), request<{ deals: AnyRecord[] }>('/api/marketplace/deals')]);
        setMarketplace(market.materials || []); setDeals(dealData.deals || []);
      }
      const [conversationData, affiliationData] = await Promise.all([request<{ conversations: AnyRecord[] }>('/api/conversations'), request<{ affiliations: AnyRecord[] }>('/api/affiliations')]);
      setConversations(conversationData.conversations || []); setAffiliations(affiliationData.affiliations || []);
      if (user.role === 'admin') {
        const rd = await request<{ reviews: AnyRecord[] }>('/api/admin/reviews'); setReviews(rd.reviews || []);
        const ud = await request<{ users: AnyRecord[] }>('/api/admin/users'); setUsers(ud.users || []);
      }
      if (user.role === 'labor') {
        const ad = await request<{ applications: AnyRecord[] }>('/api/applications/me'); setApplications(ad.applications || []);
      }
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not load your workspace.'); }
  }, [user.role]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const stream = new EventSource('/api/messages/stream');
    stream.addEventListener('messages', () => { void load(); if (activeConversation?.otherUser?.id) void openConversation(activeConversation.otherUser.id); });
    return () => stream.close();
  }, [load, activeConversation?.otherUser?.id]);

  useEffect(() => { void load(); }, [load]);

  const activeProjectId = activeProject?._id;
  useEffect(() => {
    if (!activeProjectId || !['logs', 'crew', 'costs', 'overview'].includes(tab)) return;
    const pid = activeProjectId;
    const eps = [request<{ logs: AnyRecord[] }>(`/api/projects/${pid}/logs`).then(r => setLogs(r.logs || []))];
    if (tab === 'crew') eps.push(request<{ workers: AnyRecord[] }>(`/api/projects/${pid}/workers`).then(r => setProjectWorkers(r.workers || [])));
    if (tab === 'crew' || tab === 'overview') eps.push(request<{ attendance: AnyRecord[] }>(`/api/projects/${pid}/attendance`).then(r => setAttendance(r.attendance || [])));
    if (tab === 'costs' || tab === 'overview') eps.push(
      request<{ materials: AnyRecord[] }>(`/api/projects/${pid}/materials`).then(r => setMaterials(r.materials || [])),
      request<{ expenses: AnyRecord[] }>(`/api/projects/${pid}/expenses`).then(r => setExpenses(r.expenses || [])),
    );
    void Promise.all(eps).catch(() => {});
  }, [activeProjectId, tab]);

  async function doRequest<T = AnyRecord>(url: string, opts: RequestInit = {}) {
    setBusy(true); setError(''); setNotice('');
    try { const r = await request<T>(url, opts); setNotice('Saved to your SiteBridge workspace.'); await load(); return r; }
    catch (e) { setError(e instanceof Error ? e.message : 'The request could not be completed.'); return null; }
    finally { setBusy(false); }
  }

  function del(url: string, confirm_msg: string) {
    setConfirmAction({
      title: 'Confirm deletion',
      message: confirm_msg,
      onConfirm: async () => { await doRequest(url, { method: 'DELETE', body: '{}' }); },
    });
  }

  async function submitModal(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!activeProject && ['log', 'material', 'expense', 'attendance'].includes(modal)) return setError('Create a project first.');
    const form = new FormData(e.currentTarget);
    const val = (k: string) => String(form.get(k) || '');
    let url = ''; let payload: AnyRecord = {};

    if (modal === 'project' || modal === 'project-edit') {
      url = modal === 'project-edit' ? `/api/projects/${editProject?._id}` : '/api/projects';
      payload = { name: val('name'), client: val('client'), city: val('city'), address: val('address'), budget: Number(val('budget')), startDate: val('startDate'), endDate: val('endDate'), description: val('description'), ...(modal === 'project-edit' ? { status: val('status') } : {}) };
    }
    if (modal === 'log') {
      url = `/api/projects/${activeProject._id}/logs`;
      payload = { date: val('date'), period: val('period'), summary: val('summary'), workersPresent: Number(val('workersPresent')), materials: val('materials'), conditions: val('conditions'), safetyNotes: val('safetyNotes') };
    }
    if (modal === 'job' || modal === 'job-edit') {
      url = modal === 'job-edit' ? `/api/jobs/${editJob?._id}` : '/api/jobs';
      payload = { title: val('title'), trade: val('trade'), location: val('location'), openings: Number(val('openings')), dailyWage: Number(val('dailyWage')), isUrgent: form.get('isUrgent') === 'on', description: val('description'), projectId: val('projectId') || undefined };
      if (modal === 'job-edit') { payload.status = val('status'); }
    }
    if (modal === 'material') {
      url = `/api/projects/${activeProject._id}/materials`;
      payload = { name: val('name'), quantity: Number(val('quantity')), unit: val('unit'), unitCost: Number(val('unitCost')), supplier: val('supplier'), date: val('date'), notes: val('notes') };
    }
    if (modal === 'expense') {
      url = `/api/projects/${activeProject._id}/expenses`;
      payload = { description: val('description'), amount: Number(val('amount')), category: val('category'), supplier: val('supplier'), date: val('date') };
    }
    if (modal === 'attendance') {
      url = `/api/projects/${activeProject._id}/attendance`;
      payload = { laborId: val('laborId'), date: val('date'), status: val('status'), hours: Number(val('hours')), dailyWage: Number(val('dailyWage')), note: val('note') };
    }
    if (modal === 'attendance-edit' && editAttendance) {
      url = `/api/attendance/${editAttendance._id}`;
      payload = { status: val('status'), hours: Number(val('hours')), dailyWage: Number(val('dailyWage')), note: val('note') };
    }

    const method = ['project-edit', 'job-edit', 'attendance-edit'].includes(modal) ? 'PATCH' : 'POST';
    const r = await doRequest(url, { method, body: JSON.stringify(payload) });
    if (r) {
      setModal('');
      if (modal === 'project' && (r as AnyRecord).project?._id) setSelectedProject((r as AnyRecord).project._id);
      if (modal === 'project-edit') setEditProject(null);
      if (modal === 'job-edit') setEditJob(null);
      if (modal === 'attendance-edit') setEditAttendance(null);
    }
  }

  async function openLaborDirectory() {
    if (!selectedProjectId) { setError('Create or select a project before adding workers.'); return; }
    setShowLaborDirectory(true); setError('');
    try { const r = await request<{ workers: AnyRecord[] }>('/api/labor'); setLaborDirectory(r.workers || []); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not load verified workers.'); }
  }
  async function openApplicants(jobId: string) {
    try {
      const r = await request<{ applications: AnyRecord[] }>(`/api/jobs/${jobId}/applications`);
      setApplicantsList(r.applications || []);
      setModal('applicants');
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to load applications.'); }
  }
  async function openConversation(otherUserId: string) {
    try { const r = await request<{ participant: AnyRecord; messages: AnyRecord[] }>(`/api/messages/${otherUserId}`); setActiveConversation({ otherUser: r.participant }); setMessages(r.messages || []); setTab('messages'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to open messages.'); }
  }
  async function applyToJob(jobId: string) { await doRequest(`/api/jobs/${jobId}/apply`, { method: 'POST', body: JSON.stringify({ note: '' }) }); }
  async function reviewUser(userId: string, status: 'approved' | 'rejected' | 'resubmission_required') {
    const note = status !== 'approved' ? window.prompt(`Enter a ${status === 'resubmission_required' ? 'resubmission' : 'rejection'} reason (optional):`) ?? '' : '';
    const r = await doRequest(`/api/admin/users/${userId}/verification`, { method: 'PATCH', body: JSON.stringify({ status, note }) });
    if (r) setReviews(cur => cur.filter(rv => rv.user.id !== userId));
  }
  async function setAccountStatus(userId: string, status: 'active' | 'suspended') {
    if (status === 'suspended') {
      setConfirmAction({
        title: 'Suspend account',
        message: 'Suspend this user account? They will not be able to sign in until restored.',
        onConfirm: async () => { await doRequest(`/api/admin/users/${userId}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }); },
      });
      return;
    }
    await doRequest(`/api/admin/users/${userId}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
  }
  async function updateApplication(id: string, status: string) { await doRequest(`/api/applications/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }); }
  async function share(logId: string) {
    try { const r = await request<{ url: string }>(`/api/reports/${logId}/share`, { method: 'POST', body: '{}' }); window.open(r.url, '_blank', 'noopener,noreferrer'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to prepare WhatsApp share.'); }
  }
  async function signOut() {
    try { await request('/api/auth/logout', { method: 'POST', body: '{}' }); router.push('/login'); router.refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to sign out.'); }
  }

  const selectedProjectId = activeProject?._id || '';
  const groupedExpenses = useMemo(() => expenses.reduce((g: Record<string, number>, ex) => { g[ex.category] = (g[ex.category] || 0) + Number(ex.amount || 0); return g; }, {}), [expenses]);

  const nav = <>
    <div className="live-brand"><img className="live-brand-logo" src="/sitebridge-logo.svg" alt="SiteBridge" /></div>
    {navGroups.map(g => (
      <div className="live-nav-group" key={g.group}>
        <span className="live-nav-title">{g.group}</span>
        {g.items.map(item => (
          <button key={item.key} className={`live-nav-item ${tab === item.key ? 'active' : ''}`} onClick={() => { setTab(item.key); setShowMobileNav(false); }}>
            <item.icon size={17} /><span>{item.label}</span>
            {item.key === 'reviews' && reviews.length > 0 && <i>{reviews.length}</i>}
          </button>
        ))}
      </div>
    ))}
    <div className="live-side-foot"><span className="live-status-dot" />DATABASE WORKSPACE<span>All records stay in your account</span></div>
  </>;

  return (
    <div className="live-workspace">
      <aside className={`live-sidebar ${showMobileNav ? 'mobile-open' : ''}`}>
        <button className="live-mobile-close" onClick={() => setShowMobileNav(false)} aria-label="Close navigation"><X size={19} /></button>
        {nav}
      </aside>
      <main className="live-main">
        <header className="live-topbar">
          <div className="live-top-left">
            <button className="live-menu" aria-label="Open navigation" onClick={() => setShowMobileNav(!showMobileNav)}><Menu size={20} /></button>
            <div>
              <span className="live-breadcrumb">{user.role === 'admin' ? 'ADMIN CONTROL' : user.role === 'labor' ? 'WORKER WORKSPACE' : 'PROJECT WORKSPACE'}</span>
              <h1>{title}</h1>
            </div>
          </div>
          <div className="live-top-actions">
            <button className="live-report-shortcut" onClick={() => setTab(user.role === 'contractor' ? 'logs' : user.role === 'admin' ? 'reviews' : 'jobs')}>
              {user.role === 'contractor' ? 'VIEW REPORTS' : user.role === 'admin' ? 'REVIEW QUEUE' : 'FIND WORK'} <ArrowUpRight size={15} />
            </button>
            <span className="live-avatar">{initials(user.name)}</span>
            <div className="live-person">
              <strong>{user.name || user.email}</strong>
              <span>{user.role === 'contractor' ? `${user.contractorType === 'company' ? user.companyName || 'Company' : 'Local'} contractor` : user.role === 'labor' ? `${user.laborType === 'company' ? user.companyName || 'Company' : 'Local'} labor${user.trade ? ` · ${user.trade}` : ''}` : 'Administrator'}</span>
            </div>
            <button title="Sign out" className="live-icon-button" onClick={signOut}><LogOut size={17} /></button>
          </div>
        </header>

        <div className="live-content">
          {(error || notice) && (
            <div className={`live-alert ${error ? 'is-error' : ''}`} role="status">
              <span>{error || notice}</span>
              <button onClick={() => { setError(''); setNotice(''); }} aria-label="Dismiss"><X size={16} /></button>
            </div>
          )}

          <div className="live-heading-row">
            <div>
              <span className="live-eyebrow">{user.role.toUpperCase()} / SITEBRIDGE / {title.toUpperCase()}</span>
              <h2>{tab === 'overview' ? `Good ${new Date().getHours() < 12 ? 'morning' : 'afternoon'}, ${user.name?.split(' ')[0] || 'there'}.` : title}<i>{tab === 'overview' ? '!' : '.'}</i></h2>
              <p>{user.role === 'contractor' ? 'Your projects, crews, and site records in one place.' : user.role === 'labor' ? 'Keep your profile current and find verified site work.' : 'Review activity and keep the SiteBridge marketplace in good order.'}</p>
            </div>
            <div className="live-heading-tools">
              <span className={`live-verify-pill ${verifyStatus}`}>
                {verifyStatus === 'approved' ? <BadgeCheck size={14} /> : <ShieldCheck size={14} />}
                {verifyStatus === 'unsubmitted' ? 'VERIFICATION NEEDED' : verifyStatus.toUpperCase()}
              </span>
              {(user.role === 'contractor' || user.role === 'admin') && tab === 'projects' && activeProject && (
                <button className="live-secondary" onClick={() => { setEditProject(activeProject); setModal('project-edit'); }}>Edit selected</button>
              )}
              {user.role === 'contractor' && tab === 'projects' && <button className="live-primary" onClick={() => setModal('project')}><Plus size={16} /> New project</button>}
              {user.role === 'contractor' && tab === 'logs' && <button className="live-primary" disabled={!activeProject} onClick={() => setModal('log')}><Plus size={16} /> Add site log</button>}
              {user.role === 'contractor' && tab === 'jobs' && <button className="live-primary" onClick={() => setModal('job')}><Plus size={16} /> Post a job</button>}
            </div>
          </div>

          {/* ── OVERVIEW ── */}
          {tab === 'overview' && <Overview user={user} data={data} projects={projects} jobs={jobs} logs={logs} setTab={setTab} setSelectedProject={setSelectedProject} />}

          {/* ── PROJECTS ── */}
          {tab === 'projects' && (
            <section className="live-panel">
              <div className="live-panel-head">
                <div><h3>{user.role === 'admin' ? 'Project directory' : 'Your projects'}</h3><p>Track project status, budgets, and assigned crews.</p></div>
                {user.role === 'contractor' && <button className="live-primary" onClick={() => setModal('project')}><Plus size={16} /> New project</button>}
              </div>
              {projects.length ? (
                <div className="live-project-grid">
                  {projects.map(p => (
                    <article className={`live-project-card ${selectedProjectId === p._id ? 'selected' : ''}`} key={p._id} onClick={() => { setSelectedProject(p._id); setTab('logs'); }}>
                      <div className="live-project-card-top">
                        <span className="live-project-icon"><Building2 size={19} /></span>
                        <span className={`live-state ${p.status}`}>{String(p.status).replace('_', ' ')}</span>
                      </div>
                      <h4>{p.name}</h4>
                      <p>{p.city}{p.client ? ` · ${p.client}` : ''}</p>
                      <div className="live-project-meta">
                        <span><Users size={14} />{p.workerIds?.length || 0} workers</span>
                        <span>{p.budget ? money(p.budget) : 'Budget not set'}</span>
                      </div>
                      <div className="live-project-card-foot">
                        <span>Started {dateLabel(p.startDate || p.createdAt)}</span>
                        {user.role === 'contractor' && (
                          <button className="live-icon-button danger" title="Archive project" onClick={e => { e.stopPropagation(); void del(`/api/projects/${p._id}`, `Archive "${p.name}"? It will be hidden from your active projects.`); }}><Trash2 size={15} /></button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <Empty icon={<Building2 />} title="Create your first project" text="Keep job details, workers, logs, materials, and spending connected to a construction site." action={user.role === 'contractor' ? <button className="live-primary" onClick={() => setModal('project')}><Plus size={16} /> New project</button> : null} />
              )}
            </section>
          )}

          {/* ── LOGS ── */}
          {tab === 'logs' && (
            <section className="live-panel">
              <PanelHead title="Site logs & reports" subtitle="Save daily, monthly, and annual construction records and export them as PDFs." right={
                <div className="live-inline-tools">
                  <ProjectSelect projects={projects} value={selectedProjectId} onChange={setSelectedProject} />
                  <button className="live-primary" disabled={!activeProject} onClick={() => setModal('log')}><Plus size={16} /> Add site log</button>
                </div>
              } />
              {activeProject ? <>
                <div className="live-subhead">
                  <div><span className="live-eyebrow">SELECTED PROJECT</span><h4>{activeProject.name} <span>{activeProject.city}</span></h4></div>
                  <span className="live-count">{logs.length} LOGS</span>
                </div>
                {logs.length ? (
                  <div className="live-log-list">
                    {logs.map(log => (
                      <article className="live-log-card" key={log._id}>
                        <div className="live-log-date">
                          <strong>{new Date(`${log.date}T12:00:00`).getDate()}</strong>
                          <span>{new Date(`${log.date}T12:00:00`).toLocaleDateString('en', { month: 'short' })}</span>
                        </div>
                        <div className="live-log-body">
                          <div className="live-log-meta">
                            <span>{log.period} report</span><span>{log.workersPresent} workers</span>
                            <span>{(log.materials || []).length} material types</span>
                          </div>
                          <p>{log.summary}</p>
                          {log.safetyNotes && <small>Safety / delays: {log.safetyNotes}</small>}
                        </div>
                        <div className="live-log-actions">
                          <button onClick={() => window.open(`/api/reports/${log._id}.pdf`, '_blank', 'noopener,noreferrer')}><FileText size={15} /> PDF</button>
                          <button onClick={() => void share(log._id)}><ArrowUpRight size={15} /> WhatsApp</button>
                          {user.role === 'contractor' && (
                            <button className="danger" onClick={() => void del(`/api/projects/${activeProject._id}/logs/${log._id}`, 'Delete this site log? This cannot be undone.')}><Trash2 size={15} /></button>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <Empty icon={<ClipboardList />} title="No logs recorded yet" text="Add a daily, weekly, monthly, or yearly log for this site." action={<button className="live-primary" onClick={() => setModal('log')}><Plus size={16} /> Add first log</button>} />
                )}
              </> : (
                <Empty icon={<Building2 />} title="Create a project to begin" text="Site logs belong to a project so reports keep their site context." action={<button className="live-primary" onClick={() => setModal('project')}><Plus size={16} /> New project</button>} />
              )}
            </section>
          )}

          {/* ── CREW / ATTENDANCE ── */}
          {tab === 'crew' && (
            user.role === 'labor'
              ? <LaborShiftsPanel applications={applications} attendance={attendance} />
              : <ContractorCrewPanel
                  contractorType={user.contractorType} projects={projects}
                  selectedProjectId={selectedProjectId} activeProject={activeProject}
                  projectWorkers={projectWorkers} attendance={attendance}
                  setSelectedProject={setSelectedProject}
                  setModal={setModal}
                  onBrowse={openLaborDirectory}
                  onEditAttendance={(rec) => { setEditAttendance(rec); setModal('attendance-edit'); }}
                  onDeleteAttendance={(id) => void del(`/api/attendance/${id}`, 'Delete this attendance record?')}
                />
          )}

          {tab === 'crew' && (user.role === 'contractor' || user.role === 'admin') && activeProject && <QrAttendanceTools key={activeProject._id} projectId={activeProject._id} projectName={activeProject.name} workers={projectWorkers.map(worker => ({ id: worker.id, name: worker.name, trade: worker.trade }))} settings={activeProject.attendanceSettings} />}
          {tab === 'ai' && (user.role === 'contractor' || user.role === 'admin') && <AiOperationsPanel projects={projects.map(project => ({ _id: String(project._id), name: String(project.name) }))} />}

          {/* ── JOBS ── */}
          {tab === 'jobs' && (
            <JobsPanel
              user={user} jobs={jobs} applications={applications}
              setModal={setModal}
              onApply={applyToJob}
              onApplicants={openApplicants}
              onUpdateApplication={updateApplication}
              onSetJobStatus={(id, status) => doRequest(`/api/jobs/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) })}
              onEditJob={(job) => { setEditJob(job); setModal('job-edit'); }}
              onDeleteJob={(id) => void del(`/api/jobs/${id}`, 'Delete this job posting? All applications will also be removed.')}
            />
          )}

          {tab === 'marketplace' && (user.role === 'contractor' || user.role === 'admin') && (
            <MarketplacePanel user={user} materials={marketplace} deals={deals} onRefresh={load} onMessage={openConversation} onError={setError} />
          )}

          {tab === 'messages' && <MessagesPanel conversations={conversations} activeConversation={activeConversation} messages={messages} onOpen={openConversation} onSent={async () => { await load(); if (activeConversation?.otherUser?.id) await openConversation(activeConversation.otherUser.id); }} onError={setError} />}

          {tab === 'affiliations' && <AffiliationsPanel user={user} affiliations={affiliations} onRefresh={load} onMessage={openConversation} onError={setError} />}

          {/* ── COSTS ── */}
          {tab === 'costs' && (
            <section className="live-panel">
              <PanelHead title="Materials & costs" subtitle="Track material deliveries and project spending in Pakistani rupees." right={
                <div className="live-inline-tools">
                  <ProjectSelect projects={projects} value={selectedProjectId} onChange={setSelectedProject} />
                  <button className="live-primary" disabled={!activeProject} onClick={() => setModal('material')}><Plus size={16} /> Record delivery</button>
                  <button className="live-secondary" disabled={!activeProject} onClick={() => setModal('expense')}><Plus size={16} /> Add cost</button>
                </div>
              } />
              {activeProject ? <>
                <div className="live-cost-summary">
                  <div><span>TOTAL COSTS</span><strong>{money(expenses.reduce((t, ex) => t + Number(ex.amount || 0), 0))}</strong></div>
                  {Object.entries(groupedExpenses).map(([cat, amt]) => <div key={cat}><span>{cat.toUpperCase()}</span><strong>{money(amt as number)}</strong></div>)}
                </div>
                <div className="live-two-columns">
                  <div>
                    <h4>Material deliveries</h4>
                    {materials.length ? materials.map(m => (
                      <div className="live-compact-row" key={m._id}>
                        <span><b>{m.name}</b><small>{m.quantity} {m.unit} · {m.supplier || 'Supplier not listed'}</small></span>
                        <span>{dateLabel(m.date)}</span>
                        <span>{m.unitCost ? money(m.quantity * m.unitCost) : '—'}</span>
                        <button className="live-icon-button danger" title="Delete" onClick={() => void del(`/api/projects/${activeProject._id}/materials/${m._id}`, `Delete "${m.name}" delivery?`)}><Trash2 size={14} /></button>
                      </div>
                    )) : <p className="live-empty-note">No material deliveries recorded yet.</p>}
                  </div>
                  <div>
                    <h4>Expenses</h4>
                    {expenses.length ? expenses.slice(0, 16).map(ex => (
                      <div className="live-compact-row" key={ex._id}>
                        <span><b>{ex.description}</b><small>{ex.category} · {ex.supplier || 'Direct cost'}</small></span>
                        <span>{dateLabel(ex.date)}</span>
                        <strong>{money(ex.amount)}</strong>
                        {!ex.materialId && <button className="live-icon-button danger" title="Delete" onClick={() => void del(`/api/projects/${activeProject._id}/expenses/${ex._id}`, `Delete expense "${ex.description}"?`)}><Trash2 size={14} /></button>}
                      </div>
                    )) : <p className="live-empty-note">No expenses recorded yet.</p>}
                  </div>
                </div>
              </> : (
                <Empty icon={<Wallet />} title="Create a project to track costs" text="Material and expense records are linked to the construction site they support." action={<button className="live-primary" onClick={() => setModal('project')}><Plus size={16} /> New project</button>} />
              )}
            </section>
          )}

          {/* ── VERIFICATION ── */}
          {tab === 'verification' && <VerificationPanel status={verifyStatus} setStatus={setVerifyStatus} user={user} setError={setError} setNotice={setNotice} />}

          {/* ── ADMIN: USERS ── */}
          {tab === 'users' && (
            <section className="live-panel">
              <PanelHead title="Users & roles" subtitle="Search platform accounts, check their role and verification status, and manage access." right={
                <div className="live-search"><Search size={16} /><input placeholder="Search users" value={query} onChange={e => setQuery(e.target.value)} /></div>
              } />
              <div className="live-filter-row">
                <button className="live-filter active" onClick={() => setQuery('')}>All accounts <span>{users.length}</span></button>
                {['contractor', 'labor', 'admin'].map(role => (
                  <button key={role} className="live-filter" onClick={async () => { const r = await request<{ users: AnyRecord[] }>(`/api/admin/users?role=${role}`); setUsers(r.users); }}>
                    {role === 'labor' ? 'Labor' : role[0].toUpperCase() + role.slice(1)}
                  </button>
                ))}
              </div>
              <div className="live-table-wrap">
                <table className="live-table">
                  <thead><tr><th>ACCOUNT</th><th>ROLE</th><th>VERIFICATION</th><th>CREATED</th><th>ACCESS</th><th></th></tr></thead>
                  <tbody>
                    {users.filter(p => !query || `${p.name} ${p.email}`.toLowerCase().includes(query.toLowerCase())).map(p => (
                      <tr key={p.id}>
                        <td><div className="live-table-person"><span className="live-avatar small">{initials(p.name)}</span><span><strong>{p.name}</strong><small>{p.email}</small></span></div></td>
                        <td>{p.role === 'contractor' ? `${p.contractorType || 'local'} contractor` : p.role}</td>
                        <td><span className={`live-state ${p.verificationStatus}`}>{p.verificationStatus}</span></td>
                        <td>{dateLabel(p.createdAt)}</td>
                        <td><span className={`live-state ${p.accountStatus}`}>{p.accountStatus}</span></td>
                        <td>{p.role !== 'admin' && <button className="live-table-action" onClick={() => void setAccountStatus(p.id, p.accountStatus === 'suspended' ? 'active' : 'suspended')}>{p.accountStatus === 'suspended' ? 'Restore' : 'Suspend'}</button>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* ── ADMIN: REVIEWS ── */}
          {tab === 'reviews' && <ReviewsPanel reviews={reviews} reviewFilter={reviewFilter} setReviewFilter={setReviewFilter} onReview={reviewUser} />}

          {/* ── ADMIN: ACTIVITY ── */}
          {tab === 'activity' && (
            <section className="live-panel">
              <PanelHead title="Platform audit activity" subtitle="Security and workflow actions recorded by the platform." />
              {data.recentActivity?.length ? (
                <div className="live-activity-list">
                  {data.recentActivity.map((item: AnyRecord) => (
                    <div className="live-activity-row" key={item._id}>
                      <span className="live-activity-icon"><Activity size={16} /></span>
                      <div><strong>{item.action?.replaceAll('.', ' ')}</strong><small>{item.actorRole} · {item.targetType} · {item.targetId}</small></div>
                      <time>{dateLabel(item.createdAt)}</time>
                    </div>
                  ))}
                </div>
              ) : <Empty icon={<Activity />} title="No activity recorded yet" text="Signups, approvals, project changes, and reports will appear here." />}
            </section>
          )}

          {/* ── PROFILE ── */}
          {tab === 'profile' && <ProfilePanel user={user} onSaved={async () => { setNotice('Profile saved.'); await load(); }} />}
        </div>
      </main>

      {/* ── MODALS ── */}
      {modal && modal !== 'applicants' && (
        <Modal title={{ project: 'Create a project', 'project-edit': 'Edit project', log: 'Write a site log', job: 'Post a job opening', 'job-edit': 'Edit job posting', material: 'Record a material delivery', expense: 'Add a project cost', attendance: 'Record attendance', 'attendance-edit': 'Edit attendance record' }[modal] ?? 'Action'} onClose={() => setModal('')} onSubmit={submitModal}>
          {(modal === 'project' || modal === 'project-edit') && <>
            <Field label="Project name"><input name="name" required maxLength={120} defaultValue={modal === 'project-edit' ? editProject?.name || '' : ''} placeholder="North Quarter — Block A" /></Field>
            <div className="live-form-grid">
              <Field label="Client"><input name="client" maxLength={120} defaultValue={modal === 'project-edit' ? editProject?.client || '' : ''} placeholder="Client or owner" /></Field>
              <Field label="City"><input name="city" required maxLength={100} defaultValue={modal === 'project-edit' ? editProject?.city || '' : ''} placeholder="Lahore" /></Field>
            </div>
            <Field label="Site address"><input name="address" maxLength={220} defaultValue={modal === 'project-edit' ? editProject?.address || '' : ''} placeholder="Street, block, district" /></Field>
            <div className="live-form-grid">
              <Field label="Budget (PKR)"><input name="budget" type="number" min="0" step="1" defaultValue={modal === 'project-edit' ? editProject?.budget || 0 : ''} /></Field>
              <Field label="Start date"><input name="startDate" type="date" defaultValue={modal === 'project-edit' ? editProject?.startDate || '' : ''} /></Field>
            </div>
            <div className="live-form-grid">
              <Field label="Target completion"><input name="endDate" type="date" defaultValue={modal === 'project-edit' ? editProject?.endDate || '' : ''} /></Field>
              <Field label="Contractor type"><input value={user.contractorType === 'company' ? user.companyName || 'Company contractor' : 'Local contractor'} readOnly /></Field>
            </div>
            {modal === 'project-edit' && <Field label="Project status"><select name="status" defaultValue={editProject?.status || 'active'}><option value="active">Active</option><option value="on_hold">On hold</option><option value="completed">Completed</option><option value="archived">Archived</option></select></Field>}
            <Field label="Project description"><textarea name="description" rows={3} maxLength={1200} defaultValue={modal === 'project-edit' ? editProject?.description || '' : ''} /></Field>
          </>}

          {modal === 'log' && <>
            <div className="live-form-grid">
              <Field label="Log date"><input name="date" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} /></Field>
              <Field label="Report period"><select name="period"><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option><option value="yearly">Yearly</option></select></Field>
            </div>
            <Field label="Work completed"><textarea name="summary" required minLength={3} maxLength={2000} rows={4} placeholder="Work completed, progress, decisions, and delays" /></Field>
            <div className="live-form-grid">
              <Field label="Workers on site"><input name="workersPresent" type="number" min="0" max="1000" defaultValue="0" /></Field>
              <Field label="Materials received"><input name="materials" maxLength={500} placeholder="Cement, steel, aggregate" /></Field>
            </div>
            <Field label="Site conditions"><input name="conditions" maxLength={180} placeholder="Weather, access, site conditions" /></Field>
            <Field label="Safety or delays"><textarea name="safetyNotes" maxLength={1000} rows={2} /></Field>
          </>}

          {(modal === 'job' || modal === 'job-edit') && <>
            <Field label="Job title"><input name="title" required maxLength={120} defaultValue={modal === 'job-edit' ? editJob?.title || '' : ''} placeholder="Steel fixer — commercial site" /></Field>
            <div className="live-form-grid">
              <Field label="Trade"><input name="trade" required maxLength={100} defaultValue={modal === 'job-edit' ? editJob?.trade || '' : ''} placeholder="Masonry" /></Field>
              <Field label="Location"><input name="location" required maxLength={120} defaultValue={modal === 'job-edit' ? editJob?.location || '' : ''} placeholder="City / district" /></Field>
            </div>
            <div className="live-form-grid">
              <Field label="Openings"><input name="openings" type="number" required min="1" max="100" defaultValue={modal === 'job-edit' ? editJob?.openings || 1 : '1'} /></Field>
              <Field label="Daily wage (PKR)"><input name="dailyWage" type="number" min="0" step="100" defaultValue={modal === 'job-edit' ? editJob?.dailyWage || 0 : '0'} /></Field>
            </div>
            <div className="live-form-grid">
              <Field label="Project (optional)">
                <select name="projectId" defaultValue={modal === 'job-edit' ? editJob?.projectId?.toString() || '' : ''}>
                  <option value="">No project linked</option>
                  {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                </select>
              </Field>
              {modal === 'job-edit' && <Field label="Status"><select name="status" defaultValue={editJob?.status || 'open'}><option value="open">Open</option><option value="closed">Closed</option></select></Field>}
            </div>
            <label className="live-checkbox-field">
              <input type="checkbox" name="isUrgent" defaultChecked={modal === 'job-edit' ? editJob?.isUrgent : false} />
              <span>Mark as urgent hiring</span>
            </label>
            <Field label="Job details"><textarea name="description" required minLength={10} maxLength={1500} rows={4} defaultValue={modal === 'job-edit' ? editJob?.description || '' : ''} placeholder="Responsibilities, schedule, and experience required" /></Field>
          </>}

          {modal === 'material' && <>
            <Field label="Material"><input name="name" required maxLength={140} placeholder="Cement" /></Field>
            <div className="live-form-grid">
              <Field label="Quantity"><input name="quantity" type="number" required min="0.01" step="0.01" /></Field>
              <Field label="Unit"><input name="unit" maxLength={40} placeholder="bags, tonnes, m³" /></Field>
            </div>
            <div className="live-form-grid">
              <Field label="Unit cost (PKR)"><input name="unitCost" type="number" min="0" step="0.01" defaultValue="0" /></Field>
              <Field label="Delivery date"><input name="date" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} /></Field>
            </div>
            <Field label="Supplier"><input name="supplier" maxLength={120} /></Field>
            <Field label="Notes"><textarea name="notes" maxLength={300} rows={2} /></Field>
          </>}

          {modal === 'expense' && <>
            <Field label="Description"><input name="description" required maxLength={180} placeholder="Labor wages — week 24" /></Field>
            <div className="live-form-grid">
              <Field label="Amount (PKR)"><input name="amount" type="number" required min="0.01" step="0.01" /></Field>
              <Field label="Category">
                <select name="category">
                  <option value="labor">Labor / wages</option><option value="materials">Materials</option>
                  <option value="equipment">Equipment</option><option value="other">Other</option>
                </select>
              </Field>
            </div>
            <div className="live-form-grid">
              <Field label="Date"><input name="date" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} /></Field>
              <Field label="Payee / supplier"><input name="supplier" maxLength={120} /></Field>
            </div>
          </>}

          {(modal === 'attendance' || modal === 'attendance-edit') && <>
            {modal === 'attendance' && (
              <Field label="Assigned worker">
                <select name="laborId" required>
                  <option value="">Select an assigned worker</option>
                  {projectWorkers.map(w => <option key={w.id} value={w.id}>{w.name} · {w.trade || 'Trade not listed'}</option>)}
                </select>
              </Field>
            )}
            {modal === 'attendance' && projectWorkers.length === 0 && <p className="live-help">Assign an approved worker to this project first.</p>}
            <div className="live-form-grid">
              {modal === 'attendance' && <Field label="Shift date"><input name="date" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} /></Field>}
              <Field label="Status">
                <select name="status" defaultValue={modal === 'attendance-edit' ? editAttendance?.status || 'present' : 'present'}>
                  <option value="present">Present</option>
                  <option value="absent">Absent</option>
                  <option value="half_day">Half day</option>
                  <option value="overtime">Overtime</option>
                </select>
              </Field>
            </div>
            <div className="live-form-grid">
              <Field label="Hours worked"><input name="hours" type="number" min="0" max="24" step="0.5" defaultValue={modal === 'attendance-edit' ? editAttendance?.hours || 8 : '8'} /></Field>
              <Field label="Daily wage (PKR)"><input name="dailyWage" type="number" min="0" step="100" defaultValue={modal === 'attendance-edit' ? editAttendance?.dailyWage || 0 : '0'} /></Field>
            </div>
            <Field label="Shift note"><input name="note" maxLength={250} defaultValue={modal === 'attendance-edit' ? editAttendance?.note || '' : ''} /></Field>
          </>}

          <button className="live-primary live-submit" type="submit" disabled={busy}>{busy ? 'SAVING…' : 'SAVE TO DATABASE'} <ArrowUpRight size={16} /></button>
        </Modal>
      )}

      {/* ── APPLICANTS MODAL ── */}
      {modal === 'applicants' && (
        <div className="live-modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setModal(''); }}>
          <div className="live-modal">
            <div className="live-modal-head">
              <div><span className="live-eyebrow">SITEBRIDGE / JOBS</span><h3>Job applicants</h3></div>
              <button type="button" className="live-modal-close" onClick={() => setModal('')} aria-label="Close"><X size={19} /></button>
            </div>
            <div className="live-modal-body">
              {applicantsList.length ? applicantsList.map(app => (
                <div className="live-applicant-row" key={app._id}>
                  <span className="live-avatar small">{initials(app.worker?.name)}</span>
                  <div className="live-applicant-info">
                    <strong>{app.worker?.name}</strong>
                    <small>{app.worker?.trade || 'Trade not listed'} · {app.worker?.city || 'City not listed'}</small>
                    {app.worker?.verificationStatus === 'approved' && <span className="live-verified-badge"><BadgeCheck size={12} /> Verified</span>}
                  </div>
                  <span className={`live-state ${app.status}`}>{app.status}</span>
                  <div className="live-applicant-actions">
                    {app.status === 'submitted' && <button className="live-table-action" onClick={() => void updateApplication(app._id, 'shortlisted')}>Shortlist</button>}
                    {['submitted', 'shortlisted'].includes(app.status) && <button className="live-primary small" onClick={() => void updateApplication(app._id, 'accepted')}>Hire</button>}
                    {app.status !== 'rejected' && <button className="live-secondary small danger" onClick={() => void updateApplication(app._id, 'rejected')}>Decline</button>}
                    {app.worker?._id && <button className="live-table-action" onClick={() => { setModal(''); void openConversation(app.worker._id); }}>Message</button>}
                  </div>
                </div>
              )) : <p className="live-empty-note">No applications received yet.</p>}
            </div>
          </div>
        </div>
      )}

      {/* ── LABOR DIRECTORY ── */}
      {tab === 'crew' && user.role === 'contractor' && showLaborDirectory && (
        <div className="live-floating-directory" role="dialog" aria-label="Verified labor directory">
          <button className="live-modal-close" onClick={() => setShowLaborDirectory(false)} aria-label="Close"><X size={19} /></button>
          <span className="live-eyebrow">VERIFIED WORKERS</span>
          <h3>Available labor</h3>
          {laborDirectory.length ? laborDirectory.slice(0, 12).map(w => (
            <div className="live-compact-row" key={w.id}>
              <span><b>{w.name}</b><small>{w.trade || 'Trade not listed'} · {w.city || 'City not listed'}</small></span>
              <button className="live-table-action" onClick={async () => {
                const r = await doRequest(`/api/projects/${selectedProjectId}/workers`, { method: 'POST', body: JSON.stringify({ laborId: w.id }) });
                if (r) {
                  const worker = (r as AnyRecord).worker;
                  if (worker) setProjectWorkers(current => current.some(item => item.id === worker.id) ? current : [...current, worker].sort((a, b) => a.name.localeCompare(b.name)));
                  setShowLaborDirectory(false); setLaborDirectory([]);
                }
              }}>Add to crew</button>
            </div>
          )) : <p className="live-empty-note">No approved labor accounts are available to assign yet.</p>}
        </div>
      )}
      {/* ── CONFIRMATION MODAL ── */}
      {confirmAction && (
        <div className="live-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-title" onMouseDown={e => { if (e.target === e.currentTarget) setConfirmAction(null); }}>
          <div className="live-modal" style={{ maxWidth: 440 }}>
            <div className="live-modal-head">
              <div><span className="live-eyebrow">CONFIRM ACTION</span><h3 id="confirm-title">{confirmAction.title}</h3></div>
              <button type="button" className="live-modal-close" onClick={() => setConfirmAction(null)} aria-label="Close"><X size={19} /></button>
            </div>
            <div className="live-modal-body">
              <p style={{ margin: 0, color: '#4c5159', fontSize: 13, lineHeight: 1.6 }}>{confirmAction.message}</p>
              <div className="live-confirm-actions">
                <button type="button" className="live-secondary" onClick={() => setConfirmAction(null)}>Cancel</button>
                <button type="button" className="live-primary" disabled={busy} onClick={async () => { const fn = confirmAction.onConfirm; setConfirmAction(null); await fn(); }}>
                  {busy ? 'Working…' : 'Confirm'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── SUB-COMPONENTS ───────────────────────────────────────────────────────────

function PanelHead({ title, subtitle, right }: { title: string; subtitle: string; right?: ReactNode }) {
  return <div className="live-panel-head"><div><h3>{title}</h3><p>{subtitle}</p></div>{right}</div>;
}
function ProjectSelect({ projects, value, onChange }: { projects: AnyRecord[]; value: string; onChange: (v: string) => void }) {
  return (
    <select className="live-project-select" value={value} onChange={e => onChange(e.target.value)} aria-label="Select project">
      {projects.map(p => <option value={p._id} key={p._id}>{p.name}</option>)}
    </select>
  );
}
function Empty({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode | null }) {
  return <div className="live-empty"><span className="live-empty-icon">{icon}</span><h4>{title}</h4><p>{text}</p>{action}</div>;
}
function Modal({ title, children, onClose, onSubmit }: { title: string; children: ReactNode; onClose: () => void; onSubmit: (e: FormEvent<HTMLFormElement>) => void }) {
  return (
    <div className="live-modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <form className="live-modal" onSubmit={onSubmit}>
        <div className="live-modal-head">
          <div><span className="live-eyebrow">SITEBRIDGE / WORKSPACE</span><h3>{title}</h3></div>
          <button type="button" className="live-modal-close" onClick={onClose} aria-label="Close"><X size={19} /></button>
        </div>
        <div className="live-modal-body">{children}</div>
      </form>
    </div>
  );
}

// ─── OVERVIEW ──────────────────────────────────────────────────────────────
function AdminTrendChart({ trend }: { trend: AnyRecord[] }) {
  const peak = Math.max(1, ...trend.flatMap(t => [Number(t.accounts || 0), Number(t.projects || 0)]));
  return <><div className="live-chart-legend"><span><i className="yellow" />Account signups</span><span><i className="gray" />Projects created</span></div>
    <div className="live-bar-chart">{trend.map((t, i) => <div className="live-bar-column" key={`${t.label}-${i}`}><div className="live-bars"><i title={`${t.accounts} signups`} style={{ height: `${t.accounts ? Math.max(5, t.accounts / peak * 100) : 0}%` }} /><b title={`${t.projects} projects`} style={{ height: `${t.projects ? Math.max(5, t.projects / peak * 100) : 0}%` }} /></div><span>{t.label}</span></div>)}</div></>;
}

function Overview({ user, data, projects, jobs, logs, setTab, setSelectedProject }: { user: Props['user']; data: AnyRecord; projects: AnyRecord[]; jobs: AnyRecord[]; logs: AnyRecord[]; setTab: (t: PanelKey) => void; setSelectedProject: (id: string) => void }) {
  const summary = data.summary || {};
  const cards = user.role === 'admin'
    ? [{ label: 'CONTRACTORS', value: summary.contractors || 0, icon: Building2, trend: 'REGISTERED ACCOUNTS' }, { label: 'VERIFIED LABOR', value: summary.laborers || 0, icon: Users, trend: 'WORKER ACCOUNTS' }, { label: 'ACTIVE PROJECTS', value: summary.activeProjects || 0, icon: BriefcaseBusiness, trend: 'ON THE PLATFORM' }, { label: 'PENDING REVIEWS', value: summary.pendingVerifications || 0, icon: FileCheck2, trend: 'NEEDS ADMIN ACTION', alert: true }]
    : user.role === 'labor'
      ? [{ label: 'OPEN JOBS', value: summary.openJobs || 0, icon: BriefcaseBusiness, trend: 'AVAILABLE OPENINGS' }, { label: 'APPLICATIONS', value: summary.applicationCount || 0, icon: FileCheck2, trend: 'YOUR SUBMISSIONS' }, { label: 'SHIFTS RECORDED', value: summary.attendanceCount || 0, icon: CalendarDays, trend: 'ATTENDANCE ENTRIES' }, { label: 'VERIFICATION', value: user.verificationStatus === 'approved' ? 'READY' : 'PENDING', icon: ShieldCheck, trend: 'ACCOUNT STATUS', alert: user.verificationStatus !== 'approved' }]
      : [{ label: 'ACTIVE PROJECTS', value: summary.activeProjects || 0, icon: Building2, trend: `${summary.projectCount || 0} TOTAL PROJECTS` }, { label: 'CREW MEMBERS', value: summary.crewCount || 0, icon: Users, trend: 'VERIFIED WORKERS' }, { label: 'SPEND THIS MONTH', value: money(summary.monthlySpend || 0), icon: Wallet, trend: `${money(summary.spend || 0)} TOTAL RECORDED` }, { label: 'OPEN JOBS', value: summary.openJobs || 0, icon: BriefcaseBusiness, trend: 'HIRING NOW' }];
  if (user.role === 'contractor' && user.contractorType === 'company') (cards as AnyRecord[])[2] = { label: 'SITE LOGS', value: summary.logCount || 0, icon: ClipboardList, trend: 'REPORTS SAVED' };

  return (
    <div className="live-overview">
      {user.role === 'labor' && (
        <>
          <div className="live-role-banner">
            <div>
              <span className="live-eyebrow">WORKER COMPANION / READY FOR SHIFT</span>
              <h3>{user.verificationStatus === 'approved' ? 'Verified and ready for site work' : 'Complete verification to apply to contractor jobs'}</h3>
              <p>{user.trade ? `Trade: ${user.trade}` : 'Add your trade in Profile so contractors can find you.'}{user.city ? ` · ${user.city}` : ''}</p>
            </div>
            <button className="live-primary accent" onClick={() => setTab(user.verificationStatus === 'approved' ? 'jobs' : 'verification')}>
              {user.verificationStatus === 'approved' ? 'Browse open jobs' : 'Verify CNIC'} <ArrowUpRight size={15} />
            </button>
          </div>
          <div className="labor-quick-actions">
            <button type="button" className="labor-quick-btn" onClick={() => setTab('jobs')}>
              <span className="labor-quick-icon"><BriefcaseBusiness size={20} /></span>
              <span><strong>Find Work</strong><small>{summary.openJobs || 0} active openings</small></span>
            </button>
            <button type="button" className="labor-quick-btn" onClick={() => setTab('crew')}>
              <span className="labor-quick-icon"><CalendarDays size={20} /></span>
              <span><strong>My Shifts & Earnings</strong><small>{summary.attendanceCount || 0} shifts logged</small></span>
            </button>
            <button type="button" className="labor-quick-btn" onClick={() => setTab('profile')}>
              <span className="labor-quick-icon"><Users size={20} /></span>
              <span><strong>Trade Profile</strong><small>Update skill & city</small></span>
            </button>
          </div>
        </>
      )}
      {user.role === 'contractor' && (
        <div className="live-role-banner dark">
          <div>
            <span className="live-eyebrow" style={{ color: '#FFAB00' }}>FIELD OPERATIONS COMMAND</span>
            <h3>{projects.length ? `${projects.length} active site${projects.length === 1 ? '' : 's'} under management` : 'Start your first construction site'}</h3>
            <p>Record daily progress, scan worker QR attendance, and export PDF or WhatsApp reports.</p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="live-primary accent" onClick={() => setTab('logs')}>Site logs <ArrowUpRight size={15} /></button>
            <button className="live-secondary" onClick={() => setTab('crew')}>QR attendance</button>
            <button className="live-secondary" onClick={() => setTab('ai')}>AI SiteBot</button>
          </div>
        </div>
      )}
      {user.role === 'admin' && (
        <div className="live-role-banner">
          <div>
            <span className="live-eyebrow">ADMINISTRATION / PLATFORM GOVERNANCE</span>
            <h3>{summary.pendingVerifications ? `${summary.pendingVerifications} verification request${summary.pendingVerifications === 1 ? '' : 's'} waiting` : 'All verification queues are clear'}</h3>
            <p>Inspect CNIC documents, audit platform activity, and manage contractor and worker access.</p>
          </div>
          <button className="live-primary" onClick={() => setTab('reviews')}>Open review queue <ArrowUpRight size={15} /></button>
        </div>
      )}
      <div className="live-stats-grid">
        {cards.map(c => (
          <article className="live-stat-card" key={c.label}>
            <div className={`live-stat-icon ${(c as AnyRecord).alert ? 'alert' : ''}`}><c.icon size={20} /></div>
            <span className="live-stat-label">{c.label}</span>
            <strong>{c.value}</strong>
            <small>{c.trend}</small>
          </article>
        ))}
      </div>
      {user.role === 'admin' ? (
        <div className="live-overview-grid">
          <section className="live-panel live-chart-panel">
            <div className="live-panel-head">
              <div><span className="live-eyebrow">SITEBRIDGE / PLATFORM HEALTH</span><h3>Marketplace activity</h3><p>Account actions and verification cases across the platform.</p></div>
              <button className="live-text-link" onClick={() => setTab('activity')}>View activity <ArrowUpRight size={14} /></button>
            </div>
            <AdminTrendChart trend={data.trend || []} />
            <div className="live-chart-footer"><span>LIVE SNAPSHOT</span><strong>{summary.activeProjects || 0} active sites</strong><span>{summary.pendingVerifications || 0} reviews waiting</span></div>
          </section>
          <section className="live-panel live-side-metrics">
            <div className="live-panel-head"><div><span className="live-eyebrow">REVIEW QUEUE</span><h3>Verification</h3></div><button className="live-text-link" onClick={() => setTab('reviews')}>View all <ArrowUpRight size={14} /></button></div>
            <div className="live-review-ring"><div><strong>{summary.pendingVerifications || 0}</strong><span>TO REVIEW</span></div></div>
            <p>Account profiles and review outcomes are available to administrators.</p>
            <button className="live-secondary full" onClick={() => setTab('reviews')}><FileCheck2 size={15} /> Open review queue</button>
          </section>
        </div>
      ) : user.role === 'labor' ? (
        <div className="live-overview-grid">
          <section className="live-panel">
            <PanelHead title="Recommended openings" subtitle="Verified contractors looking for trade workers." right={<button className="live-text-link" onClick={() => setTab('jobs')}>Browse all <ArrowUpRight size={14} /></button>} />
            {jobs.slice(0, 4).map(j => (
              <div className="live-job-row" key={j._id}><span className="live-job-mark"><HardHat size={18} /></span><div><strong>{j.title}</strong><small>{j.trade} · {j.location}</small></div><span className="live-state open">{j.openings} OPEN</span></div>
            ))}
            {jobs.length === 0 && <Empty icon={<BriefcaseBusiness />} title="No current openings" text="New jobs from contractors appear here." />}
          </section>
          <section className="live-panel">
            <PanelHead title="Your applications" subtitle="Latest status from the contractors you contacted." right={<button className="live-text-link" onClick={() => setTab('crew')}>View all <ArrowUpRight size={14} /></button>} />
            {(data.applications || []).slice(0, 4).map((item: AnyRecord) => (
              <div className="live-compact-row" key={item._id}><span><b>{item.job?.title || 'Job application'}</b><small>{item.job?.contractorName || 'Contractor'}</small></span><span className={`live-state ${item.status}`}>{item.status}</span></div>
            ))}
          </section>
        </div>
      ) : (
        <div className="live-overview-grid">
          <section className="live-panel">
            <PanelHead title="Project activity" subtitle="Your most recent site records." right={<button className="live-text-link" onClick={() => setTab('logs')}>View reports <ArrowUpRight size={14} /></button>} />
            {logs.slice(0, 5).map(l => (
              <div className="live-activity-row" key={l._id}><span className="live-activity-icon yellow"><ClipboardList size={16} /></span><div><strong>{l.summary?.slice(0, 80)}</strong><small>{l.date} · {l.period} log · {l.workersPresent} workers</small></div><ArrowUpRight size={14} /></div>
            ))}
            {logs.length === 0 && <Empty icon={<ClipboardList />} title="No site activity yet" text="Create a project and record your first site log." action={<button className="live-text-link" onClick={() => setTab('projects')}>Go to projects <ArrowUpRight size={14} /></button>} />}
          </section>
          <section className="live-panel">
            <PanelHead title="Your project list" subtitle="Select a site to open its records." right={<button className="live-text-link" onClick={() => setTab('projects')}>All projects <ArrowUpRight size={14} /></button>} />
            {projects.slice(0, 5).map(p => (
              <button className="live-project-line" key={p._id} onClick={() => { setSelectedProject(p._id); setTab('logs'); }}>
                <span className="live-project-icon"><Building2 size={17} /></span>
                <span><strong>{p.name}</strong><small>{p.city} · {p.workerIds?.length || 0} crew</small></span>
                <ArrowUpRight size={15} />
              </button>
            ))}
            {projects.length === 0 && <Empty icon={<Building2 />} title="No projects yet" text="Create a project to bring your site records together." action={<button className="live-text-link" onClick={() => setTab('projects')}>Create a project <Plus size={14} /></button>} />}
          </section>
        </div>
      )}
    </div>
  );
}

// ─── CONTRACTOR CREW PANEL ────────────────────────────────────────────────────
function ContractorCrewPanel({ contractorType: _contractorType, projects, selectedProjectId, activeProject, projectWorkers, attendance, setSelectedProject, setModal, onBrowse, onEditAttendance, onDeleteAttendance }: {
  contractorType?: string; projects: AnyRecord[]; selectedProjectId: string; activeProject?: AnyRecord;
  projectWorkers: AnyRecord[]; attendance: AnyRecord[];
  setSelectedProject: (id: string) => void; setModal: (m: any) => void;
  onBrowse: () => void; onEditAttendance: (rec: AnyRecord) => void; onDeleteAttendance: (id: string) => void;
}) {
  const statusLabel: Record<string, string> = { present: 'Present', absent: 'Absent', half_day: 'Half day', overtime: 'Overtime' };
  const totalWages = attendance.filter(r => ['present', 'overtime', 'half_day'].includes(r.status)).reduce((sum, r) => sum + (Number(r.dailyWage) || 0) * (r.status === 'half_day' ? 0.5 : 1), 0);
  return (
    <section className="live-panel">
      <PanelHead title="Crew & attendance" subtitle="Manage your site crew and record daily shift attendance." right={
        <div className="live-inline-tools">
          <ProjectSelect projects={projects} value={selectedProjectId} onChange={setSelectedProject} />
          {activeProject && <button className="live-primary" onClick={() => setModal('attendance')}><Plus size={16} /> Mark attendance</button>}
          <button className="live-secondary" onClick={onBrowse}><Users size={16} /> Add worker</button>
        </div>
      } />
      {activeProject ? <>
        {attendance.length > 0 && (
          <div className="live-attendance-summary">
            <span>Total wages recorded: <strong>{money(totalWages)}</strong></span>
            <span>{attendance.filter(r => r.status === 'present' || r.status === 'overtime').length} present days</span>
            <span>{attendance.filter(r => r.status === 'absent').length} absent</span>
          </div>
        )}
        <div className="live-subhead">
          <div><span className="live-eyebrow">CREW</span><h4>{activeProject.name} <span>{activeProject.city}</span></h4></div>
          <span className="live-count">{projectWorkers.length} MEMBERS</span>
        </div>
        {projectWorkers.length ? (
          <>
            <div className="live-crew-list">
              {projectWorkers.map(w => (
                <div className="live-crew-member" key={w.id}>
                  <span className="live-avatar small">{(w.name || 'W').slice(0, 2).toUpperCase()}</span>
                  <div><strong>{w.name}</strong><small>{w.trade || 'Trade not listed'} · {w.city || 'City not listed'}</small></div>
                  {w.verificationStatus === 'approved' && <span className="live-verified-badge"><BadgeCheck size={12} /> Verified</span>}
                </div>
              ))}
            </div>
            <div className="live-subhead" style={{ marginTop: '1.5rem' }}><span className="live-eyebrow">ATTENDANCE LOG</span><span className="live-count">{attendance.length} RECORDS</span></div>
            {attendance.length ? (
              <div className="live-attendance-list">
                {attendance.map(rec => (
                  <div className="live-attendance-row" key={rec._id?.toString()}>
                    <span className="live-attendance-date">{rec.date}</span>
                    <span><b>{rec.worker?.name || 'Unknown'}</b></span>
                    <span className={`live-state ${rec.status}`}>{statusLabel[rec.status] || rec.status}</span>
                    <span className="live-attendance-meta">{rec.hours || 8}h{rec.dailyWage ? ` · ${money(rec.dailyWage)}` : ''}</span>
                    {rec.note && <small>{rec.note}</small>}
                    <div className="live-row-actions">
                      <button className="live-icon-button" title="Edit" onClick={() => onEditAttendance(rec)}><Pencil size={14} /></button>
                      <button className="live-icon-button danger" title="Delete" onClick={() => onDeleteAttendance(rec._id?.toString())}><Trash2 size={14} /></button>
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="live-empty-note">No attendance records yet. Mark today's shifts to begin tracking wages.</p>}
          </>
        ) : (
          <Empty icon={<Users />} title="No crew assigned" text="Browse verified labor accounts and add workers to this project." action={<button className="live-primary" onClick={onBrowse}><Users size={16} /> Browse workers</button>} />
        )}
      </> : (
        <Empty icon={<Building2 />} title="Select a project" text="Crew and attendance are recorded per construction site." action={null} />
      )}
    </section>
  );
}

// ─── LABOR SHIFTS PANEL ───────────────────────────────────────────────────────
function LaborShiftsPanel({ applications, attendance }: { applications: AnyRecord[]; attendance: AnyRecord[] }) {
  return (
    <section className="live-panel">
      <PanelHead title="Applications & shifts" subtitle="Track your job applications and recorded attendance shifts." />
      <div className="live-two-columns">
        <div>
          <h4>Your applications</h4>
          {applications.length ? applications.map(app => (
            <div className="live-compact-row" key={app._id}>
              <span><b>{app.job?.title || 'Job opening'}</b><small>{app.job?.contractorName || 'Contractor'} · {app.job?.location || 'Location'}</small></span>
              <span className={`live-state ${app.status}`}>{app.status}</span>
            </div>
          )) : <p className="live-empty-note">You have not applied to any jobs yet.</p>}
        </div>
        <div>
          <h4>Attendance history</h4>
          {attendance.length ? attendance.map(rec => (
            <div className="live-compact-row" key={rec._id?.toString()}>
              <span><b>{rec.date}</b><small>{rec.status} · {rec.hours || 8}h</small></span>
              <span>{rec.dailyWage ? money(rec.dailyWage) : '—'}</span>
            </div>
          )) : <p className="live-empty-note">No attendance shifts have been recorded for you yet.</p>}
        </div>
      </div>
    </section>
  );
}

// ─── JOBS PANEL ───────────────────────────────────────────────────────────────
function JobsPanel({ user, jobs, applications, setModal, onApply, onApplicants, onUpdateApplication: _onUpdateApplication, onSetJobStatus, onEditJob, onDeleteJob }: {
  user: Props['user']; jobs: AnyRecord[]; applications: AnyRecord[];
  setModal: (m: any) => void;
  onApply: (jobId: string) => void; onApplicants: (jobId: string) => void;
  onUpdateApplication: (id: string, status: string) => void;
  onSetJobStatus: (id: string, status: 'open' | 'closed') => void;
  onEditJob: (job: AnyRecord) => void; onDeleteJob: (id: string) => void;
}) {
  const [filter, setFilter] = useState<'all' | 'open' | 'closed'>('open');
  const filtered = user.role === 'contractor'
    ? jobs.filter(j => filter === 'all' || j.status === filter)
    : jobs.filter(j => j.status === 'open');
  const appliedIds = new Set(applications.map(a => a.jobId?.toString()));

  return (
    <section className="live-panel">
      <PanelHead title={user.role === 'contractor' ? 'Job openings' : 'Find work'} subtitle={user.role === 'contractor' ? 'Post job openings and review applications from verified labor accounts.' : 'Browse verified job openings and apply directly to contractors.'} right={user.role === 'contractor' ? <button className="live-primary" onClick={() => setModal('job')}><Plus size={16} /> Post a job</button> : undefined} />

      {user.role === 'contractor' && (
        <div className="live-filter-row">
          {(['all', 'open', 'closed'] as const).map(f => <button key={f} className={`live-filter ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f[0].toUpperCase() + f.slice(1)} {f === 'all' ? `${jobs.length}` : `${jobs.filter(j => j.status === f).length}`}</button>)}
        </div>
      )}

      {filtered.length ? (
        <div className="live-jobs-list">
          {filtered.map(job => (
            <article className="live-job-card" key={job._id}>
              <div className="live-job-card-top">
                <div>
                  {job.isUrgent && <span className="live-urgent-badge">URGENT</span>}
                  <h4>{job.title}</h4>
                  <p>{job.trade} · {job.location} · {job.openings} opening{job.openings !== 1 ? 's' : ''}{job.dailyWage ? ` · ${money(job.dailyWage)}/day` : ''}</p>
                </div>
                <span className={`live-state ${job.status}`}>{job.status}</span>
              </div>
              <p className="live-job-desc">{job.description?.slice(0, 180)}{(job.description?.length || 0) > 180 ? '…' : ''}</p>
              <div className="live-job-actions">
                {user.role === 'contractor' && <>
                  <button className="live-table-action" onClick={() => onApplicants(job._id)}>View applicants</button>
                  <button className="live-secondary small" onClick={() => onEditJob(job)}><Pencil size={14} /> Edit</button>
                  <button className="live-secondary small" onClick={() => onSetJobStatus(job._id, job.status === 'open' ? 'closed' : 'open')}>{job.status === 'open' ? 'Close' : 'Reopen'}</button>
                  <button className="live-icon-button danger" title="Delete job" onClick={() => onDeleteJob(job._id)}><Trash2 size={15} /></button>
                </>}
                {user.role === 'labor' && (
                  appliedIds.has(job._id.toString())
                    ? <span className="live-state submitted">Applied</span>
                    : <button className="live-primary small" onClick={() => onApply(job._id)}>Apply now</button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Empty icon={<BriefcaseBusiness />} title={user.role === 'contractor' ? 'No job openings posted' : 'No open jobs available'} text={user.role === 'contractor' ? 'Post a job opening to find verified labor for your project.' : 'Check back soon — new openings are posted regularly.'} action={user.role === 'contractor' ? <button className="live-primary" onClick={() => setModal('job')}><Plus size={16} /> Post a job</button> : null} />
      )}
    </section>
  );
}

// ─── VERIFICATION PANEL ───────────────────────────────────────────────────────
function VerificationPanel({ status, setStatus, user, setError, setNotice }: {
  status: string; setStatus: (s: string) => void;
  user: Props['user']; setError: (e: string) => void; setNotice: (n: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [cnic, setCnic] = useState('');
  const [frontPreview, setFrontPreview] = useState('');
  const [backPreview, setBackPreview] = useState('');
  const [certPreview, setCertPreview] = useState('');
  const [frontData, setFrontData] = useState('');
  const [backData, setBackData] = useState('');
  const [certData, setCertData] = useState('');
  const [verifyData, setVerifyData] = useState<AnyRecord>({});
  const [showUploadForm, setShowUploadForm] = useState(false);

  useEffect(() => {
    request<{ verificationStatus: string; cnicMasked?: string; verificationNote?: string; verificationSubmittedAt?: string }>('/api/verification/me')
      .then(d => { setVerifyData(d); setStatus(d.verificationStatus); })
      .catch(() => {});
  }, [setStatus]);

  function formatCnic(raw: string) {
    const digits = raw.replace(/\D/g, '').slice(0, 13);
    if (digits.length > 12) return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
    if (digits.length > 5) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
    return digits;
  }
  function fileToBase64(file: File): Promise<string> {
    return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.onerror = rej; r.readAsDataURL(file); });
  }
  async function handleFile(e: ChangeEvent<HTMLInputElement>, setPreview: (s: string) => void, setData: (s: string) => void) {
    const file = e.target.files?.[0]; if (!file) return;
    if (file.size > 5_000_000) return setError('File must be under 5 MB.');
    const data = await fileToBase64(file); setPreview(data); setData(data);
  }
  async function handleSubmit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      const rawCnic = cnic.replace(/[-\s]/g, '');
      if (!/^\d{13}$/.test(rawCnic)) { setError('Enter a valid 13-digit Pakistan CNIC number.'); return; }
      if (!frontData || !backData) { setError('Upload both sides of your CNIC.'); return; }
      const r = await request<{ ok: boolean; verificationStatus: string; cnicMasked: string }>('/api/verification/upload', {
        method: 'POST', body: JSON.stringify({ cnic: rawCnic, cnicFront: frontData, cnicBack: backData, document: certData }),
      });
      setStatus(r.verificationStatus); setVerifyData(d => ({ ...d, verificationStatus: r.verificationStatus, cnicMasked: r.cnicMasked }));
      setNotice('Documents submitted. An administrator will review your account shortly.');
      setShowUploadForm(false);
    } catch (err) { setError(err instanceof Error ? err.message : 'Upload failed.'); }
    finally { setBusy(false); }
  }

  const statusConfig: Record<string, { label: string; color: string; icon: ReactNode; message: string }> = {
    unsubmitted: { label: 'Not submitted', color: 'live-state unsubmitted', icon: <ShieldCheck size={16} />, message: 'Submit your CNIC to get verified and unlock job posting or applying.' },
    pending: { label: 'Under review', color: 'live-state pending', icon: <Activity size={16} />, message: 'Your documents are being reviewed by an administrator. This typically takes 1–2 business days.' },
    approved: { label: 'Verified', color: 'live-state approved', icon: <BadgeCheck size={16} />, message: 'Your account is fully verified. You can post jobs and apply to openings.' },
    rejected: { label: 'Rejected', color: 'live-state rejected', icon: <AlertCircle size={16} />, message: verifyData.verificationNote ? `Reason: ${verifyData.verificationNote}` : 'Your submission was rejected. Upload new documents to reapply.' },
  };
  const cfg = statusConfig[status] || statusConfig.unsubmitted;
  const canShowForm = status === 'unsubmitted' || status === 'rejected' || status === 'resubmission_required' || (status === 'pending' && (showUploadForm || !verifyData.cnicMasked));

  return (
    <section className="live-panel live-verification-panel">
      <PanelHead title="Account verification" subtitle="Verify your identity to unlock full marketplace access." />

      <div className="live-verify-status-card">
        <span className={cfg.color}>{cfg.icon} {cfg.label}</span>
        <p>{cfg.message}</p>
        {status === 'approved' && verifyData.cnicMasked && <div className="live-cnic-display"><ShieldCheck size={14} /> CNIC: <strong>{verifyData.cnicMasked}</strong></div>}
        {status === 'pending' && verifyData.cnicMasked && <div className="live-cnic-display"><Activity size={14} /> CNIC on file: <strong>{verifyData.cnicMasked}</strong></div>}
        {status === 'pending' && verifyData.cnicMasked && (
          <button type="button" className="live-secondary small" onClick={() => setShowUploadForm(v => !v)} style={{ marginTop: 12 }}>
            {showUploadForm ? 'Close document form' : 'Update / Re-upload CNIC documents'}
          </button>
        )}
      </div>

      {canShowForm && (
        <form className="live-verify-form" onSubmit={handleSubmit}>
          <div className="live-verify-encrypt-badge"><ShieldCheck size={14} /> Protected with 256-bit AES encryption. Documents are stored securely.</div>

          <Field label="CNIC number">
            <input type="text" value={cnic} onChange={e => setCnic(formatCnic(e.target.value))} placeholder="XXXXX-XXXXXXX-X" maxLength={15} required />
          </Field>

          <div className="live-upload-grid">
            <div className="live-upload-zone">
              <label htmlFor="cnic-front">
                {frontPreview ? <img src={frontPreview} alt="CNIC front preview" className="live-upload-preview" /> : <><Upload size={24} /><span>CNIC — Front side</span><small>JPG, PNG or PDF · max 5 MB</small></>}
              </label>
              <input id="cnic-front" type="file" accept="image/*,.pdf" onChange={e => handleFile(e, setFrontPreview, setFrontData)} />
            </div>
            <div className="live-upload-zone">
              <label htmlFor="cnic-back">
                {backPreview ? <img src={backPreview} alt="CNIC back preview" className="live-upload-preview" /> : <><Upload size={24} /><span>CNIC — Back side</span><small>JPG, PNG or PDF · max 5 MB</small></>}
              </label>
              <input id="cnic-back" type="file" accept="image/*,.pdf" onChange={e => handleFile(e, setBackPreview, setBackData)} />
            </div>
            <div className="live-upload-zone optional">
              <label htmlFor="cert-doc">
                {certPreview ? <img src={certPreview} alt="Certificate preview" className="live-upload-preview" /> : <><Upload size={24} /><span>{user.role === 'contractor' ? 'PEC License' : 'Trade Certificate'}</span><small>Optional · max 5 MB</small></>}
              </label>
              <input id="cert-doc" type="file" accept="image/*,.pdf" onChange={e => handleFile(e, setCertPreview, setCertData)} />
            </div>
          </div>

          <button type="submit" className="live-primary live-submit" disabled={busy || !cnic || !frontData || !backData}>
            {busy ? 'UPLOADING…' : status === 'rejected' || status === 'resubmission_required' ? 'RESUBMIT DOCUMENTS' : 'SUBMIT FOR VERIFICATION'} <ArrowUpRight size={16} />
          </button>
        </form>
      )}

      {status === 'approved' && (
        <div className="live-verify-approved-features">
          <h4>Unlocked features</h4>
          <div className="live-feature-list">
            <div><Check size={16} /><span>{user.role === 'contractor' ? 'Post job openings on the marketplace' : 'Apply to verified contractor jobs'}</span></div>
            <div><Check size={16} /><span>Verified badge on your profile</span></div>
            <div><Check size={16} /><span>{user.role === 'contractor' ? 'Access the full labor directory' : 'Receive direct contractor contact'}</span></div>
          </div>
        </div>
      )}
    </section>
  );
}

// ─── ADMIN REVIEWS PANEL ─────────────────────────────────────────────────────
function ReviewsPanel({ reviews, reviewFilter, setReviewFilter, onReview }: {
  reviews: AnyRecord[]; reviewFilter: 'pending' | 'all';
  setReviewFilter: (f: 'pending' | 'all') => void;
  onReview: (userId: string, status: 'approved' | 'rejected' | 'resubmission_required') => void;
}) {
  const [activeDoc, setActiveDoc] = useState<{ src: string; label: string } | null>(null);
  const visibleReviews = reviewFilter === 'pending' ? reviews.filter(r => r.user?.verificationStatus !== 'approved') : reviews;

  return (
    <section className="live-panel">
      <PanelHead
        title="Verification reviews"
        subtitle="Inspect submitted identity documents and approve or reject accounts."
        right={
          <div className="live-inline-tools">
            <button type="button" className={`live-filter ${reviewFilter === 'pending' ? 'active' : ''}`} onClick={() => setReviewFilter('pending')}>Pending ({reviews.length})</button>
            <button type="button" className={`live-filter ${reviewFilter === 'all' ? 'active' : ''}`} onClick={() => setReviewFilter('all')}>All ({reviews.length})</button>
          </div>
        }
      />
      {activeDoc && (
        <div className="live-modal-backdrop" role="presentation" onMouseDown={() => setActiveDoc(null)}>
          <div className="live-doc-preview-modal">
            <button className="live-modal-close" onClick={() => setActiveDoc(null)}><X size={19} /></button>
            <span className="live-eyebrow">{activeDoc.label}</span>
            <img src={activeDoc.src} alt={activeDoc.label} style={{ maxWidth: '100%', borderRadius: 8 }} />
          </div>
        </div>
      )}
      {visibleReviews.length ? (
        <div className="live-review-list">
          {visibleReviews.map(rv => (
            <article className="live-review-card" key={rv.user.id}>
              <div className="live-review-head">
                <span className="live-avatar">{initials(rv.user.name)}</span>
                <div>
                  <strong>{rv.user.name}</strong>
                  <small>{rv.user.email} · {rv.user.role === 'contractor' ? `${rv.user.contractorType || 'local'} contractor` : 'labor'} · {rv.user.city || 'City not listed'}</small>
                </div>
                <span className="live-state pending">PENDING</span>
              </div>
              <div className="live-review-meta">
                <span>Submitted: {dateLabel(rv.requestedAt)}</span>
                <span>Method: {rv.method?.replace(/_/g, ' ')}</span>
                {rv.cnicMasked ? <span>CNIC: <strong>{rv.cnicMasked}</strong></span> : <span>CNIC: <em>Awaiting upload</em></span>}
              </div>
              {(rv.cnicFront || rv.cnicBack || rv.certificate) ? (
                <div className="live-doc-thumbs">
                  {rv.cnicFront && <button className="live-doc-thumb" onClick={() => setActiveDoc({ src: rv.cnicFront, label: 'CNIC Front' })}><img src={rv.cnicFront} alt="CNIC front" /><span>CNIC Front</span></button>}
                  {rv.cnicBack && <button className="live-doc-thumb" onClick={() => setActiveDoc({ src: rv.cnicBack, label: 'CNIC Back' })}><img src={rv.cnicBack} alt="CNIC back" /><span>CNIC Back</span></button>}
                  {rv.certificate && <button className="live-doc-thumb" onClick={() => setActiveDoc({ src: rv.certificate, label: 'Certificate' })}><img src={rv.certificate} alt="Certificate" /><span>Certificate</span></button>}
                </div>
              ) : (
                <div style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: 6, margin: '8px 0', fontSize: 12, color: 'var(--sb-muted)' }}>
                  Awaiting document file upload from user. Account details are shown above.
                </div>
              )}
              <div className="live-review-actions">
                <button className="live-primary small" onClick={() => onReview(rv.user.id, 'approved')}><Check size={15} /> Approve</button>
                <button className="live-secondary small" onClick={() => onReview(rv.user.id, 'resubmission_required')}>Request resubmission</button>
                <button className="live-secondary small danger" onClick={() => onReview(rv.user.id, 'rejected')}><X size={15} /> Reject</button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Empty icon={<FileCheck2 />} title="No pending reviews" text="All submitted verification requests have been processed." />
      )}
    </section>
  );
}

// ─── PROFILE PANEL ────────────────────────────────────────────────────────────
function ProfilePanel({ user, onSaved }: { user: Props['user']; onSaved: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError('');
    const form = new FormData(e.currentTarget);
    try {
      await request('/api/profile', { method: 'PATCH', body: JSON.stringify({ name: form.get('name'), trade: form.get('trade'), city: form.get('city') }) });
      await onSaved();
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not save profile.'); }
    finally { setBusy(false); }
  }
  return (
    <section className="live-panel">
      <PanelHead title="Trade profile" subtitle="Keep your contact details and trade information current for contractors to find you." />
      {error && <div className="live-alert is-error" role="status"><span>{error}</span></div>}
      <form onSubmit={handleSubmit} style={{ maxWidth: 480 }}>
        <Field label="Full name"><input name="name" required maxLength={120} defaultValue={user.name || ''} /></Field>
        <Field label="Trade / skill"><input name="trade" maxLength={100} defaultValue={user.trade || ''} placeholder="Mason, welder, carpenter…" /></Field>
        <Field label="City"><input name="city" maxLength={100} defaultValue={user.city || ''} placeholder="Lahore, Karachi, Islamabad" /></Field>
        <button type="submit" className="live-primary live-submit" disabled={busy}>{busy ? 'SAVING…' : 'SAVE PROFILE'} <ArrowUpRight size={16} /></button>
      </form>
    </section>
  );
}
