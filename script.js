/**
 * ============================================================
 *  VoterTrust AI — script.js
 *  Sections:
 *    1. Firebase Imports
 *    2. Firebase Configuration (placeholder)
 *    3. Firebase Initialization
 *    4. Language Toggle (English / Hindi)
 *    5. Web Speech API (speaker icon)
 *    6. Firestore Data Fetch & Render
 *    7. UI Animations
 *    8. App Initialization
 * ============================================================
 */


/* ============================================================
   1.  FIREBASE IMPORTS
   ============================================================ */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getFirestore, collection, getDocs }
    from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";


/* ============================================================
   2.  FIREBASE CONFIGURATION  ← replace every "YOUR_…" value
   ============================================================ */
const firebaseConfig = {
    apiKey: "AIzaSyDR2r0ACoAiG3yrJUy7n7Ue6RzPIbuRPns",
    authDomain: "votertrustai.firebaseapp.com",
    projectId: "votertrustai",
    storageBucket: "votertrustai.firebasestorage.app",
    messagingSenderId: "796608271735",
    appId: "1:796608271735:web:727ac5aead1d705f56bd72",
    measurementId: "G-V7FK84L4LR"
};


/* ============================================================
   3.  FIREBASE INITIALIZATION
   ============================================================ */
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);


/* ============================================================
   4.  LANGUAGE TOGGLE  (English ↔ Hindi)
   ============================================================ */

/** Tracks the currently active language: 'en' | 'hi' */
let currentLanguage = 'en';

/** Pre-cached browser voices — filled once on page load, reused synchronously. */
let cachedVoices = [];

/**
 * All UI strings in both languages.
 * Keys must match the `data-translate="…"` attributes used in the HTML.
 */
