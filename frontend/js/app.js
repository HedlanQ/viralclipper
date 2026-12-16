/**
 * ViralClipper - Frontend Application (UI/UX Pro Max Cinema Studio Edition)
 * AI-Powered Viral Clip Generator & Dead-Air Remover
 */

// Determine backend URL automatically
const API_BASE = (window.location.origin.startsWith('http') && !window.location.origin.includes(':3000') && !window.location.origin.includes(':5500'))
    ? window.location.origin
    : 'http://localhost:8000';

// ─── SVG Icon Templates (Lucide / Heroicons 24x24) ───────────────────────────

const ICONS = {
    bolt: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`,
    spinner: `<svg class="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></svg>`,
    mic: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>`,
    cpu: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect><rect x="9" y="9" width="6" height="6"></rect><line x1="9" y1="1" x2="9" y2="4"></line><line x1="15" y1="1" x2="15" y2="4"></line><line x1="9" y1="20" x2="9" y2="23"></line><line x1="15" y1="20" x2="15" y2="23"></line><line x1="20" y1="9" x2="23" y2="9"></line><line x1="20" y1="14" x2="23" y2="14"></line><line x1="1" y1="9" x2="4" y2="9"></line><line x1="1" y1="14" x2="4" y2="14"></line></svg>`,
    scissors: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="3"></circle><circle cx="6" cy="18" r="3"></circle><line x1="20" y1="4" x2="8.12" y2="15.88"></line><line x1="14.47" y1="14.48" x2="20" y2="20"></line><line x1="8.12" y1="8.12" x2="12" y2="12"></line></svg>`,
    check: `<svg class="w-3.5 h-3.5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
    copy: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`,
    fileVideo: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><polygon points="10 11 16 14 10 17 10 11"></polygon></svg>`,
    fileText: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>`,
    clock: `<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
    inbox: `<svg class="w-8 h-8 text-slate-500 mx-auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"></polyline><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"></path></svg>`,
    checkCircle: `<svg class="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`,
    alertCircle: `<svg class="w-4 h-4 text-rose-400 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`,
};

// ─── State ───────────────────────────────────────────────────────────────────

let currentState = 'upload';
let currentMainView = 'landing'; // 'landing' or 'studio'
let activeInputTab = 'upload'; // 'upload' or 'youtube'
let currentJobId = null;
let selectedFile = null;
let currentVideoLabel = '';
let pollInterval = null;
const HISTORY_STORAGE_KEY = 'viralclipper_history_v1';
const AUTH_TOKEN_KEY = 'viralclipper_auth_token_v1';

const authState = {
    token: localStorage.getItem(AUTH_TOKEN_KEY) || '',
    loggedIn: false,
    username: '',
    role: '',
    credits: 0,
    usedCredits: 0,
};

// Settings loaded from localStorage
const settings = {
    apiKey: localStorage.getItem('viralclipper_gemini_key') || '',
    groqKey: localStorage.getItem('viralclipper_groq_key') || '',
    duration: localStorage.getItem('viralclipper_duration_v3') || '20-40',
    maxClips: localStorage.getItem('viralclipper_max_clips') || 'auto',
    removeDeadAir: localStorage.getItem('viralclipper_dead_air') !== 'false',
};

// Loading messages
const loadingMessages = [
    "Analyzing your content for viral gold...",
    "Transcribing spoken words with Whisper AI...",
    "Detecting dead air pauses & silent moments...",
    "Finding the moments that stop users scrolling...",
    "Identifying emotional hooks & surprising takes...",
    "Excising dead air and splicing clips...",
    "Ranking outputs by viral potential...",
];
let messageIndex = 0;
let messageInterval = null;

// ─── DOM Elements ────────────────────────────────────────────────────────────

const stateUpload = document.getElementById('state-upload');
const stateProcessing = document.getElementById('state-processing');
const stateResults = document.getElementById('state-results');
const stateError = document.getElementById('state-error');

// Input tabs
const tabUpload = document.getElementById('tab-upload');
const tabYoutube = document.getElementById('tab-youtube');
const youtubeInputZone = document.getElementById('youtube-input-zone');
const inputYoutubeUrl = document.getElementById('input-youtube-url');
const btnPasteYt = document.getElementById('btn-paste-yt');

// Drop zone elements
const dropZone = document.getElementById('drop-zone');
const dropZoneContent = document.getElementById('drop-zone-content');
const filePreview = document.getElementById('file-preview');
const fileInput = document.getElementById('file-input');
const fileName = document.getElementById('file-name');
const fileSize = document.getElementById('file-size');
const btnChangeFile = document.getElementById('btn-change-file');
const btnGenerate = document.getElementById('btn-generate');
const uploadProgress = document.getElementById('upload-progress');
const uploadProgressBar = document.getElementById('upload-progress-bar');
const uploadProgressText = document.getElementById('upload-progress-text');

// Processing elements
const progressCircle = document.getElementById('progress-circle');
const progressPercent = document.getElementById('progress-percent');
const processingStep = document.getElementById('processing-step');
const stepIcon = document.getElementById('step-icon');
const stepText = document.getElementById('step-text');
const processingMessage = document.getElementById('processing-message');

// Results elements
const resultsSummary = document.getElementById('results-summary');
const clipsGrid = document.getElementById('clips-grid');
const btnNewVideo = document.getElementById('btn-new-video');
const btnCopyTranscript = document.getElementById('btn-copy-transcript');
const btnCopyTranscriptText = document.getElementById('btn-copy-transcript-text');
const checkSelectAll = document.getElementById('check-select-all');
const selectedClipsCount = document.getElementById('selected-clips-count');
const btnDownloadSelected = document.getElementById('btn-download-selected');

let currentResultsData = null;
const selectedClipsSet = new Set();

// Error elements
const errorMessage = document.getElementById('error-message');
const btnRetry = document.getElementById('btn-retry');
const btnErrorReset = document.getElementById('btn-error-reset');

// Settings Elements (Modal + Inline Quick Studio Controls)
const btnOpenSettings = document.getElementById('btn-open-settings');
const btnCloseSettings = document.getElementById('btn-close-settings');
const settingsModal = document.getElementById('settings-modal');
const inputGroqKey = document.getElementById('input-groq-key');
const inputApiKey = document.getElementById('input-api-key');
const btnToggleKeyVis = document.getElementById('btn-toggle-key-vis');
const selectDuration = document.getElementById('select-duration');
const checkDeadAir = document.getElementById('check-dead-air');
const quickSelectDuration = document.getElementById('quick-select-duration');
const quickSelectMaxClips = document.getElementById('quick-select-max-clips');
const quickCheckDeadAir = document.getElementById('quick-check-dead-air');
const btnSaveSettings = document.getElementById('btn-save-settings');

// History Elements
const btnOpenHistory = document.getElementById('btn-open-history');
const btnOpenLatestClips = document.getElementById('btn-open-latest-clips');
const btnCloseHistory = document.getElementById('btn-close-history');
const btnClearHistory = document.getElementById('btn-clear-history');
const historyModal = document.getElementById('history-modal');
const historyList = document.getElementById('history-list');
const historyCountBadge = document.getElementById('history-count-badge');

// Viral Captions Studio Modal Elements
const captionsModal = document.getElementById('captions-modal');
const captionsModalSubtitle = document.getElementById('captions-modal-subtitle');
const btnCloseCaptions = document.getElementById('btn-close-captions');
const captionBestPickText = document.getElementById('caption-best-pick-text');
const btnCopyBestPick = document.getElementById('btn-copy-best-pick');
const captionsLoadingIndicator = document.getElementById('captions-loading-indicator');
const captionFeedbackPills = document.getElementById('caption-feedback-pills');
const inputCaptionFeedback = document.getElementById('input-caption-feedback');
const btnSubmitCaptionFeedback = document.getElementById('btn-submit-caption-feedback');
const captionsOptionsList = document.getElementById('captions-options-list');
const btnCopyAllCaptions = document.getElementById('btn-copy-all-captions');

let activeCaptionContext = null;

// Badges
const aiEngineText = document.getElementById('ai-engine-text');
const previewDuration = document.getElementById('preview-duration');
const previewDeadair = document.getElementById('preview-deadair');
const previewEngine = document.getElementById('preview-engine');

// Landing Page, Auth & Credit Elements
const landingPageView = document.getElementById('landing-page-view');
const studioMainView = document.getElementById('studio-main-view');
const landingNavLinks = document.getElementById('landing-nav-links');
const studioNavTools = document.getElementById('studio-nav-tools');
const previewModeBanner = document.getElementById('preview-mode-banner');
const brandHomeLink = document.getElementById('brand-home-link');
const btnSwitchView = document.getElementById('btn-switch-view');
const switchViewLabel = document.getElementById('switch-view-label');
const creditBadgeWrapper = document.getElementById('credit-badge-wrapper');
const creditCountText = document.getElementById('credit-count-text');
const btnRefillCredits = document.getElementById('btn-refill-credits');
const btnOpenLogin = document.getElementById('btn-open-login');
const btnLogout = document.getElementById('btn-logout');
const profileMenuWrapper = document.getElementById('profile-menu-wrapper');
const btnProfileMenu = document.getElementById('btn-profile-menu');
const profileDropdown = document.getElementById('profile-dropdown');
const btnHeroLogin = document.getElementById('btn-hero-login');
const btnHeroPreview = document.getElementById('btn-hero-preview');
const btnPreviewBannerLogin = document.getElementById('btn-preview-banner-login');
const btnJoinDiscord = document.getElementById('btn-join-discord');
const loginModal = document.getElementById('login-modal');
const btnCloseLogin = document.getElementById('btn-close-login');
const loginForm = document.getElementById('login-form');
const loginUsername = document.getElementById('login-username');
const loginPassword = document.getElementById('login-password');
const loginErrorMsg = document.getElementById('login-error-msg');
const btnSubmitLogin = document.getElementById('btn-submit-login');

// ─── Initialization ──────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', init);

async function init() {
    initSettingsUI();
    initDragDrop();
    initEventListeners();
    initAuthListeners();
    initScrollReveal();
    updateHistoryBadge();
    initUpdateLog();
    await initAuthSession();
    await checkBackendHealth();
}

function initScrollReveal() {
    const targets = document.querySelectorAll('.scroll-reveal, .scroll-reveal-left, .scroll-reveal-right');

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                    } else if (entry.boundingClientRect.top > 40) {
                        // Reset when scrolled back up so scrolling down always animates fresh
                        entry.target.classList.remove('is-visible');
                    }
                });
            },
            { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
        );
        targets.forEach((el) => observer.observe(el));
    } else {
        targets.forEach((el) => el.classList.add('is-visible'));
    }

    // Subtle 3D parallax float
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                const vh = window.innerHeight || 800;
                targets.forEach((el) => {
                    if (el.classList.contains('is-visible')) {
                        const rect = el.getBoundingClientRect();
                        const centerOffset = ((rect.top + rect.height * 0.5) - vh * 0.5) / vh;
                        const shift = Math.max(-14, Math.min(14, centerOffset * -18));
                        el.style.setProperty('--parallax-y', `${shift.toFixed(1)}px`);
                    }
                });
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });
}

