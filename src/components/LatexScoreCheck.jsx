import React, { useState, useRef } from 'react';
import {
  FileCode, Upload, ClipboardPaste, Briefcase, Zap, AlertTriangle,
  Check, X, Award, FileText, RotateCcw, Sparkles, ArrowRight, Copy, CheckCheck
} from 'lucide-react';
import { scoreLatexSource } from '../utils/atsEngine';
import {
  getSingleRunnableProviderConfig,
  buildLatexDiffSuggestionPrompt,
  runProviderRawText,
  PROVIDER_LABELS
} from '../utils/llmProviders';

const safeJsonFromText = (text = '') => {
  const trimmed = text.trim()
    .replace(/^```(?:json)?/i, '')
    .replace(/```$/i, '')
    .trim();
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error('The model did not return valid JSON for the suggested changes.');
  }
  return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
};

const getScoreColor = (score) => {
  if (score >= 90) return '#10b981';
  if (score >= 70) return '#f59e0b';
  return '#ef4444';
};

const getScoreLabel = (score) => {
  if (score >= 90) return 'Excellent';
  if (score >= 80) return 'Strong';
  if (score >= 70) return 'Good';
  if (score >= 60) return 'Needs edits';
  return 'Weak match';
};

const getDashOffset = (score) => 377 - 377 * (score / 100);

const FORMATTING_ITEMS = [
  ['singleColumn', 'Single Column Layout', 'Avoids horizontal text wrapping errors'],
  ['standardSections', 'Standard Sections', 'Uses clear parsed headings'],
  ['contactDetails', 'Contact Info Intact', 'Correct format for email/phone parsing'],
  ['noTablesOrCharts', 'No Charts / Visual Graphics', 'Keeps content readable by ATS parsers']
];

