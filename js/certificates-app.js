/**
 * Application Logic for Certificates & Certifications Page
 * Apple-Inspired Premium Editorial Minimalism & Fluid Interactions
 */

// Application State
const state = {
  certificates: CERTIFICATES_DATA,
  filteredCertificates: [...CERTIFICATES_DATA],
  activeType: 'all', // 'all' | 'internasional' | 'profesional' | 'kursus'
  activeProvider: 'all',
  activeCategory: 'all',
  activeFormat: 'all', // 'all' | 'pdf' | 'image'
  searchQuery: '',
  sortBy: 'priority', // 'priority' | 'title-asc' | 'provider-asc'
  viewMode: localStorage.getItem('cert_view_mode') || 'grid', // 'grid' | 'list'
  theme: localStorage.getItem('pub_theme') || 'system',
  currentPage: 1,
  itemsPerPage: 9,
  activeModalCert: null,
};

// Category Badges & Color Palette - Cupertino Monochrome Restraint
function getCategoryBadgeStyle(cat) {
  return 'bg-black/[0.04] dark:bg-white/[0.06] text-[#6E6E73] dark:text-[#A1A1A6] border-black/[0.05] dark:border-white/[0.08]';
}

function getTypeBadgeStyle(type) {
  if (type === 'Sertifikasi Internasional') {
    return 'bg-[#0071E3]/[0.08] dark:bg-[#2997FF]/[0.12] text-[#0071E3] dark:text-[#2997FF] border-[#0071E3]/20 dark:border-[#2997FF]/25 font-semibold';
  } else if (type === 'Sertifikasi Profesional') {
    return 'bg-black/[0.05] dark:bg-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F7] border-black/[0.08] dark:border-white/[0.1] font-medium';
  }
  return 'bg-black/[0.03] dark:bg-white/[0.05] text-[#86868B] dark:text-[#8E8E93] border-black/[0.04] dark:border-white/[0.06]';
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
  let list = [...state.certificates];

  // 1. Provider Filter
  if (state.activeProvider !== 'all') {
    list = list.filter(item => item.provider === state.activeProvider);
  }

  // 2. Category Filter
  if (state.activeCategory !== 'all') {
    list = list.filter(item => item.category === state.activeCategory);
  }

  // 3. Search Query Filter
  if (state.searchQuery.trim() !== '') {
    const q = state.searchQuery.toLowerCase().trim();
    list = list.filter(item => {
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchProvider = item.provider.toLowerCase().includes(q);
      const matchCategory = item.category.toLowerCase().includes(q);
      const matchFile = item.fileName.toLowerCase().includes(q);
      const matchId = item.credentialId ? item.credentialId.toLowerCase().includes(q) : false;
      return matchTitle || matchProvider || matchCategory || matchFile || matchId;
    });
  }

  // 4. Sorting
  if (state.sortBy === 'priority') {
    const typeWeights = {
      'Sertifikasi Internasional': 1,
      'Sertifikasi Profesional': 2,
      'Spesialisasi': 3,
      'Pelatihan & Kursus': 4,
    };
    list.sort((a, b) => (typeWeights[a.type] || 99) - (typeWeights[b.type] || 99) || a.title.localeCompare(b.title));
  } else if (state.sortBy === 'title-asc') {
    list.sort((a, b) => a.title.localeCompare(b.title));
  } else if (state.sortBy === 'provider-asc') {
    list.sort((a, b) => a.provider.localeCompare(b.provider) || a.title.localeCompare(b.title));
  }

  state.filteredCertificates = list;
  state.currentPage = 1;
  renderCertificates();
}

