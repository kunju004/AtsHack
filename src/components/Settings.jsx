import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle, Cpu, HelpCircle, Key, Save, ShieldCheck } from 'lucide-react';
import { PROVIDER_LABELS } from '../utils/llmProviders';

const PROVIDER_OPTIONS = [
  { id: 'ensemble', label: PROVIDER_LABELS.ensemble },
  { id: 'gemini', label: PROVIDER_LABELS.gemini },
  { id: 'openai', label: PROVIDER_LABELS.openai },
  { id: 'anthropic', label: PROVIDER_LABELS.anthropic },
  { id: 'openrouter', label: PROVIDER_LABELS.openrouter }
];

const DEFAULT_MODELS = {
  gemini: 'gemini-2.5-flash',
  openai: 'gpt-4o',
  anthropic: 'claude-3-5-sonnet-latest',
  openrouter: 'meta-llama/llama-3.3-70b-instruct'
};

export default function Settings() {
  const [provider, setProvider] = useState('ensemble');
  const [geminiKey, setGeminiKey] = useState('');
  const [openaiKey, setOpenaiKey] = useState('');
  const [anthropicKey, setAnthropicKey] = useState('');
  const [openrouterKey, setOpenrouterKey] = useState('');

  const [geminiModel, setGeminiModel] = useState(DEFAULT_MODELS.gemini);
  const [openaiModel, setOpenaiModel] = useState(DEFAULT_MODELS.openai);
  const [anthropicModel, setAnthropicModel] = useState(DEFAULT_MODELS.anthropic);
  const [openrouterModel, setOpenrouterModel] = useState(DEFAULT_MODELS.openrouter);

  const [saveStatus, setSaveStatus] = useState(false);

  useEffect(() => {
    setProvider(localStorage.getItem('api_provider') || 'ensemble');
    setGeminiKey(localStorage.getItem('gemini_api_key') || '');
    setOpenaiKey(localStorage.getItem('openai_api_key') || '');
    setAnthropicKey(localStorage.getItem('anthropic_api_key') || '');
    setOpenrouterKey(localStorage.getItem('openrouter_api_key') || '');

    setGeminiModel(localStorage.getItem('gemini_model') || DEFAULT_MODELS.gemini);
    setOpenaiModel(localStorage.getItem('openai_model') || DEFAULT_MODELS.openai);
    setAnthropicModel(localStorage.getItem('anthropic_model') || DEFAULT_MODELS.anthropic);
    setOpenrouterModel(localStorage.getItem('openrouter_model') || DEFAULT_MODELS.openrouter);
  }, []);

  const configuredProviders = useMemo(() => [
    geminiKey.trim() && PROVIDER_LABELS.gemini,
    openaiKey.trim() && PROVIDER_LABELS.openai,
    anthropicKey.trim() && PROVIDER_LABELS.anthropic,
    openrouterKey.trim() && PROVIDER_LABELS.openrouter
  ].filter(Boolean), [geminiKey, openaiKey, anthropicKey, openrouterKey]);

  const handleSave = () => {
    localStorage.setItem('api_provider', provider);
    localStorage.setItem('gemini_api_key', geminiKey.trim());
    localStorage.setItem('openai_api_key', openaiKey.trim());
    localStorage.setItem('anthropic_api_key', anthropicKey.trim());
    localStorage.setItem('openrouter_api_key', openrouterKey.trim());

    localStorage.setItem('gemini_model', geminiModel.trim() || DEFAULT_MODELS.gemini);
    localStorage.setItem('openai_model', openaiModel.trim() || DEFAULT_MODELS.openai);
    localStorage.setItem('anthropic_model', anthropicModel.trim() || DEFAULT_MODELS.anthropic);
    localStorage.setItem('openrouter_model', openrouterModel.trim() || DEFAULT_MODELS.openrouter);

    setSaveStatus(true);
    setTimeout(() => setSaveStatus(false), 3000);
  };

  const providerFields = {
    gemini: {
      key: geminiKey,
      setKey: setGeminiKey,
      model: geminiModel,
      setModel: setGeminiModel,
      keyLabel: 'Gemini API Key',
      modelLabel: 'Gemini Model',
      placeholder: 'AIzaSy...',
      helper: 'Get your key from Google AI Studio.'
    },
    openai: {
      key: openaiKey,
      setKey: setOpenaiKey,
      model: openaiModel,
      setModel: setOpenaiModel,
      keyLabel: 'OpenAI API Key',
      modelLabel: 'OpenAI Model',
      placeholder: 'sk-proj-...',
      helper: 'Use any chat/completions model available to your OpenAI project.'
    },
    anthropic: {
      key: anthropicKey,
      setKey: setAnthropicKey,
      model: anthropicModel,
      setModel: setAnthropicModel,
      keyLabel: 'Anthropic API Key',
      modelLabel: 'Claude Model',
      placeholder: 'sk-ant-...',
      helper: 'Browser calls to Anthropic may fail because of CORS unless you use a proxy or local CORS setup.'
    },
    openrouter: {
      key: openrouterKey,
      setKey: setOpenrouterKey,
      model: openrouterModel,
      setModel: setOpenrouterModel,
      keyLabel: 'OpenRouter API Key',
      modelLabel: 'OpenRouter Model ID',
      placeholder: 'sk-or-v1-...',
      helper: 'Use OpenRouter for open LLMs such as Llama, Mistral, DeepSeek, Qwen, or your chosen model ID.'
    }
  };

  const renderProviderConfig = (id, compact = false) => {
    const field = providerFields[id];
    return (
      <div
        key={id}
        style={{
          border: '1px solid var(--border-light)',
          borderRadius: '8px',
          padding: compact ? '14px' : '16px',
          background: 'rgba(15, 23, 42, 0.38)',
          marginBottom: compact ? '12px' : 0
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'center', marginBottom: '12px' }}>
          <strong style={{ color: 'var(--text-primary)', fontSize: '14px' }}>{PROVIDER_LABELS[id]}</strong>
          <span
            className={field.key.trim() ? 'badge badge-green' : 'badge badge-orange'}
            style={{ flexShrink: 0 }}
          >
            {field.key.trim() ? 'Configured' : 'No Key'}
          </span>
        </div>

        <div className="form-group">
          <label htmlFor={`${id}-key`}>{field.keyLabel}</label>
          <input
            id={`${id}-key`}
            type="password"
            className="input-field"
            placeholder={field.placeholder}
            value={field.key}
            onChange={(event) => field.setKey(event.target.value)}
            style={{ fontFamily: field.key ? 'monospace' : 'inherit' }}
          />
          <p style={{ fontSize: '11px', color: id === 'anthropic' ? 'var(--warning)' : 'var(--text-muted)', marginTop: '6px', display: 'flex', alignItems: 'flex-start', gap: '4px' }}>
            <HelpCircle size={12} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{field.helper}</span>
          </p>
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label htmlFor={`${id}-model`}>{field.modelLabel}</label>
          <input
            id={`${id}-model`}
            type="text"
            className="input-field"
            value={field.model}
            onChange={(event) => field.setModel(event.target.value)}
            placeholder={DEFAULT_MODELS[id]}
          />
        </div>
      </div>
    );
  };

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto' }}>
      <h2 style={{ fontSize: '24px', marginBottom: '8px', color: 'var(--text-primary)' }}>Workspace Settings</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', fontSize: '14px' }}>
        Configure one provider or run the ensemble. Keys are stored only in this browser and sent directly to the selected provider APIs.
      </p>

      <div className="glass-panel section-card" style={{ marginBottom: '24px' }}>
        <h3 className="section-title">
          <Key size={18} style={{ color: 'var(--primary-light)' }} />
          Provider Strategy
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px', marginBottom: '20px' }}>
          {PROVIDER_OPTIONS.map((option) => (
            <button
              key={option.id}
              onClick={() => setProvider(option.id)}
              style={{
                padding: '10px',
                borderRadius: '6px',
                border: '1px solid',
                borderColor: provider === option.id ? 'var(--primary-light)' : 'var(--border-light)',
                background: provider === option.id ? 'rgba(59, 130, 246, 0.15)' : 'rgba(15, 23, 42, 0.6)',
                color: provider === option.id ? 'var(--primary-light)' : 'var(--text-secondary)',
                fontWeight: 'bold',
                fontSize: '12px',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {option.label}
            </button>
          ))}
        </div>

        {provider === 'ensemble' ? (
          <div>
            <div style={{ border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: '8px', padding: '14px', background: 'rgba(16, 185, 129, 0.08)', marginBottom: '16px', display: 'flex', gap: '10px', color: '#a7f3d0', fontSize: '13px', lineHeight: 1.5 }}>
              <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>
                Ensemble mode calls every configured provider, scores each tailored resume with the same local ATS engine, and keeps the highest-scoring truthful version.
              </span>
            </div>

            {['gemini', 'openai', 'anthropic', 'openrouter'].map((id) => renderProviderConfig(id, true))}
          </div>
        ) : (
          renderProviderConfig(provider)
        )}

        <button className="btn btn-primary" onClick={handleSave} style={{ width: '100%', marginTop: '14px' }}>
          <Save size={16} />
          Save Configurations
        </button>

        {saveStatus && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', fontSize: '13px', marginTop: '14px', justifyContent: 'center' }}>
            <CheckCircle size={14} />
            Settings saved successfully.
          </div>
        )}
      </div>

      <div className="glass-panel section-card">
        <h3 className="section-title">
          <Cpu size={18} style={{ color: 'var(--secondary)' }} />
          Local Diagnostics
        </h3>
        <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', color: 'var(--text-secondary)' }}>
          <li style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '6px' }}>
            <span>Active Strategy:</span>
            <span style={{ color: 'var(--primary-light)', fontWeight: 'bold', textAlign: 'right' }}>{PROVIDER_LABELS[provider]}</span>
          </li>
          <li style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '6px' }}>
            <span>Configured Providers:</span>
            <span style={{ color: configuredProviders.length ? 'var(--success)' : 'var(--warning)', fontWeight: 'bold', textAlign: 'right' }}>
              {configuredProviders.length ? configuredProviders.join(', ') : 'None yet'}
            </span>
          </li>
          <li style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
            <span>ATS Score Engine:</span>
            <span style={{ color: 'var(--primary-light)', fontWeight: 'bold', textAlign: 'right' }}>Keyword + format + action verbs</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
