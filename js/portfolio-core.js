/**
 * Apple Editorial Minimalism — Shared Core Engine
 * Handles Theme, Scroll Progress, Sidebar Spy, Dynamic Island Toast,
 * Lazy PDF.js Canvas Thumbnails, and macOS Quick Look Modal.
 */

// ==================== THEME MANAGEMENT ====================
function initTheme() {
  const saved = localStorage.getItem('apple-portfolio-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  if (saved === 'dark' || (!saved && prefersDark)) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

function toggleTheme() {
  playAppleSound('click');
  const isDark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('apple-portfolio-theme', isDark ? 'dark' : 'light');
  showToast(isDark ? 'Mode Gelap Aktif' : 'Mode Terang Aktif');
}

// ==================== APPLE SUBTLE AUDIO FEEDBACK ====================
let audioCtx = null;
function playAppleSound(type = 'click') {
  try {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) audioCtx = new AudioContext();
    }
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    const now = audioCtx.currentTime;
    if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.035);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      osc.start(now);
      osc.stop(now + 0.04);
    }
  } catch (e) {
    // Ignore audio errors
  }
}

// ==================== DYNAMIC ISLAND TOAST ====================
let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById('floating-toast');
  const msgEl = document.getElementById('toast-message');
  if (!toast || !msgEl) return;

  msgEl.textContent = message;
  toast.classList.remove('hidden');
  toast.classList.add('dynamic-island-anim');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
    toast.classList.remove('dynamic-island-anim');
  }, 2400);
}

// ==================== SCROLL PROGRESS & BACK TO TOP ====================
function initScrollHandlers() {
  const progressBar = document.getElementById('scroll-progress');
  const backToTop = document.getElementById('back-to-top');

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      progressBar.style.width = Math.min(100, (scrollTop / docHeight) * 100) + '%';
    }
    if (backToTop) {
      if (scrollTop > 360) {
        backToTop.classList.remove('opacity-0', 'pointer-events-none');
        backToTop.classList.add('opacity-100');
      } else {
        backToTop.classList.add('opacity-0', 'pointer-events-none');
        backToTop.classList.remove('opacity-100');
      }
    }
  }, { passive: true });
}

// ==================== SIDEBAR SCROLL SPY ====================
function initSidebarSpy() {
  const navItems = document.querySelectorAll('.sidebar-nav-item[data-section]');
  if (!navItems.length) return;

  const sections = Array.from(navItems)
    .map(el => document.getElementById(el.getAttribute('data-section')))
    .filter(Boolean);

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navItems.forEach(item => {
          if (item.getAttribute('data-section') === id) {
            item.classList.add('active-sidebar-nav');
          } else {
            item.classList.remove('active-sidebar-nav');
          }
        });
      }
    });
  }, { rootMargin: '-20% 0px -65% 0px' });

  sections.forEach(sec => observer.observe(sec));
}

// ==================== CARD REVEAL OBSERVER ====================
let cardObserver = null;
function observeRevealCards(selector = '.reveal-item') {
  if (cardObserver) cardObserver.disconnect();
  const cards = document.querySelectorAll(selector);
  if (!cards.length) return;

  if (!('IntersectionObserver' in window)) {
    cards.forEach(c => c.classList.add('is-revealed'));
    return;
  }

  let stagger = 0;
  let timer = null;
  cardObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const card = entry.target;
        const delay = (stagger % 4) * 55;
        stagger++;
        clearTimeout(timer);
        timer = setTimeout(() => { stagger = 0; }, 160);

        setTimeout(() => card.classList.add('is-revealed'), delay);
        obs.unobserve(card);
      }
    });
  }, { rootMargin: '0px 0px -30px 0px', threshold: 0.05 });

  cards.forEach(c => cardObserver.observe(c));
}

// ==================== LAZY PDF.JS CANVAS THUMBNAIL RENDERER ====================
let pdfObserver = null;
function initPdfThumbnails() {
  if (typeof pdfjsLib === 'undefined') return;
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  if (pdfObserver) pdfObserver.disconnect();
  const canvases = document.querySelectorAll('canvas[data-pdf-url]');
  if (!canvases.length) return;

  pdfObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const canvas = entry.target;
      const url = canvas.getAttribute('data-pdf-url');
      obs.unobserve(canvas);
      renderPdfFirstPage(canvas, url);
    });
  }, { rootMargin: '120px 0px' });

  canvases.forEach(c => pdfObserver.observe(c));
}

async function renderPdfFirstPage(canvas, url) {
  try {
    const loadingTask = pdfjsLib.getDocument(encodeURI(url));
    const pdf = await loadingTask.promise;
    const page = await pdf.getPage(1);
    const viewport = page.getViewport({ scale: 0.75 });
    const ctx = canvas.getContext('2d');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvasContext: ctx, viewport }).promise;
    canvas.classList.add('opacity-100');
  } catch (err) {
    // Fallback silently if PDF fails to render
  }
}

// ==================== MACOS QUICK LOOK MODAL ====================
let currentQuickLookDocs = [];