// Render Certificates
function renderCertificates() {
  const container = document.getElementById('certificates-container');
  const emptyState = document.getElementById('empty-state');
  const paginationContainer = document.getElementById('pagination-container');

  if (!container) return;

  const total = state.filteredCertificates.length;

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
  let pageItems = state.filteredCertificates;
  let totalPages = 1;

  if (state.itemsPerPage !== 'all') {
    totalPages = Math.ceil(total / state.itemsPerPage);
    if (state.currentPage > totalPages) state.currentPage = totalPages;
    if (state.currentPage < 1) state.currentPage = 1;

    const startIdx = (state.currentPage - 1) * state.itemsPerPage;
    const endIdx = startIdx + state.itemsPerPage;
    pageItems = state.filteredCertificates.slice(startIdx, endIdx);
  }

  if (state.viewMode === 'grid') {
    container.className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6';
    container.innerHTML = pageItems.map((cert) => renderGridCard(cert)).join('');
  } else {
    container.className = 'space-y-6';
    container.innerHTML = pageItems.map((cert) => renderListCard(cert)).join('');
  }

  // Render pagination bar
  renderPagination(totalPages);

  // Update Result Count Ribbon
  updateResultCount();

  // Scroll reveal observer
  observeCertificateCards();
  if (typeof initPdfThumbnails === "function") initPdfThumbnails();
}

