import React, { useState, useEffect } from 'react';
import {
  Sprout,
  LayoutDashboard,
  ClipboardList,
  Truck,
  TrendingUp,
  Handshake,
  LogOut,
  Menu,
  X,
  Plus,
  User,
  Package,
  Calendar,
  MapPin,
  Scale,
  CheckCircle2,
  Clock,
  Phone,
  Mail,
  Building2,
  Flag
} from 'lucide-react';
import './Dashboard.css';
import './RecipientDashboard.css';
import './AppShell.css';
import NotificationBell from './NotificationBell.jsx';
import MessageCenter from './MessageCenter.jsx';
import ProfileSection from './ProfileSection.jsx';
import ReportIssueSection from './ReportIssueSection.jsx';
import { getDefaultReceivedFood, getDefaultSeekerNotifications, getDefaultSeekerMessages } from '../utils/defaultData.js';
import { findUserByEmail } from '../utils/database.js';
import {
  getSharedDonations,
  claimSharedDonation,
  upsertSharedRequest,
  subscribeToSync,
  getEventRegistrations,
  saveEventRegistrations
} from '../utils/sharedStore.js';

const COMMUNITY_EVENTS = [
  {
    id: 'evt-food-drive',
    title: 'Monthly Food Drive',
    status: 'Upcoming',
    statusClass: 'active',
    date: 'Next Saturday, 9:00 AM – 2:00 PM',
    location: 'Community Center, Main Hall',
    volunteersNeeded: 25,
    actionLabel: 'Register',
    organizer: 'FoodConnect Community Team',
    summary:
      'Collect, sort, and distribute fresh produce and dry rations to local families and partner shelters.',
    highlights: [
      'Sorting & quality-check stations',
      'Direct distribution kits for 100+ families',
      'Refreshments and volunteer certificates provided'
    ]
  },
  {
    id: 'evt-appreciation-day',
    title: 'Partner Appreciation Day',
    status: 'Planning',
    statusClass: 'pending',
    date: 'Next Month (Date TBA)',
    location: 'Civic Auditorium',
    volunteersNeeded: 150,
    spotsLabel: 'Expected Attendance',
    actionLabel: 'Help Plan',
    organizer: 'FoodConnect Partnerships',
    summary:
      'Celebrate top food donors, NGOs, and volunteers making measurable progress against food waste.',
    highlights: [
      'Annual impact awards & storytelling',
      'Networking mixer with donors and NGOs',
      'Planning committee signup open for partner orgs'
    ]
  },
  {
    id: 'evt-volunteer-training',
    title: 'Volunteer Training',
    status: 'Ongoing',
    statusClass: 'active',
    date: 'This Friday, 4:00 PM – 6:00 PM',
    location: 'Training Hub / Hybrid Link',
    volunteersNeeded: 12,
    spotsLabel: 'Spots Available',
    duration: '2 hours',
    actionLabel: 'Sign Up',
    organizer: 'Safety & Logistics Team',
    summary:
      'Hands-on orientation covering safe food handling, cold-chain transport, and rapid pickup coordination.',
    highlights: [
      'FSSAI-aligned food safety guidelines',
      'Pickup app & verification walkthrough',
      'Live Q&A with experienced coordinators'
    ]
  }
];