// ─── Landing Page, Auth & Credits ────────────────────────────────────────────

// Landing page is switched off for now (its marketing copy over-promised).
// Set to true to bring it back; all landing code and markup are still in place.
const LANDING_PAGE_ENABLED = false;

function showMainView(view) {
    if (!LANDING_PAGE_ENABLED) {
        view = 'studio';
        if (btnSwitchView) btnSwitchView.style.display = 'none';
        if (landingNavLinks) landingNavLinks.style.display = 'none';
    }
    currentMainView = view;
    // Studio gets the dimmed landing-style background on the full page
    document.body.classList.toggle('studio-active', view === 'studio');
    if (view === 'studio') {
        if (landingPageView) landingPageView.classList.add('hidden');
        if (studioMainView) {
            studioMainView.classList.remove('hidden');
            studioMainView.classList.add('flex');
        }
        if (landingNavLinks) {
            landingNavLinks.classList.remove('md:flex');
            landingNavLinks.classList.add('hidden');
        }
        if (studioNavTools) {
            studioNavTools.classList.remove('hidden');
            studioNavTools.classList.add('flex');
        }
        if (switchViewLabel) switchViewLabel.textContent = '← Landing Page';
    } else {
        if (studioMainView) {
            studioMainView.classList.add('hidden');
            studioMainView.classList.remove('flex');
        }
        if (landingPageView) landingPageView.classList.remove('hidden');
        if (landingNavLinks) {
            landingNavLinks.classList.add('md:flex');
        }
        if (studioNavTools) {
            studioNavTools.classList.add('hidden');
            studioNavTools.classList.remove('flex');
        }
        if (switchViewLabel) {
            switchViewLabel.textContent = authState.loggedIn ? 'Open Studio →' : 'Preview Studio';
        }
    }
    updateAuthUI();
}

function updateAuthUI() {
    if (authState.loggedIn) {
        if (creditBadgeWrapper) {
            creditBadgeWrapper.classList.remove('hidden');
            creditBadgeWrapper.classList.add('flex');
        }
        if (creditCountText) creditCountText.textContent = String(authState.credits);
        if (btnOpenLogin) btnOpenLogin.classList.add('hidden');
        if (profileMenuWrapper) profileMenuWrapper.classList.remove('hidden');
        renderProfileMenu();
        if (previewModeBanner) previewModeBanner.classList.add('hidden');
        if (btnHeroLogin) btnHeroLogin.innerHTML = '<span>Enter Clipper Studio →</span>';
        if (btnOpenLatestClips) {
            btnOpenLatestClips.classList.remove('hidden');
            btnOpenLatestClips.classList.add('flex');
        }
        setNavLoggedIn(true);
    } else {
        if (creditBadgeWrapper) {
            creditBadgeWrapper.classList.add('hidden');
            creditBadgeWrapper.classList.remove('flex');
        }
        if (btnOpenLogin) btnOpenLogin.classList.remove('hidden');
        if (profileMenuWrapper) profileMenuWrapper.classList.add('hidden');
        closeProfileMenu();
        if (previewModeBanner) previewModeBanner.classList.remove('hidden');
        if (btnHeroLogin) btnHeroLogin.innerHTML = '<span>Login to Studio</span>';
        if (btnOpenLatestClips) {
            btnOpenLatestClips.classList.add('hidden');
            btnOpenLatestClips.classList.remove('flex');
        }
        setNavLoggedIn(false);
    }
    if (switchViewLabel) {
        switchViewLabel.textContent = currentMainView === 'studio'
            ? '← Landing Page'
            : (authState.loggedIn ? 'Open Studio →' : 'Preview Studio');
    }
}

// ─── Profile Menu ────────────────────────────────────────────────────────────

function renderProfileMenu() {
    const name = authState.username || 'admin';
    const isAdmin = (authState.role || 'admin') === 'admin';
    const initial = name.charAt(0).toUpperCase() || 'A';
    const setText = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
    };
    setText('profile-avatar', initial);
    setText('profile-dropdown-avatar', initial);
    setText('profile-username', name);
    setText('profile-dropdown-username', name);
    setText('profile-dropdown-role', isAdmin ? 'Administrator' : 'Member');
    setText('profile-credits', String(authState.credits));
    setText('profile-used-credits', String(authState.usedCredits || 0));
    setText('nav-credits-count', String(authState.credits));
    const badge = document.getElementById('profile-role-badge');
    if (badge) badge.classList.toggle('hidden', !isAdmin);
}

// ─── Navbar tabs (Studio, My Clips, History, What's New) ────────────────────

function setNavLoggedIn(loggedIn) {
    const tabClips = document.getElementById('nav-tab-clips');
    const chip = document.getElementById('nav-credits-chip');
    if (tabClips) tabClips.classList.toggle('hidden', !loggedIn);
    if (chip) {
        chip.classList.toggle('hidden', !loggedIn);
        chip.classList.toggle('inline-flex', loggedIn);
    }
}

function initNavTabs() {
    document.querySelectorAll('#main-nav-tabs [data-nav]').forEach((tab) => {
        tab.addEventListener('click', () => {
            const target = tab.getAttribute('data-nav');
            if (target === 'studio') {
                if (currentMainView !== 'studio') showMainView('studio');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
            if (target === 'clips' && btnOpenLatestClips) btnOpenLatestClips.click();
            if (target === 'history' && btnOpenHistory) btnOpenHistory.click();
            if (target === 'whatsnew') openUpdateLog();
        });
    });
}

function closeProfileMenu() {
    if (profileDropdown) profileDropdown.classList.add('hidden');
    if (btnProfileMenu) btnProfileMenu.setAttribute('aria-expanded', 'false');
}

function initProfileMenu() {
    if (!btnProfileMenu || !profileDropdown) return;

    btnProfileMenu.addEventListener('click', (e) => {
        e.stopPropagation();
        const opening = profileDropdown.classList.contains('hidden');
        if (opening) {
            renderProfileMenu();
            profileDropdown.classList.remove('hidden');
            btnProfileMenu.setAttribute('aria-expanded', 'true');
        } else {
            closeProfileMenu();
        }
    });

    // Close when clicking outside or pressing Escape
    document.addEventListener('click', (e) => {
        if (profileMenuWrapper && !profileMenuWrapper.contains(e.target)) closeProfileMenu();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeProfileMenu();
    });

    profileDropdown.querySelectorAll('[data-profile-action]').forEach((item) => {
        item.addEventListener('click', () => {
            closeProfileMenu();
            const action = item.getAttribute('data-profile-action');
            if (action === 'clips' && btnOpenLatestClips) btnOpenLatestClips.click();
            if (action === 'history' && btnOpenHistory) btnOpenHistory.click();
            if (action === 'settings' && btnOpenSettings) btnOpenSettings.click();
        });
    });
}

// Login token header for protected API calls (process, status, results, captions...)
function authHeaders() {
    return authState.token ? { 'Authorization': `Bearer ${authState.token}` } : {};
}

async function initAuthSession() {
    if (!authState.token) {
        showMainView('landing');
        return;
    }
    try {
        const res = await fetch(`${API_BASE}/api/auth/me`, {
            headers: { 'Authorization': `Bearer ${authState.token}` },
        });
        if (res.ok) {
            const data = await res.json();
            authState.loggedIn = true;
            authState.username = data.username;
            authState.role = data.role || 'admin';
            authState.credits = data.credits;
            authState.usedCredits = data.used_credits || 0;
            showMainView('studio');
            return;
        }
    } catch {
        // Ignore network error on boot
    }
    authState.token = '';
    authState.loggedIn = false;
    localStorage.removeItem(AUTH_TOKEN_KEY);
    showMainView('landing');
}

function openLoginModal(noticeText = '') {
    if (!loginModal) return;
    if (loginErrorMsg) {
        if (noticeText) {
            loginErrorMsg.textContent = noticeText;
            loginErrorMsg.classList.remove('hidden');
        } else {
            loginErrorMsg.classList.add('hidden');
        }
    }
    loginModal.classList.remove('hidden');
    if (loginUsername) setTimeout(() => loginUsername.focus(), 50);
}

function closeLoginModal() {
    if (loginModal) loginModal.classList.add('hidden');
}

async function handleLoginSubmit(e) {
    e.preventDefault();
    const username = (loginUsername ? loginUsername.value : '').trim();
    const password = loginPassword ? loginPassword.value : '';
    if (!username || !password) return;

    if (btnSubmitLogin) {
        btnSubmitLogin.disabled = true;
        btnSubmitLogin.textContent = 'Signing in...';
    }
    if (loginErrorMsg) loginErrorMsg.classList.add('hidden');

    try {
        const res = await fetch(`${API_BASE}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(data.detail || 'Invalid username or password.');
        }
        authState.token = data.token;
        authState.loggedIn = true;
        authState.username = data.username;
        authState.role = data.role || 'admin';
        authState.credits = data.credits;
        authState.usedCredits = data.used_credits || 0;
        localStorage.setItem(AUTH_TOKEN_KEY, data.token);
        if (loginPassword) loginPassword.value = '';
        closeLoginModal();
        showMainView('studio');
        showToast(`Welcome back, ${data.username}! (${data.credits} credits available)`, 'success');
    } catch (err) {
        if (loginErrorMsg) {
            loginErrorMsg.textContent = err.message;
            loginErrorMsg.classList.remove('hidden');
        }
    } finally {
        if (btnSubmitLogin) {
            btnSubmitLogin.disabled = false;
            btnSubmitLogin.textContent = 'Sign In & Unlock Studio';
        }
    }
}

function handleLogout() {
    authState.token = '';
    authState.loggedIn = false;
    authState.username = '';
    authState.credits = 0;
    localStorage.removeItem(AUTH_TOKEN_KEY);
    showMainView('landing');
    showToast('Logged out of ViraClipa.');
}

async function handleRefillCredits() {
    if (!authState.loggedIn) return;
    try {
        const res = await fetch(`${API_BASE}/api/auth/refill`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authState.token}`,
            },
            body: JSON.stringify({ amount: 100 }),
        });
        if (res.ok) {
            const data = await res.json();
            authState.credits = data.credits;
            if (typeof data.used_credits === 'number') authState.usedCredits = data.used_credits;
            updateAuthUI();
            showToast(`Added +${data.added} test credits! Balance: ${data.credits} credits.`, 'success');
        }
    } catch {
        showToast('Could not refill credits right now.', 'error');
    }
}