// Render Grid Card (Apple Human Interface Guidelines Standard)
function renderGridCard(cert) {
  const q = state.searchQuery;
  const highlightedTitle = highlightMatch(cert.title, q);
  const highlightedProvider = highlightMatch(cert.provider, q);
  const categoryBadge = getCategoryBadgeStyle(cert.category);
  const typeBadge = getTypeBadgeStyle(cert.type);

  // Safe encoded URLs
  const fileUrl = encodeURI(cert.filePath);
  const thumbUrl = cert.thumbnailPath ? encodeURI(cert.thumbnailPath) : fileUrl;

  return `
    <article class="cert-card reveal-item bg-white dark:bg-[#1C1C1E] rounded-[24px] sm:rounded-[28px] p-4 sm:p-5 border border-black/[0.06] dark:border-white/[0.08] apple-card-surface flex flex-col justify-between group shadow-apple-sm transition-all duration-300" id="cert-${cert.id}">
      <div>
        
        <!-- Apple Certificate Framed Viewport (16:10 Landscape Ratio) -->
        <div class="relative w-full aspect-[16/10] rounded-[18px] overflow-hidden bg-[#F5F5F7] dark:bg-[#141416] ring-1 ring-inset ring-black/[0.05] dark:ring-white/[0.08] mb-3.5 flex items-center justify-center cursor-pointer group/thumb shadow-[inset_0_1px_3px_rgba(0,0,0,0.06)]" onclick="openCertificateModal(${cert.id})">
          <img 
            src="${thumbUrl}" 
            alt="${cert.title}" 
            class="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/thumb:scale-[1.03]" 
            loading="lazy" 
          />
          
          <!-- Quick Look Frosted Glass Hover Overlay -->
          <div class="absolute inset-0 bg-black/40 opacity-0 group-hover/thumb:opacity-100 transition-opacity duration-200 flex items-center justify-center backdrop-blur-[2px]">
            <span class="text-white text-xs font-semibold flex items-center gap-1.5 backdrop-blur-xl bg-black/60 px-3.5 py-1.5 rounded-full border border-white/20 shadow-apple-sm transform translate-y-1 group-hover/thumb:translate-y-0 transition-transform duration-200">
              <svg class="w-3.5 h-3.5 text-[#2997FF]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                <line x1="11" y1="8" x2="11" y2="14"/>
                <line x1="8" y1="11" x2="14" y2="11"/>
              </svg>
              <span>Quick Look</span>
            </span>
          </div>

          <!-- Format Tag -->
          <span class="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/55 text-white/90 text-[10px] font-mono uppercase tracking-wider backdrop-blur-md border border-white/10 opacity-0 group-hover/thumb:opacity-100 transition-opacity duration-200">
            ${cert.fileType}
          </span>
        </div>

        <!-- Badges Row -->
        <div class="flex items-center justify-between gap-2 mb-2.5">
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${categoryBadge}">
            ${cert.category}
          </span>
          <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] border ${typeBadge}">
            ${cert.type === 'Sertifikasi Internasional' ? 'Internasional' : (cert.type === 'Sertifikasi Profesional' ? 'Profesional' : 'Kursus')}
          </span>
        </div>

        <!-- Title -->
        <h3 class="text-[15px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tracking-tight leading-snug mb-2 group-hover:text-[#0071E3] dark:group-hover:text-[#2997FF] transition-colors line-clamp-2 cursor-pointer" onclick="openCertificateModal(${cert.id})">
          ${highlightedTitle}
        </h3>

        <!-- Provider / Issuer with Verified Micro-dot -->
        <div class="flex items-center gap-1.5 text-xs text-[#6E6E73] dark:text-[#8E8E93] mb-2 truncate">
          <span class="w-1.5 h-1.5 rounded-full bg-[#34C759] flex-shrink-0" title="Terverifikasi"></span>
          <span class="font-medium text-[#1D1D1F] dark:text-[#E5E5E7] truncate">${highlightedProvider}</span>
          ${cert.credentialId ? `
            <span class="text-black/20 dark:text-white/20">•</span>
            <span class="font-mono text-[11px] text-[#86868B] dark:text-[#8E8E93] truncate">ID: ${cert.credentialId}</span>
          ` : ''}
        </div>

      </div>

      <!-- Actions Bar -->
      <div class="pt-3 border-t border-black/[0.04] dark:border-white/[0.06] flex items-center justify-between gap-2 mt-auto">
        <button 
          onclick="openCertificateModal(${cert.id})" 
          class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#0071E3] hover:bg-[#0077ED] text-white transition-all shadow-apple-sm active:scale-[0.97]">
          <span>Pratinjau</span>
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
        </button>

        <a 
          href="${fileUrl}" 
          target="_blank" 
          rel="noopener noreferrer" 
          onclick="playAppleSound('click')"
          class="p-2 rounded-full text-[#86868B] dark:text-[#8E8E93] hover:text-[#0071E3] dark:hover:text-[#2997FF] hover:bg-black/[0.04] dark:hover:bg-white/[0.08] transition-all"
          title="Buka Dokumen Asli">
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

// Render List Card
function renderListCard(cert) {
  const q = state.searchQuery;
  const highlightedTitle = highlightMatch(cert.title, q);
  const highlightedProvider = highlightMatch(cert.provider, q);
  const categoryBadge = getCategoryBadgeStyle(cert.category);
  const typeBadge = getTypeBadgeStyle(cert.type);
  const fileUrl = encodeURI(cert.filePath);
  const thumbUrl = cert.thumbnailPath ? encodeURI(cert.thumbnailPath) : fileUrl;

  return `
    <article class="cert-card reveal-item bg-white dark:bg-[#1C1C1E] rounded-[24px] sm:rounded-[28px] p-4 sm:p-5 border border-black/[0.06] dark:border-white/[0.08] apple-card-surface flex flex-col sm:flex-row sm:items-center justify-between gap-4 group shadow-apple-sm transition-all duration-300" id="cert-${cert.id}">
      <div class="flex items-start sm:items-center gap-4 flex-grow min-w-0">
        <!-- Visual Thumbnail Preview Frame (16:10) -->
        <div class="w-24 sm:w-32 aspect-[16/10] rounded-[14px] overflow-hidden bg-[#F5F5F7] dark:bg-[#141416] ring-1 ring-inset ring-black/[0.05] dark:ring-white/[0.08] flex-shrink-0 cursor-pointer relative group/thumb shadow-inner" onclick="openCertificateModal(${cert.id})">
          <img src="${thumbUrl}" alt="${cert.title}" class="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/thumb:scale-[1.05]" loading="lazy" />
          <div class="absolute inset-0 bg-black/35 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex items-center justify-center">
            <svg class="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </div>
        </div>

        <div class="flex-grow min-w-0">
          <!-- Badges -->
          <div class="flex flex-wrap items-center gap-2 mb-1.5">
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${categoryBadge}">
              ${cert.category}
            </span>
            <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] border ${typeBadge}">
              ${cert.type === 'Sertifikasi Internasional' ? 'Internasional' : (cert.type === 'Sertifikasi Profesional' ? 'Profesional' : 'Kursus')}
            </span>
            <span class="text-[10px] text-[#86868B] dark:text-[#8E8E93] font-mono uppercase">
              ${cert.fileType}
            </span>
          </div>

          <!-- Title -->
          <h3 class="text-sm sm:text-base font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] tracking-tight leading-snug mb-1 group-hover:text-[#0071E3] dark:group-hover:text-[#2997FF] transition-colors cursor-pointer truncate" onclick="openCertificateModal(${cert.id})">
            ${highlightedTitle}
          </h3>

          <!-- Provider & ID -->
          <div class="flex flex-wrap items-center gap-2 text-xs text-[#6E6E73] dark:text-[#8E8E93]">
            <span class="w-1.5 h-1.5 rounded-full bg-[#34C759]"></span>
            <span class="font-medium text-[#1D1D1F] dark:text-white">${highlightedProvider}</span>
            <span class="text-black/20 dark:text-white/20">•</span>
            <span class="font-mono text-[11px] truncate max-w-[200px] sm:max-w-xs">${cert.fileName}</span>
            ${cert.credentialId ? `<span class="text-black/20 dark:text-white/20">•</span><span class="font-mono text-[11px]">ID: ${cert.credentialId}</span>` : ''}
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="flex items-center gap-2 flex-shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-black/[0.04] dark:border-white/[0.06] justify-end">
        <button 
          onclick="openCertificateModal(${cert.id})" 
          class="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold bg-[#0071E3] hover:bg-[#0077ED] text-white transition-all shadow-apple-sm active:scale-[0.97]">
          <span>Pratinjau</span>
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
        </button>

        <a 
          href="${fileUrl}" 
          target="_blank" 
          rel="noopener noreferrer" 
          onclick="playAppleSound('click')"
          class="p-2 rounded-full text-[#86868B] dark:text-[#8E8E93] hover:text-[#1D1D1F] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.08] transition-all"
          title="Buka File Langsung">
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

