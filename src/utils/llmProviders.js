export const PROVIDER_LABELS = {
  ensemble: 'Multi-LLM Ensemble',
  gemini: 'Google Gemini',
  openai: 'OpenAI',
  anthropic: 'Anthropic Claude',
  openrouter: 'OpenRouter / Open LLMs'
};

const PROVIDER_ORDER = ['gemini', 'openai', 'anthropic', 'openrouter'];

const safeJsonParse = (text = '') => {
  const trimmed = text.trim();
  const withoutFence = trimmed
    .replace(/^```(?:json)?/i, '')
    .replace(/```$/i, '')
    .trim();

  try {
    return JSON.parse(withoutFence);
  } catch {
    const firstBrace = withoutFence.indexOf('{');
    const lastBrace = withoutFence.lastIndexOf('}');
    if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
      throw new Error('The model did not return valid JSON.');
    }
    return JSON.parse(withoutFence.slice(firstBrace, lastBrace + 1));
  }
};

export const getSavedProviderConfigs = () => {
  const configs = {
    gemini: {
      id: 'gemini',
      label: PROVIDER_LABELS.gemini,
      apiKey: localStorage.getItem('gemini_api_key') || '',
      model: localStorage.getItem('gemini_model') || 'gemini-2.5-flash'
    },
    openai: {
      id: 'openai',
      label: PROVIDER_LABELS.openai,
      apiKey: localStorage.getItem('openai_api_key') || '',
      model: localStorage.getItem('openai_model') || 'gpt-4o'
    },
    anthropic: {
      id: 'anthropic',
      label: PROVIDER_LABELS.anthropic,
      apiKey: localStorage.getItem('anthropic_api_key') || '',
      model: localStorage.getItem('anthropic_model') || 'claude-3-5-sonnet-latest'
    },
    openrouter: {
      id: 'openrouter',
      label: PROVIDER_LABELS.openrouter,
      apiKey: localStorage.getItem('openrouter_api_key') || '',
      model: localStorage.getItem('openrouter_model') || 'meta-llama/llama-3.3-70b-instruct'
    }
  };

  return configs;
};

export const getRunnableProviderConfigs = (selectedProvider = 'gemini') => {
  const configs = getSavedProviderConfigs();
  if (selectedProvider === 'ensemble') {
    return PROVIDER_ORDER.map((id) => configs[id]).filter((config) => config.apiKey);
  }
  return configs[selectedProvider]?.apiKey ? [configs[selectedProvider]] : [];
};

// For single-shot LaTeX operations (extraction/tailoring), always use just
// one provider even if "ensemble" mode is selected for normal tailoring.
export const getSingleRunnableProviderConfig = (selectedProvider = 'gemini') => {
  const configs = getSavedProviderConfigs();
  if (selectedProvider === 'ensemble') {
    const firstAvailable = PROVIDER_ORDER.map((id) => configs[id]).find((config) => config.apiKey);
    return firstAvailable || null;
  }
  return configs[selectedProvider]?.apiKey ? configs[selectedProvider] : null;
};

export const buildTailoringPrompt = ({ baseProfile, jobTitle, company, jobDescription }) => `You are an expert ATS optimization consultant and professional resume writer.
Your task is to tailor the user's base resume to the target job description while preserving truthfulness.

Base resume JSON:
${JSON.stringify(baseProfile, null, 2)}

Target job:
Title: ${jobTitle}
Company: ${company || 'Not provided'}
Description:
${jobDescription}

Rules:
1. Preserve truthfulness. Do not invent employers, education, certifications, dates, degrees, locations, or projects.
2. You may rewrite summaries, skills, project wording, and bullet points only when they remain supported by the base resume.
3. Emphasize overlapping requirements, tools, responsibilities, seniority signals, and measurable impact from the job description.
4. Keep the resume ATS-friendly: single-column content, direct section names, concise bullets, plain text, no tables, no graphics.
5. Do not force a perfect score. Provide your best estimate, and the app will recalculate the final ATS score deterministically.

Return only a valid JSON object with this schema:
{
  "tailoredResume": {
    "contact": object,
    "summary": string,
    "skills": string,
    "experience": array,
    "projects": array,
    "education": array
  },
  "report": {
    "beforeScore": number,
    "afterScore": number,
    "criticalKeywords": [{ "word": string, "matched": boolean }],
    "feedback": string[],
    "actionVerbsStrength": string
  }
}`;