function initAuthListeners() {
    if (btnSwitchView) {
        btnSwitchView.addEventListener('click', () => {
            showMainView(currentMainView === 'studio' ? 'landing' : 'studio');
        });
    }
    if (brandHomeLink) {
        brandHomeLink.addEventListener('click', (e) => {
            e.preventDefault();
            showMainView('landing');
        });
    }
    if (btnOpenLogin) btnOpenLogin.addEventListener('click', () => openLoginModal());
    if (btnCloseLogin) btnCloseLogin.addEventListener('click', closeLoginModal);
    if (loginModal) {
        loginModal.addEventListener('click', (e) => {
            if (e.target === loginModal) closeLoginModal();
        });
    }
    if (loginForm) loginForm.addEventListener('submit', handleLoginSubmit);
    if (btnLogout) btnLogout.addEventListener('click', () => {
        closeProfileMenu();
        handleLogout();
    });
    initProfileMenu();
    initNavTabs();
    if (btnRefillCredits) btnRefillCredits.addEventListener('click', handleRefillCredits);
    if (btnHeroLogin) {
        btnHeroLogin.addEventListener('click', () => {
            if (authState.loggedIn) {
                showMainView('studio');
            } else {
                openLoginModal();
            }
        });
    }
    if (btnHeroPreview) {
        btnHeroPreview.addEventListener('click', () => showMainView('studio'));
    }
    if (btnPreviewBannerLogin) {
        btnPreviewBannerLogin.addEventListener('click', () => openLoginModal());
    }
    if (btnJoinDiscord) {
        btnJoinDiscord.addEventListener('click', () => {
            showToast('Official Discord Server for Support & Credit Top-Ups is launching soon!', 'success');
        });
    }
}

function initSettingsUI() {
    if (inputGroqKey) inputGroqKey.value = settings.groqKey;
    inputApiKey.value = settings.apiKey;
    selectDuration.value = settings.duration;
    checkDeadAir.checked = settings.removeDeadAir;
    if (quickSelectDuration) quickSelectDuration.value = settings.duration;
    if (quickSelectMaxClips) quickSelectMaxClips.value = settings.maxClips;
    if (quickCheckDeadAir) quickCheckDeadAir.checked = settings.removeDeadAir;
    updateBadges();
}

function updateBadges() {
    const hasKey = Boolean(settings.apiKey.trim());
    const hasGroq = Boolean(settings.groqKey.trim());
    if (hasGroq && hasKey) {
        aiEngineText.textContent = 'Groq V3 + Gemini';
        previewEngine.textContent = 'Groq V3 + Gemini';
        previewEngine.className = 'text-emerald-400 font-semibold';
    } else if (hasGroq) {
        aiEngineText.textContent = 'Groq Whisper-V3 Cloud';
        previewEngine.textContent = 'Groq V3 Cloud';
        previewEngine.className = 'text-emerald-400 font-semibold';
    } else if (hasKey) {
        aiEngineText.textContent = 'Gemini 2.0 AI';
        previewEngine.textContent = 'Gemini AI';
        previewEngine.className = 'text-emerald-400 font-semibold';
    } else {
        aiEngineText.textContent = 'Local AI Engine';
        previewEngine.textContent = 'Local Smart AI';
        previewEngine.className = 'text-rose-300 font-semibold';
    }

    previewDuration.textContent = `${settings.duration} sec`;
    previewDeadair.textContent = settings.removeDeadAir ? 'Active' : 'Off';
    previewDeadair.className = settings.removeDeadAir ? 'text-emerald-400 font-semibold' : 'text-slate-400';
}

function initEventListeners() {
    // Input method tabs
    tabUpload.addEventListener('click', () => switchInputTab('upload'));
    tabYoutube.addEventListener('click', () => switchInputTab('youtube'));

    // File events
    fileInput.addEventListener('change', handleFileSelect);
    btnChangeFile.addEventListener('click', (e) => {
        e.stopPropagation();
        fileInput.click();
    });

    // YouTube events
    inputYoutubeUrl.addEventListener('input', () => {
        const val = inputYoutubeUrl.value.trim();
        btnGenerate.disabled = !isValidYouTubeUrl(val);
    });

    btnPasteYt.addEventListener('click', async () => {
        try {
            const text = await navigator.clipboard.readText();
            if (text) {
                inputYoutubeUrl.value = text.trim();
                btnGenerate.disabled = !isValidYouTubeUrl(text.trim());
                showToast('Pasted YouTube link from clipboard!', 'success');
            }
        } catch {
            showToast('Unable to read clipboard. Please paste manually (Ctrl+V).', 'error');
        }
    });

    // Inline Quick Studio Controls
    if (quickSelectMaxClips) {
        quickSelectMaxClips.addEventListener('change', () => {
            settings.maxClips = quickSelectMaxClips.value;
            localStorage.setItem('viralclipper_max_clips', settings.maxClips);
        });
    }
    if (quickSelectDuration) {
        quickSelectDuration.addEventListener('change', () => {
            settings.duration = quickSelectDuration.value;
            selectDuration.value = settings.duration;
            localStorage.setItem('viralclipper_duration_v3', settings.duration);
            updateBadges();
        });
    }
    if (quickCheckDeadAir) {
        quickCheckDeadAir.addEventListener('change', () => {
            settings.removeDeadAir = quickCheckDeadAir.checked;
            checkDeadAir.checked = settings.removeDeadAir;
            localStorage.setItem('viralclipper_dead_air', String(settings.removeDeadAir));
            updateBadges();
        });
    }

    // Processing actions
    btnGenerate.addEventListener('click', handleGenerate);
    btnNewVideo.addEventListener('click', resetApp);
    btnRetry.addEventListener('click', handleRetry);
    btnErrorReset.addEventListener('click', resetApp);

    // Results Actions (Copy Transcript & Batch Download)
    if (btnCopyTranscript) {
        btnCopyTranscript.addEventListener('click', handleCopyTranscript);
    }
    if (checkSelectAll) {
        checkSelectAll.addEventListener('change', handleToggleSelectAll);
    }
    if (btnDownloadSelected) {
        btnDownloadSelected.addEventListener('click', handleDownloadSelected);
    }

    // Settings Modal
    btnOpenSettings.addEventListener('click', () => {
        if (inputGroqKey) inputGroqKey.value = settings.groqKey;
        inputApiKey.value = settings.apiKey;
        selectDuration.value = settings.duration;
        checkDeadAir.checked = settings.removeDeadAir;
        settingsModal.classList.remove('hidden');
    });

    btnCloseSettings.addEventListener('click', () => {
        settingsModal.classList.add('hidden');
    });

    settingsModal.addEventListener('click', (e) => {
        if (e.target === settingsModal) settingsModal.classList.add('hidden');
    });

    btnToggleKeyVis.addEventListener('click', () => {
        inputApiKey.type = inputApiKey.type === 'password' ? 'text' : 'password';
        if (inputGroqKey) inputGroqKey.type = inputGroqKey.type === 'password' ? 'text' : 'password';
    });

    btnSaveSettings.addEventListener('click', () => {
        if (inputGroqKey) settings.groqKey = inputGroqKey.value.trim();
        settings.apiKey = inputApiKey.value.trim();
        settings.duration = selectDuration.value;
        settings.removeDeadAir = checkDeadAir.checked;

        if (quickSelectDuration) quickSelectDuration.value = settings.duration;
        if (quickCheckDeadAir) quickCheckDeadAir.checked = settings.removeDeadAir;

        localStorage.setItem('viralclipper_groq_key', settings.groqKey);
        localStorage.setItem('viralclipper_gemini_key', settings.apiKey);
        localStorage.setItem('viralclipper_duration_v3', settings.duration);
        localStorage.setItem('viralclipper_dead_air', String(settings.removeDeadAir));

        updateBadges();
        settingsModal.classList.add('hidden');
        showToast('Settings saved successfully!', 'success');
    });

    // My Clips: jump straight to the latest clips view
    if (btnOpenLatestClips) {
        btnOpenLatestClips.addEventListener('click', openLatestClips);
    }

    // History Modal
    if (btnOpenHistory) {
        btnOpenHistory.addEventListener('click', () => {
            renderHistoryModal();
            historyModal.classList.remove('hidden');
        });
    }
    if (btnCloseHistory) {
        btnCloseHistory.addEventListener('click', () => {
            historyModal.classList.add('hidden');
        });
    }
    if (historyModal) {
        historyModal.addEventListener('click', (e) => {
            if (e.target === historyModal) historyModal.classList.add('hidden');
        });
    }
    if (btnClearHistory) {
        btnClearHistory.addEventListener('click', () => {
            localStorage.removeItem(HISTORY_STORAGE_KEY);
            updateHistoryBadge();
            renderHistoryModal();
            showToast('History cleared!', 'success');
        });
    }

    // Viral Captions Studio Modal
    if (btnCloseCaptions) {
        btnCloseCaptions.addEventListener('click', () => {
            captionsModal.classList.add('hidden');
        });
    }
    if (captionsModal) {
        captionsModal.addEventListener('click', (e) => {
            if (e.target === captionsModal) captionsModal.classList.add('hidden');
        });
    }
    if (btnCopyBestPick) {
        btnCopyBestPick.addEventListener('click', () => {
            const text = (captionBestPickText && captionBestPickText.textContent || '').trim();
            if (!text || text === 'Generating viral captions...') return;
            navigator.clipboard.writeText(text).then(() => {
                const orig = btnCopyBestPick.textContent;
                btnCopyBestPick.textContent = '✓ Copied!';
                setTimeout(() => { btnCopyBestPick.textContent = orig; }, 2000);
                showToast('Best Pick caption copied!', 'success');
            });
        });
    }
    if (btnCopyAllCaptions) {
        btnCopyAllCaptions.addEventListener('click', () => {
            if (!activeCaptionContext || !activeCaptionContext.clip) return;
            const caps = activeCaptionContext.clip.viral_captions || [];
            const best = activeCaptionContext.clip.best_caption || '';
            if (!caps.length) return;
            const formatted = caps.map((c, i) => `${i + 1}. ${c}`).join('\n') + (best ? `\n\nBest Pick: ${best}` : '');
            navigator.clipboard.writeText(formatted).then(() => {
                const orig = btnCopyAllCaptions.textContent;
                btnCopyAllCaptions.textContent = '✓ Copied!';
                setTimeout(() => { btnCopyAllCaptions.textContent = orig; }, 2000);
                showToast('All viral caption options copied!', 'success');
            });
        });
    }
    if (captionFeedbackPills) {
        captionFeedbackPills.querySelectorAll('.btn-caption-feedback').forEach((btn) => {
            btn.addEventListener('click', () => {
                const fb = btn.getAttribute('data-feedback');
                if (fb) requestViralCaptionsUpdate(fb);
            });
        });
    }
    if (btnSubmitCaptionFeedback) {
        btnSubmitCaptionFeedback.addEventListener('click', () => {
            const val = (inputCaptionFeedback && inputCaptionFeedback.value || '').trim();
            if (!val) {
                showToast('Enter feedback, a name, or style example first.', 'error');
                return;
            }
            requestViralCaptionsUpdate(val);
            inputCaptionFeedback.value = '';
        });
    }
    if (inputCaptionFeedback) {
        inputCaptionFeedback.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                btnSubmitCaptionFeedback.click();
            }
        });
    }

    // Keyboard Escape to close modals
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (captionsModal && !captionsModal.classList.contains('hidden')) {
                captionsModal.classList.add('hidden');
            } else if (settingsModal && !settingsModal.classList.contains('hidden')) {
                settingsModal.classList.add('hidden');
            } else if (historyModal && !historyModal.classList.contains('hidden')) {
                historyModal.classList.add('hidden');
            }
        }
    });
}

