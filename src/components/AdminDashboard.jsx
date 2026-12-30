import React, { useState, useMemo } from 'react';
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
  User
} from 'lucide-react';
import NotificationBell from './NotificationBell.jsx';
import ProfileSection from './ProfileSection.jsx';
import './Dashboard.css';
import './AppShell.css';

const TAB_META = {
  overview: { title: 'Platform Overview', subtitle: 'Real-time health, users, and food rescue metrics' },
  users: { title: 'User Management', subtitle: 'Review organization approvals and recent activity' },
  content: { title: 'Content Moderation', subtitle: 'Inspect flagged items and system alerts' },
  messages: { title: 'Messages', subtitle: 'Platform announcements and support threads' },
  profile: { title: 'Profile', subtitle: 'View and update your administrator account details' }
};

const AdminDashboard = ({ user, onLogout, onUpdateUser }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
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
      message: 'New analytics and demo mode workflows have been deployed across all 4 roles.',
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
  };

  const handleContentAction = (contentId) => {
    setContentModeration((prev) => ({
      ...prev,
      flaggedContent: prev.flaggedContent.filter((item) => item.id !== contentId)
    }));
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
  };

  const handleMarkNotificationAsRead = (notificationId) => {
    setNotifications((prev) =>
      prev.map((notif) => (notif.id === notificationId ? { ...notif, read: true } : notif))
    );
  };

  const handleClearAllNotifications = () => {
    setNotifications([]);
  };

  const handleSelectTab = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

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
            {contentModeration.flaggedContent.length > 0 && (
              <span className="fc-nav-badge">{contentModeration.flaggedContent.length}</span>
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
                    <span className="fc-kpi-trend">+234</span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{platformStats.totalUsers.toLocaleString('en-IN')}</div>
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
                    <span className="fc-kpi-trend">+567</span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{platformStats.totalDonations.toLocaleString('en-IN')}</div>
                    <div className="fc-kpi-label">Total Donations</div>
                  </div>
                </article>

                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Scale size={19} /></span>
                    <span className="fc-kpi-trend">+2.3t</span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{platformStats.totalWeight.toLocaleString('en-IN')} kg</div>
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

              <section className="fc-panel">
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
              </section>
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
                            onClick={() => handleContentAction(item.id)}
                          >
                            Mark Reviewed
                          </button>
                          <button
                            type="button"
                            className="fc-btn-sm fc-btn-reject"
                            onClick={() => handleContentAction(item.id)}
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