const SeekerDashboard = ({ user, onLogout, onUpdateUser }) => {
  // State management for recipient organization dashboard
  const [requests, setRequests] = useState([]);
  const [receivedFood, setReceivedFood] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [messages, setMessages] = useState([]);
  const [showMessageCenter, setShowMessageCenter] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [cancelTargetId, setCancelTargetId] = useState(null);
  const [availableDonations, setAvailableDonations] = useState([]);
  const [registeredEventIds, setRegisteredEventIds] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [contactDonorsModal, setContactDonorsModal] = useState(null);
  const [pendingRequest, setPendingRequest] = useState(null);
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('upi');

  // Request form state
  const [requestForm, setRequestForm] = useState({
    organization: user?.name || '',
    email: user?.email || '',
    phone: '',
    address: '',
    foodType: '',
    quantity: '',
    urgency: 'medium',
    beneficiaries: '',
    description: '',
    pickupPreference: 'delivery',
    storageCapacity: '',
    distance: '5' // Distance in km for delivery fee calculation
  });

  // Load data on component mount (respects empty arrays for newly registered users)
  useEffect(() => {
    const userKey = user.email || user.id;
    const savedRequests = JSON.parse(localStorage.getItem(`seekerRequests_${userKey}`) || '[]');
    const storedFood = localStorage.getItem(`receivedFood_${userKey}`);
    const storedNotifications = localStorage.getItem(`notifications_${userKey}`);
    const storedMessages = localStorage.getItem(`messages_${userKey}`);

    const savedFood = storedFood
      ? JSON.parse(storedFood)
      : user?.isNewUser
        ? []
        : getDefaultReceivedFood();
    const savedNotifications = storedNotifications
      ? JSON.parse(storedNotifications)
      : user?.isNewUser
        ? []
        : getDefaultSeekerNotifications();
    const savedMessages = storedMessages
      ? JSON.parse(storedMessages)
      : user?.isNewUser
        ? []
        : getDefaultSeekerMessages();
    
    setRequests(savedRequests);
    setReceivedFood(savedFood);
    setNotifications(savedNotifications);
    setMessages(savedMessages);
    setAvailableDonations(getSharedDonations());
    setRegisteredEventIds(getEventRegistrations(userKey));

    // Real-time sync when donors add donations, contribute to requests, or admins reply to reports
    const unsubscribe = subscribeToSync(() => {
      setAvailableDonations(getSharedDonations());
      try {
        const refreshedRequests = JSON.parse(localStorage.getItem(`seekerRequests_${userKey}`) || '[]');
        setRequests(refreshedRequests);
      } catch {
        // ignore parse errors
      }
      try {
        const refreshedNotifs = JSON.parse(localStorage.getItem(`notifications_${userKey}`) || '[]');
        setNotifications(refreshedNotifs);
      } catch {
        // ignore parse errors
      }
    });

    return unsubscribe;
  }, [user.email, user.id, user.isNewUser]);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setRequestForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Calculate delivery fee based on distance and urgency
  const calculateDeliveryFee = (distance, urgency, pickupPreference) => {
    if (pickupPreference === 'pickup') return 0; // No fee for self-pickup
    
    const baseRate = 10; // Base rate ₹10
    const perKmRate = 5; // ₹5 per km
    const urgencyMultiplier = {
      'low': 1,
      'medium': 1.2,
      'high': 1.5,
      'critical': 2
    };
    
    const distanceFee = parseFloat(distance) * perKmRate;
    const totalFee = (baseRate + distanceFee) * (urgencyMultiplier[urgency] || 1);
    return Math.round(totalFee);
  };

  // Submit new food request
  const handleSubmitRequest = (e) => {
    e.preventDefault();
    
    const newRequest = {
      id: Date.now(),
      ...requestForm,
      status: 'Pending',
      dateRequested: new Date().toLocaleDateString(),
      matchedDonors: Math.floor(Math.random() * 3) + 1,
      deliveryFeePaid: false
    };
    
    // Calculate delivery fee if delivery is preferred
    if (requestForm.pickupPreference === 'delivery' || requestForm.pickupPreference === 'either') {
      const fee = calculateDeliveryFee(requestForm.distance, requestForm.urgency, requestForm.pickupPreference);
      setDeliveryFee(fee);
      setPendingRequest(newRequest);
      setShowModal(false);
      setShowPaymentModal(true);
    } else {
      // No delivery fee for self-pickup
      const userKey = user.email || user.id;
      const savedEntry = {
        ...newRequest,
        ownerEmail: user.email || '',
        ownerName: user.name || requestForm.organization,
        fulfilledQuantity: 0,
        contributions: [],
        unit: 'kg',
        deliveryFee: 0,
        deliveryFeePaid: true
      };
      const updatedRequests = [...requests, savedEntry];
      setRequests(updatedRequests);
      localStorage.setItem(`seekerRequests_${userKey}`, JSON.stringify(updatedRequests));
      upsertSharedRequest(savedEntry);
      
      // Reset form and close modal
      resetForm();
      setShowModal(false);
      
      // Add success notification
      addSuccessNotification(`Food request submitted successfully for ${requestForm.quantity} ${requestForm.foodType}`);
    }
  };

  // Reset form helper
  const resetForm = () => {
    setRequestForm({
      organization: user?.name || '',
      email: user?.email || '',
      phone: '',
      address: '',
      foodType: '',
      quantity: '',
      urgency: 'medium',
      beneficiaries: '',
      description: '',
      pickupPreference: 'delivery',
      storageCapacity: '',
      distance: '5'
    });
  };

  // Add success notification helper
  const addSuccessNotification = (message) => {
    const successNotification = {
      id: Date.now(),
      message: message,
      timestamp: new Date().toLocaleString(),
      type: 'success'
    };
    setNotifications(prev => [successNotification, ...prev]);
  };

  // Handle payment confirmation
  const handlePaymentConfirmation = () => {
    const userKey = user.email || user.id;
    const finalRequest = {
      ...pendingRequest,
      ownerEmail: user.email || '',
      ownerName: user.name || pendingRequest.organization,
      fulfilledQuantity: 0,
      contributions: [],
      unit: 'kg',
      deliveryFee: deliveryFee,
      deliveryFeePaid: true,
      paymentMethod: paymentMethod,
      paymentDate: new Date().toLocaleString()
    };
    
    const updatedRequests = [...requests, finalRequest];
    setRequests(updatedRequests);
    localStorage.setItem(`seekerRequests_${userKey}`, JSON.stringify(updatedRequests));
    upsertSharedRequest(finalRequest);
    
    // Reset states
    resetForm();
    setShowPaymentModal(false);
    setPendingRequest(null);
    
    // Add success notification
    addSuccessNotification(`Food request submitted! Delivery fee of ₹${deliveryFee} paid successfully.`);
  };

  // Skip payment and cancel request
  const handleSkipPayment = () => {
    setShowPaymentModal(false);
    setPendingRequest(null);
    setShowModal(true); // Return to form
  };

  // Get status badge class
  const getStatusBadge = (status) => {
    const statusClass = {
      'Pending': 'status-pending',
      'Partially Fulfilled': 'status-matched',
      'Fulfilled': 'status-delivered',
      'Matched': 'status-matched',
      'In Transit': 'status-transit',
      'Delivered': 'status-delivered',
      'Cancelled': 'status-cancelled'
    };
    return statusClass[status] || 'status-pending';
  };

  // Calculate fulfillment progress for a request
  const getFulfillment = (request) => {
    const required = parseFloat(request?.quantity) || 0;
    const fulfilled = parseFloat(request?.fulfilledQuantity) || 0;
    const remaining = Math.max(0, Number((required - fulfilled).toFixed(2)));
    const percent = required > 0 ? Math.min(100, Math.round((fulfilled / required) * 100)) : 0;
    const unit = request?.unit || 'kg';
    return { required, fulfilled, remaining, percent, unit };
  };

  // Get urgency badge class
  const getUrgencyBadge = (urgency) => {
    const urgencyClass = {
      'low': 'urgency-low',
      'medium': 'urgency-medium',
      'high': 'urgency-high',
      'critical': 'urgency-critical'
    };
    return urgencyClass[urgency] || 'urgency-medium';
  };

  // View request details
  const handleViewDetails = (request) => {
    setSelectedRequest(request);
    setShowDetailsModal(true);
  };

  const DEMO_DONOR_FALLBACK = {
    name: 'Green Valley Restaurant',
    email: 'donor@example.com',
    phone: '9876543210',
    organization: 'Green Valley Restaurant',
    address: 'MG Road, Bengaluru, Karnataka'
  };

  const resolveDonorProfile = (email, fallback = {}) => {
    const normalized = (email || '').trim().toLowerCase();
    const stored = normalized ? findUserByEmail(normalized) : null;
    const current = (() => {
      try {
        const raw = localStorage.getItem('currentUser');
        const parsed = raw ? JSON.parse(raw) : null;
        return parsed && parsed.email?.toLowerCase() === normalized ? parsed : null;
      } catch {
        return null;
      }
    })();
    const isDemoDonor = normalized === 'donor@example.com';
    const base = isDemoDonor ? DEMO_DONOR_FALLBACK : {};
    return {
      name: current?.name || stored?.name || fallback.donorName || base.name || 'Food Donor',
      email: current?.email || stored?.email || fallback.donorEmail || base.email || 'Not provided',
      phone: current?.phone || stored?.phone || fallback.donorPhone || base.phone || 'Not provided',
      organization:
        current?.organization || stored?.organization || fallback.donorOrganization || base.organization || 'Not provided',
      address: current?.address || stored?.address || fallback.donorAddress || base.address || 'Not provided',
      quantity: fallback.quantity,
      unit: fallback.unit || 'kg',
      contributedAt: fallback.contributedAt
    };
  };

  // Contact donor — displays donor profile details
  const handleContactDonor = (request) => {
    const contributions = request.contributions || [];
    const donors =
      contributions.length > 0
        ? contributions.map((c) => resolveDonorProfile(c.donorEmail, c))
        : [];
    setContactDonorsModal({
      request,
      donors
    });
  };

  // Handle marking message as read
  const handleMarkMessageAsRead = (id) => {
    const updatedMessages = messages.map(m =>
      m.id === id ? { ...m, read: true } : m
    );
    setMessages(updatedMessages);
    const userKey = user.email || user.id;
    localStorage.setItem(`messages_${userKey}`, JSON.stringify(updatedMessages));
  };

  // Handle deleting a message
  const handleDeleteMessage = (id) => {
    const updatedMessages = messages.filter(m => m.id !== id);
    setMessages(updatedMessages);
    const userKey = user.email || user.id;
    localStorage.setItem(`messages_${userKey}`, JSON.stringify(updatedMessages));
  };

  // Cancel request
  const handleCancelRequest = (requestId) => {
    setCancelTargetId(requestId);
  };

  const confirmCancelRequest = () => {
    if (cancelTargetId === null) return;
    const userKey = user.email || user.id;
    const updatedRequests = requests.map(req => 
      req.id === cancelTargetId ? { ...req, status: 'Cancelled' } : req
    );
    setRequests(updatedRequests);
    localStorage.setItem(`seekerRequests_${userKey}`, JSON.stringify(updatedRequests));
    const cancelledReq = updatedRequests.find(req => req.id === cancelTargetId);
    if (cancelledReq) upsertSharedRequest(cancelledReq);
    
    // Add notification
    const notification = {
      id: Date.now(),
      message: 'Request cancelled successfully',
      timestamp: new Date().toLocaleString(),
      type: 'warning'
    };
    setNotifications(prev => [notification, ...prev]);
    
    // Close details modal if open
    setShowDetailsModal(false);
    setCancelTargetId(null);
  };

  // Calculate dashboard statistics
  const stats = {
    totalRequests: requests.length,
    activeRequests: requests.filter(r => ['Pending', 'Matched', 'In Transit'].includes(r.status)).length,
    successfulDeliveries: requests.filter(r => r.status === 'Delivered').length,
    totalBeneficiaries: requests.reduce((sum, req) => sum + parseInt(req.beneficiaries || 0), 0),
    totalFoodReceived: receivedFood.reduce((sum, food) => sum + food.quantity, 0),
    wasteReduced: receivedFood.reduce((sum, food) => sum + (food.quantity * 0.8), 0) // Assuming 80% would have been wasted
  };

  const handleClaimDonation = (donation) => {
    const claimed = claimSharedDonation(donation.id, user);
    if (!claimed) return;
    setAvailableDonations(getSharedDonations());
    const newReceived = {
      id: donation.id,
      foodType: donation.foodType,
      quantity: donation.quantity,
      unit: donation.unit || 'kg',
      urgency: 'medium',
      location: donation.location,
      purpose: `Claimed from ${donation.donorName || 'Food Donor'}`,
      status: 'approved',
      createdAt: new Date().toISOString(),
      seekerName: user?.name || 'Recipient Organization'
    };
    const userKey = user.email || user.id;
    const updatedFood = [newReceived, ...receivedFood];
    setReceivedFood(updatedFood);
    localStorage.setItem(`receivedFood_${userKey}`, JSON.stringify(updatedFood));
    addSuccessNotification(`You claimed "${donation.foodType}" (${donation.quantity} ${donation.unit || 'kg'}) from ${donation.donorName || 'donor'}.`);
  };

  const handleToggleEventRegistration = (evt) => {
    const userKey = user.email || user.id;
    const isRegistered = registeredEventIds.includes(evt.id);
    const updated = isRegistered
      ? registeredEventIds.filter((id) => id !== evt.id)
      : [...registeredEventIds, evt.id];
    setRegisteredEventIds(updated);
    saveEventRegistrations(userKey, updated);
    addSuccessNotification(
      isRegistered
        ? `Cancelled registration for "${evt.title}".`
        : `Registered for "${evt.title}"!`
    );
  };

  const seekerTabMeta = {
    overview: { title: 'Overview', subtitle: 'Your requests, pickups, and community impact' },
    donations: { title: 'Available Donations', subtitle: 'Claim surplus food donated in real time' },
    requests: { title: 'Food Requests', subtitle: 'Submit and track urgent food requirements' },
    logistics: { title: 'Logistics', subtitle: 'Coordinate deliveries and pickup schedules' },
    impact: { title: 'Impact & Reports', subtitle: 'Meals received and people served' },
    community: { title: 'Community Network', subtitle: 'Donor partners, volunteers, and events' },
    report: { title: 'Report Issue', subtitle: 'Flag food safety, pickup, or platform issues directly to admins' },
    profile: { title: 'Profile', subtitle: 'View and update your organization details' }
  };
  const seekerMeta = seekerTabMeta[activeTab] || seekerTabMeta.overview;
  const seekerInitials = (user?.name || 'RO')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const handleSelectSeekerTab = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  return (
    <div className="fc-shell">
      {sidebarOpen && (
        <div
          className="fc-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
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
              <span className="fc-role-pill">Recipient Org</span>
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

        <nav className="fc-sidebar-nav" aria-label="Recipient navigation">
          <div className="fc-nav-label">Menu</div>
          <button
            type="button"
            className={`fc-nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => handleSelectSeekerTab('overview')}
          >
            <LayoutDashboard size={18} />
            <span>Overview</span>
          </button>
          <button
            type="button"
            className={`fc-nav-item ${activeTab === 'donations' ? 'active' : ''}`}
            onClick={() => handleSelectSeekerTab('donations')}
          >
            <Package size={18} />
            <span>Available Donations</span>
            {availableDonations.filter((d) => d.status === 'available').length > 0 && (
              <span className="fc-nav-badge">
                {availableDonations.filter((d) => d.status === 'available').length}
              </span>
            )}
          </button>
          <button
            type="button"
            className={`fc-nav-item ${activeTab === 'requests' ? 'active' : ''}`}
            onClick={() => handleSelectSeekerTab('requests')}
          >
            <ClipboardList size={18} />
            <span>Food Requests</span>
          </button>
          <button
            type="button"
            className={`fc-nav-item ${activeTab === 'logistics' ? 'active' : ''}`}
            onClick={() => handleSelectSeekerTab('logistics')}
          >
            <Truck size={18} />
            <span>Logistics</span>
          </button>
          <button
            type="button"
            className={`fc-nav-item ${activeTab === 'impact' ? 'active' : ''}`}
            onClick={() => handleSelectSeekerTab('impact')}
          >
            <TrendingUp size={18} />
            <span>Impact &amp; Reports</span>
          </button>
          <button
            type="button"
            className={`fc-nav-item ${activeTab === 'community' ? 'active' : ''}`}
            onClick={() => handleSelectSeekerTab('community')}
          >
            <Handshake size={18} />
            <span>Community Network</span>
          </button>
          <button
            type="button"
            className={`fc-nav-item ${activeTab === 'report' ? 'active' : ''}`}
            onClick={() => handleSelectSeekerTab('report')}
          >
            <Flag size={18} />
            <span>Report Issue</span>
          </button>
          <button
            type="button"
            className={`fc-nav-item ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => handleSelectSeekerTab('profile')}
          >
            <User size={18} />
            <span>Profile</span>
          </button>
        </nav>

        <div className="fc-sidebar-footer">
          <div className="fc-user-card">
            <span className="fc-avatar" aria-hidden="true">{seekerInitials}</span>
            <div className="fc-user-meta">
              <div className="fc-user-name">{user?.name || 'Recipient Org'}</div>
              <div className="fc-user-email">{user?.email}</div>
            </div>
          </div>
          <button type="button" onClick={onLogout} className="fc-logout-btn">
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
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
              <h1 className="fc-page-title">{seekerMeta.title}</h1>
              <p className="fc-page-subtitle">{seekerMeta.subtitle}</p>
            </div>
          </div>

          <div className="fc-topbar-actions">
            <NotificationBell
              notifications={notifications}
              onMarkAsRead={(id) => {
                const userKey = user.email || user.id;
                const updated = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
                setNotifications(updated);
                localStorage.setItem(`notifications_${userKey}`, JSON.stringify(updated));
              }}
              onClearAll={() => {
                const userKey = user.email || user.id;
                setNotifications([]);
                localStorage.setItem(`notifications_${userKey}`, JSON.stringify([]));
              }}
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
              <span className="fc-cta-label">New Request</span>
            </button>
          </div>
        </header>

        <main className="fc-content" key={activeTab}>

        {/* Available Donations Tab (Real-time from Donors) */}
        {activeTab === 'donations' && (
          <section>
            {availableDonations.length === 0 ? (
              <div className="fc-empty">
                <span className="fc-empty-icon"><Package size={24} /></span>
                <h3>No donations posted yet</h3>
                <p>When food donors post surplus food, it will appear here in real time so you can claim it.</p>
              </div>
            ) : (
              <div className="fc-cards-grid">
                {availableDonations.map((donation) => {
                  const isAvailable = donation.status === 'available';
                  const claimedByMe =
                    donation.status === 'claimed' &&
                    donation.claimedByEmail &&
                    donation.claimedByEmail === user?.email;
                  return (
                    <article key={donation.id} className="fc-donation-card">
                      <div className="fc-donation-head">
                        <h3 className="fc-donation-title">{donation.foodType}</h3>
                        <span className={`fc-status fc-status-${donation.status}`}>
                          {claimedByMe ? 'Claimed by you' : donation.status}
                        </span>
                      </div>
                      <div className="fc-donation-details">
                        <div className="fc-detail-row">
                          <Scale size={15} />
                          <span><strong>{donation.quantity} {donation.unit || 'kg'}</strong></span>
                        </div>
                        <div className="fc-detail-row">
                          <Calendar size={15} />
                          <span>Expires: {donation.expiryDate || '—'}</span>
                        </div>
                        <div className="fc-detail-row">
                          <MapPin size={15} />
                          <span>{donation.location}</span>
                        </div>
                        <div className="fc-detail-row">
                          <User size={15} />
                          <span>Donor: {donation.donorName || 'Food Donor'}</span>
                        </div>
                        {donation.description && (
                          <div className="fc-detail-row">
                            <span>{donation.description}</span>
                          </div>
                        )}
                      </div>
                      <div className="fc-donation-foot">
                        <span className="fc-donation-date">
                          {isAvailable
                            ? 'Ready for pickup'
                            : `Claimed by ${donation.claimedBy || 'organization'}`}
                        </span>
                        {isAvailable ? (
                          <button
                            type="button"
                            className="fc-btn-sm fc-btn-approve"
                            onClick={() => handleClaimDonation(donation)}
                          >
                            Claim Donation
                          </button>
                        ) : (
                          <span className="fc-status fc-status-completed" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <CheckCircle2 size={13} /> Claimed
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <>
            {/* Enhanced Statistics Cards */}
            <div className="recipient-stats-grid">
              <div className="stat-card-modern">
                <span className="stat-icon-large">📋</span>
                <div className="stat-value-large">{stats.totalRequests}</div>
                <div className="stat-label">Total Food Requests</div>
                <span className="stat-trend">+{Math.floor(stats.totalRequests * 0.2)} this month</span>
              </div>
              
              <div className="stat-card-modern">
                <span className="stat-icon-large">⏳</span>
                <div className="stat-value-large">{stats.activeRequests}</div>
                <div className="stat-label">Active Requests</div>
                <span className="stat-trend">{Math.floor(stats.activeRequests / 2)} urgent</span>
              </div>
              
              <div className="stat-card-modern">
                <span className="stat-icon-large">✅</span>
                <div className="stat-value-large">{stats.successfulDeliveries}</div>
                <div className="stat-label">Successful Deliveries</div>
                <span className="stat-trend">
                  {stats.totalRequests > 0 ? Math.round((stats.successfulDeliveries / stats.totalRequests) * 100) : 0}% success rate
                </span>
              </div>
              
              <div className="stat-card-modern">
                <span className="stat-icon-large">👥</span>
                <div className="stat-value-large">{stats.totalBeneficiaries.toLocaleString('en-IN')}</div>
                <div className="stat-label">People Served</div>
                <span className="stat-trend">+{Math.floor(stats.totalBeneficiaries * 0.15)} this month</span>
              </div>
            </div>

            {/* Quick Actions Section */}
            <section className="quick-actions-section">
              <h2 className="section-title-modern">🎯 Quick Actions</h2>
              <div className="actions-grid">
                <div className="action-card" onClick={() => setShowModal(true)}>
                  <span className="action-icon">➕</span>
                  <h3>Submit Food Request</h3>
                  <p>Create a new food donation request for your organization</p>
                </div>
                
                <div className="action-card" onClick={() => setActiveTab('requests')}>
                  <span className="action-icon">📋</span>
                  <h3>View All Requests</h3>
                  <p>Track and manage all your food requests</p>
                </div>
                
                <div className="action-card" onClick={() => setShowMessageCenter(true)}>
                  <span className="action-icon">💬</span>
                  <h3>Contact Coordinators</h3>
                  <p>Communicate with donors and platform coordinators</p>
                </div>
                
                <div className="action-card" onClick={() => setActiveTab('logistics')}>
                  <span className="action-icon">🚚</span>
                  <h3>Logistics Management</h3>
                  <p>Manage deliveries, storage, and distribution</p>
                </div>
                
                <div className="action-card" onClick={() => setActiveTab('impact')}>
                  <span className="action-icon">📊</span>
                  <h3>View Impact Report</h3>
                  <p>See your organization's social and environmental impact</p>
                </div>
                
                <div className="action-card" onClick={() => setActiveTab('community')}>
                  <span className="action-icon">🤝</span>
                  <h3>Partner Network</h3>
                  <p>Connect with partner organizations and volunteers</p>
                </div>
              </div>
            </section>

            {/* Recent Activity */}
            <section className="requests-section">
              <div className="section-header">
                <h2 className="section-title-modern">🕒 Recent Activity</h2>
                <button className="header-btn btn-primary-gradient" onClick={() => setActiveTab('requests')}>
                  View All
                </button>
              </div>
              
              <div className="requests-grid">
                {requests.slice(0, 3).map(request => {
                  const { required, fulfilled, remaining, percent, unit } = getFulfillment(request);
                  return (
                  <div key={request.id} className="request-card">
                    <div className="request-header">
                      <h3>{request.foodType}</h3>
                      <span className={`status-badge ${getStatusBadge(request.status)}`}>
                        {request.status}
                      </span>
                    </div>
                    <div className="request-details">
                      <p><strong>Quantity:</strong> {request.quantity} {unit}</p>
                      <div style={{ margin: '0.6rem 0' }}>
                        <div className="fc-goal-header" style={{ fontSize: 12 }}>
                          <span>Fulfilled: <strong>{fulfilled} / {required} {unit}</strong></span>
                          <span><strong>{percent}%</strong></span>
                        </div>
                        <div className="fc-progress-track">
                          <div className="fc-progress-fill" style={{ width: `${percent}%` }} />
                        </div>
                        {remaining > 0 && request.status !== 'Cancelled' && (
                          <div style={{ fontSize: 11.5, color: 'var(--gray)', marginTop: 4 }}>
                            {remaining} {unit} remaining
                          </div>
                        )}
                      </div>
                      <p>
                        <strong>Urgency:</strong> 
                        <span className={`urgency-badge ${getUrgencyBadge(request.urgency)}`}>
                          {request.urgency}
                        </span>
                      </p>
                      <p><strong>Beneficiaries:</strong> {request.beneficiaries} people</p>
                      <p><strong>Requested:</strong> {request.dateRequested}</p>
                    </div>
                    <div className="request-actions">
                      <button className="btn-action-primary" onClick={() => handleViewDetails(request)}>View Details</button>
                      <button className="btn-action-secondary" onClick={() => handleViewDetails(request)}>Track Status</button>
                    </div>
                  </div>
                  );
                })}
                
                {requests.length === 0 && (
                  <div className="empty-state">
                    <span className="empty-state-icon">📋</span>
                    <h3>No requests yet</h3>
                    <p>Submit your first food request to get started</p>
                    <button className="header-btn btn-primary-gradient" onClick={() => setShowModal(true)}>
                      Submit Request
                    </button>
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {/* Food Requests Tab */}
        {activeTab === 'requests' && (
          <>
            <section className="requests-section">
              <div className="section-header">
                <h2 className="section-title-modern">📋 Food Requests Management</h2>
                <button className="header-btn btn-primary-gradient" onClick={() => setShowModal(true)}>
                  + Submit New Request
                </button>
              </div>

              {/* Filters */}
              <div className="requests-filters">
                <select className="filter-select">
                  <option value="">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="matched">Matched</option>
                  <option value="transit">In Transit</option>
                  <option value="delivered">Delivered</option>
                </select>
                
                <select className="filter-select">
                  <option value="">All Urgency Levels</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
                
                <input 
                  type="text" 
                  className="search-input" 
                  placeholder="🔍 Search requests by food type, status..." 
                />
              </div>

              <div className="requests-grid">
                {requests.map(request => {
                  const { required, fulfilled, remaining, percent, unit } = getFulfillment(request);
                  return (
                  <div key={request.id} className="request-card">
                    <div className="request-header">
                      <h3>{request.foodType}</h3>
                      <span className={`status-badge ${getStatusBadge(request.status)}`}>
                        {request.status}
                      </span>
                    </div>
                    <div className="request-details">
                      <p><strong>Quantity:</strong> {request.quantity} {unit}</p>
                      <div style={{ margin: '0.6rem 0' }}>
                        <div className="fc-goal-header" style={{ fontSize: 12 }}>
                          <span>Fulfilled: <strong>{fulfilled} / {required} {unit}</strong></span>
                          <span><strong>{percent}%</strong></span>
                        </div>
                        <div className="fc-progress-track">
                          <div className="fc-progress-fill" style={{ width: `${percent}%` }} />
                        </div>
                        {remaining > 0 && request.status !== 'Cancelled' && (
                          <div style={{ fontSize: 11.5, color: 'var(--gray)', marginTop: 4 }}>
                            {remaining} {unit} remaining
                          </div>
                        )}
                      </div>
                      <p>
                        <strong>Urgency:</strong> 
                        <span className={`urgency-badge ${getUrgencyBadge(request.urgency)}`}>
                          {request.urgency}
                        </span>
                      </p>
                      <p><strong>Beneficiaries:</strong> {request.beneficiaries} people</p>
                      <p><strong>Organization:</strong> {request.organization}</p>
                      <p><strong>Requested:</strong> {request.dateRequested}</p>
                      <p><strong>Matched Donors:</strong> {request.matchedDonors}</p>
                      {request.description && (
                        <p><strong>Details:</strong> {request.description}</p>
                      )}
                    </div>
                    <div className="request-actions">
                      <button className="btn-action-primary" onClick={() => handleViewDetails(request)}>View Details</button>
                      <button className="btn-action-secondary" onClick={() => handleContactDonor(request)}>Contact Donor</button>
                      {request.status === 'Pending' && (
                        <button className="btn-danger" onClick={() => handleCancelRequest(request.id)}>Cancel</button>
                      )}
                    </div>
                  </div>
                  );
                })}
                
                {requests.length === 0 && (
                  <div className="empty-state">
                    <span className="empty-state-icon">📋</span>
                    <h3>No food requests found</h3>
                    <p>Start by submitting your first food request</p>
                    <button className="header-btn btn-primary-gradient" onClick={() => setShowModal(true)}>
                      Submit Your First Request
                    </button>
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {/* Logistics Tab */}
        {activeTab === 'logistics' && (
          <>
            {/* Logistics Overview */}
            <section className="logistics-overview">
              <h2 className="section-title-modern">🚚 Logistics & Distribution</h2>
              
              <div className="logistics-stats">
                <div className="logistics-stat-card">
                  <h3>Active Deliveries</h3>
                  <span className="stat-number">{stats.activeRequests}</span>
                  <p className="stat-label">Currently in transit</p>
                </div>
                
                <div className="logistics-stat-card">
                  <h3>Storage Capacity</h3>
                  <span className="stat-number">75%</span>
                  <p className="stat-label">340 kg available</p>
                </div>
                
                <div className="logistics-stat-card">
                  <h3>Distribution Points</h3>
                  <span className="stat-number">8</span>
                  <p className="stat-label">Active locations</p>
                </div>
                
                <div className="logistics-stat-card">
                  <h3>Avg. Delivery Time</h3>
                  <span className="stat-number">24h</span>
                  <p className="stat-label">From request to delivery</p>
                </div>
              </div>
            </section>

            {/* Delivery Tracking */}
            <section className="delivery-tracking">
              <h3>📦 Delivery Tracking</h3>
              <div className="delivery-list">
                <div className="delivery-item">
                  <div className="delivery-info">
                    <h4>Fresh Produce - 45 kg</h4>
                    <p>From: Community Farm Co-op</p>
                    <p>ETA: 2 hours</p>
                  </div>
                  <div className="delivery-status">
                    <div className="progress-bar">
                      <div className="progress" style={{width: '75%'}}></div>
                    </div>
                    <p>In Transit - 75% Complete</p>
                  </div>
                </div>
                
                <div className="delivery-item">
                  <div className="delivery-info">
                    <h4>Prepared Meals - 200 servings</h4>
                    <p>From: Restaurant Partners Inc.</p>
                    <p>ETA: 4 hours</p>
                  </div>
                  <div className="delivery-status">
                    <div className="progress-bar">
                      <div className="progress" style={{width: '40%'}}></div>
                    </div>
                    <p>Picked Up - 40% Complete</p>
                  </div>
                </div>
                
                <div className="delivery-item">
                  <div className="delivery-info">
                    <h4>Pantry Items - 23 kg</h4>
                    <p>From: Grocery Store Network</p>
                    <p>ETA: Tomorrow</p>
                  </div>
                  <div className="delivery-status">
                    <div className="progress-bar">
                      <div className="progress" style={{width: '10%'}}></div>
                    </div>
                    <p>Processing - 10% Complete</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Storage Management */}
            <section className="storage-management">
              <h3>📦 Storage Management</h3>
              <div className="storage-grid">
                <div className="storage-section">
                  <h4>Cold Storage</h4>
                  <div className="capacity-bar">
                    <div className="capacity-fill" style={{width: '60%'}}></div>
                  </div>
                  <p>270 kg / 450 kg capacity (60% used)</p>
                  <p><strong>Temperature:</strong> 3°C - Optimal</p>
                </div>
                
                <div className="storage-section">
                  <h4>Dry Storage</h4>
                  <div className="capacity-bar">
                    <div className="capacity-fill" style={{width: '45%'}}></div>
                  </div>
                  <p>200 kg / 450 kg capacity (45% used)</p>
                  <p><strong>Status:</strong> Well-stocked</p>
                </div>
                
                <div className="storage-section">
                  <h4>Freezer Storage</h4>
                  <div className="capacity-bar">
                    <div className="capacity-fill" style={{width: '30%'}}></div>
                  </div>
                  <p>135 kg / 450 kg capacity (30% used)</p>
                  <p><strong>Temperature:</strong> -18°C - Optimal</p>
                </div>
              </div>
            </section>

            {/* Distribution Network */}
            <section className="distribution-network">
              <h3>🗺️ Distribution Network</h3>
              <div className="delivery-list">
                <div className="delivery-item">
                  <div className="delivery-info">
                    <h4>Main Distribution Center</h4>
                    <p>123 Community Street, City</p>
                    <p>Operating Hours: 8 AM - 6 PM</p>
                  </div>
                  <div className="delivery-status">
                    <span className="status-badge status-delivered">Active</span>
                  </div>
                </div>
                
                <div className="delivery-item">
                  <div className="delivery-info">
                    <h4>Mobile Distribution Unit #1</h4>
                    <p>Downtown Area</p>
                    <p>Schedule: Mon, Wed, Fri 10 AM - 2 PM</p>
                  </div>
                  <div className="delivery-status">
                    <span className="status-badge status-delivered">Active</span>
                  </div>
                </div>
                
                <div className="delivery-item">
                  <div className="delivery-info">
                    <h4>Partner Location - Community Center</h4>
                    <p>456 Hope Avenue, City</p>
                    <p>Daily Service 12 PM - 4 PM</p>
                  </div>
                  <div className="delivery-status">
                    <span className="status-badge status-delivered">Active</span>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {/* Impact & Reports Tab */}
        {activeTab === 'impact' && (
          <>
            <section className="impact-overview">
              <h2 className="section-title-modern">📈 Impact & Reports</h2>
              
              {/* Environmental Impact */}
              <div className="impact-metrics">
                <div className="metric-card environmental">
                  <span className="metric-icon">🌱</span>
                  <div className="metric-info">
                    <h3>Food Waste Prevented</h3>
                    <div className="metric-value">{Math.round(stats.wasteReduced).toLocaleString('en-IN')} kg</div>
                    <p className="metric-label">Total waste diverted from landfills</p>
                    <p className="metric-detail">Equivalent to {Math.round(stats.wasteReduced * 0.5)} kg CO₂ emissions prevented</p>
                  </div>
                </div>
                
                <div className="metric-card social">
                  <span className="metric-icon">❤️</span>
                  <div className="metric-info">
                    <h3>Community Impact</h3>
                    <div className="metric-value">{stats.totalBeneficiaries.toLocaleString('en-IN')}</div>
                    <p className="metric-label">People served through our programs</p>
                    <p className="metric-detail">Providing approximately {stats.totalBeneficiaries * 2.5} meals</p>
                  </div>
                </div>
                
                <div className="metric-card economic">
                  <span className="metric-icon">💰</span>
                  <div className="metric-info">
                    <h3>Economic Value</h3>
                    <div className="metric-value">₹{(stats.totalFoodReceived * 250).toLocaleString('en-IN')}</div>
                    <p className="metric-label">Estimated value of food received</p>
                    <p className="metric-detail">Saving families an average of ₹10,000/month</p>
                  </div>
                </div>
              </div>

              {/* Monthly Progress */}
              <div className="impact-metrics">
                <div className="metric-card">
                  <span className="metric-icon">📊</span>
                  <div className="metric-info">
                    <h3>Monthly Growth</h3>
                    <div className="metric-value">+28%</div>
                    <p className="metric-label">Increase in food distribution</p>
                    <p className="metric-detail">Compared to last month</p>
                  </div>
                </div>
                
                <div className="metric-card">
                  <span className="metric-icon">⭐</span>
                  <div className="metric-info">
                    <h3>Partner Rating</h3>
                    <div className="metric-value">4.8/5.0</div>
                    <p className="metric-label">Average satisfaction rating</p>
                    <p className="metric-detail">Based on {Math.floor(stats.successfulDeliveries * 1.5)} reviews</p>
                  </div>
                </div>
                
                <div className="metric-card">
                  <span className="metric-icon">🎯</span>
                  <div className="metric-info">
                    <h3>Efficiency Rate</h3>
                    <div className="metric-value">92%</div>
                    <p className="metric-label">On-time delivery rate</p>
                    <p className="metric-detail">{stats.successfulDeliveries} successful deliveries</p>
                  </div>
                </div>
              </div>

              {/* Annual Summary */}
              <div className="requests-section">
                <h3 className="section-title-modern">📅 Annual Summary</h3>
                <div className="metric-card">
                  <div className="metric-info">
                    <h3>This Year's Achievements</h3>
                    <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', marginTop: '1.5rem'}}>
                      <div>
                        <div className="metric-value">{(stats.totalFoodReceived * 12).toLocaleString('en-IN')} kg</div>
                        <p className="metric-label">Total Food Received</p>
                      </div>
                      <div>
                        <div className="metric-value">{(stats.totalBeneficiaries * 8).toLocaleString('en-IN')}</div>
                        <p className="metric-label">Annual Beneficiaries</p>
                      </div>
                      <div>
                        <div className="metric-value">{Math.round(stats.totalRequests * 11)}</div>
                        <p className="metric-label">Requests Fulfilled</p>
                      </div>
                      <div>
                        <div className="metric-value">{Math.round(stats.wasteReduced * 10)} kg</div>
                        <p className="metric-label">Waste Prevented</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {/* Community Network Tab */}
        {activeTab === 'community' && (
          <>
            <section className="community-overview">
              <h2 className="section-title-modern">🤝 Community Network</h2>
              
              <div className="network-stats-grid">
                <div className="network-stat-card">
                  <h3>Partner Organizations</h3>
                  <span className="stat-number">24</span>
                  <p className="stat-detail">Active partnerships</p>
                </div>
                
                <div className="network-stat-card">
                  <h3>Food Donors</h3>
                  <span className="stat-number">18</span>
                  <p className="stat-detail">Regular contributors</p>
                </div>
                
                <div className="network-stat-card">
                  <h3>Volunteers</h3>
                  <span className="stat-number">156</span>
                  <p className="stat-detail">Active volunteers</p>
                </div>
                
                <div className="network-stat-card">
                  <h3>Community Events</h3>
                  <span className="stat-number">12</span>
                  <p className="stat-detail">This quarter</p>
                </div>
              </div>
            </section>

            {/* Partner Organizations */}
            <section className="partner-organizations">
              <h3 className="section-title-modern">🏢 Partner Organizations</h3>
              <div className="partners-grid">
                <div className="partner-card">
                  <div className="partner-header">
                    <h4>Community Farm Co-op</h4>
                    <span className="partner-status active">Active</span>
                  </div>
                  <p>Fresh produce supplier</p>
                  <p><strong>Donations:</strong> 45 this month</p>
                  <p><strong>Contact:</strong> farm@community.org</p>
                  <div className="partner-actions">
                    <button>View Profile</button>
                    <button>Send Message</button>
                  </div>
                </div>
                
                <div className="partner-card">
                  <div className="partner-header">
                    <h4>Restaurant Partners Inc.</h4>
                    <span className="partner-status active">Active</span>
                  </div>
                  <p>Prepared meals provider</p>
                  <p><strong>Donations:</strong> 38 this month</p>
                  <p><strong>Contact:</strong> contact@restaurant.com</p>
                  <div className="partner-actions">
                    <button>View Profile</button>
                    <button>Send Message</button>
                  </div>
                </div>
                
                <div className="partner-card">
                  <div className="partner-header">
                    <h4>Grocery Store Network</h4>
                    <span className="partner-status active">Active</span>
                  </div>
                  <p>Pantry items distributor</p>
                  <p><strong>Donations:</strong> 52 this month</p>
                  <p><strong>Contact:</strong> network@grocery.com</p>
                  <div className="partner-actions">
                    <button>View Profile</button>
                    <button>Send Message</button>
                  </div>
                </div>
                
                <div className="partner-card">
                  <div className="partner-header">
                    <h4>Local Bakery Alliance</h4>
                    <span className="partner-status active">Active</span>
                  </div>
                  <p>Baked goods supplier</p>
                  <p><strong>Donations:</strong> 28 this month</p>
                  <p><strong>Contact:</strong> info@bakery.com</p>
                  <div className="partner-actions">
                    <button>View Profile</button>
                    <button>Send Message</button>
                  </div>
                </div>
              </div>
            </section>

            {/* Volunteer Management */}
            <section className="volunteer-management">
              <h3 className="section-title-modern">👥 Volunteer Management</h3>
              <div className="delivery-list">
                <div className="delivery-item">
                  <div className="delivery-info">
                    <h4>Food Distribution Team</h4>
                    <p>45 active volunteers</p>
                    <p>Next shift: Today 2:00 PM - 6:00 PM</p>
                  </div>
                  <div className="delivery-status">
                    <button className="header-btn btn-primary-gradient">Manage Team</button>
                  </div>
                </div>
                
                <div className="delivery-item">
                  <div className="delivery-info">
                    <h4>Logistics Coordinators</h4>
                    <p>12 active volunteers</p>
                    <p>Next shift: Tomorrow 8:00 AM - 12:00 PM</p>
                  </div>
                  <div className="delivery-status">
                    <button className="header-btn btn-primary-gradient">Manage Team</button>
                  </div>
                </div>
                
                <div className="delivery-item">
                  <div className="delivery-info">
                    <h4>Community Outreach</h4>
                    <p>23 active volunteers</p>
                    <p>Weekly meetings: Wednesdays 5:00 PM</p>
                  </div>
                  <div className="delivery-status">
                    <button className="header-btn btn-primary-gradient">Manage Team</button>
                  </div>
                </div>
              </div>
            </section>

            {/* Community Events */}
            <section className="community-events">
              <h3 className="section-title-modern">📅 Community Events</h3>
              <div className="partners-grid">
                {COMMUNITY_EVENTS.map((evt) => {
                  const isRegistered = registeredEventIds.includes(evt.id);
                  const remaining =
                    evt.spotsLabel === 'Expected Attendance'
                      ? evt.volunteersNeeded
                      : Math.max(0, evt.volunteersNeeded - (isRegistered ? 1 : 0));
                  return (
                    <div className="partner-card" key={evt.id}>
                      <div className="partner-header">
                        <h4>{evt.title}</h4>
                        <span className={`partner-status ${isRegistered ? 'active' : evt.statusClass}`}>
                          {isRegistered ? 'Registered' : evt.status}
                        </span>
                      </div>
                      <p><strong>Date:</strong> {evt.date}</p>
                      <p><strong>Location:</strong> {evt.location}</p>
                      <p>
                        <strong>{evt.spotsLabel || 'Volunteers Needed'}:</strong> {remaining}
                      </p>
                      <div className="partner-actions">
                        <button type="button" onClick={() => setSelectedEvent(evt)}>
                          View Details
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleEventRegistration(evt)}
                          style={
                            isRegistered
                              ? { backgroundColor: 'var(--pale-green)', color: 'var(--primary-green)', fontWeight: 700 }
                              : undefined
                          }
                        >
                          {isRegistered ? 'Registered ✓' : evt.actionLabel}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {activeTab === 'report' && (
          <ReportIssueSection
            user={user}
            onNotify={(notif) => {
              const userKey = user.email || user.id;
              const next = [notif, ...notifications];
              setNotifications(next);
              localStorage.setItem(`notifications_${userKey}`, JSON.stringify(next));
            }}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileSection user={user} onUpdateUser={onUpdateUser} />
        )}
        </main>
      </div>

      {/* Donor Contact Profile Modal */}
      {contactDonorsModal && (
        <div className="modal-overlay" onClick={() => setContactDonorsModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="modal-header">
              <h3 className="modal-title">Donor Contact Details</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setContactDonorsModal(null)}
                aria-label="Close modal"
              >
                ×
              </button>
            </div>
            <p style={{ marginBottom: '1rem', fontSize: 13.5, color: 'var(--gray)' }}>
              Request: <strong style={{ color: 'var(--text-dark)' }}>{contactDonorsModal.request.foodType}</strong>
            </p>
            {contactDonorsModal.donors.length === 0 ? (
              <div className="fc-empty" style={{ padding: '1.75rem 1rem' }}>
                <span className="fc-empty-icon"><User size={22} /></span>
                <h3>No donor has contributed yet</h3>
                <p>Once a donor contributes to this request, their profile details will appear here automatically.</p>
              </div>
            ) : (
              <div className="fc-recent-list">
                {contactDonorsModal.donors.map((donor, idx) => (
                  <div
                    key={`${donor.email}-${idx}`}
                    style={{
                      background: 'var(--surface-canvas)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 12,
                      padding: '1rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <strong style={{ fontSize: 15, color: 'var(--text-dark)' }}>{donor.name}</strong>
                      {donor.quantity && (
                        <span className="fc-status fc-status-available">
                          Contributed {donor.quantity} {donor.unit}
                        </span>
                      )}
                    </div>
                    <div className="fc-detail-row">
                      <Building2 size={15} />
                      <span><strong>Organization:</strong> {donor.organization}</span>
                    </div>
                    <div className="fc-detail-row">
                      <Mail size={15} />
                      <span>
                        <strong>Email:</strong>{' '}
                        {donor.email !== 'Not provided' ? (
                          <a href={`mailto:${donor.email}`} style={{ color: 'var(--primary-green)' }}>
                            {donor.email}
                          </a>
                        ) : (
                          donor.email
                        )}
                      </span>
                    </div>
                    <div className="fc-detail-row">
                      <Phone size={15} />
                      <span>
                        <strong>Phone:</strong>{' '}
                        {donor.phone !== 'Not provided' ? (
                          <a href={`tel:${donor.phone}`} style={{ color: 'var(--primary-green)' }}>
                            {donor.phone}
                          </a>
                        ) : (
                          donor.phone
                        )}
                      </span>
                    </div>
                    <div className="fc-detail-row">
                      <MapPin size={15} />
                      <span><strong>Address:</strong> {donor.address}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="modal-actions" style={{ marginTop: '1.25rem' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setContactDonorsModal(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Community Event Details Modal */}
      {selectedEvent && (
        <div className="modal-overlay" onClick={() => setSelectedEvent(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="modal-header">
              <h3 className="modal-title">{selectedEvent.title}</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setSelectedEvent(null)}
                aria-label="Close modal"
              >
                ×
              </button>
            </div>
            <div className="fc-donation-details" style={{ marginBottom: '1.25rem' }}>
              <div className="fc-detail-row">
                <Calendar size={15} />
                <span><strong>Date:</strong> {selectedEvent.date}</span>
              </div>
              <div className="fc-detail-row">
                <MapPin size={15} />
                <span><strong>Location:</strong> {selectedEvent.location}</span>
              </div>
              <div className="fc-detail-row">
                <Clock size={15} />
                <span><strong>Organizer:</strong> {selectedEvent.organizer}</span>
              </div>
              <p style={{ margin: '0.5rem 0', fontSize: 14, color: 'var(--dark-gray)', lineHeight: 1.6 }}>
                {selectedEvent.summary}
              </p>
              <ul style={{ paddingLeft: '1.25rem', margin: '0.5rem 0', fontSize: 13.5, color: 'var(--dark-gray)' }}>
                {selectedEvent.highlights.map((item) => (
                  <li key={item} style={{ marginBottom: 4 }}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setSelectedEvent(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleToggleEventRegistration(selectedEvent)}
              >
                {registeredEventIds.includes(selectedEvent.id)
                  ? 'Cancel Registration'
                  : selectedEvent.actionLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Request Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Submit Food Request</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            
            <form onSubmit={handleSubmitRequest} className="request-form">
              <div className="form-grid">
                <div className="form-group">
                  <label>Organization Name *</label>
                  <input
                    type="text"
                    name="organization"
                    value={requestForm.organization}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Contact Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={requestForm.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Contact Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={requestForm.phone}
                    onChange={handleInputChange}
                    placeholder="+91 98765 43210"
                  />
                </div>
                
                <div className="form-group">
                  <label>Delivery Address *</label>
                  <input
                    type="text"
                    name="address"
                    value={requestForm.address}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Food Type Needed *</label>
                  <select
                    name="foodType"
                    value={requestForm.foodType}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select food type...</option>
                    <option value="Fresh Produce">🥗 Fresh Produce</option>
                    <option value="Prepared Meals">🍽️ Prepared Meals</option>
                    <option value="Pantry Items">🥫 Pantry Items</option>
                    <option value="Dairy Products">🥛 Dairy Products</option>
                    <option value="Baked Goods">🍞 Baked Goods</option>
                    <option value="Frozen Foods">🧊 Frozen Foods</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Quantity Needed *</label>
                  <input
                    type="text"
                    name="quantity"
                    value={requestForm.quantity}
                    onChange={handleInputChange}
                    placeholder="e.g., 50 kg, 100 servings"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Urgency Level *</label>
                  <select
                    name="urgency"
                    value={requestForm.urgency}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="low">Low - Can wait 1-2 weeks</option>
                    <option value="medium">Medium - Needed within week</option>
                    <option value="high">High - Needed within 2-3 days</option>
                    <option value="critical">Critical - Needed immediately</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Number of Beneficiaries *</label>
                  <input
                    type="number"
                    name="beneficiaries"
                    value={requestForm.beneficiaries}
                    onChange={handleInputChange}
                    min="1"
                    placeholder="How many people will this serve?"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Pickup Preference</label>
                  <select
                    name="pickupPreference"
                    value={requestForm.pickupPreference}
                    onChange={handleInputChange}
                  >
                    <option value="delivery">Delivery Preferred</option>
                    <option value="pickup">Can Pickup</option>
                    <option value="either">Either Works</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Storage Capacity (kg)</label>
                  <input
                    type="number"
                    name="storageCapacity"
                    value={requestForm.storageCapacity}
                    onChange={handleInputChange}
                    min="0"
                    placeholder="Available storage space in kg"
                  />
                </div>
                
                <div className="form-group">
                  <label>Estimated Distance (km) *</label>
                  <input
                    type="number"
                    name="distance"
                    value={requestForm.distance}
                    onChange={handleInputChange}
                    min="1"
                    step="0.5"
                    placeholder="Distance from donor location"
                    required
                  />
                  <small style={{color: '#666', fontSize: '0.85rem', marginTop: '4px', display: 'block'}}>
                    💡 Delivery fee: ₹{calculateDeliveryFee(requestForm.distance || 5, requestForm.urgency, requestForm.pickupPreference)} 
                    {requestForm.pickupPreference === 'pickup' && ' (No fee for self-pickup)'}
                  </small>
                </div>
                
                <div className="form-group full-width">
                  <label>Additional Details</label>
                  <textarea
                    name="description"
                    value={requestForm.description}
                    onChange={handleInputChange}
                    rows="4"
                    placeholder="Any special requirements, dietary restrictions, or additional information that would help match with donors..."
                  ></textarea>
                </div>
              </div>
              
              <div className="form-actions">
                <button type="button" className="header-btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="header-btn btn-primary-gradient">
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delivery Fee Payment Modal */}
      {showPaymentModal && pendingRequest && (
        <div className="modal-overlay" onClick={() => {}}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{maxWidth: '500px'}}>
            <div className="modal-header">
              <h2>🚚 Delivery Fee Payment</h2>
              <button className="modal-close" onClick={handleSkipPayment}>×</button>
            </div>
            
            <div className="payment-container" style={{padding: '20px'}}>
              <div style={{background: '#f0f9ff', padding: '20px', borderRadius: '12px', marginBottom: '20px', border: '2px solid #3b82f6'}}>
                <h3 style={{margin: '0 0 15px 0', color: '#1e40af', fontSize: '1.1rem'}}>📦 Request Summary</h3>
                <div style={{display: 'grid', gap: '8px', fontSize: '0.95rem'}}>
                  <p><strong>Food Type:</strong> {pendingRequest.foodType}</p>
                  <p><strong>Quantity:</strong> {pendingRequest.quantity}</p>
                  <p><strong>Delivery Address:</strong> {pendingRequest.address}</p>
                  <p><strong>Distance:</strong> {pendingRequest.distance} km</p>
                  <p><strong>Urgency:</strong> <span style={{textTransform: 'capitalize'}}>{pendingRequest.urgency}</span></p>
                </div>
              </div>

              <div style={{background: '#dcfce7', padding: '20px', borderRadius: '12px', marginBottom: '20px', border: '2px solid #22c55e'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px'}}>
                  <h3 style={{margin: 0, color: '#15803d'}}>💰 Payment Details</h3>
                </div>
                <div style={{fontSize: '0.9rem', color: '#166534', marginBottom: '15px'}}>
                  <p style={{margin: '5px 0'}}>✅ Food is <strong>FREE</strong> (donated by generous donors)</p>
                  <p style={{margin: '5px 0'}}>🚚 You only pay for delivery service</p>
                </div>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', background: 'white', borderRadius: '8px'}}>
                  <span style={{fontSize: '1.1rem', fontWeight: '600'}}>Delivery Fee:</span>
                  <span style={{fontSize: '1.5rem', fontWeight: 'bold', color: '#15803d'}}>₹{deliveryFee}</span>
                </div>
              </div>

              <div style={{marginBottom: '20px'}}>
                <label style={{display: 'block', marginBottom: '10px', fontWeight: '600', color: '#333'}}>Select Payment Method:</label>
                <div style={{display: 'grid', gap: '10px'}}>
                  <label style={{display: 'flex', alignItems: 'center', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', cursor: 'pointer', background: paymentMethod === 'upi' ? '#f0f9ff' : 'white', borderColor: paymentMethod === 'upi' ? '#3b82f6' : '#e5e7eb'}}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="upi"
                      checked={paymentMethod === 'upi'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      style={{marginRight: '10px'}}
                    />
                    <span>📱 UPI (GPay, PhonePe, Paytm)</span>
                  </label>
                  
                  <label style={{display: 'flex', alignItems: 'center', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', cursor: 'pointer', background: paymentMethod === 'card' ? '#f0f9ff' : 'white', borderColor: paymentMethod === 'card' ? '#3b82f6' : '#e5e7eb'}}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="card"
                      checked={paymentMethod === 'card'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      style={{marginRight: '10px'}}
                    />
                    <span>💳 Credit/Debit Card</span>
                  </label>
                  
                  <label style={{display: 'flex', alignItems: 'center', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', cursor: 'pointer', background: paymentMethod === 'netbanking' ? '#f0f9ff' : 'white', borderColor: paymentMethod === 'netbanking' ? '#3b82f6' : '#e5e7eb'}}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="netbanking"
                      checked={paymentMethod === 'netbanking'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      style={{marginRight: '10px'}}
                    />
                    <span>🏦 Net Banking</span>
                  </label>
                  
                  <label style={{display: 'flex', alignItems: 'center', padding: '12px', border: '2px solid #e5e7eb', borderRadius: '8px', cursor: 'pointer', background: paymentMethod === 'cod' ? '#f0f9ff' : 'white', borderColor: paymentMethod === 'cod' ? '#3b82f6' : '#e5e7eb'}}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      style={{marginRight: '10px'}}
                    />
                    <span>💵 Cash on Delivery</span>
                  </label>
                </div>
              </div>

              <div className="form-actions" style={{display: 'flex', gap: '10px', marginTop: '25px'}}>
                <button 
                  type="button" 
                  className="header-btn btn-secondary" 
                  onClick={handleSkipPayment}
                  style={{flex: 1}}
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  className="header-btn btn-primary-gradient" 
                  onClick={handlePaymentConfirmation}
                  style={{flex: 1}}
                >
                  Confirm Payment ₹{deliveryFee}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Message Center */}
      {showMessageCenter && (
        <MessageCenter 
          messages={messages}
          onClose={() => setShowMessageCenter(false)}
        />
      )}

      {/* Request Details Modal */}
      {showDetailsModal && selectedRequest && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Request Details</h2>
              <button className="modal-close" onClick={() => setShowDetailsModal(false)}>×</button>
            </div>
            
            <div className="request-form">
              <div className="form-grid">
                <div className="form-group">
                  <label>Request ID</label>
                  <input type="text" value={selectedRequest.id} readOnly />
                </div>
                
                <div className="form-group">
                  <label>Status</label>
                  <span className={`status-badge ${getStatusBadge(selectedRequest.status)}`} style={{display: 'inline-block', padding: '0.5rem 1rem', marginTop: '0.5rem'}}>
                    {selectedRequest.status}
                  </span>
                </div>

                {(() => {
                  const { required, fulfilled, remaining, percent, unit } = getFulfillment(selectedRequest);
                  return (
                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label>Fulfillment Progress</label>
                      <div className="fc-goal-header" style={{ fontSize: 13, marginTop: 6 }}>
                        <span>Donated: <strong>{fulfilled} / {required} {unit}</strong> ({remaining} {unit} remaining)</span>
                        <span><strong>{percent}%</strong></span>
                      </div>
                      <div className="fc-progress-track">
                        <div className="fc-progress-fill" style={{ width: `${percent}%` }} />
                      </div>
                      {selectedRequest.contributions?.length > 0 && (
                        <div style={{ marginTop: '0.75rem', fontSize: 13, color: 'var(--dark-gray)' }}>
                          <strong>Donor Contributions:</strong>
                          <ul style={{ margin: '0.35rem 0 0', paddingLeft: '1.25rem' }}>
                            {selectedRequest.contributions.map((c) => (
                              <li key={c.id}>
                                <strong>{c.donorName}</strong> contributed {c.quantity} {c.unit || unit}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  );
                })()}
                
                <div className="form-group">
                  <label>Organization Name</label>
                  <input type="text" value={selectedRequest.organization} readOnly />
                </div>
                
                <div className="form-group">
                  <label>Contact Email</label>
                  <input type="text" value={selectedRequest.email} readOnly />
                </div>
                
                <div className="form-group">
                  <label>Phone</label>
                  <input type="text" value={selectedRequest.phone || 'Not provided'} readOnly />
                </div>
                
                <div className="form-group">
                  <label>Address</label>
                  <input type="text" value={selectedRequest.address || 'Not provided'} readOnly />
                </div>
                
                <div className="form-group">
                  <label>Food Type</label>
                  <input type="text" value={selectedRequest.foodType} readOnly />
                </div>
                
                <div className="form-group">
                  <label>Quantity</label>
                  <input type="text" value={selectedRequest.quantity} readOnly />
                </div>
                
                <div className="form-group">
                  <label>Urgency Level</label>
                  <span className={`urgency-badge ${getUrgencyBadge(selectedRequest.urgency)}`} style={{display: 'inline-block', padding: '0.5rem 1rem', marginTop: '0.5rem', textTransform: 'capitalize'}}>
                    {selectedRequest.urgency}
                  </span>
                </div>
                
                <div className="form-group">
                  <label>Beneficiaries</label>
                  <input type="text" value={`${selectedRequest.beneficiaries} people`} readOnly />
                </div>
                
                <div className="form-group">
                  <label>Pickup Preference</label>
                  <input type="text" value={selectedRequest.pickupPreference || 'Not specified'} readOnly />
                </div>
                
                <div className="form-group">
                  <label>Storage Capacity</label>
                  <input type="text" value={selectedRequest.storageCapacity ? `${selectedRequest.storageCapacity} lbs` : 'Not specified'} readOnly />
                </div>
                
                <div className="form-group">
                  <label>Date Requested</label>
                  <input type="text" value={selectedRequest.dateRequested} readOnly />
                </div>
                
                <div className="form-group">
                  <label>Matched Donors</label>
                  <input type="text" value={selectedRequest.matchedDonors} readOnly />
                </div>
                
                {selectedRequest.description && (
                  <div className="form-group full-width">
                    <label>Additional Details</label>
                    <textarea value={selectedRequest.description} readOnly rows="4"></textarea>
                  </div>
                )}
              </div>
              
              <div className="form-actions">
                {selectedRequest.status === 'Pending' && (
                  <>
                    <button className="header-btn btn-danger" onClick={() => handleCancelRequest(selectedRequest.id)}>
                      Cancel Request
                    </button>
                    <button className="header-btn btn-secondary" onClick={() => {
                      setShowDetailsModal(false);
                      handleContactDonor(selectedRequest);
                    }}>
                      Contact Donor
                    </button>
                  </>
                )}
                {selectedRequest.status !== 'Pending' && (
                  <button className="header-btn btn-secondary" onClick={() => {
                    setShowDetailsModal(false);
                    handleContactDonor(selectedRequest);
                  }}>
                    Contact Donor
                  </button>
                )}
                <button className="header-btn btn-primary-gradient" onClick={() => setShowDetailsModal(false)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Cancel Request Modal */}
      {cancelTargetId !== null && (
        <div className="modal-overlay" onClick={() => setCancelTargetId(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="cancel-request-title">
            <div className="modal-header">
              <h3 id="cancel-request-title" className="modal-title">Cancel Request</h3>
              <button
                type="button"
                onClick={() => setCancelTargetId(null)}
                className="modal-close"
                aria-label="Close modal"
              >
                ×
              </button>
            </div>
            <p style={{ marginBottom: '1.5rem', color: 'var(--dark-gray)' }}>
              Are you sure you want to cancel this food request?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                onClick={() => setCancelTargetId(null)}
                className="btn btn-outline"
              >
                Keep Request
              </button>
              <button
                type="button"
                onClick={confirmCancelRequest}
                className="btn btn-danger"
              >
                Cancel Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SeekerDashboard;