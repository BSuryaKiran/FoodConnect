import React, { useState, useEffect, useMemo } from 'react';
import {
  Sprout,
  LayoutDashboard,
  Package,
  Leaf,
  MessageSquare,
  Scale,
  Users,
  Recycle,
  Award,
  Droplets,
  Plus,
  Target,
  LogOut,
  Menu,
  X,
  Calendar,
  MapPin,
  FileText,
  Trash2,
  Search,
  Clock,
  BarChart3,
  Handshake,
  ArrowRight,
  Inbox,
  User
} from 'lucide-react';
import './Dashboard.css';
import './AppShell.css';
import NotificationBell from './NotificationBell.jsx';
import MessageCenter from './MessageCenter.jsx';
import ProfileSection from './ProfileSection.jsx';
import {
  getDefaultDonations,
  getDefaultDonorNotifications,
  getDefaultDonorMessages
} from '../utils/defaultData.js';

const TAB_META = {
  dashboard: { title: 'Overview', subtitle: 'Your food rescue activity at a glance' },
  donations: { title: 'My Donations', subtitle: 'Manage, search, and track surplus listings' },
  impact: { title: 'Impact Tracking', subtitle: 'Environmental savings and monthly goals' },
  messages: { title: 'Messages', subtitle: 'Updates from recipients and the platform team' },
  profile: { title: 'Profile', subtitle: 'View and update your account details' }
};

