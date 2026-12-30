import React, { useState, useMemo, useEffect } from 'react';
import {
  Sprout,
  ShieldCheck,
  LayoutDashboard,
  Users,
  ShieldAlert,
  MessageSquare,
  Store,
  Building2,
  LineChart,
  Package,
  Scale,
  Recycle,
  CheckCircle2,
  BarChart3,
  AlertTriangle,
  Info,
  Trash2,
  LogOut,
  Menu,
  X,
  Inbox,
  User,
  Activity,
  Download,
  RefreshCw,
  Search,
  Database,
  Clock,
  Flag,
  Send
} from 'lucide-react';
import NotificationBell from './NotificationBell.jsx';
import ProfileSection from './ProfileSection.jsx';
import { getAllUsers } from '../utils/database.js';
import {
  getSharedDonations,
  getSharedRequests,
  getSharedReports,
  updateSharedReport,
  subscribeToSync
} from '../utils/sharedStore.js';
import './Dashboard.css';
import './AppShell.css';

const TAB_META = {
  overview: { title: 'Platform Overview', subtitle: 'Real-time health, users, and food rescue metrics' },
  monitoring: { title: 'Live Monitoring', subtitle: 'Inspect real-time users, donations, requests, and audit logs' },
  users: { title: 'User Management', subtitle: 'Review organization approvals and recent activity' },
  content: { title: 'Content Moderation', subtitle: 'Inspect flagged items and system alerts' },
  messages: { title: 'Messages', subtitle: 'Platform announcements and support threads' },
  profile: { title: 'Profile', subtitle: 'View and update your administrator account details' }
};

const getStorageUsageKB = () => {
  try {
    let totalBytes = 0;
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      const val = localStorage.getItem(key) || '';
      totalBytes += (key.length + val.length) * 2;
    }
    return (totalBytes / 1024).toFixed(1);
  } catch {
    return '0.0';
  }
};

