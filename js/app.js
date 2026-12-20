/**
 * Application Logic for Publications Page
 * Apple-Inspired Premium Editorial Minimalism & Fluid Interactions
 * (Tanpa BibTeX, format sitasi, maupun rincian nama penulis)
 */

// Application State
const state = {
  publications: PUBLICATIONS_DATA,
  filteredPublications: [...PUBLICATIONS_DATA],
  activeType: 'all', // 'all' | 'Jurnal' | 'Conference'
  activeIndex: 'all', // 'all' | 'scopus-q1' | 'scopus-q2' | etc.
  activeYear: 'all', // 'all' | '2026' | '2025'
  searchQuery: '',
  sortBy: 'date-desc', // 'date-desc' | 'date-asc' | 'index-rank' | 'title-asc'
  viewMode: localStorage.getItem('pub_view_mode') || 'list', // 'list' | 'grid'
  theme: localStorage.getItem('pub_theme') || 'system',
  activeModalPub: null,
  currentPage: 1,
  itemsPerPage: 5,
};

// Index Rankings for Sorting
const INDEX_RANKS = {
  'Scopus Q1': 1,
  'Scopus Q2': 2,
  'Scopus Q3': 3,
  'Scopus Q4': 4,
  'Internasional (Conference)': 5,
  'Internasional (Non-Q)': 6,
  'Sinta 2': 7,
  'Sinta 3': 8,
  'Sinta 4': 9,
};

// Badges Color Styling Map (Cupertino Editorial Palette)
function getIndexBadgeStyle(indexStr) {
  if (indexStr === 'Scopus Q1') {
    return 'bg-amber-500/[0.08] dark:bg-amber-400/[0.1] text-amber-800 dark:text-amber-300 border-amber-500/20 font-semibold';
  } else if (indexStr === 'Scopus Q2') {
    return 'bg-[#0071E3]/[0.08] dark:bg-[#2997FF]/[0.12] text-[#0071E3] dark:text-[#2997FF] border-[#0071E3]/20 dark:border-[#2997FF]/25 font-semibold';
  } else if (indexStr.includes('Scopus')) {
    return 'bg-[#0071E3]/[0.06] dark:bg-[#2997FF]/[0.08] text-[#0071E3] dark:text-[#409CFF] border-[#0071E3]/15 font-medium';
  } else if (indexStr.includes('Conference')) {
    return 'bg-black/[0.04] dark:bg-white/[0.06] text-[#424245] dark:text-[#A1A1A6] border-black/[0.06] dark:border-white/[0.08] font-medium';
  } else if (indexStr.includes('Sinta')) {
    return 'bg-black/[0.03] dark:bg-white/[0.05] text-[#555558] dark:text-[#A1A1A6] border-black/[0.05] dark:border-white/[0.08] font-medium';
  }
  return 'bg-black/[0.03] dark:bg-white/[0.05] text-[#6E6E73] dark:text-[#8E8E93] border-black/[0.04] dark:border-white/[0.06]';
}

function getTypeBadgeStyle(typeStr) {
  if (typeStr === 'Jurnal') {
    return 'bg-black/[0.04] dark:bg-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F7] border-black/[0.06] dark:border-white/[0.1]';
  }
  return 'bg-[#0071E3]/10 dark:bg-[#0A84FF]/20 text-[#0071E3] dark:text-[#409CFF] border-[#0071E3]/20';
}

// Format Date e.g. "20 Nov 2026"
function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return date.toLocaleDateString('id-ID', options);
}

