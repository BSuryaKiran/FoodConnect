/**
 * Shared real-time localStorage store for cross-role sync
 * Connects DonorDashboard and SeekerDashboard in real time
 * within the same tab (custom event) and across tabs (storage event).
 */

import { donationsAPI, requestsAPI, reportsAPI, notificationsAPI } from '../services/api.js';

const KEYS = {
  DONATIONS: 'foodconnect_shared_donations',
  REQUESTS: 'foodconnect_shared_requests',
  REPORTS: 'foodconnect_shared_reports'
};

// Fire-and-forget MongoDB mirror (keeps localStorage real-time even if API is offline)
const mirrorToDB = (fn) => {
  Promise.resolve()
    .then(fn)
    .catch((err) => {
      console.warn('MongoDB sync skipped:', err.message);
    });
};

export const SYNC_EVENT = 'foodconnect:sync';

export const notifySync = () => {
  window.dispatchEvent(new CustomEvent(SYNC_EVENT));
};

export const subscribeToSync = (callback) => {
  const handleStorage = (e) => {
    if (
      !e.key ||
      e.key === KEYS.DONATIONS ||
      e.key === KEYS.REQUESTS ||
      e.key === KEYS.REPORTS ||
      e.key.startsWith('donations_') ||
      e.key.startsWith('seekerRequests_') ||
      e.key.startsWith('notifications_')
    ) {
      callback();
    }
  };

  window.addEventListener(SYNC_EVENT, callback);
  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener(SYNC_EVENT, callback);
    window.removeEventListener('storage', handleStorage);
  };
};

// ==================== SHARED DONATIONS ====================

