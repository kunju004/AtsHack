console.log("[ATS Companion] Popup script loaded.");

const DEFAULT_DASHBOARD_URL = "http://localhost:5173/";

// Load synced status from storage
document.addEventListener("DOMContentLoaded", () => {
  chrome.storage.local.get({
    tailoredResume: null,
    dashboardUrl: DEFAULT_DASHBOARD_URL
  }, (result) => {
    const syncStatusEl = document.getElementById("sync-status");
    const syncDetailsEl = document.getElementById("sync-details");
    const dashboardUrlEl = document.getElementById("dashboard-url");
    dashboardUrlEl.value = result.dashboardUrl || DEFAULT_DASHBOARD_URL;
    
    if (result.tailoredResume) {
      const resume = result.tailoredResume;
      syncStatusEl.innerText = "Synced & Ready";
      syncStatusEl.style.color = "#4ade80";
      
      const details = [];
      if (resume.contact?.name) details.push(resume.contact.name);
      if (resume.targetJobTitle) details.push(`Target: ${resume.targetJobTitle}`);
      
      syncDetailsEl.innerText = details.join(" | ");
    } else {
      syncStatusEl.innerText = "No active profile";
      syncStatusEl.style.color = "#94a3b8";
      syncDetailsEl.innerText = "Sync from dashboard to enable auto-fill";
    }
  });

  document.getElementById("save-dashboard-url").addEventListener("click", () => {
    const dashboardUrlEl = document.getElementById("dashboard-url");
    let normalizedUrl;

    try {
      normalizedUrl = new URL(dashboardUrlEl.value.trim() || DEFAULT_DASHBOARD_URL).toString();
    } catch {
      alert("Please enter a valid dashboard URL.");
      return;
    }

    chrome.storage.local.set({ dashboardUrl: normalizedUrl }, () => {
      alert("Dashboard URL saved.");
    });
  });

  document.getElementById("open-dashboard").addEventListener("click", () => {
    const dashboardUrl = document.getElementById("dashboard-url").value.trim() || DEFAULT_DASHBOARD_URL;
    chrome.tabs.create({ url: dashboardUrl });
  });
});