// Highlight text helper
function highlightMatch(text, query) {
  if (!query || !query.trim()) return text;
  const regex = new RegExp(`(${query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  return text.replace(regex, '<mark class="search-highlight">$1</mark>');
}

// Web Audio API Apple Subtle Soft Click Sound
function playAppleSound(type = 'click') {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (type === 'copy') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.22);
    } else {
      // Authentic Apple iOS Glass Haptic Tap
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(420, ctx.currentTime + 0.035);
      gain.gain.setValueAtTime(0.025, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.035);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.035);
    }
  } catch (e) {}
}

// Filter and Sort Logic
function applyFilters() {
  let list = [...state.publications];

  // 1. Type Filter (Segmented control)
  if (state.activeType !== 'all') {
    list = list.filter(item => item.type === state.activeType);
  }

  // 2. Index Filter
  if (state.activeIndex !== 'all') {
    if (state.activeIndex.startsWith('scopus')) {
      if (state.activeIndex === 'scopus-all') {
        list = list.filter(item => item.index.includes('Scopus'));
      } else {
        const qMap = {
          'scopus-q1': 'Scopus Q1',
          'scopus-q2': 'Scopus Q2',
          'scopus-q3': 'Scopus Q3',
          'scopus-q4': 'Scopus Q4',
        };
        list = list.filter(item => item.index === qMap[state.activeIndex]);
      }
    } else if (state.activeIndex === 'sinta-all') {
      list = list.filter(item => item.index.includes('Sinta'));
    } else if (state.activeIndex === 'conference-intl') {
      list = list.filter(item => item.indexCategory === 'conference-intl');
    }
  }

  // 3. Year Filter
  if (state.activeYear !== 'all') {
    list = list.filter(item => item.year === state.activeYear);
  }

  // 4. Search Query Filter
  if (state.searchQuery.trim() !== '') {
    const q = state.searchQuery.toLowerCase().trim();
    list = list.filter(item => {
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchVenue = item.venue.toLowerCase().includes(q);
      const matchAbstract = item.abstract.toLowerCase().includes(q);
      const matchIndex = item.index.toLowerCase().includes(q);
      const matchKeywords = item.keywords.some(k => k.toLowerCase().includes(q));
      return matchTitle || matchVenue || matchAbstract || matchIndex || matchKeywords;
    });
  }

  // 5. Sorting
  if (state.sortBy === 'date-desc') {
    list.sort((a, b) => new Date(b.date) - new Date(a.date));
  } else if (state.sortBy === 'date-asc') {
    list.sort((a, b) => new Date(a.date) - new Date(b.date));
  } else if (state.sortBy === 'index-rank') {
    list.sort((a, b) => (INDEX_RANKS[a.index] || 99) - (INDEX_RANKS[b.index] || 99));
  } else if (state.sortBy === 'title-asc') {
    list.sort((a, b) => a.title.localeCompare(b.title));
  }

  state.filteredPublications = list;
  state.currentPage = 1;
  renderPublications();
}

// Render Publication Cards & Pagination
function renderPublications() {
  const container = document.getElementById('publications-container');
  const emptyState = document.getElementById('empty-state');
  const paginationContainer = document.getElementById('pagination-container');
  
  if (!container) return;

  const total = state.filteredPublications.length;

  if (total === 0) {
    container.innerHTML = '';
    emptyState.classList.remove('hidden');
    if (paginationContainer) paginationContainer.classList.add('hidden');
    updateResultCount();
    return;
  }

  emptyState.classList.add('hidden');
  if (paginationContainer) paginationContainer.classList.remove('hidden');

  // Calculate Pagination Slices
  let pageItems = state.filteredPublications;
  let totalPages = 1;

  if (state.itemsPerPage !== 'all') {
    totalPages = Math.ceil(total / state.itemsPerPage);
    if (state.currentPage > totalPages) state.currentPage = totalPages;
    if (state.currentPage < 1) state.currentPage = 1;

    const startIdx = (state.currentPage - 1) * state.itemsPerPage;
    const endIdx = startIdx + state.itemsPerPage;
    pageItems = state.filteredPublications.slice(startIdx, endIdx);
  }

  if (state.viewMode === 'grid') {
    container.className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6';
    container.innerHTML = pageItems.map((pub, index) => renderGridCard(pub, index)).join('');
  } else {
    container.className = 'space-y-6';
    container.innerHTML = pageItems.map((pub, index) => renderListCard(pub, index)).join('');
  }

  // Render pagination bar
  renderPagination(totalPages);

  // Update Result Count Ribbon
  updateResultCount();

  // Observe cards for scroll-triggered entrance animations
  observePublicationCards();
}

// Apple-Style Fluid Pagination Rendering
function renderPagination(totalPages) {
  const paginationControls = document.getElementById('pagination-controls');
  const paginationInfo = document.getElementById('pagination-info');

  if (!paginationControls || !paginationInfo) return;

  const total = state.filteredPublications.length;

  if (state.itemsPerPage === 'all' || totalPages <= 1) {
    paginationInfo.textContent = `Menampilkan seluruh ${total} publikasi ilmiah`;
    paginationControls.innerHTML = '';
    return;
  }

  const startIdx = (state.currentPage - 1) * state.itemsPerPage + 1;
  const endIdx = Math.min(startIdx + state.itemsPerPage - 1, total);
  paginationInfo.textContent = `Halaman ${state.currentPage} dari ${totalPages} (${startIdx}–${endIdx} dari ${total} publikasi)`;

  let buttonsHtml = '';

  // Previous button
  const prevDisabled = state.currentPage === 1;
  buttonsHtml += `
    <button 
      onclick="goToPage(${state.currentPage - 1})" 
      ${prevDisabled ? 'disabled' : ''} 
      class="px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-medium border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-white hover:bg-[#F5F5F7] dark:hover:bg-[#2C2C2E] disabled:opacity-30 disabled:pointer-events-none transition-all shadow-apple-sm flex items-center gap-1.5 active:scale-95"
      title="Halaman Sebelumnya">
      <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="15 18 9 12 15 6"/></svg>
      <span class="hidden sm:inline">Sebelumnya</span>
    </button>
  `;

  // Numbered page pills
  for (let i = 1; i <= totalPages; i++) {
    const isActive = i === state.currentPage;
    if (isActive) {
      buttonsHtml += `
        <button 
          class="w-8 h-8 rounded-full text-xs font-bold bg-[#0071E3] text-white shadow-sm flex items-center justify-center transition-all cursor-default">
          ${i}
        </button>
      `;
    } else {
      buttonsHtml += `
        <button 
          onclick="goToPage(${i})" 
          class="w-8 h-8 rounded-full text-xs font-medium text-[#6E6E73] dark:text-[#8E8E93] hover:text-[#1D1D1F] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.08] flex items-center justify-center transition-all active:scale-95">
          ${i}
        </button>
      `;
    }
  }

  // Next button
  const nextDisabled = state.currentPage === totalPages;
  buttonsHtml += `
    <button 
      onclick="goToPage(${state.currentPage + 1})" 
      ${nextDisabled ? 'disabled' : ''} 
      class="px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-medium border border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-white hover:bg-[#F5F5F7] dark:hover:bg-[#2C2C2E] disabled:opacity-30 disabled:pointer-events-none transition-all shadow-apple-sm flex items-center gap-1.5 active:scale-95"
      title="Halaman Selanjutnya">
      <span class="hidden sm:inline">Selanjutnya</span>
      <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="9 18 15 12 9 6"/></svg>
    </button>
  `;

  paginationControls.innerHTML = buttonsHtml;
}

// Navigate to Specific Page (mempertahankan posisi scroll agar tetap nyaman berganti halaman)
function goToPage(page) {
  playAppleSound('click');
  state.currentPage = page;
  renderPublications();
}

// Set Items Per Page
function setItemsPerPage(count) {
  playAppleSound('click');
  state.itemsPerPage = count;
  state.currentPage = 1;
  updateItemsPerPageButtons();
  renderPublications();
}

function updateItemsPerPageButtons() {
  ['5', '10', 'all'].forEach(val => {
    const btn = document.getElementById(`per-page-${val}`);
    if (!btn) return;
    const isCurrent = (val === 'all' && state.itemsPerPage === 'all') || Number(val) === state.itemsPerPage;
    if (isCurrent) {
      btn.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-white shadow-sm transition-all';
    } else {
      btn.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-medium text-[#6E6E73] dark:text-[#8E8E93] hover:text-[#1D1D1F] dark:hover:text-white transition-all';
    }
  });
}

// Apple-Style Scroll-Triggered Reveal Observer
let cardObserver = null;
let revealStaggerCounter = 0;
let resetStaggerTimer = null;

function observePublicationCards() {
  if (cardObserver) {
    cardObserver.disconnect();
  }

  const cards = document.querySelectorAll('.pub-card.reveal-item');
  if (!cards.length) return;

  // Fallback for older browsers
  if (!('IntersectionObserver' in window)) {
    cards.forEach(card => card.classList.add('is-revealed'));
    return;
  }

  cardObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const card = entry.target;
        
        // Stagger cards that appear together in the same viewport scan
        const delay = (revealStaggerCounter % 3) * 75;
        revealStaggerCounter++;
        clearTimeout(resetStaggerTimer);
        resetStaggerTimer = setTimeout(() => {
          revealStaggerCounter = 0;
        }, 180);

        if (delay > 0) {
          setTimeout(() => {
            card.classList.add('is-revealed');
          }, delay);
        } else {
          card.classList.add('is-revealed');
        }

        observer.unobserve(card);
      }
    });
  }, {
    root: null,
    rootMargin: '0px 0px -40px 0px',
    threshold: 0.08
  });

  cards.forEach(card => cardObserver.observe(card));
}

// Render Editorial List Card (Strict Content: Judul, Venue, Jenis, Tingkat Indeks, Tanggal Terbit, URL, Abstract)
function renderListCard(pub, index) {
  const q = state.searchQuery;
  const highlightedTitle = highlightMatch(pub.title, q);
  const highlightedVenue = highlightMatch(pub.venue, q);
  const highlightedAbstract = highlightMatch(pub.abstract, q);
  const indexBadgeClass = getIndexBadgeStyle(pub.index);
  const typeBadgeClass = getTypeBadgeStyle(pub.type);

  return `
    <article class="pub-card reveal-item bg-white dark:bg-[#1C1C1E] rounded-[28px] sm:rounded-[36px] p-6 sm:p-9 border border-black/[0.06] dark:border-white/[0.08] apple-card-surface relative group shadow-apple-sm transition-all duration-300" id="pub-${pub.id}">
      <!-- Top Metadata Header -->
      <div class="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div class="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <!-- Tingkat Indeks Badge -->
          <span class="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold border ${indexBadgeClass} shadow-sm backdrop-blur-md">
            <svg class="w-3 h-3 mr-1.5 opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
            ${pub.index}
          </span>

          <!-- Jenis Publikasi Badge -->
          <span class="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-medium border ${typeBadgeClass}">
            ${pub.type === 'Jurnal' ? 'Jurnal Ilmiah' : 'Konferensi / Prosiding'}
          </span>

          <!-- Tanggal Terbit -->
          <span class="inline-flex items-center text-xs text-[#6E6E73] dark:text-[#8E8E93] font-mono ml-1">
            <svg class="w-3.5 h-3.5 mr-1.5 text-[#86868B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            ${formatDate(pub.date)}
          </span>
        </div>
      </div>

      <!-- Judul Artikel Ilmiah -->
      <h3 class="text-xl sm:text-2xl font-bold text-[#1D1D1F] dark:text-[#F5F5F7] tracking-tight leading-snug mb-3.5 group-hover:text-[#0071E3] dark:group-hover:text-[#2997FF] transition-colors duration-200">
        <a href="${pub.url}" target="_blank" rel="noopener noreferrer" class="hover:underline">
          ${highlightedTitle}
        </a>
      </h3>

      <!-- Nama Jurnal / Conference -->
      <div class="flex items-center gap-2 text-sm text-[#1D1D1F] dark:text-[#F5F5F7] font-medium mb-5">
        <svg class="w-4 h-4 text-[#0071E3] dark:text-[#0A84FF] flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
        </svg>
        <span class="italic font-semibold">${highlightedVenue}</span>
        ${pub.publisher ? `<span class="text-xs text-[#86868B] dark:text-[#A1A1A6] font-normal font-mono">• ${pub.publisher}</span>` : ''}
      </div>

      <!-- Abstract Preview Box -->
      <div class="bg-[#F5F5F7]/80 dark:bg-[#2C2C2E]/60 rounded-[20px] p-5 sm:p-6 border border-black/[0.03] dark:border-white/[0.05] mb-5 text-sm text-[#424245] dark:text-[#D1D1D6] leading-relaxed">
        <div class="text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] uppercase tracking-wider mb-2 flex items-center justify-between">
          <span class="flex items-center gap-1.5">
            <svg class="w-3.5 h-3.5 text-[#0071E3] dark:text-[#2997FF]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="21" y1="10" x2="3" y2="10"/>
              <line x1="21" y1="6" x2="3" y2="6"/>
              <line x1="21" y1="14" x2="3" y2="14"/>
              <line x1="21" y1="18" x2="3" y2="18"/>
            </svg>
            Abstract
          </span>
          <button 
            onclick="toggleInlineAbstract(${pub.id})" 
            class="text-[#0071E3] dark:text-[#2997FF] hover:underline text-xs lowercase font-normal flex items-center gap-1 active:scale-95 transition-transform"
            id="abstract-toggle-btn-${pub.id}">
            <span>baca selengkapnya</span>
            <svg class="w-3 h-3 transform transition-transform duration-300" id="abstract-icon-${pub.id}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </button>
        </div>
        <p class="line-clamp-3 transition-all duration-300" id="abstract-text-${pub.id}">
          ${highlightedAbstract}
        </p>
      </div>

      <!-- Keywords / Tags -->
      <div class="flex flex-wrap gap-1.5 mb-6">
        ${pub.keywords.map(kw => `
          <span class="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-medium bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#6E6E73] dark:text-[#A1A1A6] border border-black/[0.04] dark:border-white/[0.06]">
            #${kw}
          </span>
        `).join('')}
      </div>

      <!-- Interactive Actions Bar -->
      <div class="flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-black/[0.06] dark:border-white/[0.08]">
        <div class="flex flex-wrap items-center gap-2.5">
          <!-- Direct URL / Evidence Link (Apple Blue Pill Button) -->
          <a 
            href="${pub.url}" 
            target="_blank" 
            rel="noopener noreferrer" 
            onclick="playAppleSound('click')"
            class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold bg-[#0071E3] hover:bg-[#0077ED] text-white transition-all shadow-apple-sm active:scale-[0.97]">
            <span>Buka Artikel Ilmiah</span>
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
              <polyline points="15 3 21 3 21 9"/>
              <line x1="10" y1="14" x2="21" y2="3"/>
            </svg>
          </a>

          <!-- Modal Detail Abstrak (Apple Glass Pill Button) -->
          <button 
            onclick="openPublicationModal(${pub.id})" 
            class="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium bg-black/[0.04] dark:bg-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F7] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] transition-all border border-black/[0.04] dark:border-white/[0.06] active:scale-[0.97]">
            <svg class="w-3.5 h-3.5 text-[#6E6E73] dark:text-[#A1A1A6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="16" x2="12" y2="12"/>
              <line x1="12" y1="8" x2="12.01" y2="8"/>
            </svg>
            <span>Detail Abstrak</span>
          </button>
        </div>

        <!-- Copy Link Action -->
        <button 
          onclick="copyLink('${pub.url}')" 
          title="Salin Tautan URL Artikel" 
          class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[#6E6E73] dark:text-[#8E8E93] hover:text-[#1D1D1F] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.08] transition-all text-xs active:scale-[0.97] font-medium">
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
          </svg>
          <span>Salin Link</span>
        </button>
      </div>
    </article>
  `;
}

// Render Compact Grid Card
function renderGridCard(pub, index) {
  const q = state.searchQuery;
  const highlightedTitle = highlightMatch(pub.title, q);
  const highlightedVenue = highlightMatch(pub.venue, q);
  const indexBadgeClass = getIndexBadgeStyle(pub.index);

  return `
    <article class="pub-card reveal-item bg-white dark:bg-[#1C1C1E] rounded-[28px] sm:rounded-[32px] p-6 sm:p-7 border border-black/[0.06] dark:border-white/[0.08] apple-card-surface flex flex-col justify-between group shadow-apple-sm transition-all duration-300" id="pub-${pub.id}">
      <div>
        <!-- Badges -->
        <div class="flex items-center justify-between gap-2 mb-3.5">
          <span class="inline-flex items-center px-3 py-0.5 rounded-full text-[11px] font-semibold border ${indexBadgeClass}">
            ${pub.index}
          </span>
          <span class="text-xs text-[#86868B] dark:text-[#A1A1A6] font-mono">
            ${pub.year}
          </span>
        </div>

        <!-- Title -->
        <h3 class="text-base font-bold text-[#1D1D1F] dark:text-[#F5F5F7] leading-snug mb-2 group-hover:text-[#0071E3] dark:group-hover:text-[#2997FF] transition-colors line-clamp-2">
          <a href="${pub.url}" target="_blank" rel="noopener noreferrer">
            ${highlightedTitle}
          </a>
        </h3>

        <!-- Venue -->
        <p class="text-xs text-[#6E6E73] dark:text-[#8E8E93] italic font-medium mb-3 line-clamp-1">
          ${highlightedVenue}
        </p>

        <!-- Truncated Abstract -->
        <p class="text-xs text-[#515154] dark:text-[#A1A1A6] leading-relaxed line-clamp-3 mb-4">
          ${pub.abstract}
        </p>
      </div>

      <!-- Grid Actions -->
      <div class="pt-4 border-t border-black/[0.05] dark:border-white/[0.08] flex items-center justify-between">
        <button 
          onclick="openPublicationModal(${pub.id})" 
          class="text-xs font-semibold text-[#0071E3] dark:text-[#2997FF] hover:underline flex items-center gap-1 active:scale-95 transition-transform">
          <span>Lihat Abstrak</span>
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </button>

        <a 
          href="${pub.url}" 
          target="_blank" 
          rel="noopener noreferrer" 
          onclick="playAppleSound('click')"
          class="p-2.5 rounded-full text-[#6E6E73] dark:text-[#8E8E93] hover:text-white hover:bg-[#0071E3] dark:hover:bg-[#0071E3] transition-all"
          title="Buka URL Artikel">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
            <polyline points="15 3 21 3 21 9"/>
            <line x1="10" y1="14" x2="21" y2="3"/>
          </svg>
        </a>
      </div>
    </article>
  `;
}

// Inline Abstract Accordion
function toggleInlineAbstract(pubId) {
  playAppleSound('click');
  const textEl = document.getElementById(`abstract-text-${pubId}`);
  const btnEl = document.getElementById(`abstract-toggle-btn-${pubId}`);
  const iconEl = document.getElementById(`abstract-icon-${pubId}`);
  
  if (!textEl || !btnEl) return;

  const isExpanded = !textEl.classList.contains('line-clamp-3');

  if (isExpanded) {
    textEl.classList.add('line-clamp-3');
    btnEl.querySelector('span').textContent = 'baca selengkapnya';
    if (iconEl) iconEl.classList.remove('rotate-180');
  } else {
    textEl.classList.remove('line-clamp-3');
    btnEl.querySelector('span').textContent = 'sembunyikan';
    if (iconEl) iconEl.classList.add('rotate-180');
  }
}

// Update Result Count Ribbon
function updateResultCount() {
  const countEl = document.getElementById('results-count');
  if (countEl) {
    const total = state.filteredPublications.length;
    if (total === 0) {
      countEl.textContent = 'Tidak ditemukan publikasi ilmiah';
      return;
    }
    if (state.itemsPerPage === 'all') {
      countEl.textContent = `Menampilkan seluruh ${total} dari 21 publikasi ilmiah`;
    } else {
      const startIdx = (state.currentPage - 1) * state.itemsPerPage + 1;
      const endIdx = Math.min(startIdx + state.itemsPerPage - 1, total);
      countEl.textContent = `Menampilkan ${startIdx}–${endIdx} dari ${total} publikasi ilmiah`;
    }
  }
}

// Apple Sliding Segmented Control Pill Position Calculation
function updateSegmentedThumb(targetBtn) {
  const thumb = document.getElementById('segmented-thumb');
  if (!thumb || !targetBtn) return;

  const track = targetBtn.parentElement;
  const trackRect = track.getBoundingClientRect();
  const btnRect = targetBtn.getBoundingClientRect();

  const leftOffset = btnRect.left - trackRect.left;
  const width = btnRect.width;

  thumb.style.transform = `translateX(${leftOffset - 3}px)`;
  thumb.style.width = `${width}px`;

  // Update text colors
  track.querySelectorAll('button').forEach(btn => {
    if (btn === targetBtn) {
      btn.classList.add('text-[#1D1D1F]', 'dark:text-white', 'font-semibold');
      btn.classList.remove('text-[#6E6E73]', 'dark:text-[#8E8E93]');
    } else {
      btn.classList.remove('text-[#1D1D1F]', 'dark:text-white', 'font-semibold');
      btn.classList.add('text-[#6E6E73]', 'dark:text-[#8E8E93]');
    }
  });
}

// Filter by Distribution Segment Bar Click
function filterByIndexDirect(indexCategory) {
  playAppleSound('click');
  const indexSelect = document.getElementById('filter-index');
  if (!indexSelect) return;

  state.activeIndex = indexCategory;
  indexSelect.value = indexCategory;
  applyFilters();
  showToast(`Kategori aktif: ${indexCategory.toUpperCase()}`);

  const section = document.getElementById('publications-section');
  if (section) {
    section.scrollIntoView({ behavior: 'smooth' });
  }
}

// Modal Management with Apple Glass Sheet (Cleaned of Authors & Citations)
function openPublicationModal(pubId) {
  playAppleSound('click');
  const pub = state.publications.find(p => p.id === pubId);
  if (!pub) return;

  state.activeModalPub = pub;

  const modal = document.getElementById('publication-modal');
  if (!modal) return;

  // Populate Modal Fields
  document.getElementById('modal-title').textContent = pub.title;
  document.getElementById('modal-venue').textContent = pub.venue;
  document.getElementById('modal-index').textContent = pub.index;
  document.getElementById('modal-index').className = `inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getIndexBadgeStyle(pub.index)}`;
  document.getElementById('modal-type').textContent = pub.type === 'Jurnal' ? 'Jurnal Ilmiah' : 'Konferensi';
  document.getElementById('modal-date').textContent = formatDate(pub.date);
  document.getElementById('modal-abstract').textContent = pub.abstract;
  document.getElementById('modal-url-btn').href = pub.url;
  
  if (pub.doi) {
    document.getElementById('modal-doi-wrap').classList.remove('hidden');
    document.getElementById('modal-doi').textContent = pub.doi;
  } else {
    document.getElementById('modal-doi-wrap').classList.add('hidden');
  }

  // Keywords
  const kwContainer = document.getElementById('modal-keywords');
  if (kwContainer) {
    kwContainer.innerHTML = pub.keywords.map(kw => `
      <span class="inline-flex items-center px-2.5 py-1 rounded-lg text-xs bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] border border-black/[0.05] dark:border-white/[0.08]">
        #${kw}
      </span>
    `).join('');
  }

  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closePublicationModal() {
  playAppleSound('click');
  const modal = document.getElementById('publication-modal');
  if (modal) {
    modal.classList.add('hidden');
    document.body.style.overflow = '';
  }
  state.activeModalPub = null;
}

// Apple Dynamic Island Toast Notification
function showToast(message) {
  playAppleSound('copy');
  const toast = document.getElementById('floating-toast');
  const toastMsg = document.getElementById('toast-message');
  if (!toast || !toastMsg) return;

  toastMsg.textContent = message;
  toast.classList.remove('hidden');
  toast.classList.remove('dynamic-island-anim');
  void toast.offsetWidth;
  toast.classList.add('dynamic-island-anim');

  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
  }, 2800);
}

// Copy URL Link Handler
function copyLink(url) {
  navigator.clipboard.writeText(url).then(() => {
    showToast('✓ Tautan artikel berhasil disalin');
  }).catch(() => {
    fallbackCopyText(url);
    showToast('✓ Tautan artikel disalin');
  });
}

function fallbackCopyText(text) {
  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.style.top = "0";
  textArea.style.left = "0";
  textArea.style.position = "fixed";
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  try {
    document.execCommand('copy');
  } catch (err) {}
  document.body.removeChild(textArea);
}

// Switch View Mode (List vs Grid)
function setViewMode(mode, triggerRender = true) {
  if (triggerRender) playAppleSound('click');
  state.viewMode = mode;
  localStorage.setItem('pub_view_mode', mode);

  const btnList = document.getElementById('view-btn-list');
  const btnGrid = document.getElementById('view-btn-grid');

  if (btnList && btnGrid) {
    if (mode === 'list') {
      btnList.className = 'p-1.5 rounded-lg bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white shadow-apple-sm transition-all';
      btnGrid.className = 'p-1.5 rounded-lg text-[#6E6E73] dark:text-[#8E8E93] hover:text-[#1D1D1F] dark:hover:text-white transition-all';
    } else {
      btnGrid.className = 'p-1.5 rounded-lg bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-white shadow-apple-sm transition-all';
      btnList.className = 'p-1.5 rounded-lg text-[#6E6E73] dark:text-[#8E8E93] hover:text-[#1D1D1F] dark:hover:text-white transition-all';
    }
  }

  if (triggerRender) {
    renderPublications();
  }
}

// Reset All Filters
function resetFilters() {
  playAppleSound('click');
  state.activeType = 'all';
  state.activeIndex = 'all';
  state.activeYear = 'all';
  state.searchQuery = '';
  state.sortBy = 'date-desc';
  state.currentPage = 1;
  state.itemsPerPage = 5;
  updateItemsPerPageButtons();

  const searchInput = document.getElementById('search-input');
  if (searchInput) searchInput.value = '';

  const indexSelect = document.getElementById('filter-index');
  if (indexSelect) indexSelect.value = 'all';

  const yearSelect = document.getElementById('filter-year');
  if (yearSelect) yearSelect.value = 'all';

  const sortSelect = document.getElementById('filter-sort');
  if (sortSelect) sortSelect.value = 'date-desc';

  const defaultBtn = document.getElementById('segment-all');
  if (defaultBtn) updateSegmentedThumb(defaultBtn);

  applyFilters();
  showToast('Semua filter dikembalikan ke awal');
}

// Theme Management (Light / Dark)
function initTheme() {
  const saved = localStorage.getItem('pub_theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  if (saved === 'dark' || (!saved && prefersDark)) {
    document.documentElement.classList.add('dark');
    updateThemeIcon(true);
  } else {
    document.documentElement.classList.remove('dark');
    updateThemeIcon(false);
  }
}

function toggleTheme() {
  playAppleSound('click');
  const isDark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('pub_theme', isDark ? 'dark' : 'light');
  updateThemeIcon(isDark);
  showToast(isDark ? 'Mode Gelap Aktif' : 'Mode Terang Aktif');
}

function updateThemeIcon(isDark) {
  const btn = document.getElementById('theme-toggle-btn');
  if (!btn) return;
  btn.innerHTML = isDark 
    ? `<svg class="w-4 h-4 text-amber-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`
    : `<svg class="w-4 h-4 text-[#1D1D1F]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
}

// ==================== APPLE SIDEBAR IN-PAGE NAVIGATION & SCROLLSPY ====================
function setActiveNavLink(sectionId) {
  const navLinks = document.querySelectorAll('.sidebar-nav-item');
  navLinks.forEach((link) => {
    if (sectionId && link.getAttribute('data-section') === sectionId) {
      link.classList.add('active-sidebar-nav');
    } else {
      link.classList.remove('active-sidebar-nav');
    }
  });
}

let isManualNavScrolling = false;
let manualScrollTimeout = null;

function setupNavInteractions() {
  const navLinks = document.querySelectorAll('.sidebar-nav-item');
  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('data-section');
      if (!targetId) return; // Do not intercept links leading to other pages
      e.preventDefault();
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        playAppleSound('click');
        setActiveNavLink(targetId);
        isManualNavScrolling = true;
        clearTimeout(manualScrollTimeout);

        const header = document.querySelector('header');
        const headerOffset = (header ? header.offsetHeight : 64) + 16;
        const targetPosition = targetEl.getBoundingClientRect().top + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });

        manualScrollTimeout = setTimeout(() => {
          isManualNavScrolling = false;
        }, 800);

        if (window.history && window.history.pushState) {
          window.history.pushState(null, null, `#${targetId}`);
        }
      }
    });
  });
}