function switchInputTab(tab) {
    activeInputTab = tab;

    if (tab === 'upload') {
        tabUpload.className = 'cursor-pointer py-2 px-3.5 rounded-lg text-xs font-semibold transition-colors duration-200 bg-rose-600 text-white shadow-md flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500';
        tabYoutube.className = 'cursor-pointer py-2 px-3.5 rounded-lg text-xs font-semibold transition-colors duration-200 text-slate-400 hover:text-white flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500';
        tabUpload.setAttribute('aria-selected', 'true');
        tabYoutube.setAttribute('aria-selected', 'false');

        dropZone.classList.remove('hidden');
        youtubeInputZone.classList.add('hidden');
        btnGenerate.disabled = !selectedFile;
    } else {
        tabYoutube.className = 'cursor-pointer py-2 px-3.5 rounded-lg text-xs font-semibold transition-colors duration-200 bg-rose-600 text-white shadow-md flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500';
        tabUpload.className = 'cursor-pointer py-2 px-3.5 rounded-lg text-xs font-semibold transition-colors duration-200 text-slate-400 hover:text-white flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500';
        tabYoutube.setAttribute('aria-selected', 'true');
        tabUpload.setAttribute('aria-selected', 'false');

        dropZone.classList.add('hidden');
        youtubeInputZone.classList.remove('hidden');
        btnGenerate.disabled = true;
    }
}

function isValidYouTubeUrl(url) {
    if (!url) return false;
    const reg = /^(https?:\/\/)?(www\.|m\.)?(youtube\.com\/(watch\?.*?v=|shorts\/|embed\/)|youtu\.be\/)([\w\-]{11})/i;
    return reg.test(url.trim());
}

async function checkBackendHealth() {
    try {
        const res = await fetch(`${API_BASE}/api/health`, { method: 'GET' });
        if (res.ok) {
            const data = await res.json();
            if (data.has_groq_key && !settings.groqKey) {
                aiEngineText.textContent = 'Groq Whisper-V3 Cloud';
                previewEngine.textContent = 'Groq V3 Cloud';
                previewEngine.className = 'text-emerald-400 font-semibold';
            }
            if (data.has_gemini_key && !settings.apiKey) {
                aiEngineText.textContent = data.has_groq_key ? 'Groq V3 + Gemini' : 'Gemini 2.0 (Server)';
                previewEngine.textContent = data.has_groq_key ? 'Groq V3 + Gemini' : 'Gemini AI';
                previewEngine.className = 'text-emerald-400 font-semibold';
            }
        }
    } catch {
        console.warn('Backend not responding yet on', API_BASE);
    }
}

// ─── Drag & Drop ─────────────────────────────────────────────────────────────

function initDragDrop() {
    dropZone.addEventListener('click', () => {
        if (!authState.loggedIn) {
            openLoginModal('Please log in to upload videos and use your credits.');
            return;
        }
        fileInput.click();
    });
    dropZone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (!authState.loggedIn) {
                openLoginModal('Please log in to upload videos and use your credits.');
                return;
            }
            fileInput.click();
        }
    });

    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-over');
    });

    dropZone.addEventListener('dragleave', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            setSelectedFile(files[0]);
        }
    });

    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(event => {
        document.body.addEventListener(event, (e) => e.preventDefault());
    });
}

// ─── File Handling ───────────────────────────────────────────────────────────

function handleFileSelect(e) {
    if (e.target.files.length > 0) {
        setSelectedFile(e.target.files[0]);
    }
}

function setSelectedFile(file) {
    if (!authState.loggedIn) {
        openLoginModal('Please log in to your account to upload and clip videos.');
        return;
    }
    if (authState.credits <= 0) {
        showToast('You have 0 credits left! Click "+ Refill" in the navbar to top up.', 'error');
        return;
    }
    const validTypes = ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska', 'video/webm'];
    const validExts = ['.mp4', '.mov', '.avi', '.mkv', '.webm'];
    const ext = '.' + file.name.split('.').pop().toLowerCase();

    if (!validTypes.includes(file.type) && !validExts.includes(ext)) {
        showToast('Invalid file format. Please upload an MP4, MOV, AVI, MKV, or WEBM video.', 'error');
        return;
    }

    if (file.size > 2048 * 1024 * 1024) {
        showToast('File too large. Maximum supported size is 2GB.', 'error');
        return;
    }

    selectedFile = file;
    dropZoneContent.classList.add('hidden');
    filePreview.classList.remove('hidden');
    fileName.textContent = file.name;
    fileSize.textContent = formatFileSize(file.size);
    btnGenerate.disabled = false;
}

// ─── Upload & Process ────────────────────────────────────────────────────────

async function handleGenerate() {
    if (!authState.loggedIn) {
        openLoginModal('Log in to generate viral clips with your credits.');
        return;
    }
    if (authState.credits <= 0) {
        showToast('Insufficient credits (0 remaining). Click "+ Refill" in the navbar.', 'error');
        return;
    }
    btnGenerate.disabled = true;

    try {
        let jobId;

        if (activeInputTab === 'upload') {
            if (!selectedFile) return;
            currentVideoLabel = selectedFile.name;
            btnGenerate.innerHTML = `${ICONS.spinner}<span>Uploading Video...</span>`;
            uploadProgress.classList.remove('hidden');
            jobId = await uploadFile(selectedFile);
        } else {
            // YouTube URL mode
            const ytUrl = inputYoutubeUrl.value.trim();
            if (!isValidYouTubeUrl(ytUrl)) {
                showToast('Please enter a valid YouTube video or Shorts link.', 'error');
                btnGenerate.disabled = false;
                return;
            }

            currentVideoLabel = ytUrl;
            btnGenerate.innerHTML = `${ICONS.spinner}<span>Downloading from YouTube...</span>`;
            uploadProgress.classList.remove('hidden');
            uploadProgressBar.style.width = '100%';
            uploadProgressText.textContent = 'Downloading video stream from YouTube in HD...';

            jobId = await downloadFromYouTube(ytUrl);
        }

        currentJobId = jobId;
        await startProcessing(jobId);
    } catch (err) {
        showToast(`${err.message}`, 'error');
        btnGenerate.disabled = false;
        btnGenerate.innerHTML = `<span>Generate Viral Clips</span>${ICONS.bolt}`;
        uploadProgress.classList.add('hidden');
    }
}

function uploadFile(file) {
    return new Promise((resolve, reject) => {
        const formData = new FormData();
        formData.append('file', file);

        const xhr = new XMLHttpRequest();
        xhr.open('POST', `${API_BASE}/api/upload`);
        if (authState.token) {
            xhr.setRequestHeader('Authorization', `Bearer ${authState.token}`);
        }

        xhr.upload.addEventListener('progress', (e) => {
            if (e.lengthComputable) {
                const percent = Math.round((e.loaded / e.total) * 100);
                uploadProgressBar.style.width = `${percent}%`;
                uploadProgressText.textContent = `Uploading video... ${percent}%`;
            }
        });

        xhr.addEventListener('load', () => {
            if (xhr.status >= 200 && xhr.status < 300) {
                const data = JSON.parse(xhr.responseText);
                resolve(data.job_id);
            } else {
                try {
                    const err = JSON.parse(xhr.responseText);
                    reject(new Error(err.detail || 'Upload failed'));
                } catch {
                    reject(new Error(`Upload failed (HTTP ${xhr.status})`));
                }
            }
        });

        xhr.addEventListener('error', () => reject(new Error('Network error. Make sure the backend server is running.')));
        xhr.addEventListener('timeout', () => reject(new Error('Upload timed out')));
        xhr.timeout = 900000; // 15 minutes for large up to 2GB uploads

        xhr.send(formData);
    });
}

async function downloadFromYouTube(url) {
    const res = await fetch(`${API_BASE}/api/youtube`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ url: url }),
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || `YouTube download failed (HTTP ${res.status})`);
    }

    const data = await res.json();
    return data.job_id;
}