export const getSharedDonations = () => {
  try {
    const raw = localStorage.getItem(KEYS.DONATIONS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveSharedDonations = (list) => {
  localStorage.setItem(KEYS.DONATIONS, JSON.stringify(list));
  notifySync();
};

export const upsertSharedDonation = (donation) => {
  const list = getSharedDonations();
  const idx = list.findIndex((d) => d.id === donation.id);
  const record = idx !== -1 ? { ...list[idx], ...donation } : donation;
  if (idx !== -1) {
    list[idx] = record;
  } else {
    list.unshift(record);
  }
  saveSharedDonations(list);
  mirrorToDB(() => donationsAPI.syncDonation({ ...record, clientId: String(record.id) }));
  return list;
};

export const removeSharedDonation = (donationId) => {
  const list = getSharedDonations().filter((d) => d.id !== donationId);
  saveSharedDonations(list);
  mirrorToDB(() => donationsAPI.deleteByClientId(String(donationId)));
  return list;
};

export const claimSharedDonation = (donationId, recipientUser) => {
  const list = getSharedDonations();
  const idx = list.findIndex((d) => d.id === donationId);
  if (idx === -1) return null;

  const updatedDonation = {
    ...list[idx],
    status: 'claimed',
    claimedBy: recipientUser?.name || recipientUser?.organization || 'Recipient Organization',
    claimedByEmail: recipientUser?.email || '',
    claimedAt: new Date().toISOString()
  };

  list[idx] = updatedDonation;
  localStorage.setItem(KEYS.DONATIONS, JSON.stringify(list));

  // Sync back to the donor's own donations list if present
  if (updatedDonation.donorEmail) {
    const donorKey = `donations_${updatedDonation.donorEmail}`;
    try {
      const donorList = JSON.parse(localStorage.getItem(donorKey) || '[]');
      const dIdx = donorList.findIndex((d) => d.id === donationId);
      if (dIdx !== -1) {
        donorList[dIdx] = { ...donorList[dIdx], ...updatedDonation };
        localStorage.setItem(donorKey, JSON.stringify(donorList));
      }
    } catch {
      // ignore parse errors
    }
  }

  notifySync();
  mirrorToDB(() => donationsAPI.syncDonation({ ...updatedDonation, clientId: String(updatedDonation.id) }));
  return updatedDonation;
};

// ==================== SHARED REQUESTS ====================

export const getSharedRequests = () => {
  try {
    const raw = localStorage.getItem(KEYS.REQUESTS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveSharedRequests = (list) => {
  localStorage.setItem(KEYS.REQUESTS, JSON.stringify(list));
  notifySync();
};

export const upsertSharedRequest = (request) => {
  const list = getSharedRequests();
  const idx = list.findIndex((r) => r.id === request.id);
  const normalized = {
    fulfilledQuantity: 0,
    contributions: [],
    ...request
  };
  if (idx !== -1) {
    list[idx] = { ...list[idx], ...normalized };
  } else {
    list.unshift(normalized);
  }
  saveSharedRequests(list);
  mirrorToDB(() => requestsAPI.syncRequest({ ...normalized, clientId: String(normalized.id) }));
  return list;
};

export const contributeToSharedRequest = (requestId, amount, donorUser, sourceDonationId = null) => {
  const list = getSharedRequests();
  const idx = list.findIndex((r) => r.id === requestId);
  if (idx === -1) return null;

  const target = list[idx];
  const requiredQty = parseFloat(target.quantity) || 0;
  const currentFulfilled = parseFloat(target.fulfilledQuantity) || 0;
  const addedQty = Math.min(Math.max(0, parseFloat(amount) || 0), Math.max(0, requiredQty - currentFulfilled));

  if (addedQty <= 0) return null;

  const nextFulfilled = Number((currentFulfilled + addedQty).toFixed(2));
  const nextStatus = nextFulfilled >= requiredQty ? 'Fulfilled' : 'Partially Fulfilled';

  const contribution = {
    id: Date.now(),
    donorName: donorUser?.name || 'Food Donor',
    donorEmail: donorUser?.email || '',
    donorPhone: donorUser?.phone || '',
    donorOrganization: donorUser?.organization || '',
    donorAddress: donorUser?.address || '',
    quantity: addedQty,
    unit: target.unit || 'kg',
    sourceDonationId,
    contributedAt: new Date().toISOString()
  };

  const updatedRequest = {
    ...target,
    fulfilledQuantity: nextFulfilled,
    status: nextStatus,
    contributions: [...(target.contributions || []), contribution]
  };

  list[idx] = updatedRequest;
  localStorage.setItem(KEYS.REQUESTS, JSON.stringify(list));

  // Sync back to recipient's own seekerRequests list
  if (updatedRequest.ownerEmail) {
    const recipientKey = `seekerRequests_${updatedRequest.ownerEmail}`;
    try {
      const reqList = JSON.parse(localStorage.getItem(recipientKey) || '[]');
      const rIdx = reqList.findIndex((r) => r.id === requestId);
      if (rIdx !== -1) {
        reqList[rIdx] = { ...reqList[rIdx], ...updatedRequest };
        localStorage.setItem(recipientKey, JSON.stringify(reqList));
      }
    } catch {
      // ignore parse errors
    }
  }

  notifySync();
  mirrorToDB(() => requestsAPI.syncRequest({ ...updatedRequest, clientId: String(updatedRequest.id) }));
  return updatedRequest;
};

// ==================== COMMUNITY EVENT REGISTRATIONS ====================

export const getEventRegistrations = (userKey) => {
  try {
    const raw = localStorage.getItem(`eventRegistrations_${userKey}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveEventRegistrations = (userKey, eventIds) => {
  localStorage.setItem(`eventRegistrations_${userKey}`, JSON.stringify(eventIds));
};

// ==================== SHARED ISSUE REPORTS ====================

const pushUserNotification = (userEmail, notification) => {
  if (!userEmail) return;
  const key = `notifications_${userEmail.toLowerCase()}`;
  try {
    const existing = JSON.parse(localStorage.getItem(key) || '[]');
    const next = [
      {
        id: Date.now() + Math.floor(Math.random() * 1000),
        timestamp: new Date().toISOString(),
        read: false,
        ...notification
      },
      ...existing
    ];
    localStorage.setItem(key, JSON.stringify(next));
    mirrorToDB(() =>
      notificationsAPI.createNotification({
        userEmail: userEmail.toLowerCase(),
        type: notification.type || 'info',
        title: notification.title || 'Notification',
        message: notification.message || '',
        read: false
      })
    );
  } catch {
    // ignore parse errors
  }
};

export const getSharedReports = () => {
  try {
    const raw = localStorage.getItem(KEYS.REPORTS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveSharedReports = (list) => {
  localStorage.setItem(KEYS.REPORTS, JSON.stringify(list));
  notifySync();
};

export const submitSharedReport = (report) => {
  const list = getSharedReports();
  const entry = {
    id: Date.now(),
    status: 'Open',
    replies: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...report
  };
  list.unshift(entry);
  localStorage.setItem(KEYS.REPORTS, JSON.stringify(list));

  // Notify admin inbox (shared key read by AdminDashboard)
  pushUserNotification('admin@example.com', {
    type: report.priority === 'high' ? 'warning' : 'info',
    title: `New Issue Report (${report.priority || 'medium'})`,
    message: `${report.reporterName || 'User'} reported "${report.subCategory}" under ${report.category}.`
  });

  notifySync();
  mirrorToDB(() => reportsAPI.syncReport({ ...entry, clientId: String(entry.id) }));
  return entry;
};

export const updateSharedReport = (reportId, { status, replyText, adminUser }) => {
  const list = getSharedReports();
  const idx = list.findIndex((r) => r.id === reportId);
  if (idx === -1) return null;

  const target = list[idx];
  const nextReplies = [...(target.replies || [])];
  const trimmedReply = (replyText || '').trim();

  if (trimmedReply) {
    nextReplies.push({
      id: Date.now(),
      sender: adminUser?.name || 'Platform Admin',
      senderRole: 'admin',
      message: trimmedReply,
      createdAt: new Date().toISOString()
    });
  }

  const nextStatus = status || target.status;
  const updated = {
    ...target,
    status: nextStatus,
    replies: nextReplies,
    updatedAt: new Date().toISOString()
  };

  list[idx] = updated;
  localStorage.setItem(KEYS.REPORTS, JSON.stringify(list));

  // Push live notification back to the reporting donor/recipient
  const statusChanged = status && status !== target.status;
  if (updated.reporterEmail && (statusChanged || trimmedReply)) {
    const summaryParts = [];
    if (statusChanged) summaryParts.push(`Status changed to "${nextStatus}"`);
    if (trimmedReply) summaryParts.push(`Admin replied: "${trimmedReply.slice(0, 80)}${trimmedReply.length > 80 ? '…' : ''}"`);
    pushUserNotification(updated.reporterEmail, {
      type: nextStatus === 'Resolved' ? 'success' : trimmedReply ? 'message' : 'info',
      title: `Update on Report: ${updated.subCategory}`,
      message: summaryParts.join(' · ')
    });
  }

  notifySync();
  mirrorToDB(() => reportsAPI.syncReport({ ...updated, clientId: String(updated.id) }));
  return updated;
};
