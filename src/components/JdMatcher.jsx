import React, { useState, useEffect } from 'react';
import { Briefcase, Zap, AlertCircle, Sparkles, AlertTriangle, Eye } from 'lucide-react';
import ATSReport from './ATSReport';
import ResumePrinter from './ResumePrinter';
import { normalizeAtsReport, scoreResume } from '../utils/atsEngine';
import {
  buildTailoringPrompt,
  getRunnableProviderConfigs,
  PROVIDER_LABELS,
  runTailoringEnsemble
} from '../utils/llmProviders';

export default function JdMatcher({ baseProfile, setActiveTab }) {
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tailoredResume, setTailoredResume] = useState(null);
  const [atsReport, setAtsReport] = useState(null);

  // Load scraped details from URL parameters if present
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const titleParam = params.get('title');
    const companyParam = params.get('company');
    const jdParam = params.get('jd');

    if (titleParam) setJobTitle(titleParam);
    if (companyParam) setCompany(companyParam);
    if (jdParam) setJobDescription(jdParam);

    // Clear search parameters from address bar to keep it clean
    if (titleParam || companyParam || jdParam) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const handleTailorResume = async (isDemo = false) => {
    setError('');
    setLoading(true);

    if (!jobDescription.trim() || !jobTitle.trim()) {
      setError('Please provide both the Job Title and Job Description to tailor the resume.');
      setLoading(false);
      return;
    }

    const job = {
      title: jobTitle,
      company,
      description: jobDescription
    };

    if (isDemo) {
      setTimeout(() => {
        const mockTailored = generateMockTailoredResume(baseProfile, jobTitle);
        const localBefore = scoreResume(baseProfile, job).score;
        const localAfter = scoreResume(mockTailored.tailoredResume, job).score;
        const preciseReport = normalizeAtsReport({
          ...mockTailored.report,
          beforeScore: localBefore,
          afterScore: localAfter
        }, baseProfile, mockTailored.tailoredResume, job);
        setTailoredResume(mockTailored.tailoredResume);
        setAtsReport({
          ...preciseReport,
          sourceProvider: 'Demo Mode',
          sourceModel: 'Local mock data',
          providerResults: [{
            providerLabel: 'Demo Mode',
            model: 'Local mock data',
            status: 'selected',
            score: preciseReport.afterScore,
            matchedKeywords: preciseReport.criticalKeywords.filter((kw) => kw.matched).length,
            totalKeywords: preciseReport.criticalKeywords.length
          }]
        });
        setLoading(false);
      }, 2000);
      return;
    }

    try {
      const selectedProvider = localStorage.getItem('api_provider') || 'gemini';
      const providerConfigs = getRunnableProviderConfigs(selectedProvider);

      if (!providerConfigs.length) {
        const label = PROVIDER_LABELS[selectedProvider] || selectedProvider.toUpperCase();
        throw new Error(
          selectedProvider === 'ensemble'
            ? 'Add at least one API key in Settings before running the Multi-LLM Ensemble.'
            : `The API key for ${label} is missing. Please go to Settings to add it, or click "Run in Demo Mode" to preview the app.`
        );
      }

      const prompt = buildTailoringPrompt({
        baseProfile,
        jobTitle,
        company,
        jobDescription
      });

      const { successes, failures } = await runTailoringEnsemble(providerConfigs, prompt);

      if (!successes.length) {
        const failureSummary = failures.map((failure) => `${failure.providerLabel}: ${failure.message}`).join(' | ');
        throw new Error(`No model returned a valid tailored resume. ${failureSummary}`);
      }

      const evaluatedRuns = successes
        .map((run) => {
          const normalizedReport = normalizeAtsReport(run.result.report, baseProfile, run.result.tailoredResume, job);
          const matchedKeywords = normalizedReport.criticalKeywords.filter((kw) => kw.matched).length;

          return {
            ...run,
            tailoredResume: run.result.tailoredResume,
            report: normalizedReport,
            score: normalizedReport.afterScore,
            matchedKeywords,
            totalKeywords: normalizedReport.criticalKeywords.length
          };
        })
        .sort((a, b) =>
          b.score - a.score ||
          b.matchedKeywords - a.matchedKeywords ||
          a.durationMs - b.durationMs
        );

      const bestRun = evaluatedRuns[0];
      const providerResults = [
        ...evaluatedRuns.map((run, index) => ({
          provider: run.provider,
          providerLabel: run.providerLabel,
          model: run.model,
          status: index === 0 ? 'selected' : 'completed',
          score: run.score,
          matchedKeywords: run.matchedKeywords,
          totalKeywords: run.totalKeywords,
          durationMs: run.durationMs
        })),
        ...failures.map((failure) => ({
          ...failure,
          status: 'failed',
          score: null,
          matchedKeywords: 0,
          totalKeywords: 0
        }))
      ];

      setTailoredResume(bestRun.tailoredResume);
      setAtsReport({
        ...bestRun.report,
        sourceProvider: bestRun.providerLabel,
        sourceModel: bestRun.model,
        providerResults,
        providerFailures: failures,
        feedback: [
          `Selected ${bestRun.providerLabel} (${bestRun.model}) after deterministic ATS scoring across ${successes.length} successful model run${successes.length === 1 ? '' : 's'}.`,
          ...bestRun.report.feedback
        ]
      });
    } catch (err) {
      console.error(err);
      setError(err.message || 'An error occurred during resume tailoring. Please check your API key and network connection.');
    } finally {
      setLoading(false);
    }
  };

  // Sync tailored resume back to the extension
  const handleSyncToExtension = () => {
    if (!tailoredResume) return;

    // We add targetJobTitle for popup rendering context
    const dataToSync = {
      ...tailoredResume,
      targetJobTitle: jobTitle
    };

    // Send postMessage that dashboard-sync.js will pick up
    window.postMessage({
      type: 'SYNC_RESUME',
      resume: dataToSync
    }, '*');

    alert("Tailored Resume synced successfully! You can now use 'Autofill Profile' in LinkedIn Easy Apply.");
  };

  const handleReset = () => {
    setTailoredResume(null);
    setAtsReport(null);
    setError('');
  };

  // MOCK DATA GENERATOR FOR DEMO MODE
  const generateMockTailoredResume = (base, title) => {
    // Generate clean keywords list based on job title
    const mockKeywords = [
      { word: title, matched: true },
      { word: 'System Architecture', matched: true },
      { word: 'Scalability', matched: true },
      { word: 'Unit Testing', matched: true },
      { word: 'Agile Methodologies', matched: true },
      { word: 'Performance Tuning', matched: true },
      { word: 'Cross-functional Collaboration', matched: true },
      { word: 'CI/CD Pipelines', matched: true }
    ];

    // Build tailored experience bullets incorporating keywords
    const mockExperience = base.experience.map((exp, idx) => {
      if (idx === 0) {
        return {
          ...exp,
          bulletPoints: `- Engineered and scaled application modules as a primary ${title}, improving response times by 35%\n- Spearheaded system architecture rebuild using best practices, ensuring high scalability and availability\n- Automated test suites for comprehensive unit testing, lifting code coverage to 92%\n- Managed CI/CD pipelines deployment resulting in 40% faster release iterations`
        };
      }
      return exp;
    });

    const mockSkills = base.skills + `, ${title}, CI/CD, Performance Tuning, Unit Testing`;

    return {
      tailoredResume: {
        ...base,
        summary: `Accomplished software professional with proven expertise as a ${title}. Deeply skilled in building scalable applications, improving system architecture, and collaborating across teams to deliver high-impact digital solutions. Strong focus on unit testing, automation pipelines, and performance optimization in fast-paced engineering organizations.`,
        skills: mockSkills,
        experience: mockExperience
      },
      report: {
        beforeScore: 54,
        afterScore: 82,
        criticalKeywords: mockKeywords,
        actionVerbsStrength: 'Excellent',
        feedback: [
          `Matched Job Title '${title}' to professional work history.`,
          `Integrated high-value keywords: 'CI/CD Pipelines', 'Unit Testing', and 'System Architecture'.`,
          `Rewrote Summary block to highlight core qualifications requested in the JD.`,
          `Upgraded work experience verbs to high-impact variants ('Engineered', 'Spearheaded', 'Automated').`
        ]
      }
    };
  };

  const selectedProvider = localStorage.getItem('api_provider') || 'gemini';
  const selectedProviderLabel = PROVIDER_LABELS[selectedProvider] || PROVIDER_LABELS.gemini;
  const currentAtsPreview = jobDescription.trim() && jobTitle.trim()
    ? scoreResume(baseProfile, { title: jobTitle, description: jobDescription }).score
    : null;

  return (
    <div>
      {/* Loading overlay */}
      {loading && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(9, 13, 22, 0.85)', zIndex: 99999, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', border: '4px solid rgba(59, 130, 246, 0.1)', borderTopColor: 'var(--primary)', animation: 'spin 1s linear infinite' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)', fontWeight: 'bold', fontSize: '18px' }}>
              <Sparkles className="glow-icon" style={{ color: 'var(--primary-light)', animation: 'pulse 1.5s infinite' }} />
              {selectedProvider === 'ensemble' ? 'Running Multi-LLM Ensemble...' : `${selectedProviderLabel} optimizing resume...`}
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', maxWidth: '300px', textAlign: 'center' }}>
              Rewriting supported experience, aligning structural keywords, and recalculating the final ATS score.
            </p>
          </div>
          <style>{`
            @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
            @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
          `}</style>
        </div>
      )}

      {/* Main Workspace split screen */}
      {!tailoredResume ? (
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <div>
              <h2 style={{ fontSize: '24px', color: 'var(--text-primary)' }}>Job Tailoring Workspace</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                Paste the job requirements below or let the Chrome Extension fill them in automatically.
              </p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '24px' }}>
            {/* Left: Job Inputs */}
            <div className="glass-panel section-card" style={{ marginBottom: 0 }}>
              <h3 className="section-title">
                <Briefcase size={18} style={{ color: 'var(--primary-light)' }} />
                Target Job Description
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label htmlFor="job-title-input">Job Title</label>
                  <input
                    id="job-title-input"
                    type="text"
                    className="input-field"
                    placeholder="e.g. Senior React Developer"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="company-input">Company Name</label>
                  <input
                    id="company-input"
                    type="text"
                    className="input-field"
                    placeholder="e.g. Google"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="jd-textarea">Full Job Description Text</label>
                <textarea
                  id="jd-textarea"
                  className="input-field"
                  rows="12"
                  placeholder="Paste the full job description text here, including skills, tools, and experience requirements..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                ></textarea>
              </div>
            </div>

            {/* Right: Controls & Check diagnostics */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="glass-panel section-card" style={{ margin: 0 }}>
                <h3 className="section-title">
                  <Zap size={18} style={{ color: 'var(--secondary)' }} />
                  Tailoring Controls
                </h3>
                
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '20px', lineHeight: 1.4 }}>
                  {selectedProvider === 'ensemble'
                    ? 'Every configured provider with an API key will tailor the resume. The app keeps the version with the highest deterministic ATS score.'
                    : `${selectedProviderLabel} will tailor the resume, then the app will recalculate the ATS score from the job description.`}
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <button className="btn btn-primary" onClick={() => handleTailorResume(false)} style={{ width: '100%' }}>
                    <Sparkles size={16} /> {selectedProvider === 'ensemble' ? 'Run All Configured LLMs' : `Tailor with ${selectedProviderLabel}`}
                  </button>
                  
                  <button className="btn btn-secondary" onClick={() => handleTailorResume(true)} style={{ width: '100%' }}>
                    <Eye size={16} /> Run in Demo/Mock Mode
                  </button>
                </div>

                {currentAtsPreview !== null && (
                  <div style={{ marginTop: '16px', background: 'rgba(15, 23, 42, 0.55)', border: '1px solid var(--border-light)', borderRadius: '6px', padding: '12px', fontSize: '12.5px', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                    <span>Current base match</span>
                    <strong style={{ color: currentAtsPreview >= 80 ? 'var(--success)' : currentAtsPreview >= 60 ? 'var(--warning)' : 'var(--danger)' }}>
                      {currentAtsPreview}%
                    </strong>
                  </div>
                )}

                {error && (
                  <div style={{ marginTop: '16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '6px', padding: '12px', display: 'flex', gap: '10px', fontSize: '12.5px', color: '#fca5a5', lineHeight: 1.4 }}>
                    <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      {error}
                      {error.includes('key is missing') && (
                        <button 
                          onClick={() => setActiveTab('settings')}
                          style={{ display: 'block', background: 'none', border: 'none', color: 'var(--primary-light)', padding: 0, textDecoration: 'underline', marginTop: '6px', cursor: 'pointer', fontWeight: 'bold' }}
                        >
                          Go to Settings Panel
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Diagnostic card */}
              <div className="glass-panel section-card" style={{ margin: 0, fontSize: '13px' }}>
                <h3 className="section-title">
                  <AlertCircle size={18} style={{ color: 'var(--warning)' }} />
                  Base Profile Diagnostic
                </h3>
                
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Contact Info:</span>
                    <span style={{ color: baseProfile.contact?.name ? 'var(--success)' : 'var(--danger)', fontWeight: 'bold' }}>
                      {baseProfile.contact?.name ? 'Configured' : 'Missing'}
                    </span>
                  </li>
                  <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Skills Count:</span>
                    <span style={{ color: baseProfile.skills ? 'var(--success)' : 'var(--danger)', fontWeight: 'bold' }}>
                      {baseProfile.skills ? baseProfile.skills.split(',').length : 0} Skills
                    </span>
                  </li>
                  <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Work History:</span>
                    <span style={{ color: baseProfile.experience.length > 0 ? 'var(--success)' : 'var(--danger)', fontWeight: 'bold' }}>
                      {baseProfile.experience.length} Roles
                    </span>
                  </li>
                </ul>

                {baseProfile.experience.length === 0 && (
                  <div style={{ marginTop: '14px', background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.25)', borderRadius: '6px', padding: '10px', color: '#fde047', fontSize: '11.5px', display: 'flex', gap: '8px' }}>
                    <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>You have no experience items in your profile. Please add some work history first so the model has source data.</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Results View: Report and printable document template */
        <div>
          <ATSReport report={atsReport} onReset={handleReset} />
          <ResumePrinter resume={tailoredResume} onSync={handleSyncToExtension} />
        </div>
      )}
    </div>
  );
}