// Extracts structured profile fields from a user-uploaded LaTeX resume.
// Returns plain JSON (uses the JSON-mode call), matching the BaseProfile shape.
export const buildLatexExtractionPrompt = (latexSource) => `You are an expert resume parser.
Extract structured resume data from the following LaTeX source code.

LaTeX source:
${latexSource}

Rules:
1. Only extract information that is actually present in the LaTeX source. Do not invent or guess missing fields.
2. Bullet points within a role/project should be joined into a single string with each bullet on its own line, prefixed with "- ".
3. If a field is not present, return an empty string or empty array as appropriate.

Return only a valid JSON object with this exact schema (no markdown fences, no commentary):
{
  "contact": { "name": string, "email": string, "phone": string, "location": string, "linkedin": string, "github": string, "website": string },
  "summary": string,
  "skills": string,
  "experience": [{ "company": string, "role": string, "range": string, "location": string, "bulletPoints": string }],
  "projects": [{ "title": string, "technologies": string, "description": string }],
  "education": [{ "school": string, "degree": string, "range": string, "details": string }]
}`;

// Tailors the original LaTeX source itself toward a job description, editing
// only text content (bullets, summary, skills) and leaving every LaTeX
// command, package, and spacing/layout macro untouched, so the compiled
// PDF's layout and size do not change.
export const buildLatexTailoringPrompt = ({ latexSource, jobTitle, company, jobDescription }) => `You are an expert ATS resume consultant who also knows LaTeX.
You will be given the user's original LaTeX resume source code and a target job description.

Original LaTeX resume source:
${latexSource}

Target job:
Title: ${jobTitle}
Company: ${company || 'Not provided'}
Description:
${jobDescription}

Critical rules:
1. PRESERVE LAYOUT: Do not change \\documentclass, \\usepackage lines, geometry/margin settings, spacing macros (\\vspace, \\hspace, etc.), custom command definitions, section ordering, or any structural/formatting LaTeX commands. The compiled PDF's layout, fonts, margins, and length must remain the same.
2. ONLY EDIT TEXT CONTENT: You may rewrite the professional summary, skills list, and bullet point wording inside existing \\item or equivalent commands, to better align with the job description.
3. PRESERVE TRUTHFULNESS: Do not invent employers, titles, dates, degrees, schools, or metrics that are not supported by the original content. You may rephrase and reorder for relevance and ATS keyword alignment, not fabricate.
4. Do not add or remove \\section blocks, bullet items, or experience/project/education entries. Only edit the text inside what is already there.
5. Keep line lengths and bullet counts close to the original so the document does not reflow to a different page length.

Return only the complete, updated LaTeX source code. No markdown fences, no explanation, no commentary before or after.`;

// Asks the model for a MINIMAL set of specific before/after edits to close
// the keyword gap identified by the local deterministic ATS score check,
// rather than a full rewritten resume. Used by the ATS Score Check tab's
// "Suggest Changes" feature.
export const buildLatexDiffSuggestionPrompt = ({ latexSource, jobTitle, company, jobDescription, missingKeywords = [] }) => `You are an expert ATS resume consultant who also knows LaTeX.
The user's resume was scored against a target job description by a deterministic keyword engine. Below are the
specific keywords from the job description that were NOT found in their resume.

Original LaTeX resume source:
${latexSource}

Target job:
Title: ${jobTitle}
Company: ${company || 'Not provided'}
Description:
${jobDescription}

Missing keywords (not found in the resume, in priority order):
${missingKeywords.join(', ') || 'None identified'}

Your task: propose the SMALLEST possible set of specific text edits that would let the resume naturally
incorporate as many of the missing keywords as truthfully possible. Do NOT rewrite the whole resume.

Critical rules:
1. Only propose changes to existing bullet points, the summary, or the skills line. Do not propose new sections, new bullets, or new entries.
2. Each proposed change must be truthful and supported by what is already in the resume. If a missing keyword cannot honestly fit anywhere, skip it and say so.
3. "before" must be an exact, verbatim substring copied from the original LaTeX source above (so it can be located and replaced). "after" is the replacement text for that same span, written in valid LaTeX consistent with the surrounding syntax.
4. Keep each "after" close in length to its "before" so the layout does not reflow.
5. Only include changes that are actually needed to incorporate a missing keyword or strengthen a weak ATS signal (e.g. a weak action verb). Do not propose stylistic-only changes unrelated to the missing keywords.
6. If you cannot identify any honest, useful change, return an empty "changes" array rather than inventing one.

Return only a valid JSON object with this exact schema (no markdown fences, no commentary):
{
  "changes": [
    {
      "keyword": string,
      "reason": string,
      "before": string,
      "after": string
    }
  ]
}`;

const validateResult = (parsed, providerLabel) => {
  if (!parsed?.tailoredResume || !parsed?.report) {
    throw new Error(`${providerLabel} returned JSON, but it did not match the resume schema.`);
  }
  return parsed;
};

const callGemini = async ({ apiKey, model, label }, prompt, { raw = false } = {}) => {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        ...(raw ? {} : { responseMimeType: 'application/json' }),
        temperature: 0.25
      }
    })
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `${label} request failed.`);
  }

  const data = await response.json();
  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  return raw ? rawText : safeJsonParse(rawText);
};

