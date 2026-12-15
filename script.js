/* ============================================================
   WombCare — Shared JavaScript
   ============================================================ */

'use strict';

// ── 1. SKELETON LOADER ─────────────────────────────────────
window.addEventListener('load', () => {
  const overlay = document.querySelector('.skeleton-overlay');
  if (overlay) {
    setTimeout(() => overlay.classList.add('hidden'), 400);
  }
});

// ── 2. NAVBAR ──────────────────────────────────────────────
const navbar     = document.querySelector('.navbar');
const hamburger  = document.querySelector('.nav-hamburger');
const navDrawer  = document.querySelector('.nav-drawer');

// Sticky shrink on scroll
window.addEventListener('scroll', () => {
  if (!navbar) return;
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}, { passive: true });

// Hamburger toggle
if (hamburger && navDrawer) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navDrawer.classList.toggle('open');
    document.body.style.overflow = navDrawer.classList.contains('open') ? 'hidden' : '';
  });
  // Close on drawer link click
  navDrawer.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navDrawer.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

// Active nav link based on current page
(function setActiveNavLink() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .nav-drawer a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === page || (page === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
})();

// ── 3. INTERSECTION OBSERVER — FADE UP ─────────────────────
const fadeObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        fadeObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll('.fade-up').forEach(el => fadeObserver.observe(el));

// ── 4. TYPEWRITER EFFECT ───────────────────────────────────
function initTypewriter() {
  const el = document.querySelector('.hero-typewriter');
  if (!el) return;

  const phrases = el.dataset.phrases
    ? JSON.parse(el.dataset.phrases)
    : ['Fetal Ultrasound Intelligence', 'Pregnancy Decision Support', 'Multimodal Ultrasound AI'];

  let phraseIdx = 0;
  let charIdx   = 0;
  let deleting  = false;
  let paused    = false;

  const textSpan   = document.createElement('span');
  const cursorSpan = document.createElement('span');
  cursorSpan.className = 'cursor';
  el.appendChild(textSpan);
  el.appendChild(cursorSpan);

  function tick() {
    if (paused) return;
    const phrase = phrases[phraseIdx];

    if (!deleting) {
      textSpan.textContent = phrase.slice(0, charIdx + 1);
      charIdx++;
      if (charIdx === phrase.length) {
        paused = true;
        setTimeout(() => { paused = false; deleting = true; tick(); }, 2400);
        return;
      }
    } else {
      textSpan.textContent = phrase.slice(0, charIdx - 1);
      charIdx--;
      if (charIdx === 0) {
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
      }
    }

    setTimeout(tick, deleting ? 50 : 85);
  }

  tick();
}
initTypewriter();

// ── 5. COUNTER ANIMATION ───────────────────────────────────
function animateCounter(el, target, suffix) {
  const duration = 2000;
  const startTime = performance.now();

  function update(now) {
    const elapsed  = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out cubic
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(ease * target).toLocaleString() + (suffix || '');
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const suffix = el.dataset.suffix || '';
      animateCounter(el, target, suffix);
      counterObserver.unobserve(el);
    });
  },
  { threshold: 0.5 }
);

document.querySelectorAll('[data-target]').forEach(el => counterObserver.observe(el));

// ── 6. ACCORDION ───────────────────────────────────────────
document.querySelectorAll('.accordion-header').forEach(header => {
  header.addEventListener('click', () => {
    const item = header.closest('.accordion-item');
    const isOpen = item.classList.contains('open');

    // Close all
    document.querySelectorAll('.accordion-item.open').forEach(i => i.classList.remove('open'));

    // Toggle current
    if (!isOpen) item.classList.add('open');
  });
});

// ── 7. PIPELINE CARD KEYBOARD SUPPORT ─────────────────────
document.querySelectorAll('.pipeline-card').forEach(card => {
  card.setAttribute('tabindex', '0');
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      card.classList.toggle('expanded');
    }
  });
});

// ── 8. SMOOTH SCROLL FOR ANCHOR LINKS ─────────────────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = 80; // navbar height
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// ── 9. APPLY FADE-UP TO CARDS (lazy) ──────────────────────
// Cards that appear mid-content get staggered delays
document.querySelectorAll(
  '.feature-card, .how-step, .tech-card, .kb-card, .standard-card, ' +
  '.threshold-card, .timeline-content'
).forEach((el, idx) => {
  if (!el.classList.contains('fade-up')) {
    el.classList.add('fade-up');
    el.classList.add(`delay-${(idx % 5) + 1}`);
    fadeObserver.observe(el);
  }
});