export default function LatexScoreCheck({ baseProfile }) {
  const fileInputRef = useRef(null);

  const [latexInput, setLatexInput] = useState(baseProfile?.latexSource || '');
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [jobDescription, setJobDescription] = useState('');

  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const [suggestStatus, setSuggestStatus] = useState({ state: 'idle', message: '' });
  const [suggestedChanges, setSuggestedChanges] = useState(null);
  const [copiedIndex, setCopiedIndex] = useState(null);

  const selectedProvider = localStorage.getItem('api_provider') || 'gemini';
  const selectedProviderLabel = PROVIDER_LABELS[selectedProvider] || PROVIDER_LABELS.gemini;

  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.tex')) {
      setError('Please upload a .tex (LaTeX) file.');
      return;
    }

    try {
      const text = await file.text();
      setLatexInput(text);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Could not read that file.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleCheckScore = () => {
    setError('');
    setResult(null);

    if (!latexInput.trim()) {
      setError('Paste or upload your LaTeX resume source first.');
      return;
    }
    if (!jobTitle.trim() || !jobDescription.trim()) {
      setError('Provide both the Job Title and Job Description.');
      return;
    }

    // Purely local/deterministic: no API call needed, instant result.
    const scored = scoreLatexSource(latexInput, { title: jobTitle, company, description: jobDescription });
    setResult(scored);
  };

  const handleReset = () => {
    setResult(null);
    setError('');
    setSuggestedChanges(null);
    setSuggestStatus({ state: 'idle', message: '' });
  };

  const handleSuggestChanges = async () => {
    if (!result) return;

    setSuggestStatus({ state: 'loading', message: 'Analyzing gaps with AI...' });
    setSuggestedChanges(null);

    try {
      const providerConfig = getSingleRunnableProviderConfig(selectedProvider);
      if (!providerConfig) {
        throw new Error('Add at least one API key in Settings before requesting AI suggestions.');
      }

      const missingKeywords = result.keywords.filter((kw) => !result.matchedKeywords.includes(kw));

      const prompt = buildLatexDiffSuggestionPrompt({
        latexSource: latexInput,
        jobTitle,
        company,
        jobDescription,
        missingKeywords
      });

      const rawText = await runProviderRawText(providerConfig, prompt);
      const parsed = safeJsonFromText(rawText);
      const changes = Array.isArray(parsed.changes) ? parsed.changes : [];

      setSuggestedChanges(changes);
      setSuggestStatus({
        state: 'success',
        message: changes.length
          ? `${changes.length} specific change${changes.length === 1 ? '' : 's'} suggested.`
          : 'No honest, useful changes were found to close the keyword gap.'
      });
    } catch (err) {
      console.error(err);
      setSuggestStatus({ state: 'error', message: err.message || 'Failed to generate suggestions.' });
    }
  };

  const handleCopyChange = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error('Clipboard copy failed', err);
    }
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', color: 'var(--text-primary)' }}>ATS Score Check</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
          Paste or upload your LaTeX resume source and a job description to get an instant, deterministic ATS
          match score &mdash; no AI call needed, computed locally from your actual resume content.
        </p>
      </div>

      {!result ? (
        <>
          {/* LaTeX Source Input */}
          <div className="glass-panel section-card">
            <h3 className="section-title">
              <FileCode size={18} style={{ color: 'var(--primary-light)' }} />
              LaTeX Resume Source
            </h3>

            <input
              ref={fileInputRef}
              type="file"
              accept=".tex"
              onChange={handleFileSelected}
              style={{ display: 'none' }}
              id="latex-score-file-input"
            />

            <div style={{ display: 'flex', gap: '12px', marginBottom: '14px' }}>
              <button className="btn btn-secondary" onClick={() => fileInputRef.current?.click()}>
                <Upload size={16} /> Upload .tex File
              </button>
              <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)', alignSelf: 'center' }}>
                or paste your source directly below
              </span>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="latex-score-textarea" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ClipboardPaste size={14} /> Paste LaTeX Source
              </label>
              <textarea
                id="latex-score-textarea"
                className="input-field"
                rows={12}
                value={latexInput}
                onChange={(e) => setLatexInput(e.target.value)}
                placeholder={'\\documentclass{article}\n...paste your full .tex source here...'}
                style={{ fontFamily: 'Menlo, Consolas, "Courier New", monospace', fontSize: '12.5px' }}
              />
            </div>
          </div>

          {/* Job Description */}
          <div className="glass-panel section-card">
            <h3 className="section-title">
              <Briefcase size={18} style={{ color: 'var(--secondary)' }} />
              Target Job Description
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label htmlFor="score-job-title">Job Title</label>
                <input
                  id="score-job-title"
                  type="text"
                  className="input-field"
                  placeholder="e.g. Senior React Developer"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="score-company">Company Name</label>
                <input
                  id="score-company"
                  type="text"
                  className="input-field"
                  placeholder="e.g. Google"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label htmlFor="score-jd-textarea">Full Job Description Text</label>
              <textarea
                id="score-jd-textarea"
                className="input-field"
                rows={8}
                placeholder="Paste the full job description text here..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </div>

            <button className="btn btn-primary" onClick={handleCheckScore}>
              <Zap size={16} /> Check ATS Score
            </button>

            {error && (
              <div style={{ marginTop: '16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '6px', padding: '12px', display: 'flex', gap: '10px', fontSize: '12.5px', color: '#fca5a5', lineHeight: 1.4 }}>
                <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{error}</span>
              </div>
            )}
          </div>
        </>
      ) : (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <div>
              <h3 style={{ fontSize: '18px', color: 'var(--text-primary)', margin: 0 }}>Score Results</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', margin: '4px 0 0' }}>
                Computed locally from your LaTeX source against the job description &mdash; no AI involved.
              </p>
            </div>
            <button className="btn btn-secondary" onClick={handleReset}>
              <RotateCcw size={16} /> Check Another
            </button>
          </div>

          {/* Score circle */}
          <div className="glass-panel section-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginBottom: '24px' }}>
            <span style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.05em', marginBottom: '14px' }}>
              ATS Match Score
            </span>
            <div className="score-circle">
              <svg>
                <defs>
                  <linearGradient id="scoreLatexCheck" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={getScoreColor(result.score)} />
                    <stop offset="100%" stopColor={result.score >= 70 ? '#34d399' : '#f59e0b'} />
                  </linearGradient>
                </defs>
                <circle className="circle-bg" cx="70" cy="70" r="60" />
                <circle
                  className="circle-progress"
                  cx="70"
                  cy="70"
                  r="60"
                  style={{ strokeDashoffset: getDashOffset(result.score), stroke: 'url(#scoreLatexCheck)' }}
                />
              </svg>
              <div className="score-number">
                <span style={{ color: getScoreColor(result.score) }}>{result.score}%</span>
                <span className="score-label" style={{ color: getScoreColor(result.score) }}>
                  {getScoreLabel(result.score)}
                </span>
              </div>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '16px', lineHeight: 1.4, maxWidth: '480px' }}>
              {result.matchedKeywords.length} of {result.keywords.length} key job-description terms found in your
              resume text, with action-verb strength rated <strong>{result.actionVerbsStrength}</strong>.
            </p>

            <button
              className="btn btn-primary"
              onClick={handleSuggestChanges}
              disabled={suggestStatus.state === 'loading'}
              style={{ marginTop: '20px' }}
            >
              <Sparkles size={16} />
              {suggestStatus.state === 'loading' ? `Analyzing with ${selectedProviderLabel}...` : 'Suggest Changes for Missing Keywords'}
            </button>

            {suggestStatus.state === 'error' && (
              <div style={{ marginTop: '14px', fontSize: '12.5px', color: 'var(--danger)', display: 'flex', gap: '8px', textAlign: 'left' }}>
                <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: '1px' }} />
                <span>{suggestStatus.message}</span>
              </div>
            )}
          </div>

          {/* AI-suggested specific changes */}
          {suggestedChanges && (
            <div className="glass-panel section-card" style={{ marginBottom: '24px' }}>
              <h3 className="section-title">
                <Sparkles size={18} style={{ color: 'var(--primary-light)' }} />
                Suggested Changes
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                {suggestStatus.message} Each one targets a missing keyword &mdash; find the "before" text in your
                <code> .tex</code> source and replace it with "after".
              </p>

              {suggestedChanges.length === 0 ? (
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  No honest, useful edits were found. Your resume's existing content may not honestly support the
                  missing keywords &mdash; consider whether they're genuinely relevant to your experience.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {suggestedChanges.map((change, index) => (
                    <div
                      key={index}
                      style={{
                        background: 'rgba(15, 23, 42, 0.4)',
                        border: '1px solid var(--border-light)',
                        borderRadius: '8px',
                        padding: '16px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px', gap: '12px' }}>
                        <div>
                          <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--primary-light)', fontWeight: 700 }}>
                            Keyword: {change.keyword}
                          </span>
                          {change.reason && (
                            <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', margin: '4px 0 0' }}>{change.reason}</p>
                          )}
                        </div>
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '6px 10px', fontSize: '11.5px', flexShrink: 0 }}
                          onClick={() => handleCopyChange(change.after, index)}
                        >
                          {copiedIndex === index ? <CheckCheck size={13} /> : <Copy size={13} />}
                          {copiedIndex === index ? 'Copied' : 'Copy "after"'}
                        </button>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '10px', alignItems: 'start' }}>
                        <pre style={{
                          margin: 0,
                          background: '#1a0f0f',
                          border: '1px solid rgba(239, 68, 68, 0.25)',
                          borderRadius: '6px',
                          padding: '10px 12px',
                          fontSize: '11.5px',
                          fontFamily: 'Menlo, Consolas, "Courier New", monospace',
                          color: '#fca5a5',
                          whiteSpace: 'pre-wrap',
                          wordBreak: 'break-word'
                        }}>
                          {change.before}
                        </pre>
                        <ArrowRight size={16} style={{ color: 'var(--text-muted)', marginTop: '10px' }} />
                        <pre style={{
                          margin: 0,
                          background: '#0f1a14',
                          border: '1px solid rgba(16, 185, 129, 0.25)',
                          borderRadius: '6px',
                          padding: '10px 12px',
                          fontSize: '11.5px',
                          fontFamily: 'Menlo, Consolas, "Courier New", monospace',
                          color: '#a7f3d0',
                          whiteSpace: 'pre-wrap',
                          wordBreak: 'break-word'
                        }}>
                          {change.after}
                        </pre>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '20px', marginBottom: '24px' }}>
            {/* Keyword coverage */}
            <div className="glass-panel section-card">
              <h3 className="section-title">
                <Award size={18} style={{ color: 'var(--primary-light)' }} />
                Critical Keyword Coverage
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '14px' }}>
                Extracted from the job description and checked against your LaTeX resume text:
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {result.keywords.map((kw, index) => {
                  const matched = result.matchedKeywords.includes(kw);
                  return (
                    <div
                      key={index}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        background: 'rgba(15, 23, 42, 0.4)',
                        padding: '8px 12px',
                        borderRadius: '6px',
                        border: `1px solid ${matched ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.15)'}`,
                        fontSize: '12px'
                      }}
                    >
                      {matched ? (
                        <Check size={14} style={{ color: '#10b981', flexShrink: 0 }} />
                      ) : (
                        <X size={14} style={{ color: '#ef4444', flexShrink: 0 }} />
                      )}
                      <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', color: matched ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                        {kw}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Formatting checks */}
            <div className="glass-panel section-card">
              <h3 className="section-title">
                <FileText size={18} style={{ color: 'var(--secondary)' }} />
                Formatting Compliance
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '14px' }}>
                Note: since this checks stripped LaTeX text rather than the compiled PDF, formatting checks here
                are a basic content heuristic, not a layout audit.
              </p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {FORMATTING_ITEMS.map(([key, title, description]) => {
                  const passed = Boolean(result.formattingChecks[key]);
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
        </div>
      )}
    </div>
  );
}
