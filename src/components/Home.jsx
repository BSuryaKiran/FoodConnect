import React, { useEffect } from 'react';
import {
  Sprout,
  BarChart3,
  Handshake,
  Globe,
  ArrowRight,
  UtensilsCrossed,
  Building2,
  ShieldCheck,
  LineChart,
  MapPin,
  Clock,
  CheckCircle2,
  Package
} from 'lucide-react';
import './Home.css';

const Home = ({ onGetStarted }) => {
  useEffect(() => {
    const elements = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const scrollToFeatures = () => {
    document.querySelector('.features-section')?.scrollIntoView({
      behavior: 'smooth'
    });
  };

  const roles = [
    {
      icon: UtensilsCrossed,
      title: 'Food Donors',
      description: 'Restaurants, supermarkets, cafeterias, and individuals with surplus food.',
      benefits: [
        'List surplus food in seconds',
        'Reduce disposal and waste costs',
        'Track meals served & CO₂ saved',
        'Coordinate pickups effortlessly'
      ],
      cta: 'Continue as Donor'
    },
    {
      icon: Building2,
      title: 'Recipient Orgs',
      description: 'Food banks, shelters, NGOs, and community kitchens serving people in need.',
      benefits: [
        'Browse nearby available donations',
        'Post urgent food requests',
        'Manage pickups & deliveries',
        'Message donors directly'
      ],
      cta: 'Continue as Recipient'
    },
    {
      icon: ShieldCheck,
      title: 'Administrators',
      description: 'Platform heads overseeing accounts, safety compliance, and operations.',
      benefits: [
        'Approve and verify organizations',
        'Monitor platform activity',
        'Resolve operational escalations',
        'Maintain food safety standards'
      ],
      cta: 'Continue as Admin'
    },
    {
      icon: LineChart,
      title: 'Data Analysts',
      description: 'Sustainability teams turning food rescue data into actionable insights.',
      benefits: [
        'Analyze waste reduction trends',
        'Track city-level rescue volume',
        'Measure carbon impact metrics',
        'Generate stakeholder reports'
      ],
      cta: 'Continue as Analyst'
    }
  ];

  return (
    <div className="home-container">
      {/* Navigation Header */}
      <nav className="navbar">
        <div className="nav-content">
          <div className="nav-brand">
            <span className="nav-logo-badge" aria-hidden="true">
              <Sprout size={20} strokeWidth={2.2} />
            </span>
            <h1 className="nav-title">FoodConnect</h1>
          </div>
          <div className="nav-actions">
            <button type="button" className="btn btn-primary nav-btn" onClick={onGetStarted}>
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-text hero-animate">
            <span className="hero-eyebrow">
              <Sprout size={14} strokeWidth={2.2} />
              Food Rescue Network for India
            </span>
            <h1 className="hero-title">
              Reduce Food Waste,<br />
              <span className="hero-highlight">Feed Hope</span>
            </h1>
            <p className="hero-description">
              Connect food donors with recipient organizations across India to rescue surplus meals,
              track environmental impact, and strengthen local food security.
            </p>
            <div className="hero-actions">
              <button type="button" className="btn btn-primary btn-large" onClick={onGetStarted}>
                Join the Movement
                <ArrowRight size={18} strokeWidth={2.2} />
              </button>
              <button type="button" className="btn btn-outline btn-large learn-more-btn" onClick={scrollToFeatures}>
                Learn More
              </button>
            </div>
            <div className="hero-stats">
              <div className="stat-item">
                <span className="stat-number">10,000+</span>
                <span className="stat-label">Meals Saved</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">500+</span>
                <span className="stat-label">Active Users</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">50+</span>
                <span className="stat-label">Indian Cities</span>
              </div>
            </div>
          </div>

          <div className="hero-image hero-animate-delayed" aria-hidden="true">
            <div className="preview-card">
              <div className="preview-card-header">
                <div className="preview-brand">
                  <span className="preview-dot preview-dot-green"></span>
                  <span>Live Rescue Feed</span>
                </div>
                <span className="preview-badge">Available</span>
              </div>

              <div className="preview-donation">
                <div className="preview-donation-icon">
                  <Package size={20} strokeWidth={2} />
                </div>
                <div className="preview-donation-body">
                  <strong>Fresh Produce &amp; Meals</strong>
                  <div className="preview-meta">
                    <span><MapPin size={13} /> Indiranagar, Bengaluru</span>
                    <span><Clock size={13} /> Expires in 6h</span>
                  </div>
                </div>
                <span className="preview-qty">24 kg</span>
              </div>

              <div className="preview-match">
                <CheckCircle2 size={16} />
                <span>Matched with <strong>Goonj Community Center</strong></span>
              </div>

              <div className="preview-metrics">
                <div className="preview-metric">
                  <span className="preview-metric-value">96</span>
                  <span className="preview-metric-label">Meals Provided</span>
                </div>
                <div className="preview-metric">
                  <span className="preview-metric-value">60 kg</span>
                  <span className="preview-metric-label">CO₂ Prevented</span>
                </div>
                <div className="preview-metric">
                  <span className="preview-metric-value">₹4,800</span>
                  <span className="preview-metric-label">Value Saved</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">How FoodConnect Works</h2>
            <p className="section-subtitle">
              Built to make surplus food recovery fast, transparent, and measurable
            </p>
          </div>

          <div className="features-grid">
            <div className="feature-card reveal" style={{ transitionDelay: '0ms' }}>
              <div className="feature-icon-wrap">
                <BarChart3 size={24} strokeWidth={2} />
              </div>
              <h3 className="feature-title">Track Impact</h3>
              <p className="feature-description">
                Monitor food donations and their measurable impact on reducing waste,
                saving money, and lowering carbon emissions.
              </p>
              <ul className="feature-list">
                <li>Real-time donation tracking</li>
                <li>Environmental impact metrics</li>
                <li>Community impact reports</li>
              </ul>
            </div>

            <div className="feature-card featured reveal" style={{ transitionDelay: '80ms' }}>
              <div className="feature-icon-wrap">
                <Handshake size={24} strokeWidth={2} />
              </div>
              <h3 className="feature-title">Connect</h3>
              <p className="feature-description">
                Link donors with recipient organizations to distribute surplus food
                efficiently before it goes to waste.
              </p>
              <ul className="feature-list">
                <li>Role-based dashboards</li>
                <li>Direct messaging tools</li>
                <li>Location-aware listings</li>
              </ul>
            </div>

            <div className="feature-card reveal" style={{ transitionDelay: '160ms' }}>
              <div className="feature-icon-wrap">
                <Globe size={24} strokeWidth={2} />
              </div>
              <h3 className="feature-title">Make a Difference</h3>
              <p className="feature-description">
                Contribute to food security and sustainability across Indian cities
                with every rescued batch of meals.
              </p>
              <ul className="feature-list">
                <li>Reduce carbon footprint</li>
                <li>Support local communities</li>
                <li>Build sustainable habits</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="process-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Simple Process, Maximum Impact</h2>
            <p className="section-subtitle">Get started in just a few clicks</p>
          </div>

          <div className="process-steps">
            <div className="process-step reveal" style={{ transitionDelay: '0ms' }}>
              <div className="step-number">1</div>
              <div className="step-content">
                <h3>Sign Up</h3>
                <p>Choose your role — donor, recipient, admin, or analyst — or try demo mode instantly.</p>
              </div>
            </div>

            <div className="process-arrow" aria-hidden="true">
              <ArrowRight size={20} strokeWidth={2} />
            </div>

            <div className="process-step reveal" style={{ transitionDelay: '90ms' }}>
              <div className="step-number">2</div>
              <div className="step-content">
                <h3>List or Request</h3>
                <p>Donors post surplus food details while recipient organizations submit urgent needs.</p>
              </div>
            </div>

            <div className="process-arrow" aria-hidden="true">
              <ArrowRight size={20} strokeWidth={2} />
            </div>

            <div className="process-step reveal" style={{ transitionDelay: '180ms' }}>
              <div className="step-number">3</div>
              <div className="step-content">
                <h3>Connect &amp; Share</h3>
                <p>Coordinate pickups via messaging and track rescued meals and CO₂ saved in real time.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* User Types Section — All 4 Roles */}
      <section className="user-types-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Four Roles, One Platform</h2>
            <p className="section-subtitle">
              Dedicated dashboards tailored for every participant in the food rescue ecosystem
            </p>
          </div>

          <div className="user-types-grid">
            {roles.map(({ icon: Icon, title, description, benefits, cta }, index) => (
              <div
                className="user-type-card reveal"
                style={{ transitionDelay: `${index * 70}ms` }}
                key={title}
              >
                <div className="user-type-icon-wrap">
                  <Icon size={22} strokeWidth={2} />
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
                <ul className="user-type-benefits">
                  {benefits.map((benefit) => (
                    <li key={benefit}>{benefit}</li>
                  ))}
                </ul>
                <button type="button" className="btn btn-outline user-type-btn" onClick={onGetStarted}>
                  {cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