// ── 10. LIVE CLINICAL SCAN ANALYZER INTEGRATION ───────────
(function initAnalyzer() {
  const dropZone       = document.getElementById('drop-zone');
  const fileInput      = document.getElementById('file-input');
  const folderInput    = document.getElementById('folder-input');
  const dropPrompt     = document.getElementById('drop-prompt');
  const previewWrap    = document.getElementById('preview-wrap');
  const previewImg     = document.getElementById('preview-img');
  const previewVid     = document.getElementById('preview-vid');
  const fileMeta       = document.getElementById('file-meta');
  const fileQueue      = document.getElementById('file-queue');
  const browseFolderBtn = document.getElementById('browse-folder-btn');
  const browseMultiBtn = document.getElementById('browse-multi-btn');
  const addFolderBtn   = document.getElementById('add-folder-btn');
  const changeFileBtn  = document.getElementById('change-file-btn');
  const clearFilesBtn  = document.getElementById('clear-files-btn');
  const gaInput        = document.getElementById('ga-input');
  const queryInput     = document.getElementById('query-input');
  const viewHintBtns   = document.querySelectorAll('.view-hint-btn');
  const selectedHints  = new Set();

  viewHintBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const v = btn.getAttribute('data-view');
      if (selectedHints.has(v)) {
        selectedHints.delete(v);
        btn.className = 'status-chip chip-unassessed view-hint-btn';
        btn.style.border = '1px solid #d1d5db';
      } else {
        selectedHints.add(v);
        btn.className = 'status-chip chip-noflag view-hint-btn';
        btn.style.border = '1px solid #059669';
      }
    });
  });
  const analyzeBtn     = document.getElementById('analyze-btn');
  const resetBtn       = document.getElementById('reset-btn');
  const progressBar    = document.getElementById('analysis-progress');
  const progressText   = document.getElementById('progress-text');
  const analysisError  = document.getElementById('analysis-error');
  const statusPill     = document.getElementById('backend-status-pill');
  const statusText     = document.getElementById('backend-status-text');

  const reportEmpty    = document.getElementById('report-empty');
  const reportContent  = document.getElementById('report-content');
  const triageBanner   = document.getElementById('triage-banner');
  const triageTitle    = document.getElementById('triage-title');
  const triageSub      = document.getElementById('triage-sub');
  const summaryPills   = document.getElementById('summary-pills');
  const reportMeta     = document.getElementById('report-meta');
  const directBody     = document.getElementById('direct-report-body');
  const reportBody     = document.getElementById('report-body');
  const tabButtons     = document.querySelectorAll('.report-tab-btn');
  const tabPanes       = document.querySelectorAll('.report-tab-pane');
  const tabQCount      = document.getElementById('tab-q-count');
  const prompt1Output  = document.getElementById('prompt1-output');
  const prompt2Output  = document.getElementById('prompt2-output');
  const prompt3Text    = document.getElementById('prompt3-text');
  const ragChunksList  = document.getElementById('rag-chunks-list');
  const ragChunkCount  = document.getElementById('rag-chunk-count');
  const downloadBtn    = document.getElementById('download-report-btn');
  const downloadPdfBtn = document.getElementById('download-pdf-btn');
  const citationsSec   = document.getElementById('citations-section');
  const citationsList  = document.getElementById('citations-list');
  const citationCount  = document.getElementById('citation-count');

  let currentDirectMarkdown = '';
  let activeTabId = 'tab-direct';
  let isSubmitting = false;

  // Report tab switching
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-tab');
      activeTabId = targetId || 'tab-direct';
      tabButtons.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      tabPanes.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      const targetPane = document.getElementById(targetId);
      if (targetPane) targetPane.classList.add('active');
    });
  });

  if (!dropZone || !analyzeBtn) return; // Not on page with analyzer

  let selectedFiles = [];
  let selectedFolderName = '';
  let activeObjectUrls = [];
  let currentSessionId = null;
  let currentReportMarkdown = '';
  let currentAnalysisPayload = null;

  // Check Backend Health
  async function checkHealth() {
    try {
      const t0 = performance.now();
      const res = await fetch('/health');
      const latency = Math.round(performance.now() - t0);
      if (res.ok) {
        statusPill.className = 'status-pill status-online';
        statusText.textContent = `AI Backend Online · ${latency}ms`;
        return;
      }
    } catch (e) {
      // Backend error
    }
    statusPill.className = 'status-pill status-offline';
    statusText.textContent = 'AI Backend Offline';
  }
  checkHealth();

  // Reveal local PDF export button only when backend feature flag is enabled
  async function checkPdfExportEnabled() {
    if (!downloadPdfBtn) return;
    try {
      const res = await fetch('/pdf-report/status');
      if (res.ok) {
        const cfg = await res.json();
        if (cfg && cfg.enabled === true) {
          downloadPdfBtn.style.display = 'inline-flex';
        }
      }
    } catch (e) {
      // Keep hidden if endpoint unavailable
    }
  }
  checkPdfExportEnabled();

  // File selection & drop handlers
  dropZone.addEventListener('click', (e) => {
    if (e.target.closest('.file-thumb-card') || e.target.closest('button')) return;
    fileInput.click();
  });

  if (browseFolderBtn && folderInput) {
    browseFolderBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      folderInput.click();
    });
  }

  if (addFolderBtn && folderInput) {
    addFolderBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      folderInput.click();
    });
  }

  if (browseMultiBtn) {
    browseMultiBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      fileInput.click();
    });
  }

  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('dragover');
  });

  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));

  async function readEntryFiles(entry) {
    if (!entry) return [];
    if (entry.isFile) {
      return new Promise((resolve) => entry.file(f => resolve([f]), () => resolve([])));
    }
    if (entry.isDirectory) {
      const reader = entry.createReader();
      const allEntries = [];
      while (true) {
        const batch = await new Promise((resolve) => reader.readEntries(resolve, () => resolve([])));
        if (!batch || batch.length === 0) break;
        allEntries.push(...batch);
      }
      const nested = await Promise.all(allEntries.map(readEntryFiles));
      return nested.flat();
    }
    return [];
  }

  dropZone.addEventListener('drop', async (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    const items = e.dataTransfer.items ? Array.from(e.dataTransfer.items) : [];
    const entries = items.map(it => it.webkitGetAsEntry ? it.webkitGetAsEntry() : null).filter(Boolean);
    const hasDir = entries.some(en => en.isDirectory);

    if (hasDir) {
      const firstDir = entries.find(en => en.isDirectory);
      const rawFiles = (await Promise.all(entries.map(readEntryFiles))).flat();
      const imageFiles = rawFiles
        .filter(isImageFile)
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));
      if (imageFiles.length === 0) {
        alert('⚠️ No supported image files (.png, .jpg, .jpeg, .bmp, .tif, .webp) were found in the dropped folder.');
        return;
      }
      selectedFolderName = firstDir ? firstDir.name : '';
      selectedFiles = imageFiles;
      renderFileQueue(0);
    } else if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      selectedFolderName = '';
      addFiles(Array.from(e.dataTransfer.files));
    }
  });

  if (folderInput) {
    folderInput.addEventListener('change', () => {
      if (folderInput.files && folderInput.files.length > 0) {
        const raw = Array.from(folderInput.files);
        const rel = raw[0].webkitRelativePath || '';
        const dirName = rel.includes('/') ? rel.split('/')[0] : '';
        folderInput.value = '';
        const imageFiles = raw
          .filter(isImageFile)
          .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));
        if (imageFiles.length === 0) {
          alert('⚠️ The selected folder does not contain any supported image files (.png, .jpg, .jpeg, .bmp, .tif, .webp).');
          return;
        }
        selectedFolderName = dirName;
        selectedFiles = imageFiles;
        renderFileQueue(0);
      }
    });
  }

  fileInput.addEventListener('change', () => {
    if (fileInput.files && fileInput.files.length > 0) {
      const picked = Array.from(fileInput.files);
      fileInput.value = '';
      addFiles(picked);
    }
  });

  changeFileBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput.click();
  });

  if (clearFilesBtn) {
    clearFilesBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      selectedFiles = [];
      selectedFolderName = '';
      fileInput.value = '';
      if (folderInput) folderInput.value = '';
      renderFileQueue();
    });
  }

  function isImageFile(file) {
    return (file.type && file.type.startsWith('image/')) || /\.(png|jpe?g|bmp|tiff?|webp)$/i.test(file.name);
  }

  function isVideoFile(file) {
    return (file.type && file.type.startsWith('video/')) || /\.(mp4|avi|mov|mkv|webm)$/i.test(file.name);
  }

  function addFiles(fileList) {
    for (const f of fileList) {
      const dup = selectedFiles.some(
        x => x.name === f.name && x.size === f.size && x.lastModified === f.lastModified
      );
      if (!dup) selectedFiles.push(f);
    }
    renderFileQueue(selectedFiles.length - 1);
  }

  function revokeQueueUrls() {
    activeObjectUrls.forEach(u => URL.revokeObjectURL(u));
    activeObjectUrls = [];
  }

  function showMainPreview(file) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    activeObjectUrls.push(url);
    if (isVideoFile(file)) {
      previewImg.style.display = 'none';
      previewVid.style.display = 'block';
      previewVid.src = url;
    } else {
      previewVid.style.display = 'none';
      previewImg.style.display = 'block';
      previewImg.src = url;
    }
  }

  function renderFileQueue(activeIdx = 0) {
    revokeQueueUrls();
    const btnSpan = analyzeBtn.querySelector('span');
    if (selectedFiles.length === 0) {
      previewWrap.style.display = 'none';
      dropPrompt.style.display = 'block';
      previewImg.style.display = 'none';
      previewVid.style.display = 'none';
      if (fileQueue) fileQueue.innerHTML = '';
      if (btnSpan) btnSpan.textContent = '🌸 Upload & Generate Report';
      return;
    }

    dropPrompt.style.display = 'none';
    previewWrap.style.display = 'block';

    const previewIndex = Math.max(0, Math.min(activeIdx, selectedFiles.length - 1));
    showMainPreview(selectedFiles[previewIndex]);

    let imgCount = 0;
    let clipCount = 0;
    const folderPrefix = selectedFolderName ? `Folder "${selectedFolderName}": ` : '';
    fileMeta.textContent = `${folderPrefix}${selectedFiles.length} image/scan(s) ready for combined analysis`;
    if (btnSpan) {
      btnSpan.textContent = selectedFiles.length > 1
        ? `🌸 Analyze All ${selectedFiles.length} Images & Generate Report`
        : '🌸 Upload & Generate Report';
    }

    if (fileQueue) {
      fileQueue.innerHTML = selectedFiles.map((file, idx) => {
        const isVid = isVideoFile(file);
        const tag = isVid ? `CLIP-${String(++clipCount).padStart(2, '0')}` : `IMG-${String(++imgCount).padStart(2, '0')}`;
        const sizeKb = (file.size / 1024).toFixed(1);
        const sizeStr = sizeKb > 1024 ? (sizeKb / 1024).toFixed(2) + ' MB' : sizeKb + ' KB';
        const objUrl = URL.createObjectURL(file);
        activeObjectUrls.push(objUrl);
        const thumbEl = isVid
          ? `<video class="file-thumb-media" src="${objUrl}" muted></video>`
          : `<img class="file-thumb-media" src="${objUrl}" alt="${escapeHtml(tag)}" />`;
        return `
          <div class="file-thumb-card" data-idx="${idx}" title="${escapeHtml(file.name)} (${sizeStr})">
            <button type="button" class="file-chip-remove" data-idx="${idx}" title="Remove scan">✕</button>
            ${thumbEl}
            <div class="file-chip-id">${tag}</div>
            <div class="file-thumb-meta">${escapeHtml(file.name)}</div>
          </div>
        `;
      }).join('');

      fileQueue.querySelectorAll('.file-thumb-card').forEach(card => {
        card.addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = Number(card.getAttribute('data-idx'));
          showMainPreview(selectedFiles[idx]);
        });
      });

      fileQueue.querySelectorAll('.file-chip-remove').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = Number(btn.getAttribute('data-idx'));
          selectedFiles.splice(idx, 1);
          renderFileQueue(0);
        });
      });
    }
  }

  // Reset button: clears both browser state and previous session data from the server
  resetBtn.addEventListener('click', async () => {
    const prevSessionId = currentSessionId || '';
    selectedFiles = [];
    selectedFolderName = '';
    currentSessionId = null;
    currentDirectMarkdown = '';
    currentReportMarkdown = '';
    currentAnalysisPayload = null;
    isSubmitting = false;
    analyzeBtn.disabled = false;
    progressBar.style.display = 'none';
    clearError();

    fileInput.value = '';
    if (folderInput) folderInput.value = '';
    if (gaInput) gaInput.value = '';
    if (queryInput) queryInput.value = '';
    selectedHints.clear();
    viewHintBtns.forEach(btn => {
      btn.className = 'status-chip chip-unassessed view-hint-btn';
      btn.style.border = '1px solid #d1d5db';
    });

    if (directBody) directBody.innerHTML = '';
    if (reportBody) reportBody.innerHTML = '';
    if (prompt1Output) prompt1Output.innerHTML = '';
    if (prompt2Output) prompt2Output.innerHTML = '';
    if (prompt3Text) prompt3Text.textContent = '';
    if (ragChunksList) ragChunksList.innerHTML = '';
    if (citationsList) citationsList.innerHTML = '';
    if (summaryPills) summaryPills.innerHTML = '';
    if (ragChunkCount) ragChunkCount.textContent = '0';
    if (citationCount) citationCount.textContent = '0';
    if (tabQCount) tabQCount.textContent = '68';

    activeTabId = 'tab-direct';
    tabButtons.forEach((b, i) => {
      b.classList.toggle('active', i === 0);
      b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    });
    tabPanes.forEach((p, i) => p.classList.toggle('active', i === 0));

    renderFileQueue();
    reportContent.style.display = 'none';
    reportEmpty.style.display = 'block';

    try {
      const fd = new FormData();
      fd.append('session_id', prevSessionId);
      await fetch('/reset', { method: 'POST', body: fd });
    } catch (e) {
      // Ignore network errors during reset
    }
  });

  function showError(msg) {
    if (analysisError) {
      analysisError.textContent = msg;
      analysisError.style.display = 'block';
    } else {
      alert(msg);
    }
  }

  function clearError() {
    if (analysisError) {
      analysisError.textContent = '';
      analysisError.style.display = 'none';
    }
  }

  // Analyze button
  analyzeBtn.addEventListener('click', async () => {
    if (isSubmitting) return;
    clearError();
    if (selectedFiles.length === 0) {
      showError('⚠️ Please select or drop at least one ultrasound scan, cine-loop, or image folder.');
      return;
    }

    isSubmitting = true;
    analyzeBtn.disabled = true;
    progressBar.style.display = 'block';

    const requestId = (window.crypto && typeof window.crypto.randomUUID === 'function')
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

    const steps = [
      'Request 1 (Agent 1): Identifying fetal cardiac planes...',
      'Resolving Reference keys.json & ChromaDB RAG evidence...',
      'Request 2 (Agent 1): Evaluating all 68 screening questions...',
      'Request 3 (Agent 2): Drafting standardized fetal cardiac report...'
    ];
    const startedAt = Date.now();
    const updateProgressText = () => {
      const elapsedSec = Math.floor((Date.now() - startedAt) / 1000);
      const stepIdx = Math.min(steps.length - 1, Math.floor(elapsedSec / 15));
      progressText.textContent = `${steps[stepIdx]} (${elapsedSec}s — 68-question analysis typically takes 45–90s)`;
    };
    updateProgressText();
    const timer = setInterval(updateProgressText, 1000);

    const formData = new FormData();
    for (const f of selectedFiles) {
      formData.append('files', f);
    }
    const gaVal = gaInput ? gaInput.value.trim() : '';
    const qVal = queryInput && queryInput.value.trim()
      ? queryInput.value.trim()
      : 'Perform a routine second-trimester fetal cardiac screening assessment across all submitted views.';
    formData.append('gestational_age', gaVal);
    formData.append('view_hints', Array.from(selectedHints).join(','));
    formData.append('request_id', requestId);
    formData.append('query', qVal);
    formData.append('k', '8');

    try {
      const res = await fetch('/analyze', {
        method: 'POST',
        body: formData
      });

      clearInterval(timer);
      isSubmitting = false;
      analyzeBtn.disabled = false;
      progressBar.style.display = 'none';

      if (!res.ok) {
        const err = await res.text();
        showError(`Analysis error (${res.status}): ${err}`);
        return;
      }

      const data = await res.json();
      currentSessionId = data.session_id;
      currentAnalysisPayload = data;
      currentDirectMarkdown = data.direct_report || data.answer || '';
      currentReportMarkdown = data.answer || '';

      displayReport(data);
    } catch (err) {
      clearInterval(timer);
      isSubmitting = false;
      analyzeBtn.disabled = false;
      progressBar.style.display = 'none';
      showError('Report generation failed: ' + err.message);
    }
  });

  // Render Report
  function displayReport(data) {
    reportEmpty.style.display = 'none';
    reportContent.style.display = 'block';

    const answer = data.answer || '';
    const counts = data.summary_counts || {};
    const redFlags = data.red_flags || [];
    const triageStatus = data.triage_status || 'INDETERMINATE';

    reportMeta.textContent = `Session: ${data.session_id.slice(0, 8)} · ${data.media_count || 1} file(s) · ${data.frame_count || 1} frame(s)`;
    if (data.excel_status && !data.excel_status.saved && !data.excel_status.duplicate_skipped && data.excel_status.error) {
      showError(`⚠️ Excel Auto-Save Notice: ${data.excel_status.error}`);
    }

    // Cardiac Screening Triage Banner
    if (triageStatus === 'RED_FLAG' || redFlags.length > 0) {
      const ruleList = redFlags.map(r => r.rule_id || r.question_code).filter(Boolean).join(', ');
      triageBanner.className = 'triage-banner banner-redflag';
      triageTitle.textContent = `🚨 RED_FLAG — ${redFlags.length} CRITICAL FINDING(S) FLAGGED`;
      triageSub.textContent = ruleList
        ? `Triggered study alert rules: ${ruleList}. Prioritize specialist fetal echocardiography.`
        : 'Demonstrated cardiac concern flagged by Agent 1. Prioritize specialist fetal echocardiography.';
    } else if (triageStatus === 'NO_FLAG') {
      triageBanner.className = 'triage-banner banner-gravid';
      triageTitle.textContent = '✅ NO_FLAG — NO CONCERNING FINDINGS IN ASSESSED VIEWS';
      triageSub.textContent = 'Assessed fetal cardiac structures met ISUOG screening criteria without study alerts.';
    } else {
      triageBanner.className = 'triage-banner banner-indeterminate';
      triageTitle.textContent = '⚠️ INDETERMINATE / INCOMPLETE ASSESSMENT';
      triageSub.textContent = 'One or more views or criteria were inconclusive or unavailable. Review limitations in Impression.';
    }

    // Summary Pills
    if (summaryPills) {
      summaryPills.innerHTML = `
        <span class="status-chip chip-redflag">RED_FLAG: ${counts.RED_FLAG || 0}</span>
        <span class="status-chip chip-noflag">NO_FLAG: ${counts.NO_FLAG || 0}</span>
        <span class="status-chip chip-indet">INDETERMINATE: ${counts.INDETERMINATE || 0}</span>
        <span class="status-chip chip-unassessed">UNASSESSED: ${counts.UNASSESSED || 0}</span>
      `;
    }

    // TAB 1: Direct SYSTEM_PROMPT LLM Response
    const directText = data.direct_report || answer;
    if (directBody) {
      directBody.innerHTML = parseMarkdown(formatTemplateReport(directText));
    }

    // TAB 2: 68-Question Assessment + Synthesized Report
    const formattedReport = formatTemplateReport(answer);
    if (reportBody) {
      reportBody.innerHTML = parseMarkdown(formattedReport);
    }

    const sysPrompts = data.system_prompts || {};
    if (prompt3Text) prompt3Text.textContent = sysPrompts.prompt_3_report || '';

    const viewMap = data.view_map || {};
    const viewItems = viewMap.items || [];
    if (prompt1Output) {
      const summaryMeta = `
        <div class="view-map-card">
          <div><strong>Color Doppler Present:</strong> <code>${viewMap.color_doppler_present ? 'Yes' : 'No'}</code> &nbsp;·&nbsp;
               <strong>Cardiac Video:</strong> <code>${viewMap.has_cardiac_video ? 'Yes' : 'No'}</code></div>
          ${viewMap.acquisition_summary ? `<div style="margin-top:4px; font-size:0.84rem; color:var(--ink-soft);"><strong>Acquisition Summary:</strong> ${escapeHtml(viewMap.acquisition_summary)}</div>` : ''}
        </div>
      `;
      const itemsHtml = viewItems.map(v => {
        const pc = v.plane_check || {};
        const pcHtml = Object.keys(pc).length
          ? `<div class="plane-check-grid">${Object.entries(pc).map(([k, val]) =>
              `<span class="plane-flag ${val ? 'plane-flag-yes' : 'plane-flag-no'}">${val ? '✓' : '✗'} ${escapeHtml(k.replace(/_visible$/, '').replace(/_/g, ' '))}</span>`
            ).join('')}</div>`
          : '';
        return `
          <div class="view-map-card">
            <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px;">
              <strong>${escapeHtml(v.media_id || 'Media')} (${escapeHtml(v.media_type || 'still')})</strong>
              <code>${escapeHtml((v.candidate_view_codes || []).join(', ') || 'NONE')}</code>
            </div>
            ${v.frame_range_or_timestamps ? `<div style="font-size:0.78rem; color:var(--ink-soft); margin-top:2px;">Frames/Time: ${escapeHtml(v.frame_range_or_timestamps)}</div>` : ''}
            ${pcHtml}
            <div style="font-size:0.82rem; margin-top:4px;"><strong>Landmarks:</strong> ${escapeHtml((v.supporting_anatomical_landmarks || []).join('; ') || 'None')}</div>
            ${v.limitations ? `<div style="font-size:0.8rem; color:#92400e; margin-top:3px;"><strong>Limitations:</strong> ${escapeHtml(v.limitations)}</div>` : ''}
          </div>
        `;
      }).join('');
      prompt1Output.innerHTML = summaryMeta + (itemsHtml || '<p style="color:var(--ink-soft);">No view map items returned.</p>');
    }

    const assessments = data.assessments || [];
    if (tabQCount) tabQCount.textContent = assessments.length;
    if (prompt2Output) {
      const buildRowsHtml = (filterStatus) => {
        const filtered = filterStatus === 'ALL'
          ? assessments
          : assessments.filter(r => r.status === filterStatus);
        return filtered.map(r => `
          <tr>
            <td><strong>${escapeHtml(r.question_code)}</strong></td>
            <td>${escapeHtml(r.view)}</td>
            <td>${escapeHtml(r.question || '')}</td>
            <td><strong>${escapeHtml(r.status)}</strong>${r.rule_id ? `<br><code>${escapeHtml(r.rule_id)}</code>` : ''}</td>
            <td>${escapeHtml(r.observation)}${r.comparison_rationale ? `<div style="font-size:0.74rem; color:var(--ink-soft); margin-top:3px;"><em>${escapeHtml(r.comparison_rationale)}</em></div>` : ''}</td>
            <td>${escapeHtml(r.limitation || 'None')}</td>
            <td>${escapeHtml(r.reference_key || '')}</td>
          </tr>
        `).join('');
      };

      prompt2Output.innerHTML = assessments.length ? `
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
            <strong>All ${assessments.length} Screening Questions &amp; Answers</strong>
            <div id="q-filter-bar" style="display:flex; gap:4px; flex-wrap:wrap;">
              <button type="button" class="status-chip chip-noflag q-filter-btn" data-status="ALL" style="cursor:pointer; border:1px solid #d1d5db;">All (${assessments.length})</button>
              <button type="button" class="status-chip chip-redflag q-filter-btn" data-status="RED_FLAG" style="cursor:pointer; border:none;">RED_FLAG (${counts.RED_FLAG || 0})</button>
              <button type="button" class="status-chip chip-noflag q-filter-btn" data-status="NO_FLAG" style="cursor:pointer; border:none;">NO_FLAG (${counts.NO_FLAG || 0})</button>
              <button type="button" class="status-chip chip-indet q-filter-btn" data-status="INDETERMINATE" style="cursor:pointer; border:none;">INDETERMINATE (${counts.INDETERMINATE || 0})</button>
              <button type="button" class="status-chip chip-unassessed q-filter-btn" data-status="UNASSESSED" style="cursor:pointer; border:none;">UNASSESSED (${counts.UNASSESSED || 0})</button>
            </div>
          </div>
          <div style="overflow-x:auto; max-height:520px; overflow-y:auto; border:1px solid var(--border); border-radius:8px;">
            <table style="width:100%; border-collapse:collapse; font-size:0.78rem;">
              <thead><tr><th>Code</th><th>View</th><th>Question</th><th>Status</th><th>Answer / Observation</th><th>Limitation</th><th>Ref</th></tr></thead>
              <tbody id="agent1-q-tbody">${buildRowsHtml('ALL')}</tbody>
            </table>
          </div>
        </div>` : '<p style="color:var(--ink-soft);">No question assessments returned.</p>';

      const tbodyEl = document.getElementById('agent1-q-tbody');
      prompt2Output.querySelectorAll('.q-filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const st = btn.getAttribute('data-status') || 'ALL';
          if (tbodyEl) tbodyEl.innerHTML = buildRowsHtml(st);
        });
      });
    }

    const ragChunks = data.rag_chunks || [];
    if (ragChunkCount) ragChunkCount.textContent = ragChunks.length;
    if (ragChunksList) {
      ragChunksList.innerHTML = ragChunks.length
        ? ragChunks.map((txt, idx) => `
            <div class="citation-item">
              <div class="citation-item-header">🧠 Vector / RAG Chunk [Record ${idx + 1}]</div>
              <div style="color:var(--ink-soft); font-size:0.83rem; white-space:pre-wrap;">${escapeHtml(txt)}</div>
            </div>
          `).join('')
        : '<p style="color:var(--ink-soft); font-size:0.84rem;">No vector chunks retrieved.</p>';
    }

    const totalCites = (data.citations ? data.citations.length : 0);
    if (citationCount) citationCount.textContent = totalCites;
    if (citationsList) {
      if (totalCites > 0) {
        citationsSec.style.display = 'block';
        citationsList.innerHTML = data.citations.map(c => `
          <div class="citation-item">
            <div class="citation-item-header">📖 ${escapeHtml(c.label || 'Clinical Record')}</div>
            <div style="color:var(--ink-soft); font-size:0.83rem; white-space:pre-wrap;">${escapeHtml(c.text || '')}</div>
          </div>
        `).join('');
      } else {
        citationsList.innerHTML = '<p style="color:var(--ink-soft); font-size:0.84rem;">No guideline citations attached.</p>';
      }
    }

    // Scroll to report smoothly
    document.getElementById('report-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function formatTemplateReport(text) {
    if (!text) return '';
    return text
      .replace(/^(?:\*\*|###\s*)?(General evaluation:)(?:\*\*)?/gim, '### $1\n')
      .replace(/^(?:\*\*|###\s*)?(Heart\s*-)(?:\*\*)?/gim, '\n### $1\n')
      .replace(/^(?:\*\*|###\s*)?(Impression\s*-)(?:\*\*)?/gim, '\n### $1\n')
      .replace(/^(?:\*\*)?(Fetal heart rate:|Cardiac situs:|Organ Situs:|4 chamber view:|LVOT:|RVOT:|3VV:|3VTV:)(?:\*\*)?/gim, '\n**$1**')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  // Download Report (downloads whichever tab is active)
  downloadBtn.addEventListener('click', () => {
    const contentToSave = activeTabId === 'tab-direct'
      ? (currentDirectMarkdown || currentReportMarkdown)
      : (currentReportMarkdown || currentDirectMarkdown);
    if (!contentToSave) return;
    const suffix = activeTabId === 'tab-direct' ? 'direct' : '68q';
    const blob = new Blob([contentToSave], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wombcare_${suffix}_${currentSessionId ? currentSessionId.slice(0, 8) : 'report'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  });

  // Download Decoupled PDF Report (gated behind ENABLE_PDF_REPORT=true)
  if (downloadPdfBtn) {
    downloadPdfBtn.addEventListener('click', async () => {
      if (!currentAnalysisPayload) return;
      clearError();
      const originalLabel = downloadPdfBtn.textContent;
      downloadPdfBtn.disabled = true;
      downloadPdfBtn.textContent = '⏳ Generating PDF...';
      try {
        const res = await fetch('/export/pdf', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            session_id: currentSessionId || '',
            analysis: currentAnalysisPayload
          })
        });
        if (!res.ok) {
          const err = await res.text();
          showError(`PDF export error (${res.status}): ${err}`);
          return;
        }
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `wombcare_fetal_heart_${currentSessionId ? currentSessionId.slice(0, 8) : 'report'}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
      } catch (err) {
        showError('PDF download failed: ' + err.message);
      } finally {
        downloadPdfBtn.disabled = false;
        downloadPdfBtn.textContent = originalLabel;
      }
    });
  }

  

  // Markdown Parser
  function parseMarkdown(md) {
    if (!md) return '';
    let html = escapeHtml(md);

    // Headers
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');

    // Bold, Italic & Inline Code
    html = html.replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/gim, '<em>$1</em>');
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

    // Blockquotes
    html = html.replace(/^\> (.*$)/gim, '<blockquote>$1</blockquote>');

    // Tables
    const lines = html.split('\n');
    let inTable = false;
    let tableHtml = '';
    const newLines = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.startsWith('|') && line.endsWith('|')) {
        if (!inTable) {
          inTable = true;
          tableHtml = '<table>';
        }
        if (line.includes('---')) continue; // Skip divider
        const cells = line.split('|').slice(1, -1).map(c => c.trim());
        const isHeader = !tableHtml.includes('<tbody>');
        if (isHeader) {
          tableHtml += '<thead><tr>' + cells.map(c => `<th>${c}</th>`).join('') + '</tr></thead><tbody>';
        } else {
          tableHtml += '<tr>' + cells.map(c => `<td>${c}</td>`).join('') + '</tr>';
        }
      } else {
        if (inTable) {
          inTable = false;
          tableHtml += '</tbody></table>';
          newLines.push(tableHtml);
          tableHtml = '';
        }
        newLines.push(lines[i]);
      }
    }
    if (inTable) {
      tableHtml += '</tbody></table>';
      newLines.push(tableHtml);
    }
    html = newLines.join('\n');

    // Lists
    html = html.replace(/^\s*-\s+(.*$)/gim, '<li>$1</li>');
    html = html.replace(/(<li>.*<\/li>)/gim, '<ul>$1</ul>');
    html = html.replace(/<\/ul>\s*<ul>/gim, '');

    // Paragraphs
    html = html.split('\n\n').map(p => {
      p = p.trim();
      if (p.startsWith('<h') || p.startsWith('<table') || p.startsWith('<ul') || p.startsWith('<block')) {
        return p;
      }
      return p ? `<p>${p.replace(/\n/g, '<br>')}</p>` : '';
    }).join('\n');

    return html;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
})();