async function startProcessing(jobId) {
    try {
        const [minStr, maxStr] = settings.duration.split('-');
        const minDur = parseInt(minStr, 10) || 20;
        const maxDur = parseInt(maxStr, 10) || 40;

        const payload = {
            gemini_api_key: settings.apiKey || null,
            groq_api_key: settings.groqKey || null,
            target_duration_min: minDur,
            target_duration_max: maxDur,
            remove_dead_air: settings.removeDeadAir,
            max_clips: settings.maxClips === 'auto' ? null : parseInt(settings.maxClips, 10) || null,
        };

        const res = await fetch(`${API_BASE}/api/process/${jobId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...authHeaders() },
            body: JSON.stringify(payload),
        });

        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.detail || 'Failed to start processing');
        }

        switchState('processing');
        startPolling(jobId);
        startMessageRotation();
    } catch (err) {
        showToast(`Processing failed: ${err.message}`, 'error');
        resetApp();
    }
}

// ─── Status Polling ──────────────────────────────────────────────────────────

function startPolling(jobId) {
    if (pollInterval) clearInterval(pollInterval);

    pollInterval = setInterval(async () => {
        try {
            const res = await fetch(`${API_BASE}/api/status/${jobId}`, { headers: authHeaders() });
            if (res.status === 404) {
                stopPolling();
                stopMessageRotation();
                showError('Processing job was interrupted (the server restarted or timed out). Please try uploading again.');
                return;
            }
            if (!res.ok) throw new Error('Failed to fetch status');

            const status = await res.json();
            updateProgressUI(status);

            if (status.status === 'done') {
                stopPolling();
                stopMessageRotation();
                await fetchResults(jobId);
            } else if (status.status === 'error') {
                stopPolling();
                stopMessageRotation();
                showError(status.error_message || status.step_description || 'An error occurred during video processing.');
            }
        } catch (err) {
            console.error('Polling error:', err);
        }
    }, 2000);
}

function stopPolling() {
    if (pollInterval) {
        clearInterval(pollInterval);
        pollInterval = null;
    }
}

function updateProgressUI(status) {
    const percent = Math.min(100, Math.max(0, status.progress));
    const circumference = 2 * Math.PI * 54;
    const offset = circumference - (percent / 100) * circumference;

    progressCircle.style.strokeDashoffset = offset;
    progressPercent.textContent = `${percent}%`;

    const stepIcons = {
        transcribing: ICONS.mic,
        analyzing: ICONS.cpu,
        cutting: ICONS.scissors,
        done: ICONS.check,
    };
    stepIcon.innerHTML = stepIcons[status.status] || ICONS.spinner;
    stepText.textContent = status.step_description;

    const steps = ['transcribing', 'analyzing', 'cutting'];
    const currentIdx = steps.indexOf(status.status);

    for (let i = 0; i < 3; i++) {
        const el = document.getElementById(`step-${i + 1}`);
        el.className = el.className.replace(/step-active|step-done/g, '').trim();
        if (i < currentIdx) {
            el.classList.add('step-done');
        } else if (i === currentIdx) {
            el.classList.add('step-active');
        }
    }
}

// ─── Results ─────────────────────────────────────────────────────────────────

async function fetchResults(jobId) {
    try {
        const res = await fetch(`${API_BASE}/api/results/${jobId}`, { headers: authHeaders() });
        if (!res.ok) throw new Error('Failed to fetch results');

        const data = await res.json();
        if (typeof data.credits_remaining === 'number') {
            authState.credits = data.credits_remaining;
            if (data.credits_deducted > 0) authState.usedCredits += data.credits_deducted;
            updateAuthUI();
            if (data.credits_deducted > 0) {
                showToast(`Used ${data.credits_deducted} credit${data.credits_deducted !== 1 ? 's' : ''} • ${data.credits_remaining} credits left`, 'success');
            }
        }
        saveToHistory(data);
        renderResults(data);
        switchState('results');
    } catch (err) {
        showError(`Failed to load results: ${err.message}`);
    }
}

// ─── Browser History (Captions, Quotes & Clips) ──────────────────────────────

function getHistory() {
    try {
        return JSON.parse(localStorage.getItem(HISTORY_STORAGE_KEY) || '[]');
    } catch {
        return [];
    }
}

function updateHistoryBadge() {
    if (!historyCountBadge) return;
    const list = getHistory();
    if (list.length > 0) {
        historyCountBadge.textContent = String(list.length);
        historyCountBadge.classList.remove('hidden');
    } else {
        historyCountBadge.classList.add('hidden');
    }
}

function saveToHistory(data) {
    try {
        const list = getHistory().filter((item) => item.job_id !== data.job_id);
        list.unshift({
            job_id: data.job_id,
            video_name: currentVideoLabel || `Video (${formatDuration(data.video_duration)})`,
            created_at: new Date().toLocaleString(),
            video_duration: data.video_duration,
            processing_time: data.processing_time,
            total_clips: data.total_clips,
            clips: data.clips,
            transcript_text: data.transcript_text || '',
        });
        // Keep up to 30 past video runs in localStorage
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(list.slice(0, 30)));
        updateHistoryBadge();
    } catch (e) {
        console.warn('Could not save history:', e);
    }
}

function getClipTranscript(clip) {
    if (clip && typeof clip.transcript === 'string' && clip.transcript.trim()) {
        return clip.transcript.trim();
    }
    const raw = (clip && clip.description) ? String(clip.description).trim() : '';
    return raw.replace(/^["“]+|["”]+$/g, '').trim();
}

function renderHistoryModal() {
    if (!historyList) return;
    const list = getHistory();
    if (list.length === 0) {
        historyList.innerHTML = `
            <div class="text-center py-12 text-slate-500">
                <div class="mb-3">${ICONS.inbox}</div>
                <p class="text-sm font-semibold text-slate-300">No history yet</p>
                <p class="text-xs text-slate-400 mt-1 max-w-sm mx-auto">Process a video and all its clip transcripts, titles &amp; timestamps will be saved here automatically.</p>
            </div>
        `;
        return;
    }

    historyList.innerHTML = '';
    list.forEach((entry, idx) => {
        const itemEl = document.createElement('div');
        itemEl.className = 'bg-dark-950/90 border border-white/10 rounded-2xl p-4 space-y-3';

        const clipsHtml = (entry.clips || []).map((clip, clipIdx) => {
            const fileLabel = clip.filename || `clip_${String(clip.rank).padStart(2, '0')}_score${clip.virality_score}.mp4`;
            const clipTranscript = getClipTranscript(clip);
            return `
            <div class="bg-dark-800/90 border border-white/5 rounded-xl p-3.5 flex flex-col gap-2">
                <div class="flex flex-wrap items-start justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-2">
                        <span class="px-2 py-0.5 bg-rose-500/20 text-rose-300 font-mono font-bold rounded-md text-[11px]">#${clip.rank} (${clip.virality_score}/100)</span>
                        <span class="inline-flex items-center gap-1.5 px-2 py-0.5 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-mono rounded-md text-[11px]">
                            ${ICONS.fileVideo}
                            <span>${escapeHtml(fileLabel)}</span>
                        </span>
                        <span class="font-bold text-white text-xs">${escapeHtml(clip.title)}</span>
                    </div>
                    <span class="text-[11px] font-mono text-slate-400 whitespace-nowrap bg-dark-900 px-2 py-0.5 rounded-md border border-white/5">
                        ${formatDuration(clip.start_time)} - ${formatDuration(clip.end_time)} (${Number(clip.duration || 0).toFixed(1)}s)
                    </span>
                </div>
                <p class="text-[11px] text-slate-300 bg-dark-950/80 p-2.5 rounded-lg border border-white/5 leading-relaxed max-h-28 overflow-y-auto">
                    ${escapeHtml(clipTranscript)}
                </p>
                <div class="flex items-center justify-between pt-1 gap-2 flex-wrap">
                    <span class="text-[11px] text-slate-400 truncate flex-1 min-w-0">${escapeHtml(clip.reason)}</span>
                    <div class="flex items-center gap-1.5">
                        <button type="button" data-entry-idx="${idx}" data-clip-idx="${clipIdx}" class="cursor-pointer btn-hist-captions inline-flex items-center gap-1 px-2.5 py-1.5 bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-500/30 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors duration-200" title="Open 5-10 viral in-video captions">
                            ✨ Viral Captions
                        </button>
                        <button type="button" data-entry-idx="${idx}" data-clip-idx="${clipIdx}" class="cursor-pointer btn-hist-copy inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors duration-200" title="Copy clip transcript">
                            ${ICONS.copy}
                            <span>Copy Transcript</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
        }).join('');

        itemEl.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                <div>
                    <h4 class="font-bold text-sm text-white">${escapeHtml(entry.video_name)}</h4>
                    <p class="text-[11px] font-mono text-slate-400 mt-0.5">${escapeHtml(entry.created_at)} • ${entry.total_clips} clips • Duration: ${formatDuration(entry.video_duration || 0)}</p>
                </div>
                <div class="flex items-center gap-2">
                    ${entry.transcript_text ? `
                        <button type="button" data-idx="${idx}" class="cursor-pointer btn-hist-copy-transcript inline-flex items-center gap-1.5 px-3 py-1.5 bg-dark-700 hover:bg-dark-600 border border-white/10 rounded-xl text-xs text-slate-200 font-semibold transition-colors duration-200" title="Copy full video transcript">
                            ${ICONS.fileText}
                            <span>Full Transcript</span>
                        </button>
                    ` : ''}
                    <button type="button" data-idx="${idx}" class="cursor-pointer btn-hist-open px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-semibold transition-colors duration-200">
                        Open Clips View
                    </button>
                </div>
            </div>
            <div class="grid grid-cols-1 gap-2.5">
                ${clipsHtml}
            </div>
        `;

        historyList.appendChild(itemEl);
    });

    // Attach copy clip transcript listeners
    historyList.querySelectorAll('.btn-hist-copy').forEach((btn) => {
        btn.addEventListener('click', () => {
            const entryIdx = parseInt(btn.getAttribute('data-entry-idx'), 10);
            const clipIdx = parseInt(btn.getAttribute('data-clip-idx'), 10);
            const entry = list[entryIdx];
            const clip = entry && entry.clips ? entry.clips[clipIdx] : null;
            const text = getClipTranscript(clip);
            if (!text) {
                showToast('No transcript available for this clip.', 'error');
                return;
            }
            navigator.clipboard.writeText(text).then(() => {
                const origHtml = btn.innerHTML;
                btn.innerHTML = `${ICONS.check}<span>Copied</span>`;
                setTimeout(() => { btn.innerHTML = origHtml; }, 2000);
                showToast('Clip transcript copied to clipboard!', 'success');
            });
        });
    });

    // Attach copy transcript in history
    historyList.querySelectorAll('.btn-hist-copy-transcript').forEach((btn) => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-idx'), 10);
            const entry = list[idx];
            if (entry && entry.transcript_text) {
                navigator.clipboard.writeText(entry.transcript_text).then(() => {
                    const origHtml = btn.innerHTML;
                    btn.innerHTML = `${ICONS.check}<span>Copied</span>`;
                    setTimeout(() => { btn.innerHTML = origHtml; }, 2000);
                    showToast('Full transcript copied to clipboard!', 'success');
                });
            }
        });
    });

    // Attach "Viral Captions" modal listeners in History
    historyList.querySelectorAll('.btn-hist-captions').forEach((btn) => {
        btn.addEventListener('click', () => {
            const entryIdx = parseInt(btn.getAttribute('data-entry-idx'), 10);
            const clipIdx = parseInt(btn.getAttribute('data-clip-idx'), 10);
            const entry = list[entryIdx];
            const clip = entry && entry.clips ? entry.clips[clipIdx] : null;
            if (!clip) return;
            openCaptionsModal(clip, () => {
                localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(list));
                renderHistoryModal();
            });
        });
    });

    // Attach "Open Clips View" listeners
    historyList.querySelectorAll('.btn-hist-open').forEach((btn) => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-idx'), 10);
            const entry = list[idx];
            if (entry) {
                historyModal.classList.add('hidden');
                renderResults(entry);
                switchState('results');
            }
        });
    });
}

// Open the most recent run's clips (previews, downloads, save folder) without processing again.
async function openLatestClips() {
    const latest = getHistory()[0];
    if (!latest || !latest.clips || latest.clips.length === 0) {
        showToast('No clips yet. Process a video first.', 'error');
        return;
    }
    if (currentMainView !== 'studio') showMainView('studio');
    renderResults(latest);
    switchState('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Render's free disk is wiped on restart, so older clip files may be gone even though history remembers them.
    try {
        const first = latest.clips[0];
        const fname = first && (first.filename || `clip_${String(first.rank).padStart(2, '0')}_score${first.virality_score}.mp4`);
        if (fname) {
            const res = await fetch(`${API_BASE}/api/clips/${latest.job_id}/${fname}`, { method: 'HEAD' });
            if (res.status === 404) {
                showToast('These clips expired when the server restarted. Previews and downloads won\'t work; process the video again.', 'error');
            }
        }
    } catch (e) {
        console.warn('Could not check clip files:', e);
    }
}

function renderResults(data) {
    currentResultsData = data;
    selectedClipsSet.clear();
    if (checkSelectAll) checkSelectAll.checked = false;
    updateSelectedCountUI();

    resultsSummary.textContent = `${data.total_clips} viral clips generated from ${formatDuration(data.video_duration)} video • Processed in ${data.processing_time}s`;
    clipsGrid.innerHTML = '';

    data.clips.forEach((clip) => {
        const card = createClipCard(clip, data.job_id);
        clipsGrid.appendChild(card);
    });
}

function handleCopyTranscript() {
    if (!currentResultsData) return;
    const transcript = currentResultsData.transcript_text;
    if (!transcript) {
        const fallback = (currentResultsData.clips || []).map(c => getClipTranscript(c)).filter(Boolean).join('\n\n');
        if (fallback) {
            navigator.clipboard.writeText(fallback).then(() => {
                showToast('Copied clips transcript to clipboard!', 'success');
            });
        } else {
            showToast('No transcript text available.', 'error');
        }
        return;
    }

    navigator.clipboard.writeText(transcript).then(() => {
        if (btnCopyTranscriptText) {
            const originalText = btnCopyTranscriptText.textContent;
            btnCopyTranscriptText.textContent = 'Copied!';
            setTimeout(() => { btnCopyTranscriptText.textContent = originalText; }, 2000);
        }
        showToast('Full transcript copied to clipboard!', 'success');
    }).catch(() => {
        showToast('Failed to copy to clipboard.', 'error');
    });
}

function handleToggleSelectAll() {
    if (!currentResultsData || !currentResultsData.clips) return;
    const isChecked = checkSelectAll.checked;
    selectedClipsSet.clear();

    const checkboxes = clipsGrid.querySelectorAll('.clip-select-check');
    checkboxes.forEach((cb) => {
        cb.checked = isChecked;
        const filename = cb.getAttribute('data-filename');
        const card = cb.closest('.clip-card');
        if (card) {
            card.classList.toggle('is-selected', isChecked);
        }
        if (isChecked && filename) {
            selectedClipsSet.add(filename);
        }
    });

    updateSelectedCountUI();
}

function handleClipCheckboxChange(filename, isChecked, cardEl) {
    if (isChecked) {
        selectedClipsSet.add(filename);
    } else {
        selectedClipsSet.delete(filename);
    }

    if (cardEl) {
        cardEl.classList.toggle('is-selected', isChecked);
    }

    const totalClips = currentResultsData ? currentResultsData.clips.length : 0;
    if (checkSelectAll) {
        checkSelectAll.checked = totalClips > 0 && selectedClipsSet.size === totalClips;
    }

    updateSelectedCountUI();
}

function updateSelectedCountUI() {
    const count = selectedClipsSet.size;
    if (selectedClipsCount) {
        selectedClipsCount.textContent = `${count} selected`;
    }
    if (btnDownloadSelected) {
        btnDownloadSelected.disabled = count === 0;
        btnDownloadSelected.innerHTML = `
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
            </svg>
            <span>Download Selected (${count})</span>
        `;
    }
}

// ─── Saving clips: ask where each time, starting at the last folder used ────
// Uses the File System Access API (Chrome, Edge, Opera, Comet; Brave only with
// brave://flags/#file-system-access-api enabled). The shared picker `id` makes the
// browser reopen the last folder you picked. Browsers without it fall back to:
// single clip = normal download, Download Selected = one .zip (one save window).

const SAVE_PICKER_SUPPORTED =
    typeof window.showDirectoryPicker === 'function' && typeof window.showSaveFilePicker === 'function';
const SAVE_PICKER_ID = 'viralclipper-clips';

function isPickerCancel(e) {
    return e && e.name === 'AbortError';
}

async function getFreeFileName(dirHandle, filename) {
    const dot = filename.lastIndexOf('.');
    const base = dot > 0 ? filename.slice(0, dot) : filename;
    const ext = dot > 0 ? filename.slice(dot) : '';
    for (let n = 1; n < 1000; n++) {
        const candidate = n === 1 ? filename : `${base} (${n})${ext}`;
        try {
            await dirHandle.getFileHandle(candidate);
        } catch (e) {
            if (e && e.name === 'NotFoundError') return candidate;
            throw e;
        }
    }
    return `${base}-${Date.now()}${ext}`;
}

async function writeClipToHandle(clipUrl, fileHandle) {
    const res = await fetch(`${clipUrl}?download=true`);
    if (!res.ok || !res.body) throw new Error(`Clip fetch failed (HTTP ${res.status})`);
    const writable = await fileHandle.createWritable();
    await res.body.pipeTo(writable); // closes the file when done
}

async function saveClipToFolder(dirHandle, clipUrl, filename) {
    const name = await getFreeFileName(dirHandle, filename || 'clip.mp4');
    const fileHandle = await dirHandle.getFileHandle(name, { create: true });
    try {
        await writeClipToHandle(clipUrl, fileHandle);
    } catch (e) {
        try { await dirHandle.removeEntry(name); } catch { /* nothing to clean */ }
        throw e;
    }
    return name;
}

// Single clip: native "Save as" window (opens at the last folder used).
async function saveSingleClip(clipUrl, filename) {
    if (!SAVE_PICKER_SUPPORTED) {
        downloadClipFile(clipUrl, filename);
        showToast(`Downloading ${filename}...`, 'success');
        return;
    }
    let fileHandle;
    try {
        fileHandle = await window.showSaveFilePicker({
            id: SAVE_PICKER_ID,
            startIn: 'downloads',
            suggestedName: filename,
            types: [{ description: 'MP4 video', accept: { 'video/mp4': ['.mp4'] } }],
        });
    } catch (e) {
        if (isPickerCancel(e)) return; // closed the window: do nothing
        console.warn('Save window failed, using normal download:', e);
        downloadClipFile(clipUrl, filename);
        return;
    }
    try {
        showToast(`Saving ${fileHandle.name}...`, 'success');
        await writeClipToHandle(clipUrl, fileHandle);
        showToast(`Saved ${fileHandle.name}`, 'success');
    } catch (e) {
        console.warn('Saving failed, using normal download:', e);
        showToast('Could not save there, so it is downloading normally instead.', 'error');
        downloadClipFile(clipUrl, filename);
    }
}

// Several clips without folder support: one .zip from the server (one save window).
function downloadClipsZip(jobId, filenames) {
    const qs = encodeURIComponent(filenames.join(','));
    const link = document.createElement('a');
    link.href = `${API_BASE}/api/clips/${jobId}/zip?files=${qs}`;
    link.download = `viralclipper_${jobId}_${filenames.length}_clips.zip`;
    link.rel = 'noopener';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    setTimeout(() => link.remove(), 1000);
}

// Small label showing why the smart picker chose a clip (Funny, Hot Take, Lesson...)
const CATEGORY_EMOJI = {
    'Funny': '😂', 'Hot Take': '🔥', 'Shocking': '😱', 'Emotional': '🥹', 'Story': '📖',
    'Hype': '⚡', 'Lesson': '💡', 'Debate': '🗣️', 'Relatable': '🙋', 'Satisfying': '✨',
};
function categoryBadgeHtml(category) {
    if (!category || !CATEGORY_EMOJI[category]) return '';
    return `<span class="inline-flex items-center gap-1 mb-1.5 px-2 py-0.5 rounded-md bg-indigo-500/15 border border-indigo-400/25 text-indigo-200 text-[11px] font-semibold">${CATEGORY_EMOJI[category]} ${escapeHtml(category)}</span>`;
}

// ─── Update log + bottom ticker ─────────────────────────────────────────────
// Entries live in /changelog.json (newest first). The ticker shows the latest
// headlines; hover pauses it; × hides it until a newer entry is added.

const TICKER_DISMISS_KEY = 'viralclipper_ticker_dismissed';
const TICKER_HEADLINES = 5;
let changelogEntries = [];

function formatChangelogDate(iso) {
    const d = new Date(`${iso}T00:00:00`);
    return isNaN(d) ? iso : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function changelogVersion() {
    const top = changelogEntries[0];
    return top ? `${top.date}|${top.title}` : '';
}

function renderUpdateLog() {
    const list = document.getElementById('update-log-list');
    if (!list) return;
    list.innerHTML = changelogEntries.map((entry) => `
        <article>
            <p class="text-[10px] font-mono uppercase tracking-wider text-rose-300">${escapeHtml(formatChangelogDate(entry.date))}</p>
            <h4 class="text-sm font-bold text-white mt-0.5">${escapeHtml(entry.title || '')}</h4>
            <ul class="mt-1.5 space-y-1 text-xs text-slate-300 list-disc pl-4">
                ${(entry.details || [entry.headline || '']).map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
            </ul>
        </article>
    `).join('<div class="border-t border-white/5"></div>');
}

const UPDATE_LOG_SEEN_KEY = 'viralclipper_update_log_seen';

function updateWhatsNewDot() {
    const dot = document.getElementById('whats-new-dot');
    if (dot) dot.classList.toggle('hidden', !changelogEntries.length || localStorage.getItem(UPDATE_LOG_SEEN_KEY) === changelogVersion());
}

function openUpdateLog() {
    const modal = document.getElementById('update-log-modal');
    if (!modal) return;
    localStorage.setItem(UPDATE_LOG_SEEN_KEY, changelogVersion());
    updateWhatsNewDot();
    renderUpdateLog();
    modal.classList.remove('hidden');
}

function closeUpdateLog() {
    const modal = document.getElementById('update-log-modal');
    if (modal) modal.classList.add('hidden');
}

function renderTicker() {
    const ticker = document.getElementById('update-ticker');
    const track = document.getElementById('update-ticker-track');
    if (!ticker || !track || changelogEntries.length === 0) return;

    if (localStorage.getItem(TICKER_DISMISS_KEY) === changelogVersion()) {
        ticker.classList.add('hidden');
        ticker.classList.remove('flex');
        document.body.classList.remove('has-update-ticker');
        return;
    }

    const items = changelogEntries.slice(0, TICKER_HEADLINES).map((entry) =>
        `<span class="ticker-item"><span class="font-semibold text-white">${escapeHtml(entry.title || '')}:</span> ${escapeHtml(entry.headline || '')}</span>`
    ).join('');
    // Two copies side by side so the scroll loops seamlessly (the second is hidden from screen readers)
    track.innerHTML = `<span class="inline-flex">${items}</span><span class="inline-flex" aria-hidden="true">${items}</span>`;

    ticker.classList.remove('hidden');
    ticker.classList.add('flex');
    document.body.classList.add('has-update-ticker');

    // Slow, constant reading speed (~40px per second) whatever the text length
    requestAnimationFrame(() => {
        const halfWidth = track.scrollWidth / 2;
        track.style.setProperty('--ticker-duration', `${Math.max(20, Math.round(halfWidth / 40))}s`);
    });
}

async function initUpdateLog() {
    try {
        const res = await fetch(`${API_BASE}/changelog.json`, { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        changelogEntries = Array.isArray(data) ? data.filter((e) => e && e.title) : [];
    } catch (e) {
        console.warn('Update log unavailable:', e);
        return;
    }

    ['btn-ticker-open-log', 'update-ticker-viewport', 'btn-ticker-all'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', openUpdateLog);
    });
    const btnClose = document.getElementById('btn-ticker-close');
    if (btnClose) {
        btnClose.addEventListener('click', () => {
            localStorage.setItem(TICKER_DISMISS_KEY, changelogVersion());
            renderTicker();
        });
    }
    const modal = document.getElementById('update-log-modal');
    const btnCloseLog = document.getElementById('btn-close-update-log');
    if (btnCloseLog) btnCloseLog.addEventListener('click', closeUpdateLog);
    if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeUpdateLog(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeUpdateLog(); });

    renderTicker();
    updateWhatsNewDot();
}

function downloadClipFile(clipUrl, filename) {
    const downloadUrl = `${clipUrl}?download=true`;
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.setAttribute('download', filename || 'clip.mp4');
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    setTimeout(() => link.remove(), 2000);
    return true;
}

async function handleDownloadSelected() {
    if (selectedClipsSet.size === 0 || !currentResultsData) return;
    const filenames = Array.from(selectedClipsSet);
    const jobId = currentResultsData.job_id;

    // No folder support (e.g. Brave by default, Firefox): one zip, one save window
    if (!SAVE_PICKER_SUPPORTED) {
        if (filenames.length === 1) {
            downloadClipFile(`${API_BASE}/api/clips/${jobId}/${filenames[0]}`, filenames[0]);
        } else {
            downloadClipsZip(jobId, filenames);
        }
        showToast(`Downloading ${filenames.length} clip(s)...`, 'success');
        return;
    }

    // Ask where to save (opens at the last folder used). Must be the first await so the click still counts.
    let dirHandle;
    try {
        dirHandle = await window.showDirectoryPicker({ id: SAVE_PICKER_ID, mode: 'readwrite', startIn: 'downloads' });
    } catch (e) {
        if (isPickerCancel(e)) return; // closed the picker: do nothing
        console.warn('Folder picker failed, using zip download:', e);
        downloadClipsZip(jobId, filenames);
        return;
    }

    if (btnDownloadSelected) btnDownloadSelected.disabled = true;
    showToast(`Saving ${filenames.length} clip(s) to "${dirHandle.name}"...`, 'success');

    let saved = 0;
    const failed = [];
    for (const fname of filenames) {
        try {
            await saveClipToFolder(dirHandle, `${API_BASE}/api/clips/${jobId}/${fname}`, fname);
            saved++;
        } catch (e) {
            console.warn(`Could not save ${fname}:`, e);
            failed.push(fname);
        }
    }

    if (failed.length) {
        showToast(`Saved ${saved}/${filenames.length}. Downloading the other ${failed.length} normally...`, 'error');
        for (const fname of failed) {
            downloadClipFile(`${API_BASE}/api/clips/${jobId}/${fname}`, fname);
            await new Promise((r) => setTimeout(r, 400));
        }
    } else {
        showToast(`Saved all ${saved} clip(s) to "${dirHandle.name}"`, 'success');
    }
    updateSelectedCountUI();
}

function updateClipInHistory(jobId, updatedClip) {
    if (!jobId || !updatedClip) return;
    try {
        const list = getHistory();
        const entry = list.find((item) => item.job_id === jobId);
        if (entry && Array.isArray(entry.clips)) {
            const target = entry.clips.find(
                (c) => c.rank === updatedClip.rank || (updatedClip.filename && c.filename === updatedClip.filename)
            );
            if (target) {
                target.viral_captions = updatedClip.viral_captions;
                target.best_caption = updatedClip.best_caption;
                target.title = updatedClip.title;
                localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(list));
            }
        }
    } catch (e) {
        console.warn('Could not sync caption update to history:', e);
    }
}

function setCaptionsModalLoading(isLoading) {
    if (captionsLoadingIndicator) {
        captionsLoadingIndicator.classList.toggle('hidden', !isLoading);
    }
    if (btnSubmitCaptionFeedback) {
        btnSubmitCaptionFeedback.disabled = isLoading;
    }
    if (captionFeedbackPills) {
        captionFeedbackPills.querySelectorAll('.btn-caption-feedback').forEach((b) => {
            b.disabled = isLoading;
            b.classList.toggle('opacity-50', isLoading);
        });
    }
}

function renderCaptionsModalContent() {
    if (!activeCaptionContext || !activeCaptionContext.clip) return;
    const { clip } = activeCaptionContext;
    const captions = Array.isArray(clip.viral_captions) ? clip.viral_captions : [];
    const bestPick = clip.best_caption || captions[0] || clip.title || 'Generating viral captions...';

    if (captionBestPickText) {
        captionBestPickText.textContent = bestPick;
    }
    if (!captionsOptionsList) return;

    if (!captions.length) {
        captionsOptionsList.innerHTML = `
            <div class="p-4 rounded-xl bg-dark-950/70 border border-white/5 text-center text-slate-400">
                Generating 5–10 viral caption ideas...
            </div>
        `;
        return;
    }

    captionsOptionsList.innerHTML = '';
    captions.forEach((cap, i) => {
        const isBest = cap.trim().toLowerCase() === bestPick.trim().toLowerCase();
        const row = document.createElement('div');
        row.className = `flex items-center justify-between gap-3 p-3 rounded-xl border transition-colors ${
            isBest
                ? 'bg-rose-500/10 border-rose-500/35'
                : 'bg-dark-950/70 border-white/5 hover:border-white/15'
        }`;
        row.innerHTML = `
            <div class="flex items-start gap-2.5 min-w-0 flex-1">
                <span class="w-6 h-6 rounded-lg bg-dark-800 border border-white/10 text-[11px] font-mono font-bold text-slate-300 flex items-center justify-center shrink-0">${i + 1}</span>
                <p class="text-xs sm:text-[13px] font-semibold text-white leading-snug break-words pt-0.5">${escapeHtml(cap)}</p>
            </div>
            <button type="button" class="btn-copy-opt cursor-pointer shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 bg-dark-800 hover:bg-dark-700 border border-white/10 rounded-lg text-[11px] font-semibold text-slate-200 transition-colors">
                ${ICONS.copy}
                <span>Copy</span>
            </button>
        `;
        const copyBtn = row.querySelector('.btn-copy-opt');
        copyBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(cap).then(() => {
                const orig = copyBtn.innerHTML;
                copyBtn.innerHTML = `${ICONS.check}<span>Copied</span>`;
                setTimeout(() => { copyBtn.innerHTML = orig; }, 2000);
                showToast(`Caption #${i + 1} copied!`, 'success');
            });
        });
        captionsOptionsList.appendChild(row);
    });
}

