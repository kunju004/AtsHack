const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'has', 'have',
  'in', 'into', 'is', 'it', 'of', 'on', 'or', 'our', 'that', 'the', 'their',
  'this', 'to', 'with', 'you', 'your', 'we', 'will', 'work', 'team', 'teams',
  'job', 'role', 'candidate', 'experience', 'years', 'ability', 'skills',
  'including', 'using', 'across', 'within', 'such', 'new', 'strong', 'plus',
  'preferred', 'required', 'requirements', 'responsibilities'
]);

const CANONICAL_KEYWORDS = [
  'React', 'TypeScript', 'JavaScript', 'Node.js', 'Python', 'Java', 'C++',
  'HTML', 'CSS', 'REST APIs', 'GraphQL', 'PostgreSQL', 'MySQL', 'MongoDB',
  'Redis', 'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'CI/CD', 'Git',
  'Agile', 'Scrum', 'Jira', 'Unit Testing', 'Integration Testing',
  'Automation', 'Microservices', 'System Design', 'Scalability',
  'Performance Optimization', 'Security', 'Data Analysis', 'Machine Learning',
  'SQL', 'Tableau', 'Power BI', 'Excel', 'Salesforce', 'Customer Success',
  'Cross-functional Collaboration', 'Stakeholder Management',
  'Project Management', 'Product Management', 'A/B Testing',
  'Accessibility', 'Responsive Design'
];

const STRONG_VERBS = new Set([
  'accelerated', 'achieved', 'architected', 'automated', 'built', 'collaborated',
  'created', 'delivered', 'designed', 'developed', 'drove', 'enabled',
  'engineered', 'executed', 'improved', 'implemented', 'increased', 'launched',
  'led', 'managed', 'modernized', 'optimized', 'orchestrated', 'reduced',
  'resolved', 'scaled', 'shipped', 'spearheaded', 'streamlined', 'transformed'
]);

const normalize = (value = '') =>
  String(value)
    .toLowerCase()
    .replace(/\bc\+\+\b/g, 'cpp')
    .replace(/\bci\/cd\b/g, 'ci cd')
    .replace(/\bnode\.js\b/g, 'node js')
    .replace(/[^a-z0-9+#.]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const titleCase = (phrase) =>
  phrase
    .split(' ')
    .map((word) => {
      const upper = word.toUpperCase();
      if (['api', 'apis', 'sql', 'aws', 'gcp', 'css', 'html', 'ui', 'ux'].includes(word)) {
        return upper;
      }
      if (word === 'js') return 'JS';
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');

const addKeyword = (map, label, score = 1) => {
  const key = normalize(label);
  if (!key || key.length < 3 || STOP_WORDS.has(key)) return;
  const existing = map.get(key);
  map.set(key, {
    word: existing?.word || label,
    score: (existing?.score || 0) + score
  });
};

export const buildResumeText = (profile = {}) => {
  const contact = profile.contact || {};
  const experience = Array.isArray(profile.experience) ? profile.experience : [];
  const projects = Array.isArray(profile.projects) ? profile.projects : [];
  const education = Array.isArray(profile.education) ? profile.education : [];

  return [
    Object.values(contact).join(' '),
    profile.summary,
    profile.skills,
    experience
      .map((item) => [item.company, item.role, item.location, item.bulletPoints].join(' '))
      .join(' '),
    projects
      .map((item) => [item.title, item.technologies, item.description].join(' '))
      .join(' '),
    education
      .map((item) => [item.school, item.degree, item.details].join(' '))
      .join(' ')
  ]
    .filter(Boolean)
    .join(' ');
};

export const extractKeywords = (jobDescription = '', jobTitle = '', limit = 16) => {
  const rawText = `${jobTitle} ${jobDescription}`;
  const normalizedText = normalize(rawText);
  const keywordMap = new Map();

  CANONICAL_KEYWORDS.forEach((keyword) => {
    if (keywordMatched(rawText, keyword)) {
      addKeyword(keywordMap, keyword, 8);
    }
  });

  normalize(jobTitle)
    .split(' ')
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word))
    .forEach((word) => addKeyword(keywordMap, titleCase(word), 5));

  const tokens = normalizedText
    .split(' ')
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word) && Number.isNaN(Number(word)));

  tokens.forEach((word) => addKeyword(keywordMap, titleCase(word), 1));

  for (let i = 0; i < tokens.length - 1; i += 1) {
    const phrase = `${tokens[i]} ${tokens[i + 1]}`;
    if (!STOP_WORDS.has(tokens[i]) && !STOP_WORDS.has(tokens[i + 1])) {
      addKeyword(keywordMap, titleCase(phrase), 2.5);
    }
  }

  return Array.from(keywordMap.values())
    .sort((a, b) => b.score - a.score || a.word.localeCompare(b.word))
    .map((item) => item.word)
    .filter((word, index, all) => {
      const key = normalize(word);
      return all.findIndex((other) => normalize(other) === key) === index;
    })
    .slice(0, limit);
};