const DonorDashboard = ({ user, onLogout, onUpdateUser }) => {
  const [donations, setDonations] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedMessageId, setSelectedMessageId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({
    totalDonations: 0,
    totalWeight: 0,
    peopleHelped: 0,
    co2Saved: 0,
    wasteReduced: 0,
    impactScore: 0
  });
  const [formData, setFormData] = useState({
    foodType: '',
    quantity: '',
    unit: 'kg',
    expiryDate: '',
    location: '',
    description: ''
  });
  const [errors, setErrors] = useState({});

  const userKey = user.email || user.id;

  const calculateStats = (donationsList) => {
    const totalWeight = donationsList.reduce((sum, d) => {
      const weight = d.unit === 'kg' ? parseFloat(d.quantity) : parseFloat(d.quantity) / 1000;
      return sum + (Number.isFinite(weight) ? weight : 0);
    }, 0);

    const wasteReduced = totalWeight * 0.85;
    const impactScore = Math.min(100, (totalWeight / 100) * 100);

    setStats({
      totalDonations: donationsList.length,
      totalWeight: totalWeight.toFixed(1),
      peopleHelped: Math.floor(totalWeight * 4),
      co2Saved: (totalWeight * 2.5).toFixed(1),
      wasteReduced: wasteReduced.toFixed(1),
      impactScore: impactScore.toFixed(0)
    });
  };

  useEffect(() => {
    const storedDonations = localStorage.getItem(`donations_${userKey}`);
    if (storedDonations) {
      try {
        const parsed = JSON.parse(storedDonations);
        setDonations(parsed);
        calculateStats(parsed);
      } catch (error) {
        console.error('Error loading donations:', error);
      }
    } else {
      const defaultDonations = getDefaultDonations(userKey);
      setDonations(defaultDonations);
      calculateStats(defaultDonations);
      localStorage.setItem(`donations_${userKey}`, JSON.stringify(defaultDonations));
    }

    const storedNotifications = localStorage.getItem(`notifications_${userKey}`);
    if (storedNotifications) {
      try {
        setNotifications(JSON.parse(storedNotifications));
      } catch (error) {
        console.error('Error loading notifications:', error);
      }
    } else {
      const defaultNotifications = getDefaultDonorNotifications();
      setNotifications(defaultNotifications);
      localStorage.setItem(`notifications_${userKey}`, JSON.stringify(defaultNotifications));
    }

    const storedMessages = localStorage.getItem(`messages_${userKey}`);
    if (storedMessages) {
      try {
        const parsed = JSON.parse(storedMessages);
        setMessages(parsed);
        if (parsed.length > 0) setSelectedMessageId(parsed[0].id);
      } catch (error) {
        console.error('Error loading messages:', error);
      }
    } else {
      const defaultMessages = getDefaultDonorMessages();
      setMessages(defaultMessages);
      if (defaultMessages.length > 0) setSelectedMessageId(defaultMessages[0].id);
      localStorage.setItem(`messages_${userKey}`, JSON.stringify(defaultMessages));
    }
  }, [userKey]);

  const unreadMessagesCount = useMemo(
    () => messages.filter((m) => !m.read).length,
    [messages]
  );

  const filteredDonations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return donations.filter((d) => {
      const matchesStatus = statusFilter === 'all' || d.status === statusFilter;
      const matchesQuery =
        !query ||
        d.foodType.toLowerCase().includes(query) ||
        d.location.toLowerCase().includes(query) ||
        (d.description || '').toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [donations, searchQuery, statusFilter]);

  const activeMessage = useMemo(
    () => messages.find((m) => m.id === selectedMessageId) || messages[0] || null,
    [messages, selectedMessageId]
  );

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.foodType.trim()) newErrors.foodType = 'Food type is required';
    if (!formData.quantity || parseFloat(formData.quantity) <= 0) {
      newErrors.quantity = 'Please enter a valid quantity';
    }
    if (!formData.expiryDate) {
      newErrors.expiryDate = 'Expiry date is required';
    } else {
      const expiryDate = new Date(formData.expiryDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (expiryDate < today) {
        newErrors.expiryDate = 'Expiry date cannot be in the past';
      }
    }
    if (!formData.location.trim()) newErrors.location = 'Location is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const newDonation = {
      id: Date.now(),
      ...formData,
      status: 'available',
      createdAt: new Date().toISOString(),
      donorName: user.name
    };

    const updatedDonations = [newDonation, ...donations];
    setDonations(updatedDonations);
    localStorage.setItem(`donations_${userKey}`, JSON.stringify(updatedDonations));
    calculateStats(updatedDonations);

    setFormData({
      foodType: '',
      quantity: '',
      unit: 'kg',
      expiryDate: '',
      location: '',
      description: ''
    });
    setShowModal(false);
    setActiveTab('donations');
  };

  const confirmDeleteDonation = () => {
    if (deleteTargetId === null) return;
    const updatedDonations = donations.filter((d) => d.id !== deleteTargetId);
    setDonations(updatedDonations);
    localStorage.setItem(`donations_${userKey}`, JSON.stringify(updatedDonations));
    calculateStats(updatedDonations);
    setDeleteTargetId(null);
  };

  const handleMarkNotificationAsRead = (id) => {
    const updated = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    setNotifications(updated);
    localStorage.setItem(`notifications_${userKey}`, JSON.stringify(updated));
  };

  const handleClearAllNotifications = () => {
    setNotifications([]);
    localStorage.setItem(`notifications_${userKey}`, JSON.stringify([]));
  };

  const handleMarkMessageAsRead = (id) => {
    const updated = messages.map((m) => (m.id === id ? { ...m, read: true } : m));
    setMessages(updated);
    localStorage.setItem(`messages_${userKey}`, JSON.stringify(updated));
  };

  const handleDeleteMessage = (id) => {
    const updated = messages.filter((m) => m.id !== id);
    setMessages(updated);
    localStorage.setItem(`messages_${userKey}`, JSON.stringify(updated));
    if (selectedMessageId === id) {
      setSelectedMessageId(updated[0]?.id || null);
    }
  };

  const handleSelectTab = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const initials = (user.name || 'FD')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const numericScore = Number(stats.impactScore) || 0;
  const impactLevel = numericScore > 80 ? 'Champion' : numericScore > 50 ? 'Hero' : 'Helper';
  const weightGoalPct = Math.min(100, (parseFloat(stats.totalWeight) / 50) * 100);
  const countGoalPct = Math.min(100, (stats.totalDonations / 10) * 100);
  const currentMeta = TAB_META[activeTab];

  return (
    <div className="fc-shell">
      {sidebarOpen && (
        <div
          className="fc-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Navigation */}
      <aside className={`fc-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="fc-sidebar-header">
          <div className="fc-brand">
            <span className="fc-brand-badge" aria-hidden="true">
              <Sprout size={18} strokeWidth={2.2} />
            </span>
            <div>
              <div className="fc-brand-name">FoodConnect</div>
              <span className="fc-role-pill">Food Donor</span>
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

        <nav className="fc-sidebar-nav" aria-label="Donor navigation">
          <div className="fc-nav-label">Menu</div>
          <button
            type="button"
            className={`fc-nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => handleSelectTab('dashboard')}
          >
            <LayoutDashboard size={18} />
            <span>Overview</span>
          </button>
          <button
            type="button"
            className={`fc-nav-item ${activeTab === 'donations' ? 'active' : ''}`}
            onClick={() => handleSelectTab('donations')}
          >
            <Package size={18} />
            <span>My Donations</span>
          </button>
          <button
            type="button"
            className={`fc-nav-item ${activeTab === 'impact' ? 'active' : ''}`}
            onClick={() => handleSelectTab('impact')}
          >
            <Leaf size={18} />
            <span>Impact Tracking</span>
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

      {/* Main Content Area */}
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
            <MessageCenter
              messages={messages}
              onMarkAsRead={handleMarkMessageAsRead}
              onDeleteMessage={handleDeleteMessage}
            />
            <button
              type="button"
              className="fc-cta-btn"
              onClick={() => setShowModal(true)}
            >
              <Plus size={16} strokeWidth={2.4} />
              <span className="fc-cta-label">New Donation</span>
            </button>
          </div>
        </header>

        <main className="fc-content" key={activeTab}>
          {/* ---------- OVERVIEW TAB ---------- */}
          {activeTab === 'dashboard' && (
            <>
              <section className="fc-kpi-grid">
                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Package size={19} /></span>
                    <span className="fc-kpi-trend">Active</span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{stats.totalDonations}</div>
                    <div className="fc-kpi-label">Total Donations</div>
                  </div>
                </article>

                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Scale size={19} /></span>
                    <span className="fc-kpi-trend">+8.5%</span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{stats.totalWeight} kg</div>
                    <div className="fc-kpi-label">Food Donated</div>
                  </div>
                </article>

                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Users size={19} /></span>
                    <span className="fc-kpi-trend">+15%</span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{stats.peopleHelped}</div>
                    <div className="fc-kpi-label">People Helped</div>
                  </div>
                </article>

                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Sprout size={19} /></span>
                    <span className="fc-kpi-trend">CO₂</span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{stats.co2Saved} kg</div>
                    <div className="fc-kpi-label">Emissions Saved</div>
                  </div>
                </article>
              </section>

              <section className="fc-two-col">
                <div className="fc-panel">
                  <div className="fc-panel-header">
                    <h2 className="fc-panel-title">Recent Donations</h2>
                    <button
                      type="button"
                      className="fc-link-btn"
                      onClick={() => handleSelectTab('donations')}
                    >
                      View all <ArrowRight size={14} />
                    </button>
                  </div>

                  {donations.length === 0 ? (
                    <div className="fc-empty">
                      <span className="fc-empty-icon"><Package size={24} /></span>
                      <h3>No donations yet</h3>
                      <p>Post your first surplus batch to start tracking impact.</p>
                      <button type="button" className="fc-cta-btn" onClick={() => setShowModal(true)}>
                        <Plus size={15} /> Add Donation
                      </button>
                    </div>
                  ) : (
                    <div className="fc-recent-list">
                      {donations.slice(0, 4).map((donation) => (
                        <div className="fc-recent-row" key={donation.id}>
                          <span className="fc-recent-icon"><Package size={17} /></span>
                          <div className="fc-recent-body">
                            <div className="fc-recent-title">{donation.foodType}</div>
                            <div className="fc-recent-meta">
                              <span><MapPin size={12} /> {donation.location}</span>
                              <span><Calendar size={12} /> {formatDate(donation.expiryDate)}</span>
                            </div>
                          </div>
                          <span className="fc-recent-qty">
                            {donation.quantity} {donation.unit}
                          </span>
                          <span className={`fc-status fc-status-${donation.status}`}>
                            {donation.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="fc-panel">
                  <div className="fc-panel-header">
                    <h2 className="fc-panel-title">
                      <Target size={16} /> Monthly Goals
                    </h2>
                    <button
                      type="button"
                      className="fc-link-btn"
                      onClick={() => handleSelectTab('impact')}
                    >
                      Details <ArrowRight size={14} />
                    </button>
                  </div>

                  <div className="fc-score-banner">
                    <div>
                      <div className="fc-score-label">Impact Status</div>
                      <div className="fc-score-level">{impactLevel}</div>
                    </div>
                    <div className="fc-score-num">{stats.impactScore}/100</div>
                  </div>

                  <div className="fc-goal-list">
                    <div>
                      <div className="fc-goal-header">
                        <span>Donation Weight Target</span>
                        <span>{stats.totalWeight} / 50 kg</span>
                      </div>
                      <div className="fc-progress-track">
                        <div className="fc-progress-fill" style={{ width: `${weightGoalPct}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="fc-goal-header">
                        <span>Monthly Donations</span>
                        <span>{stats.totalDonations} / 10</span>
                      </div>
                      <div className="fc-progress-track">
                        <div className="fc-progress-fill" style={{ width: `${countGoalPct}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="fc-goal-header">
                        <span>Waste Prevented</span>
                        <span>{stats.wasteReduced} kg</span>
                      </div>
                      <div className="fc-progress-track">
                        <div className="fc-progress-fill" style={{ width: `${Math.min(100, (parseFloat(stats.wasteReduced) / 50) * 100)}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </>
          )}

          {/* ---------- DONATIONS TAB ---------- */}
          {activeTab === 'donations' && (
            <section>
              <div className="fc-toolbar">
                <div className="fc-search">
                  <Search size={16} className="fc-search-icon" />
                  <input
                    type="text"
                    placeholder="Search food type or location…"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    aria-label="Search donations"
                  />
                </div>
                <div className="fc-filter-pills" role="group" aria-label="Filter by status">
                  {['all', 'available', 'claimed', 'completed'].map((status) => (
                    <button
                      type="button"
                      key={status}
                      className={`fc-filter-pill ${statusFilter === status ? 'active' : ''}`}
                      onClick={() => setStatusFilter(status)}
                    >
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {filteredDonations.length === 0 ? (
                <div className="fc-empty">
                  <span className="fc-empty-icon"><Inbox size={24} /></span>
                  <h3>{donations.length === 0 ? 'No donations yet' : 'No matching donations'}</h3>
                  <p>
                    {donations.length === 0
                      ? 'Start making a difference by adding your first food donation.'
                      : 'Try adjusting your search query or status filter.'}
                  </p>
                  {donations.length === 0 && (
                    <button type="button" className="fc-cta-btn" onClick={() => setShowModal(true)}>
                      <Plus size={15} /> Add Donation
                    </button>
                  )}
                </div>
              ) : (
                <div className="fc-cards-grid">
                  {filteredDonations.map((donation) => (
                    <article key={donation.id} className="fc-donation-card">
                      <div className="fc-donation-head">
                        <h3 className="fc-donation-title">{donation.foodType}</h3>
                        <span className={`fc-status fc-status-${donation.status}`}>
                          {donation.status}
                        </span>
                      </div>

                      <div className="fc-donation-details">
                        <div className="fc-detail-row">
                          <Scale size={15} />
                          <span><strong>{donation.quantity} {donation.unit}</strong></span>
                        </div>
                        <div className="fc-detail-row">
                          <Calendar size={15} />
                          <span>Expires: {formatDate(donation.expiryDate)}</span>
                        </div>
                        <div className="fc-detail-row">
                          <MapPin size={15} />
                          <span>{donation.location}</span>
                        </div>
                        {donation.description && (
                          <div className="fc-detail-row">
                            <FileText size={15} />
                            <span>{donation.description}</span>
                          </div>
                        )}
                      </div>

                      <div className="fc-donation-foot">
                        <span className="fc-donation-date">
                          Added {formatDate(donation.createdAt)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setDeleteTargetId(donation.id)}
                          className="fc-icon-danger"
                          title="Delete donation"
                          aria-label={`Delete ${donation.foodType}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* ---------- IMPACT TAB ---------- */}
          {activeTab === 'impact' && (
            <section>
              <div className="fc-kpi-grid">
                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Recycle size={19} /></span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{stats.wasteReduced} kg</div>
                    <div className="fc-kpi-label">Waste Prevented</div>
                  </div>
                </article>

                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Sprout size={19} /></span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{stats.co2Saved} kg</div>
                    <div className="fc-kpi-label">CO₂ Saved</div>
                  </div>
                </article>

                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Droplets size={19} /></span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">
                      {(parseFloat(stats.totalWeight) * 1500).toLocaleString('en-IN')} L
                    </div>
                    <div className="fc-kpi-label">Water Footprint Saved</div>
                  </div>
                </article>

                <article className="fc-kpi-card">
                  <div className="fc-kpi-top">
                    <span className="fc-kpi-icon"><Award size={19} /></span>
                  </div>
                  <div>
                    <div className="fc-kpi-value">{impactLevel}</div>
                    <div className="fc-kpi-label">Donor Status ({stats.impactScore}/100)</div>
                  </div>
                </article>
              </div>

              <div className="fc-panel">
                <div className="fc-panel-header">
                  <h2 className="fc-panel-title"><Target size={16} /> Monthly Targets</h2>
                </div>
                <div className="fc-goal-list">
                  <div>
                    <div className="fc-goal-header">
                      <span>Donation Weight Goal</span>
                      <span>{stats.totalWeight} / 50 kg</span>
                    </div>
                    <div className="fc-progress-track">
                      <div className="fc-progress-fill" style={{ width: `${weightGoalPct}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="fc-goal-header">
                      <span>Donation Frequency Goal</span>
                      <span>{stats.totalDonations} / 10 donations</span>
                    </div>
                    <div className="fc-progress-track">
                      <div className="fc-progress-fill" style={{ width: `${countGoalPct}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="fc-tips-grid">
                <div className="fc-tip-card">
                  <span className="fc-tip-icon"><Clock size={18} /></span>
                  <h4>Donate Regularly</h4>
                  <p>Consistent weekly listings help recipient kitchens plan meals reliably and cut waste further.</p>
                </div>
                <div className="fc-tip-card">
                  <span className="fc-tip-icon"><BarChart3 size={18} /></span>
                  <h4>List Before Expiry</h4>
                  <p>Posting surplus items 2–3 days before expiry gives organizations ample time to coordinate pickup.</p>
                </div>
                <div className="fc-tip-card">
                  <span className="fc-tip-icon"><Handshake size={18} /></span>
                  <h4>Build Local Ties</h4>
                  <p>Repeat partnerships with nearby NGOs streamline logistics and maximize meals delivered.</p>
                </div>
              </div>
            </section>
          )}

          {/* ---------- MESSAGES TAB ---------- */}
          {activeTab === 'messages' && (
            <section>
              {messages.length === 0 ? (
                <div className="fc-empty">
                  <span className="fc-empty-icon"><Inbox size={24} /></span>
                  <h3>Your inbox is empty</h3>
                  <p>Messages from recipient organizations and platform admins will appear here.</p>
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
                            {msg.sender}
                          </span>
                          <span className="fc-donation-date">
                            {formatDate(msg.timestamp)}
                          </span>
                        </div>
                        <div className="fc-inbox-subject">{msg.subject}</div>
                        <div className="fc-inbox-preview">{msg.preview}</div>
                      </button>
                    ))}
                  </div>

                  {activeMessage && (
                    <div className="fc-inbox-reader">
                      <div className="fc-inbox-reader-head">
                        <div>
                          <h3>{activeMessage.subject}</h3>
                          <div className="fc-inbox-reader-meta">
                            From <strong>{activeMessage.sender}</strong> · {formatDate(activeMessage.timestamp)}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="fc-icon-danger"
                          onClick={() => handleDeleteMessage(activeMessage.id)}
                          aria-label="Delete message"
                          title="Delete message"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <div className="fc-inbox-body">{activeMessage.body}</div>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {/* ---------- PROFILE TAB ---------- */}
          {activeTab === 'profile' && (
            <ProfileSection user={user} onUpdateUser={onUpdateUser} />
          )}
        </main>
      </div>

      {/* Add Donation Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="modal-header">
              <h2 className="modal-title">Add New Donation</h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="modal-close"
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="foodType" className="form-label">Food Type *</label>
                <input
                  type="text"
                  id="foodType"
                  name="foodType"
                  className="form-input"
                  placeholder="e.g., Fresh Vegetables, Rice & Dal"
                  value={formData.foodType}
                  onChange={handleInputChange}
                  required
                />
                {errors.foodType && <span className="form-error">{errors.foodType}</span>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="quantity" className="form-label">Quantity *</label>
                  <input
                    type="number"
                    id="quantity"
                    name="quantity"
                    className="form-input"
                    placeholder="e.g., 10"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    min="0.1"
                    step="0.1"
                    required
                  />
                  {errors.quantity && <span className="form-error">{errors.quantity}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="unit" className="form-label">Unit</label>
                  <select
                    id="unit"
                    name="unit"
                    className="form-select"
                    value={formData.unit}
                    onChange={handleInputChange}
                  >
                    <option value="kg">Kilograms (kg)</option>
                    <option value="g">Grams (g)</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="expiryDate" className="form-label">Expiry Date *</label>
                <input
                  type="date"
                  id="expiryDate"
                  name="expiryDate"
                  className="form-input"
                  value={formData.expiryDate}
                  onChange={handleInputChange}
                  required
                />
                {errors.expiryDate && <span className="form-error">{errors.expiryDate}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="location" className="form-label">Pickup Location *</label>
                <input
                  type="text"
                  id="location"
                  name="location"
                  className="form-input"
                  placeholder="e.g., Indiranagar, Bengaluru"
                  value={formData.location}
                  onChange={handleInputChange}
                  required
                />
                {errors.location && <span className="form-error">{errors.location}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="description" className="form-label">Description (Optional)</label>
                <textarea
                  id="description"
                  name="description"
                  className="form-textarea"
                  placeholder="Storage instructions or extra details…"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="3"
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Publish Donation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {deleteTargetId !== null && (
        <div className="modal-overlay" onClick={() => setDeleteTargetId(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="delete-donation-title">
            <div className="modal-header">
              <h3 id="delete-donation-title" className="modal-title">Delete Donation</h3>
              <button
                type="button"
                onClick={() => setDeleteTargetId(null)}
                className="modal-close"
                aria-label="Close modal"
              >
                ×
              </button>
            </div>
            <p style={{ marginBottom: '1.5rem', color: 'var(--dark-gray)' }}>
              Are you sure you want to delete this donation? This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                onClick={() => setDeleteTargetId(null)}
                className="btn btn-outline"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteDonation}
                className="btn btn-danger"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DonorDashboard;