async function requestViralCaptionsUpdate(feedback = null) {
    if (!activeCaptionContext || !activeCaptionContext.clip) return;
    const { clip, onUpdate } = activeCaptionContext;
    const transcript = getClipTranscript(clip) || clip.title || '';
    if (!transcript.trim()) {
        showToast('No clip transcript available to generate captions.', 'error');
        return;
    }

    setCaptionsModalLoading(true);
    try {
        const res = await fetch(`${API_BASE}/api/captions/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...authHeaders() },
            body: JSON.stringify({
                transcript,
                feedback: feedback || null,
                previous_captions: clip.viral_captions || [],
                groq_api_key: settings.groqKey || null,
                gemini_api_key: settings.apiKey || null,
            }),
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.detail || `Failed (${res.status})`);
        }
        const data = await res.json();
        clip.viral_captions = Array.isArray(data.captions) ? data.captions : [];
        clip.best_caption = data.best_pick || clip.viral_captions[0] || clip.title;
        if (clip.best_caption) {
            clip.title = clip.best_caption;
        }
        renderCaptionsModalContent();
        if (typeof onUpdate === 'function') {
            onUpdate(clip);
        }
        if (feedback) {
            showToast(`Refined captions with: "${feedback}"`, 'success');
        }
    } catch (err) {
        showToast(`Caption generation failed: ${err.message}`, 'error');
    } finally {
        setCaptionsModalLoading(false);
    }
}

function openCaptionsModal(clip, onUpdateCallback) {
    if (!captionsModal || !clip) return;
    activeCaptionContext = { clip, onUpdate: onUpdateCallback };
    const filename = clip.filename || `clip_${String(clip.rank).padStart(2, '0')}_score${clip.virality_score}.mp4`;
    if (captionsModalSubtitle) {
        captionsModalSubtitle.textContent = `#${clip.rank} • ${filename} • ${formatDuration(clip.start_time)} - ${formatDuration(clip.end_time)}`;
    }
    if (inputCaptionFeedback) {
        inputCaptionFeedback.value = '';
    }
    renderCaptionsModalContent();
    captionsModal.classList.remove('hidden');

    if (!Array.isArray(clip.viral_captions) || clip.viral_captions.length === 0) {
        requestViralCaptionsUpdate(null);
    }
}

function createClipCard(clip, jobId) {
    const card = document.createElement('div');
    card.className = 'clip-card fade-in';

    const rankClass = clip.rank <= 3 ? `rank-${clip.rank}` : 'rank-default';
    const viralityClass = clip.virality_score >= 75 ? 'virality-high' : clip.virality_score >= 50 ? 'virality-mid' : 'virality-low';
    const filename = clip.filename || `clip_${String(clip.rank).padStart(2, '0')}_score${clip.virality_score}.mp4`;
    const clipUrl = `${API_BASE}/api/clips/${jobId}/${filename}`;
    const clipTranscript = getClipTranscript(clip);
    const bestCaption = clip.best_caption || clip.title;
    const captionCount = Array.isArray(clip.viral_captions) && clip.viral_captions.length ? clip.viral_captions.length : '5–10';
    const posterSvg = encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">` +
        `<rect width="640" height="360" fill="#09090f"/>` +
        `<circle cx="320" cy="165" r="38" fill="rgba(225,29,72,0.18)" stroke="rgba(225,29,72,0.55)" stroke-width="2"/>` +
        `<polygon points="310,148 310,182 338,165" fill="#f43f5e"/>` +
        `<text x="320" y="232" text-anchor="middle" fill="#94a3b8" font-family="sans-serif" font-size="14" font-weight="600">Click Play to Stream Clip #${clip.rank} (${clip.duration.toFixed(1)}s)</text>` +
        `</svg>`
    );

    card.innerHTML = `
        <div class="relative bg-black">
            <!-- Checkbox selection badge -->
            <label class="absolute top-3 right-3 z-10 bg-dark-950/85 backdrop-blur-md border border-white/15 rounded-lg p-1.5 flex items-center justify-center cursor-pointer hover:border-rose-500 transition-colors shadow-lg" title="Select clip for batch download">
                <input type="checkbox" data-filename="${escapeHtml(filename)}" class="clip-select-check w-4 h-4 rounded text-rose-600 bg-dark-900 border-dark-500 cursor-pointer accent-rose-600">
            </label>
            <div class="rank-badge ${rankClass}">#${clip.rank}</div>
            <video controls preload="none" playsinline poster="data:image/svg+xml;utf8,${posterSvg}" src="${clipUrl}" class="w-full">
                Your browser does not support video playback.
            </video>
        </div>
        <div class="p-4 sm:p-5 flex-1 flex flex-col">
            <div class="flex items-center justify-between gap-2 mb-2.5">
                <span class="inline-flex items-center gap-1.5 px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 font-mono rounded-md text-[11px] truncate">
                    ${ICONS.fileVideo}
                    <span class="truncate">${escapeHtml(filename)}</span>
                </span>
                <span class="text-[11px] font-mono text-slate-400 whitespace-nowrap bg-dark-900 px-2 py-0.5 rounded-md border border-white/5">
                    ${formatDuration(clip.start_time)} - ${formatDuration(clip.end_time)}
                </span>
            </div>

            ${categoryBadgeHtml(clip.category)}
            <div class="flex items-start justify-between gap-2 mb-2.5">
                <h3 class="clip-card-title font-bold text-sm sm:text-base text-white flex-1 leading-snug">${escapeHtml(clip.title)}</h3>
            </div>

            <!-- Virality Score Meter -->
            <div class="flex items-center gap-2.5 mb-3">
                <div class="virality-bar flex-1">
                    <div class="virality-bar-fill ${viralityClass}" style="width: ${clip.virality_score}%"></div>
                </div>
                <span class="text-xs font-mono font-extrabold ${clip.virality_score >= 75 ? 'text-emerald-400' : clip.virality_score >= 50 ? 'text-amber-400' : 'text-rose-400'}">
                    ${clip.virality_score}/100
                </span>
            </div>

            <!-- Best Pick In-Video Caption Box -->
            <div class="mb-2.5 bg-gradient-to-br from-rose-500/10 via-dark-950/90 to-indigo-500/10 p-3 rounded-xl border border-rose-500/30">
                <div class="flex items-center justify-between gap-2 mb-1">
                    <span class="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-400">★ Best Pick In-Video Caption</span>
                    <button type="button" class="btn-copy-best-card cursor-pointer inline-flex items-center gap-1 px-2 py-0.5 bg-dark-800 hover:bg-dark-700 border border-white/10 rounded-md text-[10px] font-semibold text-slate-200 transition-colors" title="Copy Best Pick caption">
                        ${ICONS.copy}
                        <span>Copy</span>
                    </button>
                </div>
                <p class="clip-best-caption text-xs font-bold text-white leading-snug mb-2">${escapeHtml(bestCaption)}</p>
                <button type="button" class="btn-open-captions cursor-pointer w-full py-1.5 px-2.5 bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 rounded-lg text-[11px] font-semibold text-indigo-300 transition-colors flex items-center justify-center gap-1.5">
                    <span>✨</span>
                    <span class="btn-open-captions-label">${captionCount} Viral Captions &amp; Feedback</span>
                </button>
            </div>

            <!-- Full Clip Transcript -->
            <div class="mb-2.5 bg-dark-950/70 p-2.5 rounded-xl border border-white/5">
                <span class="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">Clip Transcript</span>
                <p class="text-[11px] text-slate-200 leading-relaxed max-h-24 overflow-y-auto pr-1">
                    ${escapeHtml(clipTranscript)}
                </p>
            </div>

            <!-- Lesson & Value -->
            <p class="text-xs text-slate-400 mb-4 bg-dark-900/70 p-2.5 rounded-xl border border-white/5 leading-relaxed flex-1">
                <span class="text-rose-400 font-semibold">Why It Works:</span> ${escapeHtml(clip.reason)}
            </p>

            <!-- Card Footer Actions -->
            <div class="flex items-center justify-between pt-2 border-t border-white/5 mt-auto">
                <span class="inline-flex items-center gap-1.5 text-[11px] font-mono font-medium px-2.5 py-1 bg-dark-900 border border-white/5 rounded-lg text-slate-400">
                    ${ICONS.clock}
                    <span>${clip.duration.toFixed(1)}s</span>
                </span>
                
                <div class="flex items-center gap-2">
                    <button type="button" class="cursor-pointer btn-copy-transcript inline-flex items-center gap-1.5 px-3 py-1.5 bg-dark-700 hover:bg-dark-600 border border-white/10 rounded-xl text-xs text-slate-200 font-semibold transition-colors duration-200" title="Copy clip transcript to clipboard">
                        ${ICONS.copy}
                        <span>Copy Transcript</span>
                    </button>
                    <a href="${clipUrl}?download=true" download="${filename}" class="btn-download">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
                        </svg>
                        <span>Download</span>
                    </a>
                </div>
            </div>
        </div>
    `;

    const checkbox = card.querySelector('.clip-select-check');
    checkbox.checked = selectedClipsSet.has(filename);
    card.classList.toggle('is-selected', checkbox.checked);
    checkbox.addEventListener('change', () => {
        handleClipCheckboxChange(filename, checkbox.checked, card);
    });

    const cardTitleEl = card.querySelector('.clip-card-title');
    const cardBestEl = card.querySelector('.clip-best-caption');
    const cardBtnLabel = card.querySelector('.btn-open-captions-label');

    const btnCopyBestCard = card.querySelector('.btn-copy-best-card');
    btnCopyBestCard.addEventListener('click', () => {
        const text = (clip.best_caption || clip.title || '').trim();
        if (!text) return;
        navigator.clipboard.writeText(text).then(() => {
            const origHtml = btnCopyBestCard.innerHTML;
            btnCopyBestCard.innerHTML = `${ICONS.check}<span>Copied</span>`;
            setTimeout(() => { btnCopyBestCard.innerHTML = origHtml; }, 2000);
            showToast('Best Pick caption copied!', 'success');
        });
    });

    const btnOpenCaptions = card.querySelector('.btn-open-captions');
    btnOpenCaptions.addEventListener('click', () => {
        openCaptionsModal(clip, (updated) => {
            const nextBest = updated.best_caption || updated.title;
            if (cardTitleEl) cardTitleEl.textContent = nextBest;
            if (cardBestEl) cardBestEl.textContent = nextBest;
            if (cardBtnLabel && Array.isArray(updated.viral_captions)) {
                cardBtnLabel.textContent = `${updated.viral_captions.length} Viral Captions & Feedback`;
            }
            updateClipInHistory(jobId, updated);
        });
    });

    const btnCopy = card.querySelector('.btn-copy-transcript');
    btnCopy.addEventListener('click', () => {
        if (!clipTranscript) {
            showToast('No transcript available for this clip.', 'error');
            return;
        }
        navigator.clipboard.writeText(clipTranscript).then(() => {
            const origHtml = btnCopy.innerHTML;
            btnCopy.innerHTML = `${ICONS.check}<span>Copied</span>`;
            setTimeout(() => { btnCopy.innerHTML = origHtml; }, 2000);
            showToast('Clip transcript copied to clipboard!', 'success');
        }).catch(() => {
            showToast('Failed to copy transcript to clipboard.', 'error');
        });
    });

    const videoEl = card.querySelector('video');
    if (videoEl) {
        videoEl.addEventListener('play', () => {
            document.querySelectorAll('#clips-grid video').forEach((other) => {
                if (other !== videoEl && !other.paused) {
                    other.pause();
                }
            });
        });
    }

    // Ask where to save (opens at the last folder used). Browsers without a save window
    // keep the native <a href="...?download=true" download="..."> link behaviour.
    const btnDownload = card.querySelector('.btn-download');
    if (btnDownload) {
        btnDownload.addEventListener('click', (e) => {
            if (SAVE_PICKER_SUPPORTED) {
                e.preventDefault();
                saveSingleClip(clipUrl, filename);
                return;
            }
            showToast(`Downloading ${filename}...`, 'success');
        });
    }

    return card;
}