function openQuickLook({ title, subtitle, docs = [], activeIndex = 0, idInfo = '' }) {
  playAppleSound('click');
  const modal = document.getElementById('quicklook-modal');
  if (!modal || !docs.length) return;

  currentQuickLookDocs = docs;
  document.getElementById('modal-title').textContent = title || 'Pratinjau Dokumen';
  document.getElementById('modal-subtitle').textContent = subtitle || '';
  document.getElementById('modal-id-info').textContent = idInfo || docs[activeIndex].name || 'Dokumen Terverifikasi';

  const tabsWrap = document.getElementById('modal-tabs-wrap');
  if (tabsWrap) {
    if (docs.length > 1) {
      tabsWrap.classList.remove('hidden');
      tabsWrap.innerHTML = docs.map((d, i) => `
        <button onclick="switchQuickLookDoc(${i})" id="ql-tab-${i}"
          class="px-3 py-1 rounded-full text-[11px] font-medium transition-all ${i === activeIndex ? 'bg-[#0071E3] text-white shadow-sm' : 'bg-black/[0.05] dark:bg-white/[0.08] text-[#515154] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-white'}">
          ${d.name}
        </button>
      `).join('');
    } else {
      tabsWrap.classList.add('hidden');
      tabsWrap.innerHTML = '';
    }
  }

  const prevBtn = document.getElementById('ql-prev-btn');
  const nextBtn = document.getElementById('ql-next-btn');
  if (prevBtn) prevBtn.classList.toggle('hidden', docs.length <= 1);
  if (nextBtn) nextBtn.classList.toggle('hidden', docs.length <= 1);

  switchQuickLookDoc(activeIndex);
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function switchQuickLookDoc(index) {
  const doc = currentQuickLookDocs[index];
  if (!doc) return;

  const viewer = document.getElementById('modal-viewer-wrap');
  const directBtn = document.getElementById('modal-open-direct-btn');
  const encodedUrl = encodeURI(doc.filePath);

  if (directBtn) directBtn.href = encodedUrl;

  // Update tab styles
  currentQuickLookDocs.forEach((_, i) => {
    const btn = document.getElementById(`ql-tab-${i}`);
    if (!btn) return;
    if (i === index) {
      btn.className = 'px-3 py-1 rounded-full text-[11px] font-medium transition-all bg-[#0071E3] text-white shadow-sm';
    } else {
      btn.className = 'px-3 py-1 rounded-full text-[11px] font-medium transition-all bg-black/[0.05] dark:bg-white/[0.08] text-[#515154] dark:text-[#A1A1A6] hover:text-[#1D1D1F] dark:hover:text-white';
    }
  });

  const ext = (doc.fileType || doc.filePath.split('.').pop()).toLowerCase();
  if (['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext)) {
    viewer.innerHTML = `
      <div class="w-full h-full flex items-center justify-center p-4 sm:p-8 overflow-auto">
        <img src="${encodedUrl}" alt="${doc.name || 'Preview'}" class="max-w-full max-h-full object-contain rounded-xl shadow-2xl" />
      </div>
    `;
  } else {
    viewer.innerHTML = `
      <iframe src="${encodedUrl}#toolbar=0&navpanes=0&view=FitH" class="w-full h-full border-0 bg-[#1C1C1E]" title="${doc.name || 'PDF Preview'}"></iframe>
    `;
  }
}

function stepQuickLook(delta) {
  if (currentQuickLookDocs.length <= 1) return;
  playAppleSound('click');
  const activeIdx = currentQuickLookDocs.findIndex((_, i) => {
    const btn = document.getElementById(`ql-tab-${i}`);
    return btn && btn.className.includes('bg-[#0071E3]');
  });
  const baseIdx = activeIdx >= 0 ? activeIdx : 0;
  switchQuickLookDoc((baseIdx + delta + currentQuickLookDocs.length) % currentQuickLookDocs.length);
}

function closeQuickLook() {
  const modal = document.getElementById('quicklook-modal');
  if (!modal || modal.classList.contains('hidden')) return;
  playAppleSound('click');
  modal.classList.add('hidden');
  document.body.style.overflow = '';
  const viewer = document.getElementById('modal-viewer-wrap');
  if (viewer) viewer.innerHTML = '';
}

// ==================== KEYBOARD SHORTCUTS ====================
function initKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (e.key === 'Escape') {
      closeQuickLook();
      return;
    }
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.key === '/') {
      const search = document.getElementById('search-input');
      if (search) {
        e.preventDefault();
        search.focus();
      }
    } else if (e.key === 'd' || e.key === 'D') {
      toggleTheme();
    }
  });
}

// ==================== HIGHLIGHT HELPER ====================
function highlightMatch(text, query) {
  if (!query || !text) return text || '';
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return String(text).replace(new RegExp(`(${escaped})`, 'gi'), '<mark class="search-highlight">$1</mark>');
}

// Initialize core on DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initScrollHandlers();
  initSidebarSpy();
  initKeyboardShortcuts();

  const modal = document.getElementById('quicklook-modal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeQuickLook();
    });
  }
});

// ==================== APPLE SPECULAR SPOTLIGHT & QUICK LOOK ARROW KEYS ====================
document.addEventListener('mousemove', (e) => {
  const card = e.target.closest('.apple-card-surface');
  if (!card) return;
  const rect = card.getBoundingClientRect();
  card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
  card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
}, { passive: true });

document.addEventListener('keydown', (e) => {
  const modal = document.getElementById('quicklook-modal');
  if (!modal || modal.classList.contains('hidden') || currentQuickLookDocs.length <= 1) return;
  const activeIdx = currentQuickLookDocs.findIndex((_, i) => {
    const btn = document.getElementById(`ql-tab-${i}`);
    return btn && btn.className.includes('bg-[#0071E3]');
  });
  if (e.key === 'ArrowRight') {
    e.preventDefault();
    switchQuickLookDoc((activeIdx + 1) % currentQuickLookDocs.length);
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    switchQuickLookDoc((activeIdx - 1 + currentQuickLookDocs.length) % currentQuickLookDocs.length);
  }
});
