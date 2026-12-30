import React, { useState, useEffect, useMemo } from 'react';
import {
  Sprout,
  BarChart3,
  FileText,
  Target,
  MessageSquare,
  Recycle,
  TrendingUp,
  Scale,
  Users,
  Utensils,
  Award,
  Truck,
  Leaf,
  LogOut,
  Menu,
  X,
  Trash2,
  Inbox,
  CheckCircle2,
  Clock,
  User
} from 'lucide-react';
import NotificationBell from './NotificationBell.jsx';
import ProfileSection from './ProfileSection.jsx';
import './Dashboard.css';
import './AppShell.css';

const TIMELINE_DATA = {
  week: {
    wasteMetrics: {
      totalWastePrevented: 2850,
      wasteReductionRate: 18.2,
      averageWastePerDonation: 7.8,
      environmentalImpact: 9.5
    },
    foodSecurityMetrics: {
      peopleFed: 2340,
      mealsProvided: 9120,
      nutritionScore: 85.3,
      distributionEfficiency: 91.8
    },
    trends: {
      wasteReduction: [
        { period: 'Mon', value: 16.5 },
        { period: 'Tue', value: 17.2 },
        { period: 'Wed', value: 18.1 },
        { period: 'Thu', value: 18.8 },
        { period: 'Fri', value: 19.2 },
        { period: 'Sat', value: 17.9 },
        { period: 'Sun', value: 16.8 }
      ],
      donations: [
        { period: 'Mon', donations: 45, weight: 320 },
        { period: 'Tue', donations: 52, weight: 380 },
        { period: 'Wed', donations: 58, weight: 425 },
        { period: 'Thu', donations: 62, weight: 450 },
        { period: 'Fri', donations: 68, weight: 495 },
        { period: 'Sat', donations: 55, weight: 410 },
        { period: 'Sun', donations: 48, weight: 370 }
      ]
    }
  },
  month: {
    wasteMetrics: {
      totalWastePrevented: 12580,
      wasteReductionRate: 23.5,
      averageWastePerDonation: 8.7,
      environmentalImpact: 41.9
    },
    foodSecurityMetrics: {
      peopleFed: 10340,
      mealsProvided: 40280,
      nutritionScore: 87.5,
      distributionEfficiency: 94.2
    },
    trends: {
      wasteReduction: [
        { period: 'Wk 1', value: 21.2 },
        { period: 'Wk 2', value: 22.5 },
        { period: 'Wk 3', value: 23.8 },
        { period: 'Wk 4', value: 25.1 }
      ],
      donations: [
        { period: 'Wk 1', donations: 420, weight: 2980 },
        { period: 'Wk 2', donations: 445, weight: 3150 },
        { period: 'Wk 3', donations: 468, weight: 3320 },
        { period: 'Wk 4', donations: 507, weight: 3130 }
      ]
    }
  },
  quarter: {
    wasteMetrics: {
      totalWastePrevented: 38640,
      wasteReductionRate: 21.8,
      averageWastePerDonation: 8.5,
      environmentalImpact: 128.7
    },
    foodSecurityMetrics: {
      peopleFed: 31680,
      mealsProvided: 123520,
      nutritionScore: 86.8,
      distributionEfficiency: 93.5
    },
    trends: {
      wasteReduction: [
        { period: 'Sep', value: 19.5 },
        { period: 'Oct', value: 21.3 },
        { period: 'Nov', value: 23.5 },
        { period: 'Dec', value: 22.9 }
      ],
      donations: [
        { period: 'Sep', donations: 1520, weight: 10480 },
        { period: 'Oct', donations: 1680, weight: 11250 },
        { period: 'Nov', donations: 1840, weight: 12580 },
        { period: 'Dec', donations: 1500, weight: 4330 }
      ]
    }
  },
  year: {
    wasteMetrics: {
      totalWastePrevented: 156720,
      wasteReductionRate: 24.7,
      averageWastePerDonation: 9.2,
      environmentalImpact: 522.4
    },
    foodSecurityMetrics: {
      peopleFed: 128940,
      mealsProvided: 502560,
      nutritionScore: 88.2,
      distributionEfficiency: 95.1
    },
    trends: {
      wasteReduction: [
        { period: 'Jan', value: 22.1 },
        { period: 'Feb', value: 21.8 },
        { period: 'Mar', value: 23.2 },
        { period: 'Apr', value: 24.5 },
        { period: 'May', value: 25.8 },
        { period: 'Jun', value: 26.2 },
        { period: 'Jul', value: 24.9 },
        { period: 'Aug', value: 25.3 },
        { period: 'Sep', value: 24.1 },
        { period: 'Oct', value: 23.7 },
        { period: 'Nov', value: 25.4 },
        { period: 'Dec', value: 24.2 }
      ],
      donations: [
        { period: 'Jan', donations: 1350, weight: 9240 },
        { period: 'Feb', donations: 1280, weight: 8890 },
        { period: 'Mar', donations: 1420, weight: 9780 },
        { period: 'Apr', donations: 1540, weight: 10650 },
        { period: 'May', donations: 1680, weight: 11580 },
        { period: 'Jun', donations: 1750, weight: 12090 },
        { period: 'Jul', donations: 1640, weight: 11320 },
        { period: 'Aug', donations: 1590, weight: 10980 },
        { period: 'Sep', donations: 1520, weight: 10480 },
        { period: 'Oct', donations: 1680, weight: 11250 },
        { period: 'Nov', donations: 1840, weight: 12580 },
        { period: 'Dec', donations: 1430, weight: 9880 }
      ]
    }
  }
};