// Open Certificate Modal Preview Viewer (macOS Quick Look Experience)
function openCertificateModal(certId) {
  playAppleSound('click');
  const cert = state.certificates.find(c => c.id === certId);
  if (!cert) return;

  state.activeModalCert = cert;
  const modal = document.getElementById('certificate-modal');
  const viewerWrap = document.getElementById('modal-viewer-wrap');

  document.getElementById('modal-title').textContent = cert.title;
  document.getElementById('modal-provider').textContent = cert.provider;
  document.getElementById('modal-category').textContent = cert.category;
  document.getElementById('modal-category').className = `inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${getCategoryBadgeStyle(cert.category)}`;
  const modalTypeEl = document.getElementById('modal-type');
  if (modalTypeEl) modalTypeEl.textContent = cert.type;
  document.getElementById('modal-id-info').textContent = cert.credentialId 
    ? `ID Kredensial: ${cert.credentialId} • Berkas: ${cert.fileName}`
    : `Berkas: ${cert.fileName}`;

  const directBtn = document.getElementById('modal-open-direct-btn');
  const fileUrl = encodeURI(cert.filePath);
  if (directBtn) directBtn.href = fileUrl;

  // Render Visual Quick Look on Dark Velvet Acrylic Canvas
  if (cert.fileType === 'image') {
    viewerWrap.innerHTML = `
      <div class="w-full h-full p-4 sm:p-8 flex items-center justify-center overflow-auto bg-[#0F0F11]">
        <img 
          src="${fileUrl}" 
          alt="${cert.title}" 
          class="max-w-full max-h-full object-contain rounded-[14px] sm:rounded-[18px] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] ring-1 ring-white/10" 
        />
      </div>
    `;
  } else if (cert.fileType === 'pdf') {
    const thumbUrl = cert.thumbnailPath ? encodeURI(cert.thumbnailPath) : fileUrl;
    viewerWrap.innerHTML = `
      <div class="w-full h-full flex flex-col bg-[#0F0F11]">
        <!-- macOS Quick Look Segmented Bar -->
        <div class="px-5 py-2.5 bg-black/40 border-b border-white/[0.08] flex items-center justify-between gap-3 flex-shrink-0 backdrop-blur-md">
          <div class="flex items-center p-0.5 rounded-full bg-white/[0.08] border border-white/[0.08] text-xs">
            <button 
              id="modal-tab-image" 
              onclick="switchModalView('image')" 
              class="px-3.5 py-1 rounded-full font-semibold bg-white/20 text-white shadow-sm transition-all flex items-center gap-1.5 active:scale-95">
              <svg class="w-3.5 h-3.5 text-[#2997FF]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              <span>Pratinjau Gambar</span>
            </button>
            <button 
              id="modal-tab-pdf" 
              onclick="switchModalView('pdf')" 
              class="px-3.5 py-1 rounded-full font-medium text-white/60 hover:text-white hover:bg-white/10 transition-all flex items-center gap-1.5 active:scale-95">
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              <span>Dokumen PDF Penuh</span>
            </button>
          </div>
          <span class="text-[11px] text-white/40 hidden sm:inline font-mono">
            Resolusi Tinggi • Dokumen Resmi
          </span>
        </div>

        <!-- View Containers -->
        <div id="modal-image-view" class="w-full flex-grow p-4 sm:p-8 flex items-center justify-center overflow-auto bg-[#0F0F11]">
          <img 
            src="${thumbUrl}" 
            alt="${cert.title}" 
            class="max-w-full max-h-full object-contain rounded-[14px] sm:rounded-[18px] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] ring-1 ring-white/10" 
          />
        </div>

        <div id="modal-pdf-view" class="w-full flex-grow hidden bg-white">
          <iframe src="${fileUrl}#toolbar=1&navpanes=0" class="w-full h-full border-none" title="${cert.title}"></iframe>
        </div>
      </div>
    `;
  } else {
    // Plain text manifest
    fetch(fileUrl)
      .then(res => res.text())
      .then(text => {
        viewerWrap.innerHTML = `
          <div class="w-full h-full p-6 font-mono text-xs overflow-auto text-[#1D1D1F] dark:text-white whitespace-pre-wrap leading-relaxed bg-[#FBFBFD] dark:bg-[#1E1E20]">
            ${text}
          </div>
        `;
      })
      .catch(() => {
        viewerWrap.innerHTML = `<div class="p-6 text-xs text-[#86868B]">Tidak dapat memuat teks dokumen</div>`;
      });
  }

  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function switchModalView(mode) {
  playAppleSound('click');
  const imgView = document.getElementById('modal-image-view');
  const pdfView = document.getElementById('modal-pdf-view');
  const tabImg = document.getElementById('modal-tab-image');
  const tabPdf = document.getElementById('modal-tab-pdf');

  if (mode === 'image') {
    imgView?.classList.remove('hidden');
    pdfView?.classList.add('hidden');
    tabImg?.classList.add('bg-white/20', 'text-white', 'font-semibold', 'shadow-sm');
    tabImg?.classList.remove('text-white/60', 'font-medium', 'hover:bg-white/10');
    tabPdf?.classList.remove('bg-white/20', 'text-white', 'font-semibold', 'shadow-sm');
    tabPdf?.classList.add('text-white/60', 'font-medium', 'hover:bg-white/10');
  } else {
    imgView?.classList.add('hidden');
    pdfView?.classList.remove('hidden');
    tabPdf?.classList.add('bg-white/20', 'text-white', 'font-semibold', 'shadow-sm');
    tabPdf?.classList.remove('text-white/60', 'font-medium', 'hover:bg-white/10');
    tabImg?.classList.remove('bg-white/20', 'text-white', 'font-semibold', 'shadow-sm');
    tabImg?.classList.add('text-white/60', 'font-medium', 'hover:bg-white/10');
  }
}

function closeCertificateModal() {
  playAppleSound('click');
  const modal = document.getElementById('certificate-modal');
  const viewerWrap = document.getElementById('modal-viewer-wrap');
  if (modal) {
    modal.classList.add('hidden');
    document.body.style.overflow = '';
  }
  if (viewerWrap) {
    viewerWrap.innerHTML = '';
  }
  state.activeModalCert = null;
}

// Pagination Logic
function renderPagination(totalPages) {
  const paginationControls = document.getElementById('pagination-controls');
  const paginationInfo = document.getElementById('pagination-info');

  if (!paginationControls || !paginationInfo) return;

  const total = state.filteredCertificates.length;

  if (state.itemsPerPage === 'all' || totalPages <= 1) {
    paginationInfo.textContent = `Menampilkan seluruh ${total} sertifikat & kredensial`;
    paginationControls.innerHTML = '';
    return;
  }

  const startIdx = (state.currentPage - 1) * state.itemsPerPage + 1;
  const endIdx = Math.min(startIdx + state.itemsPerPage - 1, total);
  paginationInfo.textContent = `Halaman ${state.currentPage} dari ${totalPages} (${startIdx}–${endIdx} dari ${total} kredensial)`;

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

  // Dynamic window of numbered buttons (max 5 visible numbers with ellipses)
  let startPage = Math.max(1, state.currentPage - 2);
  let endPage = Math.min(totalPages, startPage + 4);
  if (endPage - startPage < 4) {
    startPage = Math.max(1, endPage - 4);
  }

  if (startPage > 1) {
    buttonsHtml += `
      <button onclick="goToPage(1)" class="w-8 h-8 rounded-full text-xs font-medium text-[#6E6E73] dark:text-[#8E8E93] hover:text-[#1D1D1F] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.08] flex items-center justify-center transition-all active:scale-95">1</button>
    `;
    if (startPage > 2) {
      buttonsHtml += `<span class="w-6 text-center text-xs text-[#86868B]">...</span>`;
    }
  }

  for (let i = startPage; i <= endPage; i++) {
    const isActive = i === state.currentPage;
    if (isActive) {
      buttonsHtml += `
        <button class="w-8 h-8 rounded-full text-xs font-bold bg-[#0071E3] text-white shadow-sm flex items-center justify-center transition-all cursor-default">
          ${i}
        </button>
      `;
    } else {
      buttonsHtml += `
        <button onclick="goToPage(${i})" class="w-8 h-8 rounded-full text-xs font-medium text-[#6E6E73] dark:text-[#8E8E93] hover:text-[#1D1D1F] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.08] flex items-center justify-center transition-all active:scale-95">
          ${i}
        </button>
      `;
    }
  }

  if (endPage < totalPages) {
    if (endPage < totalPages - 1) {
      buttonsHtml += `<span class="w-6 text-center text-xs text-[#86868B]">...</span>`;
    }
    buttonsHtml += `
      <button onclick="goToPage(${totalPages})" class="w-8 h-8 rounded-full text-xs font-medium text-[#6E6E73] dark:text-[#8E8E93] hover:text-[#1D1D1F] dark:hover:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.08] flex items-center justify-center transition-all active:scale-95">${totalPages}</button>
    `;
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

// In-place pagination (without auto-scrolling away)
function goToPage(page) {
  playAppleSound('click');
  state.currentPage = page;
  renderCertificates();
}

function setItemsPerPage(count) {
  playAppleSound('click');
  state.itemsPerPage = count;
  state.currentPage = 1;
  updateItemsPerPageButtons();
  renderCertificates();
}

function updateItemsPerPageButtons() {
  ['9', '18', 'all'].forEach(val => {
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

function updateResultCount() {
  const countEl = document.getElementById('results-count');
  if (countEl) {
    const total = state.filteredCertificates.length;
    if (total === 0) {
      countEl.textContent = 'Tidak ditemukan sertifikat yang cocok';
      return;
    }
    if (state.itemsPerPage === 'all') {
      countEl.textContent = `Menampilkan seluruh ${total} dari 267 sertifikat & kredensial`;
    } else {
      const startIdx = (state.currentPage - 1) * state.itemsPerPage + 1;
      const endIdx = Math.min(startIdx + state.itemsPerPage - 1, total);
      countEl.textContent = `Menampilkan ${startIdx}–${endIdx} dari ${total} sertifikat & kredensial`;
    }
  }
}

// Filter directly by category pill
function filterByCategoryDirect(catName) {
  playAppleSound('click');
  const catSelect = document.getElementById('filter-category');
  if (catSelect) {
    catSelect.value = catName;
    state.activeCategory = catName;
    applyFilters();
    showToast(`Menampilkan kategori: ${catName}`);

    const section = document.getElementById('certificates-section');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  }
}

// Reset All Filters
function resetFilters() {
  playAppleSound('click');
  state.activeProvider = 'all';
  state.activeCategory = 'all';
  state.searchQuery = '';
  state.sortBy = 'priority';
  state.currentPage = 1;
  state.itemsPerPage = 9;

  const searchInput = document.getElementById('search-input');
  if (searchInput) searchInput.value = '';

  const provSelect = document.getElementById('filter-provider');
  if (provSelect) provSelect.value = 'all';

  const catSelect = document.getElementById('filter-category');
  if (catSelect) catSelect.value = 'all';

  const sortSelect = document.getElementById('filter-sort');
  if (sortSelect) sortSelect.value = 'priority';

  updateItemsPerPageButtons();
  applyFilters();
  showToast('Semua filter sertifikat dikembalikan ke awal');
}

// View Mode (Grid vs List)
function setViewMode(mode, triggerRender = true) {
  if (triggerRender) playAppleSound('click');
  state.viewMode = mode;
  localStorage.setItem('cert_view_mode', mode);

  const btnGrid = document.getElementById('view-btn-grid');
  const btnList = document.getElementById('view-btn-list');

  if (btnGrid && btnList) {
    if (mode === 'grid') {
      btnGrid.className = 'p-2 rounded-full bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-white shadow-apple-sm transition-all';
      btnList.className = 'p-2 rounded-full text-[#6E6E73] dark:text-[#8E8E93] hover:text-[#1D1D1F] dark:hover:text-white transition-all';
    } else {
      btnList.className = 'p-2 rounded-full bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-white shadow-apple-sm transition-all';
      btnGrid.className = 'p-2 rounded-full text-[#6E6E73] dark:text-[#8E8E93] hover:text-[#1D1D1F] dark:hover:text-white transition-all';
    }
  }

  if (triggerRender) {
    renderCertificates();
  }
}

// Theme Management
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

// Dynamic Island Toast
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

// Scroll-Triggered Reveal Observer
let cardObserver = null;
let revealStaggerCounter = 0;
let resetStaggerTimer = null;

function observeCertificateCards() {
  if (cardObserver) {
    cardObserver.disconnect();
  }

  const cards = document.querySelectorAll('.cert-card.reveal-item');
  if (!cards.length) return;

  if (!('IntersectionObserver' in window)) {
    cards.forEach(card => card.classList.add('is-revealed'));
    return;
  }

  cardObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const card = entry.target;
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

// Apple Sidebar In-Page Navigation & ScrollSpy
function setActiveNavLink(sectionId) {
  const navLinks = document.querySelectorAll('.sidebar-nav-item');
  navLinks.forEach((link) => {
    const linkTarget = link.getAttribute('data-section');
    if (!linkTarget) return;
    if (sectionId && linkTarget === sectionId) {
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
      if (!targetId) return; // Allow normal link navigation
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

  const sections = ['hero', 'metrics-section', 'categories-section', 'certificates-section'];
  let currentActive = null;

  for (const id of sections) {
    const el = document.getElementById(id);
    if (el) {
      const rect = el.getBoundingClientRect();
      if (rect.top <= headerHeight + 180 && rect.bottom >= headerHeight + 60) {
        currentActive = id;
      }
    }
  }

  if (!currentActive && scrollY < 200) {
    currentActive = 'hero';
  }

  if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 150) {
    currentActive = 'certificates-section';
  }

  setActiveNavLink(currentActive);
}

// Scroll Progress & Return to Top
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

function populateFilterDropdowns() {
  const provSelect = document.getElementById('filter-provider');
  const catSelect = document.getElementById('filter-category');

  if (provSelect) {
    const providers = Array.from(new Set(state.certificates.map(c => c.provider))).sort();
    let opts = `<option value="all">Semua Lembaga (${providers.length} Lembaga)</option>`;
    providers.forEach(p => {
      const count = state.certificates.filter(c => c.provider === p).length;
      opts += `<option value="${p}">${p} (${count})</option>`;
    });
    provSelect.innerHTML = opts;
    provSelect.value = state.activeProvider;
  }

  if (catSelect) {
    const categories = Array.from(new Set(state.certificates.map(c => c.category))).sort();
    let opts = `<option value="all">Semua Domain (${categories.length} Bidang)</option>`;
    categories.forEach(cat => {
      const count = state.certificates.filter(c => c.category === cat).length;
      opts += `<option value="${cat}">${cat} (${count})</option>`;
    });
    catSelect.innerHTML = opts;
    catSelect.value = state.activeCategory;
  }
}

function filterByCategoryDirect(cat) {
  playAppleSound('click');
  state.activeCategory = cat;
  const catSelect = document.getElementById('filter-category');
  if (catSelect) catSelect.value = cat;

  applyFilters();

  const section = document.getElementById('certificates-section');
  if (section) {
    const header = document.querySelector('header');
    const headerOffset = (header ? header.offsetHeight : 64) + 16;
    const targetPosition = section.getBoundingClientRect().top + window.pageYOffset - headerOffset;
    window.scrollTo({
      top: targetPosition,
      behavior: 'smooth'
    });
  }
}

// Initialize App
function initApp() {
  initTheme();
  populateFilterDropdowns();
  setViewMode(state.viewMode, false);
  applyFilters();
  setupNavInteractions();
  updateNavScrollSpy();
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

  // Select Filters
  const provSelect = document.getElementById('filter-provider');
  if (provSelect) {
    provSelect.addEventListener('change', (e) => {
      playAppleSound('click');
      state.activeProvider = e.target.value;
      applyFilters();
    });
  }

  const catSelect = document.getElementById('filter-category');
  if (catSelect) {
    catSelect.addEventListener('change', (e) => {
      playAppleSound('click');
      state.activeCategory = e.target.value;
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

  const modal = document.getElementById('certificate-modal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeCertificateModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
      closeCertificateModal();
    }
    if ((e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key === 'k')) && document.activeElement !== searchInput) {
      e.preventDefault();
      searchInput?.focus();
    }
    if ((e.key === 'd' || e.key === 'D') && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
      toggleTheme();
    }
  });
});

// ==================== LAZY PDF.JS CANVAS THUMBNAIL RENDERER ====================
let _pelPdfObserver = null;
function initPdfThumbnails() {
  if (typeof pdfjsLib === 'undefined') return;
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  if (_pelPdfObserver) _pelPdfObserver.disconnect();
  const canvases = document.querySelectorAll('canvas[data-pdf-url]');
  if (!canvases.length) return;
  _pelPdfObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const canvas = entry.target;
      const url = canvas.getAttribute('data-pdf-url');
      obs.unobserve(canvas);
      (async () => {
        try {
          const pdf = await pdfjsLib.getDocument(encodeURI(url)).promise;
          const page = await pdf.getPage(1);
          const viewport = page.getViewport({ scale: 0.75 });
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
          canvas.classList.add('opacity-100');
        } catch (e) {}
      })();
    });
  }, { rootMargin: '120px 0px' });
  canvases.forEach(c => _pelPdfObserver.observe(c));
}