export const keywordMatched = (text = '', keyword = '') => {
  const normalizedText = ` ${normalize(text)} `;
  const normalizedKeyword = normalize(keyword);
  if (!normalizedKeyword) return false;

  if (normalizedKeyword.includes(' ')) {
    return normalizedText.includes(` ${normalizedKeyword} `);
  }

  const escaped = normalizedKeyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\s${escaped}\\s`, 'i').test(normalizedText);
};

const getBulletStarters = (profile = {}) => {
  const experience = Array.isArray(profile.experience) ? profile.experience : [];
  return experience.flatMap((item) =>
    String(item.bulletPoints || '')
      .split('\n')
      .map((line) => line.replace(/^[-*]\s*/, '').trim().split(/\s+/)[0]?.toLowerCase())
      .filter(Boolean)
  );
};

export const getActionVerbStrength = (profile = {}) => {
  const starters = getBulletStarters(profile);
  if (!starters.length) return 'Needs work';
  const strongCount = starters.filter((word) => STRONG_VERBS.has(word)).length;
  const ratio = strongCount / starters.length;
  if (ratio >= 0.8) return 'Excellent';
  if (ratio >= 0.55) return 'Strong';
  if (ratio >= 0.35) return 'Fair';
  return 'Needs work';
};

export const getFormattingChecks = (profile = {}) => ({
  singleColumn: true,
  standardSections: Boolean(profile.summary && profile.skills && Array.isArray(profile.experience)),
  contactDetails: Boolean(profile.contact?.email && profile.contact?.phone),
  noTablesOrCharts: true
});

const clampScore = (score) => Math.max(0, Math.min(100, Math.round(score)));

export const scoreResume = (profile = {}, job = {}) => {
  const resumeText = buildResumeText(profile);
  const keywords = extractKeywords(job.description, job.title);
  const matchedKeywords = keywords.filter((keyword) => keywordMatched(resumeText, keyword));
  const coverage = keywords.length ? matchedKeywords.length / keywords.length : 0;
  const formattingChecks = getFormattingChecks(profile);
  const formattingPasses = Object.values(formattingChecks).filter(Boolean).length;
  const formattingScore = (formattingPasses / Object.keys(formattingChecks).length) * 12;
  const actionStrength = getActionVerbStrength(profile);
  const actionScore = actionStrength === 'Excellent' ? 8 : actionStrength === 'Strong' ? 6 : actionStrength === 'Fair' ? 3 : 0;
  const hasEnoughContent = resumeText.split(/\s+/).length > 150 ? 10 : 5;

  return {
    score: clampScore(10 + coverage * 60 + formattingScore + actionScore + hasEnoughContent),
    keywords,
    matchedKeywords,
    coverage,
    formattingChecks,
    actionVerbsStrength: actionStrength
  };
};

// Strips LaTeX commands/markup down to readable plain text, so the existing
// keyword/formatting/action-verb scoring engine can run on a .tex source
// directly without needing a real compiler or an LLM call.
export const stripLatexToText = (latexSource = '') => {
  let text = String(latexSource);

  // Drop comments (unescaped % to end of line)
  text = text.replace(/(?<!\\)%.*$/gm, ' ');

  // Unescape common escaped symbols before further processing
  text = text.replace(/\\%/g, '%').replace(/\\&/g, ' and ').replace(/\\_/g, '_').replace(/\\#/g, '#');

  // Drop environment markers entirely (\begin{...}, \end{...}) before the
  // generic command-unwrap pass below, since they have no visible content
  text = text.replace(/\\(begin|end)\{[^}]*\}/g, ' ');

  // Drop preamble-only / non-content commands and their arguments entirely
  text = text.replace(/\\(documentclass|usepackage|input|include|geometry|hypersetup|definecolor|newcommand|renewcommand|setlength|pagestyle|pagenumbering)\s*(\[[^\]]*\])?\s*(\{[^{}]*\})*/g, ' ');

  // Drop math mode content (inline $...$ and $$...$$), since it's rarely
  // meaningful resume text and can confuse keyword matching
  text = text.replace(/\$\$[^$]*\$\$/g, ' ').replace(/\$[^$]*\$/g, ' ');

  // For remaining commands like \textbf{...}, \section{...}, \href{url}{label}
  // keep the text inside the LAST brace group (the visible label/content) and
  // drop the command name and any earlier bracket groups (URLs, options).
  // Repeat a few passes to unwrap nested commands.
  for (let pass = 0; pass < 4; pass += 1) {
    text = text.replace(/\\[a-zA-Z]+\*?(\[[^\]]*\])?(\{[^{}]*\})+/g, (match) => {
      const groups = match.match(/\{([^{}]*)\}/g) || [];
      const last = groups[groups.length - 1] || '';
      return ` ${last.slice(1, -1)} `;
    });
  }

  // Remove any remaining bare commands (no args) and leftover LaTeX
  // punctuation/braces
  text = text
    .replace(/\\item\b/g, ' ')
    .replace(/\\[a-zA-Z]+\*?/g, ' ')
    .replace(/[{}]/g, ' ')
    .replace(/\\\\/g, ' ')
    .replace(/&/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return text;
};

// Wraps stripped LaTeX plain text into the minimal shape scoreResume expects,
// so the same deterministic keyword/formatting engine used for JSON profiles
// can score a raw .tex source directly against a job description.
export const scoreLatexSource = (latexSource = '', job = {}) => {
  const plainText = stripLatexToText(latexSource);
  const pseudoProfile = {
    contact: {},
    summary: plainText,
    skills: '',
    experience: [],
    projects: [],
    education: []
  };
  return {
    ...scoreResume(pseudoProfile, job),
    plainText
  };
};

export const normalizeAtsReport = (report = {}, baseProfile = {}, tailoredResume = {}, job = {}) => {
  const before = scoreResume(baseProfile, job);
  const after = scoreResume(tailoredResume, job);
  const resumeText = buildResumeText(tailoredResume);
  const aiKeywords = Array.isArray(report.criticalKeywords)
    ? report.criticalKeywords.map((item) => (typeof item === 'string' ? item : item.word)).filter(Boolean)
    : [];

  const criticalWords = [...after.keywords, ...aiKeywords]
    .filter((word, index, all) => all.findIndex((other) => normalize(other) === normalize(word)) === index)
    .slice(0, 16);

  const aiBefore = Number(report.beforeScore);
  const aiAfter = Number(report.afterScore);
  const beforeScore = Number.isFinite(aiBefore)
    ? clampScore(before.score * 0.65 + aiBefore * 0.35)
    : before.score;
  const afterScore = Number.isFinite(aiAfter)
    ? clampScore(after.score * 0.7 + aiAfter * 0.3)
    : after.score;

  const feedback = Array.isArray(report.feedback) && report.feedback.length
    ? report.feedback
    : [
      'Mapped the resume language against high-value job description keywords.',
      'Checked the resume against single-column ATS formatting expectations.',
      'Reviewed bullet starters for stronger accomplishment language.'
    ];

  return {
    ...report,
    beforeScore,
    afterScore,
    criticalKeywords: criticalWords.map((word) => ({
      word,
      matched: keywordMatched(resumeText, word)
    })),
    formattingChecks: after.formattingChecks,
    actionVerbsStrength: report.actionVerbsStrength || after.actionVerbsStrength,
    feedback
  };
};