const TAB_META = {
  analytics: { title: 'Analytics', subtitle: 'Waste reduction and food security performance trends' },
  reports: { title: 'Reports', subtitle: 'Generated assessments and reports in progress' },
  recommendations: { title: 'Recommendations', subtitle: 'Actionable opportunities to improve rescue efficiency' },
  messages: { title: 'Messages', subtitle: 'Requests from platform admins and operations teams' },
  profile: { title: 'Profile', subtitle: 'View and update your analyst account details' }
};

const EMPTY_TIMELINE_DATA = {
  wasteMetrics: {
    totalWastePrevented: 0,
    wasteReductionRate: 0,
    averageWastePerDonation: 0,
    environmentalImpact: 0
  },
  foodSecurityMetrics: {
    peopleFed: 0,
    mealsProvided: 0,
    nutritionScore: 0,
    distributionEfficiency: 0
  },
  trends: {
    wasteReduction: [
      { period: 'Wk 1', value: 0 },
      { period: 'Wk 2', value: 0 },
      { period: 'Wk 3', value: 0 },
      { period: 'Wk 4', value: 0 }
    ],
    donations: [
      { period: 'Wk 1', donations: 0, weight: 0 },
      { period: 'Wk 2', donations: 0, weight: 0 },
      { period: 'Wk 3', donations: 0, weight: 0 },
      { period: 'Wk 4', donations: 0, weight: 0 }
    ]
  }
};

