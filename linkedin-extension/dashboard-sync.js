console.log("[ATS Companion] Dashboard sync script loaded.");

window.addEventListener("message", (event) => {
  // Only accept messages from ourselves
  if (event.source !== window) return;

  if (event.data && event.data.type === "SYNC_RESUME") {
    const resumeData = event.data.resume;
    chrome.storage.local.set({ tailoredResume: resumeData }, () => {
      console.log("[ATS Companion] Tailored resume synced and saved to storage.");
      // Send a confirmation back to the page
      window.postMessage({ type: "SYNC_COMPLETE" }, "*");
    });
  }
});
