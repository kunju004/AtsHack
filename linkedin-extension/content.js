console.log("[ATS Companion] LinkedIn content script loaded.");

const DEFAULT_DASHBOARD_URL = 'http://localhost:5173/';

function getDashboardBaseUrl() {
  return new Promise((resolve) => {
    chrome.storage.local.get({ dashboardUrl: DEFAULT_DASHBOARD_URL }, (result) => {
      resolve(result.dashboardUrl || DEFAULT_DASHBOARD_URL);
    });
  });
}

// Scrape job page details
function scrapeJobDetails() {
  const titleSelectors = [
    '.job-details-jobs-unified-top-card__job-title',
    '.jobs-unified-top-card__job-title',
    '.jobs-details-top-card__job-title',
    'h1.t-24',
    'h1'
  ];
  
  const companySelectors = [
    '.job-details-jobs-unified-top-card__company-name',
    '.jobs-unified-top-card__company-name',
    '.jobs-details-top-card__company-name',
    '.jobs-unified-top-card__company-name a',
    '.company-name'
  ];
  
  const descSelectors = [
    '#job-details',
    '.jobs-description__content',
    '.jobs-box__html-content',
    '.description__text'
  ];

  let title = '';
  for (const selector of titleSelectors) {
    const el = document.querySelector(selector);
    if (el && el.innerText.trim()) {
      title = el.innerText.trim();
      break;
    }
  }

  let company = '';
  for (const selector of companySelectors) {
    const el = document.querySelector(selector);
    if (el && el.innerText.trim()) {
      company = el.innerText.trim().split('\n')[0].trim();
      break;
    }
  }

  let description = '';
  for (const selector of descSelectors) {
    const el = document.querySelector(selector);
    if (el && el.innerText.trim()) {
      description = el.innerText.trim();
      break;
    }
  }

  return { title, company, description };
}

// Inject floating Tailor button
function injectTailorButton() {
  if (document.getElementById('ats-tailor-btn')) return;

  const btn = document.createElement('button');
  btn.id = 'ats-tailor-btn';
  btn.innerHTML = `
    <span style="font-size: 16px; margin-right: 6px;">🚀</span>
    Tailor CV with ATS
  `;
  
  // Style the button beautifully (Glassmorphic modern styling)
  btn.style.position = 'fixed';
  btn.style.bottom = '30px';
  btn.style.right = '30px';
  btn.style.zIndex = '999999';
  btn.style.backgroundColor = '#0f172a';
  btn.style.color = '#f8fafc';
  btn.style.border = '1px solid rgba(147, 197, 253, 0.3)';
  btn.style.borderRadius = '50px';
  btn.style.padding = '12px 22px';
  btn.style.fontFamily = 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  btn.style.fontSize = '14px';
  btn.style.fontWeight = '600';
  btn.style.cursor = 'pointer';
  btn.style.boxShadow = '0 10px 25px -5px rgba(0, 0, 0, 0.4), 0 8px 10px -6px rgba(0, 0, 0, 0.4), inset 0 1px 0 0 rgba(255, 255, 255, 0.1)';
  btn.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
  btn.style.backdropFilter = 'blur(8px)';
  btn.style.display = 'flex';
  btn.style.alignItems = 'center';

  btn.addEventListener('mouseover', () => {
    btn.style.transform = 'translateY(-4px) scale(1.02)';
    btn.style.borderColor = '#60a5fa';
    btn.style.boxShadow = '0 20px 25px -5px rgba(59, 130, 246, 0.3), 0 0 15px 2px rgba(96, 165, 250, 0.2)';
  });

  btn.addEventListener('mouseout', () => {
    btn.style.transform = 'translateY(0) scale(1)';
    btn.style.borderColor = 'rgba(147, 197, 253, 0.3)';
    btn.style.boxShadow = '0 10px 25px -5px rgba(0, 0, 0, 0.4), 0 8px 10px -6px rgba(0, 0, 0, 0.4), inset 0 1px 0 0 rgba(255, 255, 255, 0.1)';
  });

  btn.addEventListener('click', async () => {
    const job = scrapeJobDetails();
    if (!job.description) {
      alert("Please make sure a job is selected and loaded on LinkedIn so we can tailor your CV.");
      return;
    }
    
    let dashboardUrl;
    try {
      dashboardUrl = new URL(await getDashboardBaseUrl());
    } catch {
      alert("The dashboard URL saved in the ATS extension is invalid. Open the extension popup and fix it.");
      return;
    }

    dashboardUrl.searchParams.set('title', job.title);
    dashboardUrl.searchParams.set('company', job.company);
    
    // Handle large descriptions by saving to session storage or clipping if too long
    // Most browsers support up to 8k URLs, but we clip it to 4k just in case
    let clippedDesc = job.description;
    if (clippedDesc.length > 4000) {
      clippedDesc = clippedDesc.substring(0, 4000) + '... [clipped]';
    }
    dashboardUrl.searchParams.set('jd', clippedDesc);

    window.open(dashboardUrl.toString(), '_blank');
  });

  document.body.appendChild(btn);
}

// Injects Autofill trigger when LinkedIn Easy Apply modal appears
function observeEasyApplyModal() {
  const targetNode = document.body;
  const config = { childList: true, subtree: true };

  const callback = (mutationsList) => {
    for (const mutation of mutationsList) {
      if (mutation.type === 'childList') {
        const modal = document.querySelector('.jobs-easy-apply-modal, [role="dialog"]');
        if (modal && modal.innerText.includes('Easy Apply')) {
          injectAutofillBtn(modal);
        }
      }
    }
  };

  const observer = new MutationObserver(callback);
  observer.observe(targetNode, config);
}