function updateNavScrollSpy() {
  if (isManualNavScrolling) return;

  const header = document.querySelector('header');
  const headerHeight = header ? header.offsetHeight : 64;
  const scrollY = window.scrollY;

  const sections = ['hero', 'metrics-section', 'distribution-section', 'publications-section'];
  let currentActive = null;

  for (const sectionId of sections) {
    const el = document.getElementById(sectionId);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    if (rect.top <= headerHeight + 180 && rect.bottom > headerHeight + 60) {
      currentActive = sectionId;
    }
  }

  if (!currentActive && scrollY < 200) {
    currentActive = 'hero';
  }

  // Jika scrolled ke bagian paling bawah halaman, sorot publications-section
  if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 150) {
    currentActive = 'publications-section';
  }

  setActiveNavLink(currentActive);
}

// Scroll Progress & Floating Return to Top Button & Nav ScrollSpy
function handleScroll() {
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  const progressPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

  const bar = document.getElementById('scroll-progress');
  if (bar) bar.style.width = `${progressPercent}%`;

  const backToTop = document.getElementById('back-to-top');
  if (backToTop) {
    if (scrollTop > 400) {
      backToTop.classList.remove('opacity-0', 'pointer-events-none');
      backToTop.classList.add('opacity-100');
    } else {
      backToTop.classList.add('opacity-0', 'pointer-events-none');
      backToTop.classList.remove('opacity-100');
    }
  }

  updateNavScrollSpy();
}