const translations = {
    en: {
        // Header / branding
        'app-title': 'VoterTrust AI',

        // Hero section
        'hero-badge': 'Election 2026',
        'hero-title-1': 'Empowering Voters with',
        'hero-title-2': 'Trust & Transparency',
        'hero-subtitle': 'Your AI-powered companion for accurate, unbiased, and real-time election awareness. Make your voice count.',
        'btn-start': 'Get Started',
        'btn-learn': 'Learn More',

        // Election Timeline section
        'section-timeline': 'Election',
        'section-timeline-hl': 'Timeline',
        'section-timeline-sub': 'Stay informed about the upcoming electoral milestones.',
        'phase-1-date': 'Phase 1 • April 15, 2026',
        'phase-1-title': 'Voter Registration Deadline',
        'phase-1-desc': 'Last day to register to vote or update your existing registration details. Ensure your name is on the electoral roll.',
        'phase-2-date': 'Phase 2 • May 1, 2026',
        'phase-2-title': 'Manifesto Analysis Release',
        'phase-2-desc': 'VoterTrust AI publishes comprehensive, unbiased analysis of all major party manifestos.',
        'phase-3-date': 'Phase 3 • May 20, 2026',
        'phase-3-title': 'Election Day',
        'phase-3-desc': "Cast your vote at your designated polling station. Don't forget to carry your valid ID.",
        'phase-4-date': 'Phase 4 • May 25, 2026',
        'phase-4-title': 'Results Declaration',
        'phase-4-desc': 'Live, AI-verified tracking of election results as they are officially announced.',

        // Security / Myths vs Facts section
        'section-security': 'Security',
        'section-security-hl': 'Awareness',
        'section-security-sub': 'Know the truth. Debunking common election myths with facts.',
        'loading-data': 'Loading election data...',

        // Myths vs Facts standalone page
        'mvf-eyebrow': 'Election Education',
        'mvf-title-1': 'Myths',
        'mvf-title-2': 'Facts',
        'mvf-subtitle': 'Cut through the noise. We debunk the most common misconceptions about voting — so you can make informed decisions.',
        'mvf-search-placeholder': 'Search myths or facts…',
        'mvf-filter-all': 'All',
        'mvf-filter-voting': 'Voting',
        'mvf-filter-reg': 'Registration',
        'mvf-filter-sec': 'Security',
        'mvf-no-results': 'No results found. Try a different search term.',

        // Footer
        'footer-text': '© 2026 VoterTrust AI. Empowering Democracy.',
        'btn-view-myths': 'View All Myths & Facts'
    },

    hi: {
        // Header / branding
        'app-title': 'वोटरट्रस्ट एआई',

        // Hero section
        'hero-badge': 'चुनाव 2026',
        'hero-title-1': 'मतदाताओं को सशक्त बनाना',
        'hero-title-2': 'विश्वास और पारदर्शिता के साथ',
        'hero-subtitle': 'सटीक, निष्पक्ष और वास्तविक समय की चुनाव जागरूकता के लिए आपका एआई-संचालित साथी। अपनी आवाज़ को महत्व दें।',
        'btn-start': 'शुरू करें',
        'btn-learn': 'और जानें',

        // Election Timeline section
        'section-timeline': 'चुनाव',
        'section-timeline-hl': 'समयरेखा',
        'section-timeline-sub': 'आगामी चुनावी मील के पत्थर के बारे में सूचित रहें।',
        'phase-1-date': 'चरण 1 • 15 अप्रैल, 2026',
        'phase-1-title': 'मतदाता पंजीकरण की अंतिम तिथि',
        'phase-1-desc': 'वोट देने के लिए पंजीकरण करने या अपने मौजूदा पंजीकरण विवरण को अपडेट करने का अंतिम दिन। सुनिश्चित करें कि आपका नाम मतदाता सूची में है।',
        'phase-2-date': 'चरण 2 • 1 मई, 2026',
        'phase-2-title': 'घोषणापत्र विश्लेषण जारी',
        'phase-2-desc': 'वोटरट्रस्ट एआई सभी प्रमुख पार्टी घोषणापत्रों का व्यापक, निष्पक्ष विश्लेषण प्रकाशित करता है।',
        'phase-3-date': 'चरण 3 • 20 मई, 2026',
        'phase-3-title': 'चुनाव का दिन',
        'phase-3-desc': 'अपने निर्धारित मतदान केंद्र पर अपना वोट डालें। अपना वैध आईडी कार्ड ले जाना न भूलें।',
        'phase-4-date': 'चरण 4 • 25 मई, 2026',
        'phase-4-title': 'परिणाम घोषणा',
        'phase-4-desc': 'आधिकारिक तौर पर घोषित होते ही चुनाव परिणामों की लाइव, एआई-सत्यापित ट्रैकिंग।',

        // Security / Myths vs Facts section
        'section-security': 'सुरक्षा',
        'section-security-hl': 'जागरूकता',
        'section-security-sub': 'सच जानो। तथ्यों के साथ आम चुनावी मिथकों का भंडाफोड़।',
        'loading-data': 'चुनाव डेटा लोड हो रहा है...',

        // Myths vs Facts standalone page
        'mvf-eyebrow': 'चुनाव शिक्षा',
        'mvf-title-1': 'मिथक',
        'mvf-title-2': 'तथ्य',
        'mvf-subtitle': 'शोर को काटें। हम मतदान के बारे में सबसे सामान्य भ्रांतियों को दूर करते हैं — ताकि आप सूचित निर्णय ले सकें।',
        'mvf-search-placeholder': 'मिथक या तथ्य खोजें…',
        'mvf-filter-all': 'सभी',
        'mvf-filter-voting': 'मतदान',
        'mvf-filter-reg': 'पंजीकरण',
        'mvf-filter-sec': 'सुरक्षा',
        'mvf-no-results': 'कोई परिणाम नहीं मिला। कोई अलग खोज शब्द आज़माएं।',

        // Footer
        'footer-text': '© 2026 वोटरट्रस्ट एआई. लोकतंत्र को सशक्त बनाना।',
        'btn-view-myths': 'सभी मिथक और तथ्य देखें'
    }
};

/**
 * Applies `lang` to every element that carries a `data-translate` attribute,
 * updates `[data-lang-en][data-lang-hi]` dynamic elements, and toggles the
 * active class on the EN / HI buttons.
 *
 * @param {'en'|'hi'} lang
 */
function setLanguage(lang) {
    if (!translations[lang]) return;
    currentLanguage = lang;

    // Set the <html lang="…"> attribute for screen-readers
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';

    // ── Static translated elements (data-translate) ──────────────────────
    document.querySelectorAll('[data-translate]').forEach(el => {
        const key = el.getAttribute('data-translate');
        if (translations[lang][key] !== undefined) {
            el.textContent = translations[lang][key];
        }
    });

    // ── Search input placeholders ─────────────────────────────────────────
    document.querySelectorAll('[data-translate-placeholder]').forEach(el => {
        const key = el.getAttribute('data-translate-placeholder');
        if (translations[lang][key] !== undefined) {
            el.placeholder = translations[lang][key];
        }
    });

    // ── Dynamic elements rendered by JS (data-lang-en / data-lang-hi) ────
    document.querySelectorAll('[data-lang-en][data-lang-hi]').forEach(el => {
        el.textContent = el.getAttribute(`data-lang-${lang}`);
    });

    // ── Language-toggle button active states ──────────────────────────────
    const btnEn = document.getElementById('btn-en');
    const btnHi = document.getElementById('btn-hi');
    if (btnEn && btnHi) {
        btnEn.classList.toggle('active', lang === 'en');
        btnHi.classList.toggle('active', lang === 'hi');
        btnEn.setAttribute('aria-pressed', String(lang === 'en'));
        btnHi.setAttribute('aria-pressed', String(lang === 'hi'));
    }

    // Stop any speech that was playing in the previous language
    if (window.speechSynthesis && window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
    }

    // Re-bind speaker buttons so dynamically-injected cards use the new language
    bindSpeakerButtons();
}


