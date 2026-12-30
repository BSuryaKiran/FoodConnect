import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sprout,
  ArrowLeft,
  UtensilsCrossed,
  Building2,
  ShieldCheck,
  LineChart,
  CheckCircle2
} from 'lucide-react';
import './Login.css';
import { authAPI } from '../services/api.js';
import { findUserByEmail, registerUser, updateUserLogin } from '../utils/database.js';

const DEMO_ACCOUNTS = {
  donor: {
    id: 'demo-donor-1',
    type: 'donor',
    email: 'donor@example.com',
    password: 'donor123',
    name: 'Green Valley Restaurant',
    phone: '9876543210',
    address: 'MG Road, Bengaluru, Karnataka',
    organization: 'Green Valley Restaurant'
  },
  recipient: {
    id: 'demo-recipient-1',
    type: 'recipient',
    email: 'seeker@example.com',
    password: 'seeker123',
    name: 'Goonj Community Center',
    phone: '9876543211',
    address: 'Connaught Place, New Delhi',
    organization: 'Goonj Community Center'
  },
  admin: {
    id: 'demo-admin-1',
    type: 'admin',
    email: 'admin@example.com',
    password: 'admin123',
    name: 'Platform Admin',
    phone: '9876543212',
    address: 'FoodConnect HQ, Hyderabad',
    organization: 'FoodConnect'
  },
  analyst: {
    id: 'demo-analyst-1',
    type: 'analyst',
    email: 'analyst@example.com',
    password: 'analyst123',
    name: 'Data Analyst',
    phone: '9876543213',
    address: 'Koramangala, Bengaluru',
    organization: 'FoodConnect Analytics'
  }
};

const ROLE_LABELS = {
  donor: 'Food Donor',
  recipient: 'Recipient Org',
  admin: 'Admin',
  analyst: 'Data Analyst'
};