// ─── State Management ────────────────────────────────────────────────────────

function switchState(state) {
    currentState = state;

    stateUpload.classList.add('hidden');
    stateProcessing.classList.add('hidden');
    stateResults.classList.add('hidden');
    stateError.classList.add('hidden');

    switch (state) {
        case 'upload':
            stateUpload.classList.remove('hidden');
            break;
        case 'processing':
            stateProcessing.classList.remove('hidden');
            break;
        case 'results':
            stateResults.classList.remove('hidden');
            break;
        case 'error':
            stateError.classList.remove('hidden');
            break;
    }
}

function showError(message) {
    errorMessage.textContent = message;
    switchState('error');
}

function resetApp() {
    stopPolling();
    stopMessageRotation();

    currentJobId = null;
    selectedFile = null;

    dropZoneContent.classList.remove('hidden');
    filePreview.classList.add('hidden');
    btnGenerate.disabled = true;
    btnGenerate.innerHTML = `<span>Generate Viral Clips</span>${ICONS.bolt}`;
    uploadProgress.classList.add('hidden');
    uploadProgressBar.style.width = '0%';
    fileInput.value = '';
    inputYoutubeUrl.value = '';

    progressCircle.style.strokeDashoffset = 339.292;
    progressPercent.textContent = '0%';

    for (let i = 1; i <= 3; i++) {
        const el = document.getElementById(`step-${i}`);
        el.className = el.className.replace(/step-active|step-done/g, '').trim();
    }

    clipsGrid.innerHTML = '';
    switchState('upload');
    switchInputTab(activeInputTab);
}

