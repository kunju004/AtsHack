import React from 'react';
import { Check, X, ShieldAlert, Award, FileText, Compass, RotateCcw, Sparkles } from 'lucide-react';

export default function ATSReport({ report, onReset }) {
  if (!report) return null;

  const {
    beforeScore = 45,
    afterScore = 100,
    criticalKeywords = [],
    feedback = [],
    sourceProvider = '',
    sourceModel = '',
    providerResults = [],
    formattingChecks = {
      singleColumn: true,
      standardSections: true,
      contactDetails: true,
      noTablesOrCharts: true
    }
  } = report;

  // Calculate dash offset for SVG circle (377 is the circumference of a circle with r=60)
  const getDashOffset = (score) => {
    const percentage = score / 100;
    return 377 - 377 * percentage;
  };

  const getScoreColor = (score) => {
    if (score >= 90) return '#10b981'; // Green
    if (score >= 70) return '#f59e0b'; // Amber
    return '#ef4444'; // Red
  };

  const getScoreLabel = (score) => {
    if (score >= 90) return 'Excellent';
    if (score >= 80) return 'Strong';
    if (score >= 70) return 'Good';
    if (score >= 60) return 'Needs edits';
    return 'Weak match';
  };

  const formattingItems = [
    ['singleColumn', 'Single Column Layout', 'Avoids horizontal text wrapping errors'],
    ['standardSections', 'Standard Sections', 'Uses clear parsed headings'],
    ['contactDetails', 'Contact Info Intact', 'Correct format for email/phone parsing'],
    ['noTablesOrCharts', 'No Charts / Visual Graphics', 'Keeps content readable by ATS parsers']
  ];

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '24px', color: 'var(--text-primary)' }}>ATS Score Optimization Report</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            Visual audit showing how your optimized resume matches the target job description constraints.
          </p>
        </div>
        <button className="btn btn-secondary" onClick={onReset}>
          <RotateCcw size={16} /> Tailor Again
        </button>
      </div>

      {/* 1. Score comparison row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
        {/* Before Score */}
        <div className="glass-panel section-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <span style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.05em', marginBottom: '14px' }}>
            Original ATS Score
          </span>
          <div className="score-circle">
            <svg>
              <defs>
                <linearGradient id="scoreBefore" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ef4444" />
                  <stop offset="100%" stopColor="#f59e0b" />
                </linearGradient>
              </defs>
              <circle className="circle-bg" cx="70" cy="70" r="60" />
              <circle
                className="circle-progress"
                cx="70"
                cy="70"
                r="60"
                style={{
                  strokeDashoffset: getDashOffset(beforeScore),
                  stroke: 'url(#scoreBefore)'
                }}
              />
            </svg>
            <div className="score-number">
              <span>{beforeScore}%</span>
              <span className="score-label">Sub-optimal</span>
            </div>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '16px', lineHeight: 1.4 }}>
            Your original resume was missing critical industry keywords and formatting hooks.
          </p>
        </div>

        {/* After Score */}
        <div className="glass-panel section-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', border: '1px solid rgba(16, 185, 129, 0.45)', boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.5), 0 0 30px -5px rgba(16, 185, 129, 0.15)' }}>
          <span style={{ fontSize: '12px', textTransform: 'uppercase', color: '#10b981', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '14px' }}>
            Tailored ATS Score
          </span>
          <div className="score-circle">
            <svg>
              <defs>
                <linearGradient id="scoreAfter" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#34d399" />
                </linearGradient>
              </defs>
              <circle className="circle-bg" cx="70" cy="70" r="60" />
              <circle
                className="circle-progress"
                cx="70"
                cy="70"
                r="60"
                style={{
                  strokeDashoffset: getDashOffset(afterScore),
                  stroke: 'url(#scoreAfter)'
                }}
              />
            </svg>
            <div className="score-number">
              <span style={{ color: '#10b981' }}>{afterScore}%</span>
              <span className="score-label" style={{ color: getScoreColor(afterScore) }}>{getScoreLabel(afterScore)}</span>
            </div>
          </div>
          <p style={{ fontSize: '13px', color: '#a7f3d0', marginTop: '16px', lineHeight: 1.4 }}>
            {sourceProvider
              ? `Selected from ${sourceProvider}${sourceModel ? ` (${sourceModel})` : ''} and rescored with the local ATS engine.`
              : 'Rescored with deterministic keyword, formatting, and action-verb checks.'}
          </p>
        </div>
      </div>

      {providerResults.length > 0 && (
        <div className="glass-panel section-card" style={{ marginBottom: '24px' }}>
          <h3 className="section-title">
            <Sparkles size={18} style={{ color: 'var(--primary-light)' }} />
            Model Selection Audit
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {providerResults.map((item, index) => (
              <div
                key={`${item.providerLabel}-${item.model}-${index}`}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.1fr 0.6fr 0.5fr',
                  gap: '12px',
                  alignItems: 'center',
                  background: item.status === 'selected' ? 'rgba(16, 185, 129, 0.08)' : 'rgba(15, 23, 42, 0.4)',
                  border: `1px solid ${item.status === 'selected' ? 'rgba(16, 185, 129, 0.3)' : 'var(--border-light)'}`,
                  borderRadius: '6px',
                  padding: '10px 12px',
                  fontSize: '12.5px'
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.providerLabel}
                  </div>
                  <div style={{ color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.model || item.message}
                  </div>
                </div>
                <div style={{ color: item.status === 'failed' ? 'var(--danger)' : 'var(--text-secondary)' }}>
                  {item.status === 'failed'
                    ? 'Failed'
                    : `${item.matchedKeywords}/${item.totalKeywords} keywords`}
                </div>
                <div style={{ textAlign: 'right', fontWeight: 800, color: item.score === null ? 'var(--danger)' : getScoreColor(item.score) }}>
                  {item.score === null ? 'N/A' : `${item.score}%`}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Keywords and Formatting Audits */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '20px', marginBottom: '24px' }}>
        {/* Keywords Match List */}
        <div className="glass-panel section-card">
          <h3 className="section-title">
            <Award size={18} style={{ color: 'var(--primary-light)' }} />
            Critical Keyword Coverage
          </h3>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '14px' }}>
            ATS engines parse resumes looking for exact vocabulary matching. Here's your keyword coverage:
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {criticalKeywords.map((kw, index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'rgba(15, 23, 42, 0.4)',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  border: `1px solid ${kw.matched ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.15)'}`,
                  fontSize: '12px'
                }}
              >
                {kw.matched ? (
                  <Check size={14} style={{ color: '#10b981', flexShrink: 0 }} />
                ) : (
                  <X size={14} style={{ color: '#ef4444', flexShrink: 0 }} />
                )}
                <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', color: kw.matched ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                  {kw.word}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Formatting Checks */}
        <div className="glass-panel section-card">
          <h3 className="section-title">
            <FileText size={18} style={{ color: 'var(--secondary)' }} />
            Formatting Compliance
          </h3>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '14px' }}>
            Structural review to ensure parser-compatibility:
          </p>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {formattingItems.map(([key, title, description]) => {
              const passed = Boolean(formattingChecks[key]);
              return (
                <li key={key} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px' }}>
                  <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: passed ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {passed ? <Check size={12} style={{ color: '#10b981' }} /> : <X size={12} style={{ color: '#ef4444' }} />}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600 }}>{title}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{description}</div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* 3. AI-driven feedback list */}
      <div className="glass-panel section-card" style={{ marginBottom: '40px' }}>
        <h3 className="section-title">
          <Compass size={18} style={{ color: 'var(--success)' }} />
          Optimization Log & Suggestions
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {feedback.map((item, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                gap: '12px',
                background: 'rgba(255, 255, 255, 0.02)',
                padding: '12px 16px',
                borderRadius: '8px',
                borderLeft: '4px solid var(--primary)',
                fontSize: '13px',
                lineHeight: 1.4
              }}
            >
              <ShieldAlert size={16} style={{ color: 'var(--primary-light)', flexShrink: 0, marginTop: '2px' }} />
              <div>{item}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