const Login = ({ onLogin }) => {
  const navigate = useNavigate();
  const [userType, setUserType] = useState('donor');
  const [isRegistering, setIsRegistering] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: '',
    address: '',
    organization: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [redirectRole, setRedirectRole] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0);

  const calculatePasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;
    return strength;
  };

  const getPasswordStrengthLabel = (strength) => {
    if (strength === 0) return { label: '', color: '' };
    if (strength <= 2) return { label: 'Weak', color: '#ff4757' };
    if (strength <= 4) return { label: 'Medium', color: '#ffa502' };
    return { label: 'Strong', color: '#26de81' };
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Update password strength for registration
    if (name === 'password' && isRegistering) {
      setPasswordStrength(calculatePasswordStrength(value));
    }
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Email validation
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    
    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (isRegistering) {
      // Strong password validation for registration
      if (formData.password.length < 8) {
        newErrors.password = 'Password must be at least 8 characters';
      } else if (!/[A-Z]/.test(formData.password)) {
        newErrors.password = 'Password must contain at least one uppercase letter';
      } else if (!/[a-z]/.test(formData.password)) {
        newErrors.password = 'Password must contain at least one lowercase letter';
      } else if (!/[0-9]/.test(formData.password)) {
        newErrors.password = 'Password must contain at least one number';
      } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(formData.password)) {
        newErrors.password = 'Password must contain at least one special character (!@#$%^&*...)';
      }
    } else {
      // Basic validation for login
      if (formData.password.length < 6) {
        newErrors.password = 'Password must be at least 6 characters';
      }
    }

    // Registration-specific validations
    if (isRegistering) {
      if (!formData.name) {
        newErrors.name = 'Name is required';
      }
      
      if (!formData.phone) {
        newErrors.phone = 'Phone number is required';
      } else if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) {
        newErrors.phone = 'Please enter a valid 10-digit phone number';
      }
      
      if (!formData.address) {
        newErrors.address = 'Address is required';
      }
      
      // Organization is required for donors and recipients
      if ((userType === 'donor' || userType === 'recipient') && !formData.organization) {
        newErrors.organization = userType === 'donor' 
          ? 'Organization/Restaurant name is required'
          : 'Organization name is required';
      }
      
      // Additional validation for analyst role
      if (userType === 'analyst' && !formData.organization) {
        newErrors.organization = 'Institution/Company name is required';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const triggerLoginRedirect = (userData, message) => {
    setSuccessMessage(message);
    setRedirectRole(ROLE_LABELS[userData.type] || 'dashboard');
    setIsRedirecting(true);
    setShowSuccessDialog(true);
    setTimeout(() => {
      onLogin(userData);
    }, 1150);
  };

  const initializeEmptyUserData = (email, type) => {
    const key = email.toLowerCase();
    if (type === 'donor') {
      localStorage.setItem(`donations_${key}`, JSON.stringify([]));
    } else if (type === 'recipient') {
      localStorage.setItem(`seekerRequests_${key}`, JSON.stringify([]));
      localStorage.setItem(`receivedFood_${key}`, JSON.stringify([]));
    }
    localStorage.setItem(`messages_${key}`, JSON.stringify([]));
    localStorage.setItem(`notifications_${key}`, JSON.stringify([]));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      if (isRegistering) {
        if (userType === 'admin') {
          setErrors({ general: 'Admin accounts cannot be self-registered. Please sign in with admin credentials.' });
          return;
        }
        const normalizedEmail = formData.email.trim().toLowerCase();
        try {
          // Register new user via API
          const response = await authAPI.register({
            email: normalizedEmail,
            password: formData.password,
            name: formData.name.trim(),
            phone: formData.phone.trim(),
            address: formData.address.trim(),
            organization: formData.organization.trim(),
            type: userType
          });

          if (response.success) {
            initializeEmptyUserData(normalizedEmail, userType);
            setSuccessMessage('Account registered successfully! Please sign in.');
            setShowSuccessDialog(true);
            setFormData({
              email: '',
              password: '',
              name: '',
              phone: '',
              address: '',
              organization: ''
            });
            setTimeout(() => {
              setShowSuccessDialog(false);
              setIsRegistering(false);
            }, 2000);
          }
        } catch (apiError) {
          // Fallback to local storage when backend/MongoDB is unavailable
          console.warn('API unavailable, registering locally:', apiError.message);
          registerUser({
            email: normalizedEmail,
            password: formData.password,
            name: formData.name.trim(),
            phone: formData.phone.trim(),
            address: formData.address.trim(),
            organization: formData.organization.trim(),
            type: userType,
            isNewUser: true
          });
          initializeEmptyUserData(normalizedEmail, userType);
          setSuccessMessage('Account registered locally! Please sign in to start with a fresh dashboard.');
          setShowSuccessDialog(true);
          setFormData({
            email: '',
            password: '',
            name: '',
            phone: '',
            address: '',
            organization: ''
          });
          setTimeout(() => {
            setShowSuccessDialog(false);
            setIsRegistering(false);
          }, 2000);
        }
      } else {
        const normalizedEmail = formData.email.trim().toLowerCase();

        // Check built-in demo account for instant sign-in without MongoDB
        const demoAccount = DEMO_ACCOUNTS[userType];
        if (
          demoAccount &&
          normalizedEmail === demoAccount.email.toLowerCase() &&
          formData.password === demoAccount.password
        ) {
          const userData = {
            type: demoAccount.type,
            email: demoAccount.email,
            name: demoAccount.name,
            phone: demoAccount.phone,
            address: demoAccount.address,
            organization: demoAccount.organization,
            id: demoAccount.id
          };
          triggerLoginRedirect(userData, 'Welcome back!');
          return;
        }

        // Check if user accidentally entered another role's demo email
        const otherDemo = Object.values(DEMO_ACCOUNTS).find(
          (acc) => acc.email.toLowerCase() === normalizedEmail
        );
        if (otherDemo && otherDemo.type !== userType) {
          setErrors({
            general: `This demo account is for ${ROLE_LABELS[otherDemo.type]}. Please select that role above.`
          });
          return;
        }

        // Sign in - authenticate user via API, with localStorage fallback
        try {
          const response = await authAPI.login({
            email: formData.email,
            password: formData.password,
            userType: userType
          });

          if (response.success) {
            const userData = {
              type: response.user.type,
              email: response.user.email,
              name: response.user.name,
              phone: response.user.phone,
              address: response.user.address,
              organization: response.user.organization,
              id: response.user.id
            };

            triggerLoginRedirect(userData, 'Welcome back!');
          }
        } catch (apiError) {
          // Fallback to localStorage users when backend/MongoDB is unavailable
          console.warn('API unavailable, checking local users:', apiError.message);
          const localUser = findUserByEmail(normalizedEmail);
          if (localUser) {
            if (localUser.type !== userType) {
              setErrors({
                general: `This account is registered as ${ROLE_LABELS[localUser.type] || localUser.type}. Please select the correct user type.`
              });
              return;
            }
            if (localUser.password !== formData.password) {
              setErrors({ general: 'Incorrect password' });
              return;
            }
            updateUserLogin(normalizedEmail);
            const userData = {
              type: localUser.type,
              email: localUser.email,
              name: localUser.name,
              phone: localUser.phone,
              address: localUser.address,
              organization: localUser.organization,
              id: localUser.id,
              isNewUser: Boolean(localUser.isNewUser)
            };
            triggerLoginRedirect(userData, 'Welcome back!');
            return;
          }
          throw apiError;
        }
      }
    } catch (error) {
      console.error('Authentication error:', error);
      setErrors({ general: error.message || 'An error occurred. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFillDemoCredentials = (role = userType) => {
    const account = DEMO_ACCOUNTS[role];
    if (!account) return;
    setUserType(role);
    setIsRegistering(false);
    setFormData({
      email: account.email,
      password: account.password,
      name: '',
      phone: '',
      address: '',
      organization: ''
    });
    setErrors({});
    setPasswordStrength(0);
  };

  const toggleMode = () => {
    setIsRegistering(!isRegistering);
    setFormData({
      email: '',
      password: '',
      name: '',
      phone: '',
      address: '',
      organization: ''
    });
    setErrors({});
    setPasswordStrength(0);
  };

  const closeSuccessDialog = () => {
    setShowSuccessDialog(false);
    setSuccessMessage('');
  };

  return (
    <div className="login-container">
      <header className="login-header">
        <div className="header-nav">
          <button 
            className="back-home-btn"
            onClick={() => navigate('/')}
            type="button"
          >
            <ArrowLeft size={16} /> Back to Home
          </button>
        </div>
        <div className="logo">
          <span className="logo-badge" aria-hidden="true">
            <Sprout size={24} strokeWidth={2.2} />
          </span>
          <h1>FoodConnect</h1>
        </div>
        <p className="tagline">Reduce food wastage, improve food security</p>
      </header>

      <main className="login-main">
        <section className="login-card card fade-in">
          <h2 className="login-title">{isRegistering ? 'Create Account' : 'Welcome Back'}</h2>
          <p className="login-subtitle">{isRegistering ? 'Register to get started' : 'Sign in to continue'}</p>

          {/* User Type Selection */}
          <div className="user-type-selector">
            <button
              type="button"
              className={`type-btn ${userType === 'donor' ? 'active' : ''}`}
              onClick={() => {
                setUserType('donor');
                setFormData({
                  email: '',
                  password: '',
                  name: '',
                  phone: '',
                  address: '',
                  organization: ''
                });
                setErrors({});
                setPasswordStrength(0);
              }}
            >
              <span className="type-icon" aria-hidden="true"><UtensilsCrossed size={20} /></span>
              <span>Food Donor</span>
            </button>
            <button
              type="button"
              className={`type-btn ${userType === 'recipient' ? 'active' : ''}`}
              onClick={() => {
                setUserType('recipient');
                setFormData({
                  email: '',
                  password: '',
                  name: '',
                  phone: '',
                  address: '',
                  organization: ''
                });
                setErrors({});
                setPasswordStrength(0);
              }}
            >
              <span className="type-icon" aria-hidden="true"><Building2 size={20} /></span>
              <span>Recipient Org</span>
            </button>
            <button
              type="button"
              className={`type-btn ${userType === 'admin' ? 'active' : ''}`}
              onClick={() => {
                setUserType('admin');
                setIsRegistering(false);
                setFormData({
                  email: '',
                  password: '',
                  name: '',
                  phone: '',
                  address: '',
                  organization: ''
                });
                setErrors({});
                setPasswordStrength(0);
              }}
            >
              <span className="type-icon" aria-hidden="true"><ShieldCheck size={20} /></span>
              <span>Admin</span>
            </button>
            <button
              type="button"
              className={`type-btn ${userType === 'analyst' ? 'active' : ''}`}
              onClick={() => {
                setUserType('analyst');
                setFormData({
                  email: '',
                  password: '',
                  name: '',
                  phone: '',
                  address: '',
                  organization: ''
                });
                setErrors({});
                setPasswordStrength(0);
              }}
            >
              <span className="type-icon" aria-hidden="true"><LineChart size={20} /></span>
              <span>Data Analyst</span>
            </button>
          </div>

          {/* Demo Credentials Helper (Available for all roles) */}
          {!isRegistering && (
            <div className="demo-credentials-box">
              <div className="demo-credentials-header">
                <span className="demo-credentials-title">Demo Credentials — {ROLE_LABELS[userType]}</span>
                <span className="demo-mode-badge">No MongoDB needed</span>
              </div>
              <div className="demo-credentials-info">
                <div><strong>Email:</strong> <code>{DEMO_ACCOUNTS[userType].email}</code></div>
                <div><strong>Password:</strong> <code>{DEMO_ACCOUNTS[userType].password}</code></div>
              </div>
              <button
                type="button"
                className="btn-fill-demo"
                onClick={() => handleFillDemoCredentials(userType)}
              >
                Fill Demo Credentials
              </button>
            </div>
          )}

          {/* Login/Register Form */}
          <form onSubmit={handleSubmit} className="login-form" noValidate>
            {errors.general && (
              <div className="alert alert-error">
                {errors.general}
              </div>
            )}

            {/* Registration fields */}
            {isRegistering && (
              <>
                <div className="form-group">
                  <label htmlFor="name" className="form-label">
                    Full Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    className="form-input"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    autoFocus
                  />
                  {errors.name && (
                    <span className="form-error">{errors.name}</span>
                  )}
                </div>

                {(userType === 'donor' || userType === 'recipient' || userType === 'analyst') && (
                  <div className="form-group">
                    <label htmlFor="organization" className="form-label">
                      {userType === 'donor' && 'Organization/Restaurant Name'}
                      {userType === 'recipient' && 'Organization Name'}
                      {userType === 'analyst' && 'Institution/Company Name'}
                    </label>
                    <input
                      type="text"
                      id="organization"
                      name="organization"
                      className="form-input"
                      placeholder={
                        userType === 'donor' ? 'Enter organization or restaurant name' :
                        userType === 'recipient' ? 'Enter organization name' :
                        userType === 'analyst' ? 'Enter institution or company name' : ''
                      }
                      value={formData.organization}
                      onChange={handleInputChange}
                      required
                    />
                    {errors.organization && (
                      <span className="form-error">{errors.organization}</span>
                    )}
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="phone" className="form-label">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    className="form-input"
                    placeholder="Enter your phone number"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                  />
                  {errors.phone && (
                    <span className="form-error">{errors.phone}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="address" className="form-label">
                    Address
                  </label>
                  <textarea
                    id="address"
                    name="address"
                    className="form-input form-textarea"
                    placeholder="Enter your address"
                    value={formData.address}
                    onChange={handleInputChange}
                    required
                    rows="3"
                  />
                  {errors.address && (
                    <span className="form-error">{errors.address}</span>
                  )}
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                className="form-input"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleInputChange}
                required
                autoFocus={!isRegistering}
                autoComplete="email"
              />
              {errors.email && (
                <span className="form-error">{errors.email}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                className="form-input"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleInputChange}
                required
                autoComplete={isRegistering ? "new-password" : "current-password"}
              />
              {isRegistering && formData.password && (
                <div style={{marginTop: '0.5rem'}}>
                  <div style={{display: 'flex', gap: '0.25rem', marginBottom: '0.25rem'}}>
                    {[1, 2, 3, 4, 5, 6].map(level => (
                      <div 
                        key={level}
                        style={{
                          height: '4px',
                          flex: 1,
                          borderRadius: '2px',
                          backgroundColor: level <= passwordStrength ? getPasswordStrengthLabel(passwordStrength).color : '#e0e0e0',
                          transition: 'background-color 0.3s ease'
                        }}
                      />
                    ))}
                  </div>
                  {passwordStrength > 0 && (
                    <small style={{fontSize: '0.875rem', color: getPasswordStrengthLabel(passwordStrength).color, fontWeight: 500}}>
                      {getPasswordStrengthLabel(passwordStrength).label}
                    </small>
                  )}
                </div>
              )}
              {isRegistering && (
                <small className="form-helper" style={{display: 'block', marginTop: '0.5rem', fontSize: '0.875rem', color: '#666'}}>
                  Password must be at least 8 characters and include uppercase, lowercase, number, and special character
                </small>
              )}
              {errors.password && (
                <span className="form-error">{errors.password}</span>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary login-btn"
              disabled={isLoading}
            >
              {isLoading ? (isRegistering ? 'Creating Account...' : 'Signing in...') : (isRegistering ? 'Register' : 'Sign In')}
            </button>

            {userType !== 'admin' && (
              <button
                type="button"
                className="btn btn-outline toggle-btn"
                onClick={toggleMode}
              >
                {isRegistering ? 'Already have an account? Sign In' : 'Don\'t have an account? Register'}
              </button>
            )}
          </form>

        </section>

        {/* Animated Sign-In Redirect Overlay / Registration Dialog */}
        {showSuccessDialog && isRedirecting ? (
          <div className="redirect-overlay" role="status" aria-live="polite">
            <div className="redirect-card">
              <div className="redirect-check-wrap" aria-hidden="true">
                <span className="redirect-ring" />
                <svg className="redirect-checkmark" viewBox="0 0 52 52">
                  <circle className="redirect-circle" cx="26" cy="26" r="24" fill="none" />
                  <path className="redirect-tick" fill="none" d="M14.5 27l7.5 7.5 15.5-16" />
                </svg>
              </div>
              <h3 className="redirect-title">{successMessage}</h3>
              <p className="redirect-subtitle">
                Redirecting to your {redirectRole} dashboard…
              </p>
              <div className="redirect-progress">
                <div className="redirect-progress-bar" />
              </div>
            </div>
          </div>
        ) : showSuccessDialog && (
          <div className="dialog-overlay" onClick={closeSuccessDialog}>
            <div className="dialog-content" onClick={(e) => e.stopPropagation()}>
              <div className="success-icon" aria-hidden="true">
                <CheckCircle2 size={44} strokeWidth={2} />
              </div>
              <h3>{successMessage}</h3>
              <button type="button" className="btn btn-primary" onClick={closeSuccessDialog}>
                OK
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Login;
