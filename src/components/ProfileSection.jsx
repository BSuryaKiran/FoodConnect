import React, { useState, useEffect } from 'react';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Building2,
  Edit3,
  Save,
  X,
  CheckCircle2,
  Shield
} from 'lucide-react';
import { updateUserProfile } from '../utils/database.js';
import { authAPI } from '../services/api.js';

const ROLE_LABELS = {
  donor: 'Food Donor',
  recipient: 'Recipient Org',
  seeker: 'Recipient Org',
  admin: 'Administrator',
  analyst: 'Data Analyst'
};

const ORG_LABELS = {
  donor: 'Organization / Restaurant Name',
  recipient: 'Organization Name',
  seeker: 'Organization Name',
  analyst: 'Institution / Company Name',
  admin: 'Organization'
};

const ProfileSection = ({ user, onUpdateUser }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [savedMessage, setSavedMessage] = useState('');
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    organization: user?.organization || '',
    address: user?.address || ''
  });

  useEffect(() => {
    setFormData({
      name: user?.name || '',
      phone: user?.phone || '',
      organization: user?.organization || '',
      address: user?.address || ''
    });
  }, [user]);

  const initials = (user?.name || 'FC')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const roleLabel = ROLE_LABELS[user?.type] || 'User';
  const orgLabel = ORG_LABELS[user?.type] || 'Organization';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (savedMessage) setSavedMessage('');
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.name.trim()) nextErrors.name = 'Full name is required';
    if (formData.phone && !/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) {
      nextErrors.phone = 'Enter a valid 10-digit phone number';
    }
    if (user?.type !== 'admin' && !formData.organization.trim()) {
      nextErrors.organization = `${orgLabel} is required`;
    }
    if (!formData.address.trim() && user?.type !== 'admin') {
      nextErrors.address = 'Address is required';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const updates = {
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      organization: formData.organization.trim(),
      address: formData.address.trim()
    };

    // Persist in foodconnect_users if this account exists in localStorage
    if (user?.id) {
      updateUserProfile(user.id, updates);
      if (!String(user.id).startsWith('demo-')) {
        authAPI.updateProfile(user.id, updates).catch((err) => {
          console.warn('MongoDB profile update skipped:', err.message);
        });
      }
    }

    const updatedUser = {
      ...user,
      ...updates
    };

    if (onUpdateUser) {
      onUpdateUser(updatedUser);
    }

    setIsEditing(false);
    setSavedMessage('Profile updated and saved successfully.');
    setTimeout(() => setSavedMessage(''), 3500);
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      phone: user?.phone || '',
      organization: user?.organization || '',
      address: user?.address || ''
    });
    setErrors({});
    setIsEditing(false);
  };

  return (
    <section className="fc-profile-grid">
      {/* Summary Card */}
      <div className="fc-panel fc-profile-summary">
        <div className="fc-profile-avatar">{initials}</div>
        <h2 className="fc-profile-name">{user?.name || 'User'}</h2>
        <span className="fc-role-pill">{roleLabel}</span>
        <p className="fc-profile-email">{user?.email}</p>

        <div className="fc-profile-meta-list">
          <div className="fc-profile-meta-item">
            <Shield size={15} />
            <span>
              {String(user?.id || '').startsWith('demo-')
                ? 'Demo Account'
                : 'Local Registered Account'}
            </span>
          </div>
          {user?.organization && (
            <div className="fc-profile-meta-item">
              <Building2 size={15} />
              <span>{user.organization}</span>
            </div>
          )}
        </div>
      </div>

      {/* Details / Edit Form Card */}
      <div className="fc-panel">
        <div className="fc-panel-header">
          <h2 className="fc-panel-title">
            <User size={17} /> Account Details
          </h2>
          {!isEditing && (
            <button
              type="button"
              className="fc-btn-sm fc-btn-approve"
              onClick={() => setIsEditing(true)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
            >
              <Edit3 size={14} /> Edit Profile
            </button>
          )}
        </div>

        {savedMessage && (
          <div className="fc-profile-alert" role="status">
            <CheckCircle2 size={16} />
            <span>{savedMessage}</span>
          </div>
        )}

        {!isEditing ? (
          <div className="fc-profile-details">
            <div className="fc-profile-field">
              <span className="fc-profile-field-label">
                <User size={14} /> Full Name
              </span>
              <span className="fc-profile-field-value">{user?.name || 'Not provided'}</span>
            </div>

            <div className="fc-profile-field">
              <span className="fc-profile-field-label">
                <Mail size={14} /> Email Address
              </span>
              <span className="fc-profile-field-value">{user?.email || 'Not provided'}</span>
            </div>

            <div className="fc-profile-field">
              <span className="fc-profile-field-label">
                <Building2 size={14} /> {orgLabel}
              </span>
              <span className="fc-profile-field-value">{user?.organization || 'Not provided'}</span>
            </div>

            <div className="fc-profile-field">
              <span className="fc-profile-field-label">
                <Phone size={14} /> Phone Number
              </span>
              <span className="fc-profile-field-value">{user?.phone || 'Not provided'}</span>
            </div>

            <div className="fc-profile-field fc-profile-field-full">
              <span className="fc-profile-field-label">
                <MapPin size={14} /> Address
              </span>
              <span className="fc-profile-field-value">{user?.address || 'Not provided'}</span>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="fc-profile-form">
            <div className="fc-profile-form-grid">
              <div className="form-group">
                <label htmlFor="profile-name" className="form-label">Full Name *</label>
                <input
                  id="profile-name"
                  name="name"
                  type="text"
                  className="form-input"
                  value={formData.name}
                  onChange={handleChange}
                />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="profile-email" className="form-label">Email Address</label>
                <input
                  id="profile-email"
                  type="email"
                  className="form-input fc-input-readonly"
                  value={user?.email || ''}
                  disabled
                />
              </div>

              <div className="form-group">
                <label htmlFor="profile-org" className="form-label">{orgLabel}</label>
                <input
                  id="profile-org"
                  name="organization"
                  type="text"
                  className="form-input"
                  value={formData.organization}
                  onChange={handleChange}
                />
                {errors.organization && <span className="form-error">{errors.organization}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="profile-phone" className="form-label">Phone Number</label>
                <input
                  id="profile-phone"
                  name="phone"
                  type="tel"
                  className="form-input"
                  placeholder="10-digit phone number"
                  value={formData.phone}
                  onChange={handleChange}
                />
                {errors.phone && <span className="form-error">{errors.phone}</span>}
              </div>

              <div className="form-group fc-profile-field-full">
                <label htmlFor="profile-address" className="form-label">Address</label>
                <textarea
                  id="profile-address"
                  name="address"
                  className="form-textarea"
                  rows="3"
                  value={formData.address}
                  onChange={handleChange}
                />
                {errors.address && <span className="form-error">{errors.address}</span>}
              </div>
            </div>

            <div className="fc-profile-actions">
              <button
                type="button"
                className="fc-btn-sm fc-btn-neutral"
                onClick={handleCancel}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.6rem 1rem' }}
              >
                <X size={15} /> Cancel
              </button>
              <button
                type="submit"
                className="fc-cta-btn"
              >
                <Save size={15} /> Save Changes
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};

export default ProfileSection;
