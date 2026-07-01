import React, { useState, useRef } from 'react';
import { FileCode, Upload, CheckCircle, AlertTriangle, Briefcase, Sparkles, Copy, Check, ClipboardPaste } from 'lucide-react';
import {
  getSingleRunnableProviderConfig,
  buildLatexExtractionPrompt,
  buildLatexTailoringPrompt,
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
    throw new Error('The model did not return valid JSON for the parsed resume.');
  }
  return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
};

export default function LatexStudio({ baseProfile, onProfileChange, setActiveTab }) {
  const fileInputRef = useRef(null);

  const [latexInput, setLatexInput] = useState(baseProfile.latexSource || '');
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [jobDescription, setJobDescription] = useState('');

  const [extractStatus, setExtractStatus] = useState({ state: 'idle', message: '' });
  const [tailorStatus, setTailorStatus] = useState({ state: 'idle', message: '' });
  const [tailoredLatex, setTailoredLatex] = useState('');
  const [copied, setCopied] = useState(false);

  const selectedProvider = localStorage.getItem('api_provider') || 'gemini';
  const selectedProviderLabel = PROVIDER_LABELS[selectedProvider] || PROVIDER_LABELS.gemini;

  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.tex')) {
      setExtractStatus({ state: 'error', message: 'Please upload a .tex (LaTeX) file.' });
      return;
    }

    try {
      const text = await file.text();
      setLatexInput(text);
      setExtractStatus({ state: 'idle', message: '' });
    } catch (err) {
      console.error(err);
      setExtractStatus({ state: 'error', message: 'Could not read that file.' });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const persistLatexSource = (source) => {
    onProfileChange({
      ...baseProfile,
      latexSource: source
    });
  };

  const handleExtractToProfile = async () => {
    setExtractStatus({ state: 'idle', message: '' });

    if (!latexInput.trim()) {
      setExtractStatus({ state: 'error', message: 'Paste or upload your LaTeX resume source first.' });
      return;
    }

    const providerConfig = getSingleRunnableProviderConfig(selectedProvider);

    if (!providerConfig) {
      // No API key: still save the raw source for tailoring later, but
      // can't auto-fill the profile fields without a model call.
      persistLatexSource(latexInput);
      setExtractStatus({
        state: 'error',
        message: 'LaTeX source saved. Add an API key in Settings to auto-fill your profile fields from it.'
      });
      return;
    }

    setExtractStatus({ state: 'loading', message: 'Parsing resume content with AI...' });

    try {
      const prompt = buildLatexExtractionPrompt(latexInput);
      const rawText = await runProviderRawText(providerConfig, prompt);
      const parsed = safeJsonFromText(rawText);

      onProfileChange({
        ...baseProfile,
        contact: { ...baseProfile.contact, ...parsed.contact },
        summary: parsed.summary || baseProfile.summary,
        skills: parsed.skills || baseProfile.skills,
        experience: Array.isArray(parsed.experience) && parsed.experience.length ? parsed.experience : baseProfile.experience,
        projects: Array.isArray(parsed.projects) && parsed.projects.length ? parsed.projects : baseProfile.projects,
        education: Array.isArray(parsed.education) && parsed.education.length ? parsed.education : baseProfile.education,
        latexSource: latexInput
      });

      setExtractStatus({ state: 'success', message: 'Profile updated from your LaTeX source. Review it in Base CV Profile.' });
    } catch (err) {
      console.error(err);
      setExtractStatus({ state: 'error', message: err.message || 'Failed to parse the LaTeX source.' });
    }
  };

  const handleTailorLatex = async () => {
    setTailorStatus({ state: 'idle', message: '' });
    setTailoredLatex('');

    if (!latexInput.trim()) {
      setTailorStatus({ state: 'error', message: 'Paste or upload your LaTeX resume source first.' });
      return;
    }
    if (!jobTitle.trim() || !jobDescription.trim()) {
      setTailorStatus({ state: 'error', message: 'Provide both the Job Title and Job Description.' });
      return;
    }

    const providerConfig = getSingleRunnableProviderConfig(selectedProvider);
    if (!providerConfig) {
      setTailorStatus({ state: 'error', message: 'Add at least one API key in Settings before tailoring.' });
      return;
    }

    setTailorStatus({ state: 'loading', message: 'Editing LaTeX source...' });

    try {
      const prompt = buildLatexTailoringPrompt({
        latexSource: latexInput,
        jobTitle,
        company,
        jobDescription
      });
      const updatedLatex = await runProviderRawText(providerConfig, prompt);
      setTailoredLatex(updatedLatex);
      persistLatexSource(latexInput);
      setTailorStatus({ state: 'success', message: 'Tailored LaTeX ready below.' });
    } catch (err) {
      console.error(err);
      setTailorStatus({ state: 'error', message: err.message || 'An error occurred while tailoring the LaTeX source.' });
    }
  };

  const handleCopy = async () => {
    if (!tailoredLatex) return;
    try {
      await navigator.clipboard.writeText(tailoredLatex);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Clipboard copy failed', err);
    }
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', color: 'var(--text-primary)' }}>LaTeX Studio</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
          Paste or upload your LaTeX resume source once, then either import it into your Base CV Profile
          or tailor it directly against a job description without changing its layout.
        </p>
      </div>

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
          id="latex-studio-file-input"
        />

        <div style={{ display: 'flex', gap: '12px', marginBottom: '14px' }}>
          <button className="btn btn-secondary" onClick={() => fileInputRef.current?.click()}>
            <Upload size={16} /> Upload .tex File
          </button>
          <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)', alignSelf: 'center' }}>
            or paste your source directly below
          </span>
        </div>

        <div className="form-group" style={{ marginBottom: '14px' }}>
          <label htmlFor="latex-paste-textarea" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ClipboardPaste size={14} /> Paste LaTeX Source
          </label>
          <textarea
            id="latex-paste-textarea"
            className="input-field"
            rows={14}
            value={latexInput}
            onChange={(e) => setLatexInput(e.target.value)}
            placeholder={'\\documentclass{article}\n...paste your full .tex source here...'}
            style={{ fontFamily: 'Menlo, Consolas, "Courier New", monospace', fontSize: '12.5px' }}
          />
        </div>

        <button className="btn btn-primary" onClick={handleExtractToProfile} disabled={extractStatus.state === 'loading'}>
          <Sparkles size={16} /> {extractStatus.state === 'loading' ? 'Parsing...' : 'Import into Base CV Profile'}
        </button>

        {extractStatus.state === 'success' && (
          <div style={{ marginTop: '12px', fontSize: '12.5px', color: 'var(--success)', display: 'flex', gap: '8px' }}>
            <CheckCircle size={14} style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>{extractStatus.message}</span>
          </div>
        )}
        {extractStatus.state === 'error' && (
          <div style={{ marginTop: '12px', fontSize: '12.5px', color: 'var(--danger)', display: 'flex', gap: '8px' }}>
            <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>{extractStatus.message}</span>
          </div>
        )}
      </div>

      {/* Job Description + Tailor */}
      <div className="glass-panel section-card">
        <h3 className="section-title">
          <Briefcase size={18} style={{ color: 'var(--secondary)' }} />
          Target Job Description
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div className="form-group">
            <label htmlFor="latex-job-title">Job Title</label>
            <input
              id="latex-job-title"
              type="text"
              className="input-field"
              placeholder="e.g. Senior React Developer"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="latex-company">Company Name</label>
            <input
              id="latex-company"
              type="text"
              className="input-field"
              placeholder="e.g. Google"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group" style={{ marginBottom: '16px' }}>
          <label htmlFor="latex-jd-textarea">Full Job Description Text</label>
          <textarea
            id="latex-jd-textarea"
            className="input-field"
            rows={8}
            placeholder="Paste the full job description text here..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />
        </div>

        <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: 1.4 }}>
          {selectedProviderLabel} will edit only the bullet, summary, and skills text inside your LaTeX source &mdash;
          every <code>\documentclass</code>, package, and spacing command stays untouched, so layout and length don't change.
        </p>

        <button className="btn btn-primary" onClick={handleTailorLatex} disabled={tailorStatus.state === 'loading'}>
          <FileCode size={16} /> {tailorStatus.state === 'loading' ? 'Editing LaTeX Source...' : 'Tailor LaTeX to This Job'}
        </button>

        {tailorStatus.state === 'error' && (
          <div style={{ marginTop: '12px', fontSize: '12.5px', color: 'var(--danger)', display: 'flex', gap: '8px' }}>
            <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>{tailorStatus.message}</span>
          </div>
        )}
        {tailorStatus.state === 'error' && tailorStatus.message?.includes('API key') && (
          <button
            onClick={() => setActiveTab('settings')}
            style={{ display: 'block', background: 'none', border: 'none', color: 'var(--primary-light)', padding: 0, textDecoration: 'underline', marginTop: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12.5px' }}
          >
            Go to Settings Panel
          </button>
        )}
      </div>

      {/* Result */}
      {tailoredLatex && (
        <div style={{ marginBottom: '60px' }}>
          <div className="glass-panel section-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileCode size={18} style={{ color: 'var(--primary-light)' }} />
                Tailored LaTeX Source
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '12px', margin: 0 }}>
                Copy into Overleaf or your local LaTeX editor and compile to PDF. Layout and structure are preserved.
              </p>
            </div>
            <button className="btn btn-primary" onClick={handleCopy}>
              {copied ? <Check size={16} style={{ color: 'var(--success)' }} /> : <Copy size={16} />}
              {copied ? 'Copied!' : 'Copy to Clipboard'}
            </button>
          </div>

          <textarea
            readOnly
            value={tailoredLatex}
            rows={24}
            style={{
              width: '100%',
              fontFamily: 'Menlo, Consolas, "Courier New", monospace',
              fontSize: '12.5px',
              lineHeight: 1.5,
              padding: '20px',
              borderRadius: '8px',
              background: '#0b1018',
              color: '#d8e1ec',
              border: '1px solid var(--border-light)',
              resize: 'vertical'
            }}
          />
        </div>
      )}
    </div>
  );
}