// Initialize App and Event Listeners
function initApp() {
  initTheme();
  setViewMode(state.viewMode, false);
  applyFilters();
  setupNavInteractions();
  updateNavScrollSpy();

  const initialSegmentBtn = document.getElementById('segment-all');
  if (initialSegmentBtn) {
    setTimeout(() => updateSegmentedThumb(initialSegmentBtn), 60);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

document.addEventListener('DOMContentLoaded', () => {

  const searchInput = document.getElementById('search-input');
  const searchClearBtn = document.getElementById('search-clear-btn');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      if (searchClearBtn) {
        if (state.searchQuery) {
          searchClearBtn.classList.remove('hidden');
        } else {
          searchClearBtn.classList.add('hidden');
        }
      }
      applyFilters();
    });

    if (searchClearBtn) {
      searchClearBtn.addEventListener('click', () => {
        searchInput.value = '';
        state.searchQuery = '';
        searchClearBtn.classList.add('hidden');
        applyFilters();
        searchInput.focus();
      });
    }
  }

  ['all', 'Jurnal', 'Conference'].forEach(type => {
    const btn = document.getElementById(`segment-${type}`);
    if (btn) {
      btn.addEventListener('click', () => {
        playAppleSound('click');
        state.activeType = type;
        updateSegmentedThumb(btn);
        applyFilters();
      });
    }
  });

  const indexSelect = document.getElementById('filter-index');
  if (indexSelect) {
    indexSelect.addEventListener('change', (e) => {
      playAppleSound('click');
      state.activeIndex = e.target.value;
      applyFilters();
    });
  }

  const yearSelect = document.getElementById('filter-year');
  if (yearSelect) {
    yearSelect.addEventListener('change', (e) => {
      playAppleSound('click');
      state.activeYear = e.target.value;
      applyFilters();
    });
  }

  const sortSelect = document.getElementById('filter-sort');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      playAppleSound('click');
      state.sortBy = e.target.value;
      applyFilters();
    });
  }

  window.addEventListener('scroll', handleScroll, { passive: true });

  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modal = document.getElementById('publication-modal');
  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closePublicationModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closePublicationModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
      closePublicationModal();
    }
    if ((e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key === 'k')) && document.activeElement !== searchInput) {
      e.preventDefault();
      searchInput?.focus();
    }
    if ((e.key === 'd' || e.key === 'D') && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
      toggleTheme();
    }
  });

  window.addEventListener('resize', () => {
    const currentBtn = document.getElementById(`segment-${state.activeType}`);
    if (currentBtn) updateSegmentedThumb(currentBtn);
  });
});
