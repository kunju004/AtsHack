import React, { useState, useEffect } from 'react';
import { LayoutDashboard, User, Settings as SettingsIcon, Sparkles, CheckSquare, FileCode, Zap } from 'lucide-react';
import BaseProfile from './components/BaseProfile';
import JdMatcher from './components/JdMatcher';
import LatexStudio from './components/LatexStudio';
import LatexScoreCheck from './components/LatexScoreCheck';
import Settings from './components/Settings';

// High-quality, realistic initial sample data
const DEFAULT_PROFILE = {
  contact: {
    name: 'John Doe',
    email: 'john.doe@gmail.com',
    phone: '+1 (555) 019-2834',
    location: 'San Francisco, CA',
    linkedin: 'linkedin.com/in/johndoe',
    github: 'github.com/johndoe',
    website: 'johndoe.dev'
  },
  summary: 'Passionate and results-driven Software Engineer with 4+ years of professional experience building high-performance, responsive web applications and scalable backend APIs. Adept at collaborating in agile product squads to translate user stories into robust technical implementations.',
  skills: 'React, Node.js, JavaScript, TypeScript, Express, PostgreSQL, HTML5, CSS3, REST APIs, Git, Docker, Unit Testing (Jest), CI/CD',
  experience: [
    {
      company: 'TechCorp Solutions',
      role: 'Software Engineer',
      range: 'Jun 2022 - Present',
      location: 'San Francisco, CA (Hybrid)',
      bulletPoints: `- Architected and deployed a microservices-based API using Node.js and Express, increasing query speeds by 30%\n- Developed modular, reusable frontend component libraries in React and TypeScript, reducing design system tech debt by 25%\n- Orchestrated database query optimization for PostgreSQL databases, lowering peak hours load capacity issues by 45%\n- Collaborated with 5 cross-functional product stakeholders to deliver major product features from design to launch`
    },
    {
      company: 'Innovate Web Agency',
      role: 'Junior Full-Stack Developer',
      range: 'Jan 2020 - May 2022',
      location: 'Oakland, CA (On-site)',
      bulletPoints: `- Authored clean, readable JS/HTML/CSS templates for 12 client-facing production web applications\n- Successfully resolved over 180 JIRA tickets ranging from responsive layout fixes to API integration bugs\n- Implemented client-side input validations and error handling, reducing form bounce rate by 15%\n- Participated in weekly pull request reviews to uphold clean coding principles`
    }
  ],
  projects: [
    {
      title: 'Real-time Analytics Dashboard',
      technologies: 'React, Chart.js, Node.js, WebSockets',
      description: 'Built a real-time tracking interface for IoT sensory updates, enabling immediate visual graph representations and lowering processing latency from 2s to 150ms.'
    },
    {
      title: 'Scalable E-Commerce Engine',
      technologies: 'Node.js, Express, PostgreSQL, Redis',
      description: 'Created a checkout service capable of handling up to 800 concurrent requests. Configured Redis cache buffers to speed up catalog loading speeds by 60%.'
    }
  ],
  education: [
    {
      school: 'University of California, Berkeley',
      degree: 'B.S. in Computer Science',
      range: '2016 - 2020',
      details: 'GPA 3.78, Dean\'s List (3 terms), Course Assistant for Data Structures'
    }
  ],
  // Voluntary EEO self-identification fields. Optional, never used in ATS
  // scoring or sent anywhere automatically; only used to autofill matching
  // LinkedIn Easy Apply form fields if the user chooses to.
  demographics: {
    gender: '',
    ethnicity: '',
    veteranStatus: '',
    disabilityStatus: '',
    hispanicOrLatino: ''
  },
  // Raw LaTeX source of the user's uploaded CV, if any. Used by the
  // LaTeX-aware tailoring flow so layout/formatting stays untouched.
  latexSource: ''
};

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [baseProfile, setBaseProfile] = useState(DEFAULT_PROFILE);

  // Load and save profile data to local storage
  useEffect(() => {
    const savedProfile = localStorage.getItem('base_profile');
    if (savedProfile) {
      try {
        setBaseProfile(JSON.parse(savedProfile));
      } catch (err) {
        console.error('Failed to parse base profile, using default', err);
      }
    }
  }, []);

  const handleProfileChange = (updatedProfile) => {
    setBaseProfile(updatedProfile);
    localStorage.setItem('base_profile', JSON.stringify(updatedProfile));
  };

  // Switch tab automatically if redirected from URL parameters (which indicates scraped JD incoming)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('jd') || params.get('title')) {
      setActiveTab('matcher');
    }
  }, []);

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="logo-container">
          <Sparkles size={24} style={{ color: 'var(--primary-light)' }} />
          <span className="logo-text">ATS Auto-Tailor</span>
        </div>

        <ul className="nav-links">
          <li 
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard size={18} />
            Overview
          </li>
          <li 
            className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <User size={18} />
            Base CV Profile
          </li>
          <li 
            className={`nav-item ${activeTab === 'latex' ? 'active' : ''}`}
            onClick={() => setActiveTab('latex')}
          >
            <FileCode size={18} />
            LaTeX Studio
          </li>
          <li 
            className={`nav-item ${activeTab === 'score-check' ? 'active' : ''}`}
            onClick={() => setActiveTab('score-check')}
          >
            <Zap size={18} />
            ATS Score Check
          </li>
          <li 
            className={`nav-item ${activeTab === 'matcher' ? 'active' : ''}`}
            onClick={() => setActiveTab('matcher')}
          >
            <Sparkles size={18} />
            Tailoring Board
          </li>
          <li 
            className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <SettingsIcon size={18} />
            Model Settings
          </li>
        </ul>

        <div style={{ marginTop: 'auto', background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '6px', fontSize: '11px', color: 'var(--text-muted)', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ fontWeight: 'bold', color: 'var(--text-secondary)', marginBottom: '4px' }}>Extension Status</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--success)' }}></span>
            Companion Ready
          </div>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <main className="workspace-content">
        {activeTab === 'dashboard' && (
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            {/* Hero Card */}
            <div className="glass-panel section-card" style={{ padding: '36px 30px', marginBottom: '24px', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: '-10px', right: '-10px', width: '200px', height: '200px', background: 'radial-gradient(circle, var(--primary-glow) 0%, transparent 70%)', zIndex: 0, opacity: 0.5 }}></div>
              
              <div style={{ position: 'relative', zIndex: 1 }}>
                <h1 style={{ fontSize: '32px', marginBottom: '12px', lineHeight: 1.2, fontWeight: 800, background: 'linear-gradient(to right, #ffffff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                  Complete ATS Optimization & Auto-Apply
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '15px', marginBottom: '24px', maxWidth: '600px', lineHeight: 1.6 }}>
                  Tailor your work accomplishments to target job descriptions with a single model or a multi-LLM ensemble, then verify the match with deterministic ATS scoring before applying.
                </p>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button className="btn btn-primary" onClick={() => setActiveTab('matcher')}>
                    <Sparkles size={16} /> Open Tailoring Board
                  </button>
                  <button className="btn btn-secondary" onClick={() => setActiveTab('profile')}>
                    <User size={16} /> Edit Base Profile
                  </button>
                </div>
              </div>
            </div>

            {/* Quick stats cards */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '24px' }}>
              <div className="glass-panel" style={{ padding: '16px 20px' }}>
                <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>Active Base Profile</div>
                <div style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--text-primary)', marginTop: '4px' }}>{baseProfile.contact.name || 'Unnamed'}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>{baseProfile.experience.length} experiences loaded</div>
              </div>

              <div className="glass-panel" style={{ padding: '16px 20px' }}>
                <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>ATS Scoring</div>
                <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#10b981', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  Precise Estimate
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>Keyword, format, verb checks</div>
              </div>

              <div className="glass-panel" style={{ padding: '16px 20px' }}>
                <div style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600 }}>Companion Extension</div>
                <div style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--primary-light)', marginTop: '4px' }}>Manifest V3</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>LinkedIn integration ready</div>
              </div>
            </div>

            {/* Step-by-Step workflow checklist */}
            <div className="glass-panel section-card">
              <h3 className="section-title">
                <CheckSquare size={18} style={{ color: 'var(--success)' }} />
                Your Setup & Application Workflow
              </h3>
              
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '10px' }}>
                <li style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <div style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary-light)', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '12px', flexShrink: 0, marginTop: '2px' }}>1</div>
                  <div>
                    <h4 style={{ fontSize: '14px', fontWeight: 'bold', color: 'var(--text-primary)' }}>Load Chrome Extension</h4>
                    <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.4 }}>
                      Open Chrome, navigate to <code>chrome://extensions</code>, enable "Developer mode", click "Load unpacked", and select the <code>linkedin-extension</code> folder in this project root directory.
                    </p>
                  </div>
                </li>

                <li style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <div style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary-light)', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '12px', flexShrink: 0, marginTop: '2px' }}>2</div>
                  <div>
                    <h4 style={{ fontSize: '14px', fontWeight: 'bold', color: 'var(--text-primary)' }}>Set up API Credentials</h4>
                    <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.4 }}>
                      Click on "Model Settings" and choose a single provider or Multi-LLM Ensemble. Add keys for Gemini, OpenAI, Claude, or OpenRouter/Open LLMs. You can also run Demo Mode to test the flow.
                    </p>
                  </div>
                </li>

                <li style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <div style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary-light)', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '12px', flexShrink: 0, marginTop: '2px' }}>3</div>
                  <div>
                    <h4 style={{ fontSize: '14px', fontWeight: 'bold', color: 'var(--text-primary)' }}>Scrape Job from LinkedIn</h4>
                    <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.4 }}>
                      Go to LinkedIn Jobs. Select any listing. Click the floating <b>"Tailor CV with ATS"</b> pill that appears in the bottom right corner. The extension will automatically copy the JD and open the workspace.
                    </p>
                  </div>
                </li>

                <li style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <div style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary-light)', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '12px', flexShrink: 0, marginTop: '2px' }}>4</div>
                  <div>
                    <h4 style={{ fontSize: '14px', fontWeight: 'bold', color: 'var(--text-primary)' }}>Optimize, Sync, and Apply</h4>
                    <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.4 }}>
                      Inside the workspace, click "Tailor Resume". Once compiled, review the model audit and ATS score, export the vector PDF, then hit "Sync". Go back to LinkedIn, trigger "Easy Apply", click the injected autofill button, and upload your tailored PDF.
                    </p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <BaseProfile baseProfile={baseProfile} onProfileChange={handleProfileChange} setActiveTab={setActiveTab} />
        )}

        {activeTab === 'latex' && (
          <LatexStudio baseProfile={baseProfile} onProfileChange={handleProfileChange} setActiveTab={setActiveTab} />
        )}

        {activeTab === 'score-check' && (
          <LatexScoreCheck baseProfile={baseProfile} />
        )}

        {activeTab === 'matcher' && (
          <JdMatcher baseProfile={baseProfile} activeTab={activeTab} setActiveTab={setActiveTab} />
        )}

        {activeTab === 'settings' && (
          <Settings />
        )}
      </main>
    </div>
  );
}