async function handleRetry() {
    if (!currentJobId) {
        resetApp();
        return;
    }
    switchState('processing');
    await startProcessing(currentJobId);
}

// ─── Loading Messages ────────────────────────────────────────────────────────

function startMessageRotation() {
    messageIndex = 0;
    processingMessage.textContent = loadingMessages[0];

    messageInterval = setInterval(() => {
        messageIndex = (messageIndex + 1) % loadingMessages.length;
        processingMessage.style.opacity = '0';
        setTimeout(() => {
            processingMessage.textContent = loadingMessages[messageIndex];
            processingMessage.style.opacity = '1';
        }, 250);
    }, 4500);
}

function stopMessageRotation() {
    if (messageInterval) {
        clearInterval(messageInterval);
        messageInterval = null;
    }
}

// ─── Toast Notifications ─────────────────────────────────────────────────────

function showToast(message, type = 'error') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'success' ? 'toast-success' : ''}`;
    toast.innerHTML = `
        <div class="flex items-start gap-2.5">
            ${type === 'error' ? ICONS.alertCircle : ICONS.checkCircle}
            <p class="text-xs font-medium text-slate-200 flex-1 leading-snug">${escapeHtml(message)}</p>
            <button type="button" aria-label="Dismiss notification" class="cursor-pointer text-slate-400 hover:text-white leading-none p-0.5" onclick="this.closest('.toast').remove()">
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
        </div>
    `;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideOut 0.25s ease-in forwards';
        setTimeout(() => toast.remove(), 250);
    }, 4500);
}

// ─── Utilities ───────────────────────────────────────────────────────────────

function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    return (bytes / (1024 * 1024 * 1024)).toFixed(1) + ' GB';
}

function formatDuration(seconds) {
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min}:${sec.toString().padStart(2, '0')}`;
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