// Injects the autofill action inside the modal header
function injectAutofillBtn(modal) {
  if (document.getElementById('ats-autofill-btn')) return;

  const header = modal.querySelector('h2, .jobs-easy-apply-modal__header, [id*="modal-header"]');
  if (!header) return;

  const autofillBtn = document.createElement('button');
  autofillBtn.id = 'ats-autofill-btn';
  autofillBtn.innerText = '⚡ Autofill Profile';
  
  // Style inline
  autofillBtn.style.marginLeft = '15px';
  autofillBtn.style.backgroundColor = '#2563eb';
  autofillBtn.style.color = '#ffffff';
  autofillBtn.style.border = 'none';
  autofillBtn.style.borderRadius = '6px';
  autofillBtn.style.padding = '6px 12px';
  autofillBtn.style.fontSize = '12px';
  autofillBtn.style.fontWeight = 'bold';
  autofillBtn.style.cursor = 'pointer';
  autofillBtn.style.transition = 'all 0.2s';

  autofillBtn.addEventListener('mouseover', () => {
    autofillBtn.style.backgroundColor = '#1d4ed8';
  });
  autofillBtn.addEventListener('mouseout', () => {
    autofillBtn.style.backgroundColor = '#2563eb';
  });

  autofillBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    runAutofill();
  });

  header.appendChild(autofillBtn);
}

// Read stored resume and autofill fields in the active form step
async function runAutofill() {
  chrome.storage.local.get('tailoredResume', (result) => {
    const resume = result.tailoredResume;
    if (!resume) {
      alert("No tailored resume found! Please open the dashboard first, import/tailor your resume, and click Sync.");
      return;
    }

    const inputs = document.querySelectorAll('input, textarea, select');
    let filledCount = 0;

    inputs.forEach((input) => {
      // Find the associated label text
      let labelText = '';
      const id = input.id;
      if (id) {
        const label = document.querySelector(`label[for="${id}"]`);
        if (label) labelText = label.innerText.toLowerCase();
      }
      
      // If no label found, search parent text
      if (!labelText) {
        let parent = input.parentElement;
        for (let i = 0; i < 3 && parent; i++) {
          const text = parent.innerText;
          if (text) {
            labelText = text.toLowerCase();
            break;
          }
          parent = parent.parentElement;
        }
      }

      const inputName = input.name ? input.name.toLowerCase() : '';
      const placeholder = input.placeholder ? input.placeholder.toLowerCase() : '';

      // Match logic helper
      const matches = (keywords) => {
        return keywords.some(kw => 
          labelText.includes(kw) || 
          inputName.includes(kw) || 
          placeholder.includes(kw)
        );
      };

      // 1. Text / Email / Phone / URLs
      if (input.type === 'text' || input.type === 'email' || input.type === 'tel' || input.tagName === 'TEXTAREA') {
        let val = '';
        if (matches(['first name', 'given name']) && !matches(['last name', 'family name'])) {
          val = resume.contact?.name?.split(' ')[0] || '';
        } else if (matches(['last name', 'family name'])) {
          const parts = resume.contact?.name?.split(' ') || [];
          val = parts.length > 1 ? parts.slice(1).join(' ') : '';
        } else if (matches(['full name', 'name']) && !matches(['company', 'school', 'university'])) {
          val = resume.contact?.name || '';
        } else if (matches(['email', 'mail'])) {
          val = resume.contact?.email || '';
        } else if (matches(['phone', 'mobile', 'tel'])) {
          val = resume.contact?.phone || '';
        } else if (matches(['github', 'git'])) {
          val = resume.contact?.github || '';
        } else if (matches(['linkedin', 'link'])) {
          val = resume.contact?.linkedin || '';
        } else if (matches(['portfolio', 'website', 'personal site'])) {
          val = resume.contact?.website || '';
        } else if (matches(['city', 'address', 'location'])) {
          val = resume.contact?.location || '';
        }

        if (val) {
          input.value = val;
          // Trigger input events so LinkedIn's React code picks up changes
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('change', { bubbles: true }));
          filledCount++;
        }
      }

      // 2. Radio Buttons / Checkboxes
      if (input.type === 'radio' || input.type === 'checkbox') {
        const parentQuestionText = labelText;
        // Simple heuristic for common questions
        if (parentQuestionText.includes('authorized to work') || parentQuestionText.includes('legally authorized')) {
          if (input.value.toLowerCase() === 'yes' || labelText.includes('yes')) {
            input.checked = true;
            input.dispatchEvent(new Event('change', { bubbles: true }));
            filledCount++;
          }
        } else if (parentQuestionText.includes('require sponsorship') || parentQuestionText.includes('need visa')) {
          if (input.value.toLowerCase() === 'no' || labelText.includes('no')) {
            input.checked = true;
            input.dispatchEvent(new Event('change', { bubbles: true }));
            filledCount++;
          }
        }
      }
    });

    console.log(`[ATS Companion] Filled ${filledCount} fields.`);
  });
}

// Run setup on load and interval checks for SPA pages
window.addEventListener('load', () => {
  setTimeout(() => {
    injectTailorButton();
  }, 2000);
});

// Periodic check for URL changes in SPA
let lastUrl = location.href;
setInterval(() => {
  if (location.href !== lastUrl) {
    lastUrl = location.href;
    setTimeout(() => {
      injectTailorButton();
    }, 1500);
  }
}, 1000);

// Initialize observer
observeEasyApplyModal();