const AdminDashboard = ({ user, onLogout, onUpdateUser }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [monitorView, setMonitorView] = useState('donations');
  const [monitorSearch, setMonitorSearch] = useState('');

  // Real-time platform snapshots from localStorage
  const [liveUsers, setLiveUsers] = useState([]);
  const [liveDonations, setLiveDonations] = useState([]);
  const [liveRequests, setLiveRequests] = useState([]);
  const [liveReports, setLiveReports] = useState([]);
  const [reportDrafts, setReportDrafts] = useState({});
  const [storageKB, setStorageKB] = useState('0.0');
  const [lastRefreshed, setLastRefreshed] = useState(new Date().toLocaleTimeString('en-IN'));

  const [auditLog, setAuditLog] = useState([
    { id: 1, action: 'Admin session initialized', actor: user.name, time: new Date().toLocaleTimeString('en-IN') }
  ]);

  const appendAudit = (action) => {
    setAuditLog((prev) => [
      { id: Date.now(), action, actor: user.name, time: new Date().toLocaleTimeString('en-IN') },
      ...prev.slice(0, 19)
    ]);
  };

  const refreshLiveData = (recordAudit = false) => {
    setLiveUsers(getAllUsers());
    setLiveDonations(getSharedDonations());
    setLiveRequests(getSharedRequests());
    setLiveReports(getSharedReports());
    try {
      const adminNotifs = JSON.parse(localStorage.getItem('notifications_admin@example.com') || '[]');
      if (adminNotifs.length > 0) setNotifications(adminNotifs);
    } catch {
      // ignore parse errors
    }
    setStorageKB(getStorageUsageKB());
    setLastRefreshed(new Date().toLocaleTimeString('en-IN'));
    if (recordAudit) appendAudit('Refreshed live monitoring snapshot');
  };

  useEffect(() => {
    refreshLiveData(false);
    return subscribeToSync(() => refreshLiveData(false));
  }, []);

  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'Pending Approval',
      message: 'New user approval pending review',
      timestamp: new Date().toISOString(),
      type: 'info',
      read: false
    },
    {
      id: 2,
      title: 'System Backup',
      message: 'System backup completed successfully',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      type: 'success',
      read: false
    }
  ]);

  const [messages, setMessages] = useState([
    {
      id: 1,
      from: 'System',
      subject: 'Platform Update',
      message: 'Live monitoring, cross-role real-time sync, and demo mode workflows are active across all 4 roles.',
      timestamp: new Date().toLocaleString('en-IN'),
      read: false
    },
    {
      id: 2,
      from: 'Support Team',
      subject: 'User Feedback Summary',
      message: 'Multiple donors and recipient orgs requested faster status filtering options.',
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toLocaleString('en-IN'),
      read: false
    }
  ]);
  const [selectedMessageId, setSelectedMessageId] = useState(1);

  const [platformStats] = useState({
    totalUsers: 1247,
    activeDonors: 342,
    recipientOrgs: 156,
    dataAnalysts: 12,
    totalDonations: 5432,
    totalWeight: 12580,
    wasteReduced: 89.5,
    foodSecurity: 78.3
  });

  const [userManagement, setUserManagement] = useState({
    pendingApprovals: [
      { id: 1, name: 'Taj Garden Restaurant', type: 'donor', email: 'contact@tajgarden.in', requestDate: '2024-11-25' },
      { id: 2, name: 'Mumbai Food Bank', type: 'recipient', email: 'admin@mumbaifoodbank.org.in', requestDate: '2024-11-24' },
      { id: 3, name: 'Dr. Priya Sharma', type: 'analyst', email: 'p.sharma@iit.ac.in', requestDate: '2024-11-23' }
    ],
    recentActivity: [
      { id: 1, action: 'New donation posted', user: 'Big Bazaar', time: '2 hours ago', type: 'donation' },
      { id: 2, action: 'Report generated', user: 'Food Analyst Team', time: '4 hours ago', type: 'report' },
      { id: 3, action: 'User approved', user: 'Annapurna Shelter', time: '1 day ago', type: 'approval' }
    ]
  });

  const [contentModeration, setContentModeration] = useState({
    flaggedContent: [
      { id: 1, type: 'donation', title: 'Expired dairy products', reporter: 'SafeFood Org', severity: 'high' },
      { id: 2, type: 'message', title: 'Inappropriate language in chat', reporter: 'Auto-moderator', severity: 'medium' }
    ],
    systemAlerts: [
      { id: 1, type: 'warning', message: 'High server load detected', time: '30 minutes ago' },
      { id: 2, type: 'info', message: 'Daily backup completed successfully', time: '2 hours ago' }
    ]
  });

  const unreadMessagesCount = useMemo(
    () => messages.filter((m) => !m.read).length,
    [messages]
  );

  const activeMessage = useMemo(
    () => messages.find((m) => m.id === selectedMessageId) || messages[0] || null,
    [messages, selectedMessageId]
  );

  const totalLiveWeight = useMemo(
    () =>
      liveDonations.reduce((sum, d) => {
        const qty = parseFloat(d.quantity) || 0;
        return sum + (d.unit === 'g' ? qty / 1000 : qty);
      }, 0),
    [liveDonations]
  );

  const handleUserApproval = (userId, approved) => {
    const target = userManagement.pendingApprovals.find((u) => u.id === userId);
    setUserManagement((prev) => ({
      pendingApprovals: prev.pendingApprovals.filter((u) => u.id !== userId),
      recentActivity: target
        ? [
            {
              id: Date.now(),
              action: approved ? 'User approved' : 'User rejected',
              user: target.name,
              time: 'Just now',
              type: 'approval'
            },
            ...prev.recentActivity.slice(0, 9)
          ]
        : prev.recentActivity
    }));
    if (target) {
      appendAudit(`${approved ? 'Approved' : 'Rejected'} ${target.name} (${target.type})`);
    }
  };

  const handleContentAction = (contentId, actionLabel = 'Reviewed') => {
    const target = contentModeration.flaggedContent.find((i) => i.id === contentId);
    setContentModeration((prev) => ({
      ...prev,
      flaggedContent: prev.flaggedContent.filter((item) => item.id !== contentId)
    }));
    if (target) {
      appendAudit(`${actionLabel} flagged ${target.type}: "${target.title}"`);
    }
  };

  const handleExportSnapshot = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      registeredUsers: liveUsers,
      sharedDonations: liveDonations,
      sharedRequests: liveRequests,
      auditLog
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `foodconnect-snapshot-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    appendAudit('Exported platform JSON snapshot');
  };

  const handleMarkMessageAsRead = (messageId) => {
    setMessages((prev) =>
      prev.map((msg) => (msg.id === messageId ? { ...msg, read: true } : msg))
    );
  };

  const handleDeleteMessage = (messageId) => {
    setMessages((prev) => {
      const next = prev.filter((msg) => msg.id !== messageId);
      if (selectedMessageId === messageId) setSelectedMessageId(next[0]?.id || null);
      return next;
    });
    appendAudit('Deleted a platform message');
  };

  const handleMarkNotificationAsRead = (notificationId) => {
    setNotifications((prev) => {
      const next = prev.map((notif) => (notif.id === notificationId ? { ...notif, read: true } : notif));
      localStorage.setItem('notifications_admin@example.com', JSON.stringify(next));
      return next;
    });
  };

  const handleClearAllNotifications = () => {
    setNotifications([]);
    localStorage.setItem('notifications_admin@example.com', JSON.stringify([]));
  };

  const openReportsCount = useMemo(
    () => liveReports.filter((r) => r.status === 'Open' || r.status === 'In Review').length,
    [liveReports]
  );

  const handleReportStatusChange = (reportId, nextStatus) => {
    const updated = updateSharedReport(reportId, { status: nextStatus, adminUser: user });
    if (updated) {
      setLiveReports(getSharedReports());
      appendAudit(`Set report "${updated.subCategory}" status to ${nextStatus}`);
    }
  };

  const handleSendReportReply = (report) => {
    const text = (reportDrafts[report.id] || '').trim();
    if (!text) return;
    const updated = updateSharedReport(report.id, {
      status: report.status === 'Open' ? 'In Review' : report.status,
      replyText: text,
      adminUser: user
    });
    if (updated) {
      setLiveReports(getSharedReports());
      setReportDrafts((prev) => ({ ...prev, [report.id]: '' }));
      appendAudit(`Replied to ${report.reporterName}'s report "${report.subCategory}"`);
    }
  };

  const handleSelectTab = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  const q = monitorSearch.trim().toLowerCase();
  const filteredUsers = liveUsers.filter(
    (u) =>
      !q ||
      (u.name || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.type || '').toLowerCase().includes(q)
  );
  const filteredDonations = liveDonations.filter(
    (d) =>
      !q ||
      (d.foodType || '').toLowerCase().includes(q) ||
      (d.location || '').toLowerCase().includes(q) ||
      (d.donorName || '').toLowerCase().includes(q) ||
      (d.status || '').toLowerCase().includes(q)
  );
  const filteredRequests = liveRequests.filter(
    (r) =>
      !q ||
      (r.foodType || '').toLowerCase().includes(q) ||
      (r.organization || '').toLowerCase().includes(q) ||
      (r.status || '').toLowerCase().includes(q) ||
      (r.urgency || '').toLowerCase().includes(q)
  );

  const initials = (user.name || 'AD')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const currentMeta = TAB_META[activeTab];

  return (
    <div className="fc-shell">
      {sidebarOpen && (
        <div className="fc-sidebar-backdrop" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
      )}

      {/* Sidebar */}
      <aside className={`fc-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="fc-sidebar-header">
          <div className="fc-brand">
            <span className="fc-brand-badge" aria-hidden="true">
              <Sprout size={18} strokeWidth={2.2} />
            </span>
            <div>
              <div className="fc-brand-name">FoodConnect</div>
              <span className="fc-role-pill">Administrator</span>
            </div>
          </div>
          <button
            type="button"
            className="fc-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="fc-sidebar-nav" aria-label="Admin navigation">
          <div className="fc-nav-label">Administration</div>
          <button
            type="button"
            className={`fc-nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => handleSelectTab('overview')}
          >
            <LayoutDashboard size={18} />
            <span>Overview</span>
          </button>
          <button
            type="button"
            className={`fc-nav-item ${activeTab === 'monitoring' ? 'active' : ''}`}
            onClick={() => handleSelectTab('monitoring')}
          >
            <Activity size={18} />
            <span>Live Monitoring</span>
          </button>
          <button
            type="button"
            className={`fc-nav-item ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => handleSelectTab('users')}
          >
            <Users size={18} />
            <span>User Management</span>
            {userManagement.pendingApprovals.length > 0 && (
              <span className="fc-nav-badge">{userManagement.pendingApprovals.length}</span>
            )}
          </button>
          <button
            type="button"
            className={`fc-nav-item ${activeTab === 'content' ? 'active' : ''}`}
            onClick={() => handleSelectTab('content')}
          >
            <ShieldAlert size={18} />
            <span>Moderation</span>
            {contentModeration.flaggedContent.length + openReportsCount > 0 && (
              <span className="fc-nav-badge">
                {contentModeration.flaggedContent.length + openReportsCount}
              </span>
            )}
          </button>
          <button
            type="button"
            className={`fc-nav-item ${activeTab === 'messages' ? 'active' : ''}`}
            onClick={() => handleSelectTab('messages')}
          >
            <MessageSquare size={18} />
            <span>Messages</span>
            {unreadMessagesCount > 0 && (
              <span className="fc-nav-badge">{unreadMessagesCount}</span>
            )}
          </button>
          <button
            type="button"
            className={`fc-nav-item ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => handleSelectTab('profile')}
          >
            <User size={18} />
            <span>Profile</span>
          </button>
        </nav>

        <div className="fc-sidebar-footer">
          <div className="fc-user-card">
            <span className="fc-avatar" aria-hidden="true">{initials}</span>
            <div className="fc-user-meta">
              <div className="fc-user-name">{user.name}</div>
              <div className="fc-user-email">{user.email}</div>
            </div>
          </div>
          <button type="button" onClick={onLogout} className="fc-logout-btn">
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="fc-main">
        <header className="fc-topbar">
          <div className="fc-topbar-left">
            <button
              type="button"
              className="fc-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1 className="fc-page-title">{currentMeta.title}</h1>
              <p className="fc-page-subtitle">{currentMeta.subtitle}</p>
            </div>
          </div>

          <div className="fc-topbar-actions">
            <NotificationBell
              notifications={notifications}
              onMarkAsRead={handleMarkNotificationAsRead}
              onClearAll={handleClearAllNotifications}
            />
            <button
              type="button"
              className="fc-btn-sm fc-btn-neutral"
              onClick={() => refreshLiveData(true)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '0.52rem 0.85rem' }}
            >
              <RefreshCw size={14} /> Refresh
            </button>
            <button
              type="button"
              className="fc-cta-btn"
              onClick={handleExportSnapshot}
            >
              <Download size={15} />
              <span className="fc-cta-label">Export Snapshot</span>
            </button>
          </div>
        </header>

        <main className="fc-content" key={activeTab}>
          {/* ---------- OVERVIEW ---------- */}
          {activeTab === 'overview' && (
            <>
              <section className="fc-kpi-grid">
                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Users size={19} /></span>
                    <span className="fc-kpi-trend">+{liveUsers.length} live</span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{(platformStats.totalUsers + liveUsers.length).toLocaleString('en-IN')}</div>
                    <div className="fc-kpi-label">Total Users</div>
                  </div>
                </article>

                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Store size={19} /></span>
                    <span className="fc-kpi-trend">Donors</span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{platformStats.activeDonors}</div>
                    <div className="fc-kpi-label">Active Donors</div>
                  </div>
                </article>

                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Building2 size={19} /></span>
                    <span className="fc-kpi-trend">NGOs</span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{platformStats.recipientOrgs}</div>
                    <div className="fc-kpi-label">Recipient Organizations</div>
                  </div>
                </article>

                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><LineChart size={19} /></span>
                    <span className="fc-kpi-trend">Team</span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{platformStats.dataAnalysts}</div>
                    <div className="fc-kpi-label">Data Analysts</div>
                  </div>
                </article>

                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Package size={19} /></span>
                    <span className="fc-kpi-trend">{liveDonations.length} live</span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{(platformStats.totalDonations + liveDonations.length).toLocaleString('en-IN')}</div>
                    <div className="fc-kpi-label">Total Donations</div>
                  </div>
                </article>

                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Scale size={19} /></span>
                    <span className="fc-kpi-trend">+{totalLiveWeight.toFixed(1)}kg</span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{(platformStats.totalWeight + totalLiveWeight).toLocaleString('en-IN')} kg</div>
                    <div className="fc-kpi-label">Food Rescued</div>
                  </div>
                </article>

                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Recycle size={19} /></span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{platformStats.wasteReduced}%</div>
                    <div className="fc-kpi-label">Waste Reduction Rate</div>
                  </div>
                </article>

                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><ShieldCheck size={19} /></span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{platformStats.foodSecurity}%</div>
                    <div className="fc-kpi-label">Food Security Index</div>
                  </div>
                </article>
              </section>

              <section className="fc-two-col">
                <div className="fc-panel">
                  <div className="fc-panel-header">
                    <h2 className="fc-panel-title"><BarChart3 size={16} /> Monthly Platform Growth</h2>
                  </div>
                  <div className="fc-goal-list">
                    <div>
                      <div className="fc-goal-header">
                        <span>Users This Month</span>
                        <span>+234 (75%)</span>
                      </div>
                      <div className="fc-progress-track">
                        <div className="fc-progress-fill" style={{ width: '75%' }} />
                      </div>
                    </div>
                    <div>
                      <div className="fc-goal-header">
                        <span>Donations This Month</span>
                        <span>+567 (89%)</span>
                      </div>
                      <div className="fc-progress-track">
                        <div className="fc-progress-fill" style={{ width: '89%' }} />
                      </div>
                    </div>
                    <div>
                      <div className="fc-goal-header">
                        <span>Food Rescued This Month</span>
                        <span>+2.3 tonnes (92%)</span>
                      </div>
                      <div className="fc-progress-track">
                        <div className="fc-progress-fill" style={{ width: '92%' }} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="fc-panel">
                  <div className="fc-panel-header">
                    <h2 className="fc-panel-title"><Database size={16} /> System Health</h2>
                    <span className="fc-status fc-status-available">Operational</span>
                  </div>
                  <div className="fc-recent-list">
                    <div className="fc-recent-row">
                      <span className="fc-recent-icon"><Database size={16} /></span>
                      <div className="fc-recent-body">
                        <div className="fc-recent-title">Storage Mode</div>
                        <div className="fc-recent-meta">Local real-time sync (MongoDB optional)</div>
                      </div>
                      <span className="fc-recent-qty">{storageKB} KB</span>
                    </div>
                    <div className="fc-recent-row">
                      <span className="fc-recent-icon"><Activity size={16} /></span>
                      <div className="fc-recent-body">
                        <div className="fc-recent-title">Live Feed Sync</div>
                        <div className="fc-recent-meta">Last synced at {lastRefreshed}</div>
                      </div>
                      <span className="fc-status fc-status-completed">Live</span>
                    </div>
                  </div>
                </div>
              </section>
            </>
          )}

          {/* ---------- LIVE MONITORING ---------- */}
          {activeTab === 'monitoring' && (
            <>
              <section className="fc-kpi-grid">
                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Users size={19} /></span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{liveUsers.length}</div>
                    <div className="fc-kpi-label">Registered Local Users</div>
                  </div>
                </article>
                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Package size={19} /></span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{liveDonations.length}</div>
                    <div className="fc-kpi-label">Live Donations ({liveDonations.filter((d) => d.status === 'available').length} open)</div>
                  </div>
                </article>
                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Activity size={19} /></span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{liveRequests.length}</div>
                    <div className="fc-kpi-label">Live Requests ({liveRequests.filter((r) => r.status !== 'Fulfilled' && r.status !== 'Cancelled').length} active)</div>
                  </div>
                </article>
                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Database size={19} /></span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{storageKB} KB</div>
                    <div className="fc-kpi-label">Browser Storage Used</div>
                  </div>
                </article>
              </section>

              <div className="fc-toolbar">
                <div className="fc-filter-pills" role="group" aria-label="Monitoring view">
                  {[
                    { id: 'donations', label: `Donations (${liveDonations.length})` },
                    { id: 'requests', label: `Requests (${liveRequests.length})` },
                    { id: 'users', label: `Registered Users (${liveUsers.length})` },
                    { id: 'audit', label: `Audit Log (${auditLog.length})` }
                  ].map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      className={`fc-filter-pill ${monitorView === item.id ? 'active' : ''}`}
                      onClick={() => setMonitorView(item.id)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                {monitorView !== 'audit' && (
                  <div className="fc-search">
                    <Search size={15} className="fc-search-icon" />
                    <input
                      type="text"
                      placeholder={`Filter ${monitorView}…`}
                      value={monitorSearch}
                      onChange={(e) => setMonitorSearch(e.target.value)}
                    />
                  </div>
                )}
              </div>

              <div className="fc-panel">
                {monitorView === 'donations' && (
                  filteredDonations.length === 0 ? (
                    <div className="fc-empty">
                      <span className="fc-empty-icon"><Package size={24} /></span>
                      <h3>No live donations match</h3>
                      <p>Donations posted by donors appear here in real time.</p>
                    </div>
                  ) : (
                    <div className="fc-table-wrap">
                      <table className="fc-table">
                        <thead>
                          <tr>
                            <th>Food Type</th>
                            <th>Donor</th>
                            <th>Quantity</th>
                            <th>Location</th>
                            <th>Status</th>
                            <th>Claimed By</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredDonations.map((d) => (
                            <tr key={d.id}>
                              <td><strong>{d.foodType}</strong></td>
                              <td>{d.donorName || d.donorEmail || '—'}</td>
                              <td>{d.quantity} {d.unit || 'kg'}</td>
                              <td>{d.location || '—'}</td>
                              <td>
                                <span className={`fc-status fc-status-${d.status}`}>{d.status}</span>
                              </td>
                              <td>{d.claimedBy || '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )
                )}

                {monitorView === 'requests' && (
                  filteredRequests.length === 0 ? (
                    <div className="fc-empty">
                      <span className="fc-empty-icon"><Activity size={24} /></span>
                      <h3>No live requests match</h3>
                      <p>Food requests submitted by recipient organizations appear here in real time.</p>
                    </div>
                  ) : (
                    <div className="fc-table-wrap">
                      <table className="fc-table">
                        <thead>
                          <tr>
                            <th>Food Needed</th>
                            <th>Organization</th>
                            <th>Urgency</th>
                            <th>Fulfilled</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredRequests.map((r) => {
                            const reqQty = parseFloat(r.quantity) || 0;
                            const fulQty = parseFloat(r.fulfilledQuantity) || 0;
                            const pct = reqQty > 0 ? Math.min(100, Math.round((fulQty / reqQty) * 100)) : 0;
                            return (
                              <tr key={r.id}>
                                <td><strong>{r.foodType}</strong></td>
                                <td>{r.organization || '—'}</td>
                                <td style={{ textTransform: 'capitalize' }}>{r.urgency}</td>
                                <td>{fulQty} / {reqQty} {r.unit || 'kg'} ({pct}%)</td>
                                <td>
                                  <span
                                    className={`fc-status ${
                                      r.status === 'Fulfilled'
                                        ? 'fc-status-completed'
                                        : r.status === 'Cancelled'
                                          ? 'fc-status-danger'
                                          : r.status === 'Partially Fulfilled'
                                            ? 'fc-status-claimed'
                                            : 'fc-status-available'
                                    }`}
                                  >
                                    {r.status}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )
                )}

                {monitorView === 'users' && (
                  filteredUsers.length === 0 ? (
                    <div className="fc-empty">
                      <span className="fc-empty-icon"><Users size={24} /></span>
                      <h3>No registered local accounts</h3>
                      <p>Accounts registered via the signup form appear here with their profile details.</p>
                    </div>
                  ) : (
                    <div className="fc-table-wrap">
                      <table className="fc-table">
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Organization</th>
                            <th>Phone</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredUsers.map((u) => (
                            <tr key={u.id || u.email}>
                              <td><strong>{u.name}</strong></td>
                              <td>{u.email}</td>
                              <td><span className="fc-status fc-status-available">{u.type}</span></td>
                              <td>{u.organization || '—'}</td>
                              <td>{u.phone || '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )
                )}

                {monitorView === 'audit' && (
                  <div className="fc-recent-list">
                    {auditLog.map((entry) => (
                      <div className="fc-recent-row" key={entry.id}>
                        <span className="fc-recent-icon"><Clock size={16} /></span>
                        <div className="fc-recent-body">
                          <div className="fc-recent-title">{entry.action}</div>
                          <div className="fc-recent-meta">
                            <span>by {entry.actor} · {entry.time}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* ---------- USER MANAGEMENT ---------- */}
          {activeTab === 'users' && (
            <section className="fc-two-col">
              <div className="fc-panel">
                <div className="fc-panel-header">
                  <h2 className="fc-panel-title">Pending Approvals</h2>
                  <span className="fc-status fc-status-claimed">
                    {userManagement.pendingApprovals.length} pending
                  </span>
                </div>

                {userManagement.pendingApprovals.length === 0 ? (
                  <div className="fc-empty">
                    <span className="fc-empty-icon"><CheckCircle2 size={24} /></span>
                    <h3>All caught up</h3>
                    <p>No pending organization approvals right now.</p>
                  </div>
                ) : (
                  <div className="fc-recent-list">
                    {userManagement.pendingApprovals.map((pendingUser) => (
                      <div key={pendingUser.id} className="fc-recent-row fc-row-wrap">
                        <div className="fc-recent-body">
                          <div className="fc-recent-title">{pendingUser.name}</div>
                          <div className="fc-recent-meta">
                            <span>{pendingUser.email}</span>
                            <span className="fc-status fc-status-available">{pendingUser.type}</span>
                          </div>
                          <div className="fc-donation-date" style={{ marginTop: 4 }}>
                            Requested: {pendingUser.requestDate}
                          </div>
                        </div>
                        <div className="fc-action-group">
                          <button
                            type="button"
                            className="fc-btn-sm fc-btn-approve"
                            onClick={() => handleUserApproval(pendingUser.id, true)}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className="fc-btn-sm fc-btn-reject"
                            onClick={() => handleUserApproval(pendingUser.id, false)}
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="fc-panel">
                <div className="fc-panel-header">
                  <h2 className="fc-panel-title">Recent Activity</h2>
                </div>
                <div className="fc-recent-list">
                  {userManagement.recentActivity.map((activity) => (
                    <div key={activity.id} className="fc-recent-row">
                      <span className="fc-recent-icon">
                        {activity.type === 'donation' ? (
                          <Package size={17} />
                        ) : activity.type === 'report' ? (
                          <BarChart3 size={17} />
                        ) : (
                          <CheckCircle2 size={17} />
                        )}
                      </span>
                      <div className="fc-recent-body">
                        <div className="fc-recent-title">{activity.action}</div>
                        <div className="fc-recent-meta">
                          <span>by {activity.user} · {activity.time}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* ---------- CONTENT MODERATION ---------- */}
          {activeTab === 'content' && (
            <>
              {/* Real-Time User Issue Reports */}
              <div className="fc-panel" style={{ marginBottom: '1.25rem' }}>
                <div className="fc-panel-header">
                  <h2 className="fc-panel-title">
                    <Flag size={16} /> User Issue Reports
                  </h2>
                  <span className="fc-status fc-status-claimed">
                    {openReportsCount} active
                  </span>
                </div>

                {liveReports.length === 0 ? (
                  <div className="fc-empty" style={{ padding: '2rem 1rem' }}>
                    <span className="fc-empty-icon"><CheckCircle2 size={24} /></span>
                    <h3>No issue reports yet</h3>
                    <p>Reports submitted by food donors and recipients will appear here in real time.</p>
                  </div>
                ) : (
                  <div className="fc-recent-list">
                    {liveReports.map((report) => {
                      const badgeClass =
                        report.status === 'Resolved'
                          ? 'fc-status-completed'
                          : report.status === 'In Review'
                            ? 'fc-status-claimed'
                            : report.status === 'Dismissed'
                              ? 'fc-status-danger'
                              : 'fc-status-available';
                      return (
                        <div
                          key={report.id}
                          style={{
                            background: 'var(--surface-canvas)',
                            border: '1px solid var(--border-color)',
                            borderRadius: 12,
                            padding: '1rem',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.6rem'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                            <div>
                              <strong style={{ fontSize: 14.5, color: 'var(--text-dark)' }}>
                                {report.subCategory}
                              </strong>
                              <span style={{ marginLeft: 8, fontSize: 12, color: 'var(--gray)' }}>
                                ({report.category})
                              </span>
                            </div>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                              <span className={`fc-status ${report.priority === 'high' ? 'fc-status-danger' : 'fc-status-claimed'}`}>
                                {report.priority} priority
                              </span>
                              <span className={`fc-status ${badgeClass}`}>{report.status}</span>
                              <select
                                aria-label="Update report status"
                                className="form-select"
                                value={report.status}
                                onChange={(e) => handleReportStatusChange(report.id, e.target.value)}
                                style={{ padding: '4px 8px', fontSize: 12.5, width: 'auto' }}
                              >
                                <option value="Open">Open</option>
                                <option value="In Review">In Review</option>
                                <option value="Resolved">Resolved</option>
                                <option value="Dismissed">Dismissed</option>
                              </select>
                            </div>
                          </div>

                          <div style={{ fontSize: 12.5, color: 'var(--gray)' }}>
                            Reported by <strong style={{ color: 'var(--text-dark)' }}>{report.reporterName}</strong> ({report.reporterRole}) · {report.reporterEmail}
                          </div>

                          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--dark-gray)', lineHeight: 1.5 }}>
                            {report.message}
                          </p>

                          {report.replies?.length > 0 && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                              {report.replies.map((reply) => (
                                <div
                                  key={reply.id}
                                  style={{
                                    background: 'var(--pale-green)',
                                    border: '1px solid #d5e8d0',
                                    borderRadius: 8,
                                    padding: '0.55rem 0.75rem',
                                    fontSize: 13
                                  }}
                                >
                                  <strong style={{ color: 'var(--primary-green)', fontSize: 12 }}>
                                    {reply.sender}:
                                  </strong>{' '}
                                  {reply.message}
                                </div>
                              ))}
                            </div>
                          )}

                          <div style={{ display: 'flex', gap: '0.5rem', marginTop: 4 }}>
                            <input
                              type="text"
                              className="form-input"
                              placeholder="Write a reply to notify the user live…"
                              value={reportDrafts[report.id] || ''}
                              onChange={(e) =>
                                setReportDrafts((prev) => ({ ...prev, [report.id]: e.target.value }))
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleSendReportReply(report);
                                }
                              }}
                              style={{ padding: '0.5rem 0.75rem', fontSize: 13 }}
                            />
                            <button
                              type="button"
                              className="fc-btn-sm fc-btn-approve"
                              onClick={() => handleSendReportReply(report)}
                              style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                            >
                              <Send size={13} /> Send Reply
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            <section className="fc-two-col">
              <div className="fc-panel">
                <div className="fc-panel-header">
                  <h2 className="fc-panel-title">Flagged Content</h2>
                  <span className="fc-status fc-status-claimed">
                    {contentModeration.flaggedContent.length} open
                  </span>
                </div>

                {contentModeration.flaggedContent.length === 0 ? (
                  <div className="fc-empty">
                    <span className="fc-empty-icon"><CheckCircle2 size={24} /></span>
                    <h3>Queue is clear</h3>
                    <p>No flagged content requires review.</p>
                  </div>
                ) : (
                  <div className="fc-recent-list">
                    {contentModeration.flaggedContent.map((item) => (
                      <div key={item.id} className="fc-recent-row fc-row-wrap">
                        <div className="fc-recent-body">
                          <div className="fc-recent-title">{item.title}</div>
                          <div className="fc-recent-meta">
                            <span>Type: {item.type}</span>
                            <span>By: {item.reporter}</span>
                          </div>
                          <div style={{ marginTop: 6 }}>
                            <span
                              className={`fc-status ${
                                item.severity === 'high' ? 'fc-status-danger' : 'fc-status-claimed'
                              }`}
                            >
                              {item.severity} priority
                            </span>
                          </div>
                        </div>
                        <div className="fc-action-group">
                          <button
                            type="button"
                            className="fc-btn-sm fc-btn-approve"
                            onClick={() => handleContentAction(item.id, 'Reviewed')}
                          >
                            Mark Reviewed
                          </button>
                          <button
                            type="button"
                            className="fc-btn-sm fc-btn-reject"
                            onClick={() => handleContentAction(item.id, 'Removed')}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="fc-panel">
                <div className="fc-panel-header">
                  <h2 className="fc-panel-title">System Alerts</h2>
                </div>
                <div className="fc-recent-list">
                  {contentModeration.systemAlerts.map((alert) => (
                    <div key={alert.id} className="fc-recent-row">
                      <span className="fc-recent-icon">
                        {alert.type === 'warning' ? (
                          <AlertTriangle size={17} className="notif-svg-warning" />
                        ) : (
                          <Info size={17} className="notif-svg-info" />
                        )}
                      </span>
                      <div className="fc-recent-body">
                        <div className="fc-recent-title">{alert.message}</div>
                        <div className="fc-recent-meta">
                          <span>{alert.time}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
            </>
          )}

          {/* ---------- MESSAGES ---------- */}
          {activeTab === 'messages' && (
            <section>
              {messages.length === 0 ? (
                <div className="fc-empty">
                  <span className="fc-empty-icon"><Inbox size={24} /></span>
                  <h3>No messages</h3>
                  <p>Platform messages and support requests will appear here.</p>
                </div>
              ) : (
                <div className="fc-inbox">
                  <div className="fc-inbox-list">
                    {messages.map((msg) => (
                      <button
                        type="button"
                        key={msg.id}
                        className={`fc-inbox-item ${activeMessage?.id === msg.id ? 'active' : ''}`}
                        onClick={() => {
                          setSelectedMessageId(msg.id);
                          if (!msg.read) handleMarkMessageAsRead(msg.id);
                        }}
                      >
                        <div className="fc-inbox-item-top">
                          <span className="fc-inbox-sender">
                            {!msg.read && <span className="fc-unread-dot" />}
                            {msg.from}
                          </span>
                        </div>
                        <div className="fc-inbox-subject">{msg.subject}</div>
                        <div className="fc-inbox-preview">{msg.message}</div>
                      </button>
                    ))}
                  </div>
                  {activeMessage && (
                    <div className="fc-inbox-reader">
                      <div className="fc-inbox-reader-head">
                        <div>
                          <h3>{activeMessage.subject}</h3>
                          <div className="fc-inbox-reader-meta">
                            From <strong>{activeMessage.from}</strong> · {activeMessage.timestamp}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="fc-icon-danger"
                          onClick={() => handleDeleteMessage(activeMessage.id)}
                          aria-label="Delete message"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <div className="fc-inbox-body">{activeMessage.message}</div>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {/* ---------- PROFILE ---------- */}
          {activeTab === 'profile' && (
            <ProfileSection user={user} onUpdateUser={onUpdateUser} />
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