/* ============================================================
   5.  WEB SPEECH API  (speaker icon → read text aloud)
   ============================================================ */

/**
 * Speaks `text` fully synchronously — no async/await — so Chrome's
 * user-gesture requirement for audio is never broken.
 * cachedVoices is populated at init time via loadVoices().
 *
 * @param {string} text - The text to be read aloud.
 */
function speakText(text) {
    const synth = window.speechSynthesis;

    if (!synth) {
        console.warn('Web Speech API is not supported in this browser.');
        return;
    }

    // Cancel any speech in progress
    if (synth.speaking) synth.cancel();

    const targetLang = currentLanguage === 'hi' ? 'hi-IN' : 'en-US';

    // Exact locale match only — never assign an English voice for Hindi
    // (no voice set = Chrome auto-uses its online Hindi TTS)
    const voice = cachedVoices.find(v => v.lang === targetLang) || null;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang  = targetLang;
    utterance.rate  = 0.85;
    utterance.pitch = 1;
    if (voice) utterance.voice = voice;

    // Chrome bug: cancel() leaves engine paused; resume() unblocks it
    synth.resume();
    synth.speak(utterance);
}

/**
 * Collects readable text from a `.speak-container` element and calls `speakText`.
 * Priority order:
 *   1. Elements with `data-translate` (static translated text)
 *   2. Elements with `data-lang-en` / `data-lang-hi` (dynamic cards)
 *   3. Fallback — any visible <h3>, <h4>, <p>, <span> inside the container
 *
 * @param {HTMLElement} container - The `.speak-container` wrapping element.
 */
function readContainer(container) {
    // 1. Static translated elements
    const staticParts = Array.from(container.querySelectorAll('[data-translate]'))
        .map(el => el.textContent.trim())
        .filter(Boolean);

    // 2. Dynamic card elements
    const dynamicParts = Array.from(container.querySelectorAll('[data-lang-en][data-lang-hi]'))
        .map(el => el.textContent.trim())
        .filter(Boolean);

    let textToSpeak = [...staticParts, ...dynamicParts].join('. ');

    // 3. Fallback
    if (!textToSpeak) {
        textToSpeak = Array.from(container.querySelectorAll('h3, h4, p, span'))
            .filter(el => !el.closest('.btn-speak'))  // exclude the button icon
            .map(el => el.textContent.trim())
            .filter(Boolean)
            .join('. ');
    }

    if (textToSpeak) speakText(textToSpeak);
}

/**
 * Attaches click listeners to every `.btn-speak` button on the page.
 * Uses node-cloning to prevent duplicate event listeners when called
 * multiple times (e.g. after dynamic content is injected).
 */
function bindSpeakerButtons() {
    document.querySelectorAll('.btn-speak').forEach(btn => {
        // Replace the node to wipe previous listeners
        const fresh = btn.cloneNode(true);
        btn.parentNode.replaceChild(fresh, btn);

        fresh.addEventListener('click', e => {
            e.preventDefault();
            e.stopPropagation();

            const container = e.currentTarget.closest('.speak-container');
            if (container) readContainer(container);
        });
    });
}


/* ============================================================
   6.  FIRESTORE DATA FETCH & RENDER  (Myths vs Facts cards)
   ============================================================ */

/**
 * Fetches election myth/fact records from the Firestore `election_data`
 * collection and renders them into `#myths-facts-container`.
 *
 * Expected document fields:
 *   myth  — the myth text (single field)
 *   fact  — the fact text (single field)
 */