const callOpenAICompatible = async ({ apiKey, model, label, endpoint, extraHeaders = {} }, prompt, { raw = false } = {}) => {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      ...extraHeaders
    },
    body: JSON.stringify({
      model,
      temperature: 0.25,
      ...(raw ? {} : { response_format: { type: 'json_object' } }),
      messages: [
        {
          role: 'system',
          content: raw
            ? 'You are an expert LaTeX resume editor. Return only the requested raw text/LaTeX source, with no markdown fences or commentary.'
            : 'You are an expert resume writer. Return only a valid raw JSON object matching the requested schema.'
        },
        { role: 'user', content: prompt }
      ]
    })
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `${label} request failed.`);
  }

  const data = await response.json();
  const rawText = data.choices?.[0]?.message?.content || '';
  return raw ? rawText : safeJsonParse(rawText);
};

const callAnthropic = async ({ apiKey, model, label }, prompt, { raw = false } = {}) => {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model,
      max_tokens: 5000,
      temperature: 0.25,
      messages: [
        {
          role: 'user',
          content: raw
            ? `${prompt}\n\nReturn only the raw text/LaTeX source. Do not include markdown fences or conversational text.`
            : `${prompt}\n\nReturn only valid JSON. Do not include markdown fences or conversational text.`
        }
      ]
    })
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `${label} request failed.`);
  }

  const data = await response.json();
  const rawText = data.content?.[0]?.text || '';
  return raw ? rawText : safeJsonParse(rawText);
};

const stripCodeFences = (text = '') => {
  const trimmed = text.trim();
  return trimmed
    .replace(/^```(?:latex|tex|json)?\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
};

// Generic raw-text call used for LaTeX extraction/tailoring, where the
// expected output is LaTeX source, not JSON.
export const runProviderRawText = async (providerConfig, prompt) => {
  let rawText;

  if (providerConfig.id === 'gemini') {
    rawText = await callGemini(providerConfig, prompt, { raw: true });
  } else if (providerConfig.id === 'openai') {
    rawText = await callOpenAICompatible({
      ...providerConfig,
      endpoint: 'https://api.openai.com/v1/chat/completions'
    }, prompt, { raw: true });
  } else if (providerConfig.id === 'openrouter') {
    rawText = await callOpenAICompatible({
      ...providerConfig,
      endpoint: 'https://openrouter.ai/api/v1/chat/completions',
      extraHeaders: {
        'HTTP-Referer': window.location.origin,
        'X-Title': 'ATS Auto-Tailor'
      }
    }, prompt, { raw: true });
  } else if (providerConfig.id === 'anthropic') {
    rawText = await callAnthropic(providerConfig, prompt, { raw: true });
  } else {
    throw new Error(`Unsupported provider: ${providerConfig.id}`);
  }

  return stripCodeFences(rawText);
};

export const runProviderTailoring = async (providerConfig, prompt) => {
  const startedAt = performance.now();
  let parsed;

  if (providerConfig.id === 'gemini') {
    parsed = await callGemini(providerConfig, prompt);
  } else if (providerConfig.id === 'openai') {
    parsed = await callOpenAICompatible({
      ...providerConfig,
      endpoint: 'https://api.openai.com/v1/chat/completions'
    }, prompt);
  } else if (providerConfig.id === 'openrouter') {
    parsed = await callOpenAICompatible({
      ...providerConfig,
      endpoint: 'https://openrouter.ai/api/v1/chat/completions',
      extraHeaders: {
        'HTTP-Referer': window.location.origin,
        'X-Title': 'ATS Auto-Tailor'
      }
    }, prompt);
  } else if (providerConfig.id === 'anthropic') {
    parsed = await callAnthropic(providerConfig, prompt);
  } else {
    throw new Error(`Unsupported provider: ${providerConfig.id}`);
  }

  return {
    provider: providerConfig.id,
    providerLabel: providerConfig.label,
    model: providerConfig.model,
    durationMs: Math.round(performance.now() - startedAt),
    result: validateResult(parsed, providerConfig.label)
  };
};

export const runTailoringEnsemble = async (providerConfigs, prompt) => {
  const settled = await Promise.allSettled(
    providerConfigs.map((config) => runProviderTailoring(config, prompt))
  );

  const successes = [];
  const failures = [];

  settled.forEach((item, index) => {
    if (item.status === 'fulfilled') {
      successes.push(item.value);
    } else {
      failures.push({
        provider: providerConfigs[index].id,
        providerLabel: providerConfigs[index].label,
        model: providerConfigs[index].model,
        message: item.reason?.message || 'Provider failed.'
      });
    }
  });

  return { successes, failures };
};
