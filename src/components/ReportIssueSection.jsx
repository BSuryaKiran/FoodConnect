import React, { useState, useEffect, useMemo } from 'react';
import {
  Flag,
  Send,
  CheckCircle2,
  MessageSquare,
  Clock,
  Inbox
} from 'lucide-react';
import {
  getSharedReports,
  submitSharedReport,
  subscribeToSync
} from '../utils/sharedStore.js';

const REPORT_CATEGORIES = {
  'Food Safety & Quality': [
    'Expired or spoiled food',
    'Improper packaging',
    'Temperature / storage issue',
    'Mislabelled items'
  ],
  'Pickup & Logistics': [
    'Late or missed pickup',
    'Wrong pickup address',
    'Quantity mismatch',
    'Delivery delay'
  ],
  'Communication & Conduct': [
    'Unresponsive donor/recipient',
    'Rude or unprofessional behavior',
    'Misleading listing details'
  ],
  'Platform & Technical': [
    'Bug or broken page',
    'Notification issue',
    'Account / profile issue',
    'Other'
  ]
};

const CATEGORY_KEYS = Object.keys(REPORT_CATEGORIES);

const getReportStatusClass = (status) => {
  switch (status) {
    case 'Resolved':
      return 'fc-status-completed';
    case 'In Review':
      return 'fc-status-claimed';
    case 'Dismissed':
      return 'fc-status-danger';
    default:
      return 'fc-status-available';
  }
};

const ReportIssueSection = ({ user, onNotify }) => {
  const [category, setCategory] = useState(CATEGORY_KEYS[0]);
  const [subCategory, setSubCategory] = useState(REPORT_CATEGORIES[CATEGORY_KEYS[0]][0]);
  const [priority, setPriority] = useState('medium');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [allReports, setAllReports] = useState([]);

  const userEmail = (user?.email || '').toLowerCase();

  useEffect(() => {
    setAllReports(getSharedReports());
    return subscribeToSync(() => {
      setAllReports(getSharedReports());
    });
  }, []);

  const myReports = useMemo(
    () => allReports.filter((r) => (r.reporterEmail || '').toLowerCase() === userEmail),
    [allReports, userEmail]
  );

  const handleCategoryChange = (e) => {
    const nextCat = e.target.value;
    setCategory(nextCat);
    setSubCategory(REPORT_CATEGORIES[nextCat][0]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim() || message.trim().length < 10) {
      setError('Please describe the issue (at least 10 characters).');
      return;
    }

    const created = submitSharedReport({
      category,
      subCategory,
      priority,
      message: message.trim(),
      reporterName: user?.name || 'User',
      reporterEmail: user?.email || '',
      reporterRole: user?.type || 'user',
      reporterOrganization: user?.organization || ''
    });

    setAllReports(getSharedReports());
    setMessage('');
    setError('');
    setSuccessMsg('Issue reported successfully. An admin will review and reply shortly.');
    setTimeout(() => setSuccessMsg(''), 4000);

    if (onNotify) {
      onNotify({
        id: Date.now(),
        type: 'info',
        title: 'Report Submitted',
        message: `Your report "${created.subCategory}" has been sent to the admin team.`,
        timestamp: new Date().toISOString(),
        read: false
      });
    }
  };

  const formatDateTime = (iso) => {
    if (!iso) return '';
    return new Date(iso).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <section className="fc-two-col">
      {/* Submit Report Form */}
      <div className="fc-panel">
        <div className="fc-panel-header">
          <h2 className="fc-panel-title">
            <Flag size={17} /> Submit an Issue Report
          </h2>
        </div>

        {successMsg && (
          <div className="fc-profile-alert" role="status">
            <CheckCircle2 size={16} />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="report-category" className="form-label">Category</label>
            <select
              id="report-category"
              className="form-select"
              value={category}
              onChange={handleCategoryChange}
            >
              {CATEGORY_KEYS.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="report-subcategory" className="form-label">Sub-Category</label>
            <select
              id="report-subcategory"
              className="form-select"
              value={subCategory}
              onChange={(e) => setSubCategory(e.target.value)}
            >
              {REPORT_CATEGORIES[category].map((sub) => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Priority</label>
            <div className="fc-filter-pills">
              {['low', 'medium', 'high'].map((level) => (
                <button
                  type="button"
                  key={level}
                  className={`fc-filter-pill ${priority === level ? 'active' : ''}`}
                  onClick={() => setPriority(level)}
                >
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="report-message" className="form-label">Describe the Problem *</label>
            <textarea
              id="report-message"
              className="form-textarea"
              rows="4"
              placeholder="Provide details such as donation/request name, date, and what went wrong…"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (error) setError('');
              }}
              required
            />
            {error && <span className="form-error">{error}</span>}
          </div>

          <button type="submit" className="fc-cta-btn">
            <Send size={15} /> Submit Report
          </button>
        </form>
      </div>

      {/* My Submitted Reports & Live Admin Replies */}
      <div className="fc-panel">
        <div className="fc-panel-header">
          <h2 className="fc-panel-title">
            <MessageSquare size={17} /> My Reports ({myReports.length})
          </h2>
        </div>

        {myReports.length === 0 ? (
          <div className="fc-empty" style={{ padding: '2rem 1rem' }}>
            <span className="fc-empty-icon"><Inbox size={22} /></span>
            <h3>No reports submitted</h3>
            <p>Reports you submit and live replies from admins will appear here.</p>
          </div>
        ) : (
          <div className="fc-recent-list">
            {myReports.map((report) => (
              <div
                key={report.id}
                style={{
                  background: 'var(--surface-canvas)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 12,
                  padding: '0.95rem 1rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: 14, color: 'var(--text-dark)' }}>
                    {report.subCategory}
                  </strong>
                  <span className={`fc-status ${getReportStatusClass(report.status)}`}>
                    {report.status}
                  </span>
                </div>

                <div style={{ fontSize: 12, color: 'var(--gray)', display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <span>{report.category}</span>
                  <span>·</span>
                  <span style={{ textTransform: 'capitalize' }}>{report.priority} priority</span>
                  <span>·</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                    <Clock size={11} /> {formatDateTime(report.createdAt)}
                  </span>
                </div>

                <p style={{ margin: '0.2rem 0 0', fontSize: 13.5, color: 'var(--dark-gray)', lineHeight: 1.5 }}>
                  {report.message}
                </p>

                {report.replies?.length > 0 && (
                  <div style={{ marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    {report.replies.map((reply) => (
                      <div
                        key={reply.id}
                        style={{
                          background: 'var(--pale-green)',
                          border: '1px solid #d5e8d0',
                          borderRadius: 8,
                          padding: '0.6rem 0.75rem',
                          fontSize: 13
                        }}
                      >
                        <div style={{ fontWeight: 700, color: 'var(--primary-green)', fontSize: 12, marginBottom: 2 }}>
                          {reply.sender} · {formatDateTime(reply.createdAt)}
                        </div>
                        <div style={{ color: 'var(--text-dark)', lineHeight: 1.45 }}>
                          {reply.message}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default ReportIssueSection;