async function fetchMythsVsFacts() {
    const container = document.getElementById('myths-facts-container');
    const loader    = document.getElementById('myths-loader');
    if (!container) return;

    try {
        const snapshot = await getDocs(collection(db, 'election_data'));
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        // Hide the loader
        if (loader) loader.style.display = 'none';

        let html = '';

        if (data.length === 0) {
            html = `
            <p class="loading-state"
               data-lang-en="No election data found."
               data-lang-hi="कोई चुनाव डेटा नहीं मिला।">
                ${currentLanguage === 'en' ? 'No election data found.' : 'कोई चुनाव डेटा नहीं मिला।'}
            </p>`;
        } else {
            data.forEach(item => {
                // Read the actual Firestore fields: 'myth' and 'fact'
                const mythText = item.myth || '';
                const factText = item.fact || '';

                // Guard: skip documents that have neither field
                if (!mythText && !factText) return;

                html += `
                <div class="myth-card speak-container" role="listitem">
                    <button class="btn-speak btn-speak-sm" aria-label="Read out text" title="Read text">
                        <i class="fas fa-volume-up"></i>
                    </button>

                    <span class="myth-badge badge-myth"
                          data-lang-en="Myth"
                          data-lang-hi="मिथक">
                        ${currentLanguage === 'en' ? 'Myth' : 'मिथक'}
                    </span>
                    <h4 data-lang-en="${mythText}"
                        data-lang-hi="${mythText}">${mythText}</h4>

                    <span class="myth-badge badge-fact"
                          data-lang-en="Fact"
                          data-lang-hi="तथ्य">
                        ${currentLanguage === 'en' ? 'Fact' : 'तथ्य'}
                    </span>
                    <p data-lang-en="${factText}"
                       data-lang-hi="${factText}">${factText}</p>
                </div>`;
            });

            // If all items were skipped (missing fields)
            if (!html) {
                html = `
                <p class="loading-state"
                   data-lang-en="Data fields missing. Ensure documents have 'myth' and 'fact' fields."
                   data-lang-hi="डेटा फ़ील्ड अनुपस्थित हैं। सुनिश्चित करें कि दस्तावेज़ में 'myth' और 'fact' फ़ील्ड हैं।">
                    ${currentLanguage === 'en'
                        ? "Data fields missing. Ensure documents have 'myth' and 'fact' fields."
                        : "डेटा फ़ील्ड अनुपस्थित हैं। सुनिश्चित करें कि दस्तावेज़ में 'myth' और 'fact' फ़ील्ड हैं।"}
                </p>`;
            }
        }

        container.innerHTML = html;

        // Re-attach speaker buttons for the newly injected cards
        bindSpeakerButtons();

    } catch (err) {
        console.error('Error fetching myths data:', err);
        if (loader) {
            loader.innerHTML = `
                <div style="color:#ef4444; margin-bottom:1rem;">
                    <i class="fas fa-exclamation-triangle fa-2x"></i>
                </div>
                <p data-lang-en="Failed to load election data. Please try again later."
                   data-lang-hi="चुनाव डेटा लोड करने में विफल। कृपया बाद में पुनः प्रयास करें।">
                    ${currentLanguage === 'en'
                    ? 'Failed to load election data. Please try again later.'
                    : 'चुनाव डेटा लोड करने में विफल। कृपया बाद में पुनः प्रयास करें।'}
                </p>
                <p style="font-size:0.8rem; margin-top:1rem; color:var(--text-muted);">
                    Error: ${err.message}
                </p>`;
        }
    }
}



/* ============================================================
   7.  UI ANIMATIONS
   ============================================================ */

/**
 * Fades-in `.timeline-item` elements as they scroll into view,
 * and adds a subtle shadow to the header on scroll.
 */
function initAnimations() {
    // IntersectionObserver for timeline items
    const observer = new IntersectionObserver(
        entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
        { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );
    document.querySelectorAll('.timeline-item').forEach(el => observer.observe(el));

    // Header shadow on scroll
    window.addEventListener('scroll', () => {
        const header = document.querySelector('.header');
        if (!header) return;
        if (window.scrollY > 50) {
            header.style.background = 'rgba(15, 23, 42, 0.95)';
            header.style.boxShadow = '0 4px 20px rgba(0,0,0,0.2)';
        } else {
            header.style.background = 'rgba(15, 23, 42, 0.8)';
            header.style.boxShadow = 'none';
        }
    }, { passive: true });
}


/* ============================================================
   8.  APP INITIALIZATION
   ============================================================ */

/**
 * Entry point — runs after the DOM is fully loaded.
 */
function init() {
    // ── Pre-load voices (must run before any click handler) ──────────────
    const synth = window.speechSynthesis;
    if (synth) {
        cachedVoices = synth.getVoices();
        if (cachedVoices.length === 0) {
            synth.addEventListener('voiceschanged', () => {
                cachedVoices = synth.getVoices();
            }, { once: true });
        }
    }

    // ── Language toggle buttons ───────────────────────────────────────────
    const btnEn = document.getElementById('btn-en');
    const btnHi = document.getElementById('btn-hi');
    if (btnEn) btnEn.addEventListener('click', () => setLanguage('en'));
    if (btnHi) btnHi.addEventListener('click', () => setLanguage('hi'));

    // ── Initial render ────────────────────────────────────────────────────
    initAnimations();
    bindSpeakerButtons();
    setLanguage('en');          // default language on page load

    // ── Fetch dynamic Firestore data ──────────────────────────────────────
    fetchMythsVsFacts();
}

document.addEventListener('DOMContentLoaded', init);