const DataAnalystDashboard = ({ user, onLogout, onUpdateUser }) => {
  const isFreshUser = Boolean(user?.isNewUser);
  const [activeTab, setActiveTab] = useState('analytics');
  const [timeRange, setTimeRange] = useState('month');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [analyticsData, setAnalyticsData] = useState(
    isFreshUser ? EMPTY_TIMELINE_DATA : TIMELINE_DATA.month
  );

  useEffect(() => {
    setAnalyticsData(isFreshUser ? EMPTY_TIMELINE_DATA : TIMELINE_DATA[timeRange]);
  }, [timeRange, isFreshUser]);

  const [notifications, setNotifications] = useState(
    isFreshUser
      ? []
      : [
          {
            id: 1,
            title: 'Report Ready',
            message: 'New data analysis report ready for review',
            timestamp: new Date().toISOString(),
            type: 'info',
            read: false
          },
          {
            id: 2,
            title: 'Insights Updated',
            message: 'Monthly insights generated successfully',
            timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
            type: 'success',
            read: false
          }
        ]
  );

  const [messages, setMessages] = useState(
    isFreshUser
      ? []
      : [
          {
            id: 1,
            from: 'Admin',
            subject: 'Q4 Report Request',
            message: 'Please prepare the quarterly analysis report by end of month.',
            timestamp: new Date().toLocaleString('en-IN'),
            read: false
          },
          {
            id: 2,
            from: 'Platform Manager',
            subject: 'Data Verification',
            message: "Can you verify the accuracy of last month's waste metrics?",
            timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toLocaleString('en-IN'),
            read: false
          }
        ]
  );
  const [selectedMessageId, setSelectedMessageId] = useState(isFreshUser ? null : 1);

  const [reports] = useState(
    isFreshUser
      ? { generated: [], pending: [] }
      : {
          generated: [
            {
              id: 1,
              title: 'Monthly Waste Reduction Analysis',
              type: 'monthly',
              date: '2024-11-01',
              status: 'completed',
              insights: 'Waste reduction increased by 15% compared to last month'
            },
            {
              id: 2,
              title: 'Food Security Impact Assessment',
              type: 'impact',
              date: '2024-10-28',
              status: 'completed',
              insights: 'Platform helped feed 12,450 people this month'
            },
            {
              id: 3,
              title: 'Donor Behavior Patterns',
              type: 'behavioral',
              date: '2024-10-25',
              status: 'completed',
              insights: 'Peak donation times: 2–4 PM and 8–10 PM on weekdays'
            }
          ],
          pending: [
            {
              id: 4,
              title: 'Quarterly Efficiency Report',
              type: 'quarterly',
              estimatedCompletion: '2024-12-05',
              progress: 75
            }
          ]
        }
  );

  const [recommendations, setRecommendations] = useState([
    {
      id: 1,
      title: 'Improve Distribution Timing',
      description: 'Analysis shows 23% faster distribution when pickups are scheduled between 2–4 PM.',
      priority: 'high',
      impact: 'Reduce food spoilage by ~8%',
      applied: false
    },
    {
      id: 2,
      title: 'Target New Donor Categories',
      description: 'Cafeterias and catering services show high waste potential but low platform adoption.',
      priority: 'medium',
      impact: 'Potential 35% increase in food rescue',
      applied: false
    },
    {
      id: 3,
      title: 'Route Optimization',
      description: 'Implementing route optimization could reduce transportation costs by 18%.',
      priority: 'medium',
      impact: 'Lower operational costs, faster delivery',
      applied: false
    }
  ]);

  const unreadMessagesCount = useMemo(
    () => messages.filter((m) => !m.read).length,
    [messages]
  );

  const activeMessage = useMemo(
    () => messages.find((m) => m.id === selectedMessageId) || messages[0] || null,
    [messages, selectedMessageId]
  );

  const handleSelectTab = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  const handleMarkNotificationAsRead = (id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const handleClearAllNotifications = () => setNotifications([]);

  const handleMarkMessageAsRead = (id) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, read: true } : m)));
  };

  const handleDeleteMessage = (id) => {
    setMessages((prev) => {
      const next = prev.filter((m) => m.id !== id);
      if (selectedMessageId === id) setSelectedMessageId(next[0]?.id || null);
      return next;
    });
  };

  const handleToggleRecommendation = (id) => {
    setRecommendations((prev) =>
      prev.map((rec) => (rec.id === id ? { ...rec, applied: !rec.applied } : rec))
    );
  };

  const maxWasteVal = Math.max(...analyticsData.trends.wasteReduction.map((t) => t.value), 1);
  const maxDonationVal = Math.max(...analyticsData.trends.donations.map((t) => t.donations), 1);

  const initials = (user.name || 'DA')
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
              <span className="fc-role-pill">Data Analyst</span>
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

        <nav className="fc-sidebar-nav" aria-label="Analyst navigation">
          <div className="fc-nav-label">Insights</div>
          <button
            type="button"
            className={`fc-nav-item ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => handleSelectTab('analytics')}
          >
            <BarChart3 size={18} />
            <span>Analytics</span>
          </button>
          <button
            type="button"
            className={`fc-nav-item ${activeTab === 'reports' ? 'active' : ''}`}
            onClick={() => handleSelectTab('reports')}
          >
            <FileText size={18} />
            <span>Reports</span>
          </button>
          <button
            type="button"
            className={`fc-nav-item ${activeTab === 'recommendations' ? 'active' : ''}`}
            onClick={() => handleSelectTab('recommendations')}
          >
            <Target size={18} />
            <span>Recommendations</span>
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
          {/* ---------- ANALYTICS ---------- */}
          {activeTab === 'analytics' && (
            <>
              <div className="fc-toolbar">
                <div className="fc-filter-pills" role="group" aria-label="Time range">
                  {['week', 'month', 'quarter', 'year'].map((range) => (
                    <button
                      type="button"
                      key={range}
                      className={`fc-filter-pill ${timeRange === range ? 'active' : ''}`}
                      onClick={() => setTimeRange(range)}
                    >
                      This {range.charAt(0).toUpperCase() + range.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <section className="fc-kpi-grid">
                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Recycle size={19} /></span>
                    <span className="fc-kpi-trend">Waste</span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">
                      {analyticsData.wasteMetrics.totalWastePrevented.toLocaleString('en-IN')} kg
                    </div>
                    <div className="fc-kpi-label">Waste Prevented</div>
                  </div>
                </article>

                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><TrendingUp size={19} /></span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{analyticsData.wasteMetrics.wasteReductionRate}%</div>
                    <div className="fc-kpi-label">Waste Reduction Rate</div>
                  </div>
                </article>

                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Scale size={19} /></span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{analyticsData.wasteMetrics.averageWastePerDonation} kg</div>
                    <div className="fc-kpi-label">Avg per Donation</div>
                  </div>
                </article>

                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Leaf size={19} /></span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{analyticsData.wasteMetrics.environmentalImpact} t</div>
                    <div className="fc-kpi-label">CO₂ Equivalent Saved</div>
                  </div>
                </article>

                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Users size={19} /></span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">
                      {analyticsData.foodSecurityMetrics.peopleFed.toLocaleString('en-IN')}
                    </div>
                    <div className="fc-kpi-label">People Fed</div>
                  </div>
                </article>

                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Utensils size={19} /></span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">
                      {analyticsData.foodSecurityMetrics.mealsProvided.toLocaleString('en-IN')}
                    </div>
                    <div className="fc-kpi-label">Meals Provided</div>
                  </div>
                </article>

                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Award size={19} /></span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{analyticsData.foodSecurityMetrics.nutritionScore}</div>
                    <div className="fc-kpi-label">Nutrition Score</div>
                  </div>
                </article>

                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Truck size={19} /></span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{analyticsData.foodSecurityMetrics.distributionEfficiency}%</div>
                    <div className="fc-kpi-label">Distribution Efficiency</div>
                  </div>
                </article>
              </section>

              <section className="fc-two-col">
                <div className="fc-panel">
                  <div className="fc-panel-header">
                    <h2 className="fc-panel-title">Waste Reduction Trend (%)</h2>
                  </div>
                  <div className="fc-bar-chart">
                    {analyticsData.trends.wasteReduction.map((point) => (
                      <div className="fc-bar-col" key={point.period}>
                        <span className="fc-bar-value">{point.value}%</span>
                        <div
                          className="fc-bar-fill"
                          style={{ height: `${Math.max(12, (point.value / maxWasteVal) * 100)}%` }}
                        />
                        <span className="fc-bar-label">{point.period}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="fc-panel">
                  <div className="fc-panel-header">
                    <h2 className="fc-panel-title">Donation Volume</h2>
                  </div>
                  <div className="fc-bar-chart">
                    {analyticsData.trends.donations.map((point) => (
                      <div className="fc-bar-col" key={point.period}>
                        <span className="fc-bar-value">{point.donations}</span>
                        <div
                          className="fc-bar-fill"
                          style={{ height: `${Math.max(12, (point.donations / maxDonationVal) * 100)}%` }}
                        />
                        <span className="fc-bar-label">{point.period}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </>
          )}

          {/* ---------- REPORTS ---------- */}
          {activeTab === 'reports' && (
            <section className="fc-two-col">
              <div className="fc-panel">
                <div className="fc-panel-header">
                  <h2 className="fc-panel-title"><CheckCircle2 size={16} /> Generated Reports</h2>
                </div>
                <div className="fc-recent-list">
                  {reports.generated.length === 0 ? (
                    <div className="fc-empty">
                      <span className="fc-empty-icon"><FileText size={24} /></span>
                      <h3>No generated reports yet</h3>
                      <p>Completed reports will appear here as data is collected.</p>
                    </div>
                  ) : (
                    reports.generated.map((report) => (
                      <div key={report.id} className="fc-recent-row fc-row-wrap">
                        <span className="fc-recent-icon"><FileText size={17} /></span>
                        <div className="fc-recent-body">
                          <div className="fc-recent-title">{report.title}</div>
                          <div className="fc-recent-meta">
                            <span>{report.insights}</span>
                          </div>
                          <div className="fc-donation-date" style={{ marginTop: 4 }}>
                            {report.type} · {report.date}
                          </div>
                        </div>
                        <span className="fc-status fc-status-completed">{report.status}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="fc-panel">
                <div className="fc-panel-header">
                  <h2 className="fc-panel-title"><Clock size={16} /> In Progress</h2>
                </div>
                <div className="fc-goal-list">
                  {reports.pending.length === 0 ? (
                    <div className="fc-empty">
                      <span className="fc-empty-icon"><Clock size={24} /></span>
                      <h3>Nothing in progress</h3>
                      <p>Scheduled and active reports will show progress here.</p>
                    </div>
                  ) : (
                    reports.pending.map((report) => (
                      <div key={report.id} className="fc-tip-card">
                        <div className="fc-panel-header" style={{ marginBottom: 4 }}>
                          <h4 style={{ margin: 0 }}>{report.title}</h4>
                          <span className="fc-status fc-status-claimed">{report.progress}%</span>
                        </div>
                        <p>Estimated completion: {report.estimatedCompletion}</p>
                        <div className="fc-progress-track">
                          <div className="fc-progress-fill" style={{ width: `${report.progress}%` }} />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>
          )}

          {/* ---------- RECOMMENDATIONS ---------- */}
          {activeTab === 'recommendations' && (
            <section className="fc-cards-grid">
              {recommendations.map((rec) => (
                <article key={rec.id} className="fc-donation-card">
                  <div className="fc-donation-head">
                    <h3 className="fc-donation-title">{rec.title}</h3>
                    <span
                      className={`fc-status ${
                        rec.priority === 'high' ? 'fc-status-danger' : 'fc-status-claimed'
                      }`}
                    >
                      {rec.priority}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: 13.5, color: 'var(--dark-gray)', lineHeight: 1.55 }}>
                    {rec.description}
                  </p>
                  <div className="fc-score-banner" style={{ marginBottom: 0 }}>
                    <div>
                      <div className="fc-score-label">Expected Impact</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-dark)' }}>
                        {rec.impact}
                      </div>
                    </div>
                  </div>
                  <div className="fc-donation-foot">
                    <span className="fc-donation-date">
                      {rec.applied ? 'Marked for rollout' : 'Pending action'}
                    </span>
                    <button
                      type="button"
                      className={`fc-btn-sm ${rec.applied ? 'fc-btn-neutral' : 'fc-btn-approve'}`}
                      onClick={() => handleToggleRecommendation(rec.id)}
                    >
                      {rec.applied ? 'Undo' : 'Implement'}
                    </button>
                  </div>
                </article>
              ))}
            </section>
          )}

          {/* ---------- MESSAGES ---------- */}
          {activeTab === 'messages' && (
            <section>
              {messages.length === 0 ? (
                <div className="fc-empty">
                  <span className="fc-empty-icon"><Inbox size={24} /></span>
                  <h3>No messages</h3>
                  <p>Requests and verification threads will appear here.</p>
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

export default DataAnalystDashboard;
