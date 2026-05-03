/**
 * myths-facts.js
 * Self-contained module for the "Myths vs Facts about Voting" section.
 * Works standalone on myths-facts.html OR can be embedded in index.html.
 *
 * Features:
 *  - English / Hindi bilingual toggle
 *  - Live search + category filter
 *  - Scroll-driven card entrance animations
 *  - Web Speech API text-to-speech per card
 *  - Modular IIFE — zero global pollution
 */

const MythsFactsModule = (() => {

    /* ── 1. DATA ─────────────────────────────────────────────── */

    const cards = [
        {
            id: 'mvf-1',
            category: 'voting',
            myth_en: 'Your vote doesn\'t matter — one vote can\'t change the outcome.',
            fact_en:  'Elections have been decided by single-digit margins. Every vote shapes policy, local leadership, and national direction.',
            myth_hi: 'आपका वोट मायने नहीं रखता — एक वोट से कोई फर्क नहीं पड़ता।',
            fact_hi:  'चुनाव कभी-कभी एक-अंकीय अंतर से तय हुए हैं। हर वोट नीति, स्थानीय नेतृत्व और राष्ट्रीय दिशा को आकार देता है।',
        },
        {
            id: 'mvf-2',
            category: 'registration',
            myth_en: 'If you\'re registered in one place, you can vote anywhere.',
            fact_en:  'You must vote at the polling booth assigned to your registered address. Check your voter slip for the correct booth.',
            myth_hi: 'अगर आप एक जगह पंजीकृत हैं, तो आप कहीं भी वोट दे सकते हैं।',
            fact_hi:  'आपको अपने पंजीकृत पते पर नियत मतदान केंद्र पर ही वोट देना होगा। सही बूथ के लिए अपना वोटर स्लिप देखें।',
        },
        {
            id: 'mvf-3',
            category: 'security',
            myth_en: 'Electronic Voting Machines (EVMs) can be easily hacked.',
            fact_en:  'EVMs are standalone, air-gapped devices with no internet or wireless connection. They are thoroughly audited by independent agencies.',
            myth_hi: 'इलेक्ट्रॉनिक वोटिंग मशीन (EVM) को आसानी से हैक किया जा सकता है।',
            fact_hi:  'EVM स्टैंडअलोन, एयर-गैप्ड डिवाइस हैं जिनका इंटरनेट या वायरलेस कनेक्शन नहीं होता। इन्हें स्वतंत्र एजेंसियों द्वारा पूरी तरह ऑडिट किया जाता है।',
        },
        {
            id: 'mvf-4',
            category: 'voting',
            myth_en: 'You need to show several documents to vote; it\'s too complicated.',
            fact_en:  'You only need one valid photo ID. Your Voter ID card, Aadhaar, PAN, or passport are all accepted at the booth.',
            myth_hi: 'वोट देने के लिए कई दस्तावेज़ दिखाने होते हैं; यह बहुत जटिल है।',
            fact_hi:  'आपको केवल एक वैध फोटो आईडी चाहिए। वोटर आईडी कार्ड, आधार, पैन या पासपोर्ट — सभी बूथ पर स्वीकार किए जाते हैं।',
        },
        {
            id: 'mvf-5',
            category: 'registration',
            myth_en: 'You cannot register to vote if you\'ve moved recently.',
            fact_en:  'You can update your address on the electoral roll online at voters.eci.gov.in any time before the registration deadline.',
            myth_hi: 'अगर आप हाल ही में स्थानांतरित हुए हैं तो आप मतदाता पंजीकरण नहीं करा सकते।',
            fact_hi:  'आप पंजीकरण की अंतिम तारीख से पहले किसी भी समय voters.eci.gov.in पर ऑनलाइन अपना पता अपडेट कर सकते हैं।',
        },
        {
            id: 'mvf-6',
            category: 'security',
            myth_en: 'Your vote is not secret — someone can find out how you voted.',
            fact_en:  'The ballot is completely secret by law. Booth officials cannot see your selection, and EVM data is anonymised.',
            myth_hi: 'आपका वोट गुप्त नहीं है — कोई जान सकता है कि आपने किसे वोट दिया।',
            fact_hi:  'कानून द्वारा मतपत्र पूरी तरह गुप्त है। बूथ अधिकारी आपका चुनाव नहीं देख सकते, और EVM डेटा गुमनाम होता है।',
        },
        {
            id: 'mvf-7',
            category: 'voting',
            myth_en: 'Voting takes too long — the queues are unbearable.',
            fact_en:  'Average booth wait time is under 15 minutes. The Voter Turnout App shows real-time queue lengths at every booth near you.',
            myth_hi: 'वोट देने में बहुत समय लगता है — कतारें असहनीय होती हैं।',
            fact_hi:  'औसत बूथ प्रतीक्षा समय 15 मिनट से कम है। Voter Turnout App आपके पास के हर बूथ पर रियल-टाइम कतार की लंबाई दिखाता है।',
        },
        {
            id: 'mvf-8',
            category: 'registration',
            myth_en: 'Overseas Indians living abroad cannot vote in Indian elections.',
            fact_en:  'NRIs can register as overseas voters and vote at their registered constituency in India or via postal ballot.',
            myth_hi: 'विदेश में रहने वाले अनिवासी भारतीय भारतीय चुनावों में वोट नहीं दे सकते।',
            fact_hi:  'NRI विदेशी मतदाता के रूप में पंजीकरण करा सकते हैं और भारत में अपने पंजीकृत क्षेत्र में या डाक मतपत्र के माध्यम से वोट दे सकते हैं।',
        },
    ];

    /* ── 2. TRANSLATIONS ─────────────────────────────────────── */

    const i18n = {
        en: {
            'app-title':              'VoterTrust AI',
            'mvf-eyebrow':            'Election Education',
            'mvf-title-1':            'Myths',
            'mvf-title-2':            'Facts',
            'mvf-subtitle':           'Cut through the noise. We debunk the most common misconceptions about voting — so you can make informed decisions.',
            'mvf-search-placeholder': 'Search myths or facts…',
            'mvf-filter-all':         'All',
            'mvf-filter-voting':      'Voting',
            'mvf-filter-reg':         'Registration',
            'mvf-filter-sec':         'Security',
            'mvf-badge-myth':         'Myth',
            'mvf-badge-fact':         'Fact ✓',
            'mvf-no-results':         'No results found. Try a different search term.',
            'mvf-count':              (n, t) => `Showing ${n} of ${t} cards`,
            'footer-text':            '© 2026 VoterTrust AI. Empowering Democracy.',
        },
        hi: {
            'app-title':              'वोटरट्रस्ट एआई',
            'mvf-eyebrow':            'चुनाव शिक्षा',
            'mvf-title-1':            'मिथक',
            'mvf-title-2':            'तथ्य',
            'mvf-subtitle':           'सच्चाई जानें। हम मतदान के सबसे सामान्य भ्रांतियों को तथ्यों के साथ दूर करते हैं — ताकि आप सूचित निर्णय ले सकें।',
            'mvf-search-placeholder': 'मिथक या तथ्य खोजें…',
            'mvf-filter-all':         'सभी',
            'mvf-filter-voting':      'मतदान',
            'mvf-filter-reg':         'पंजीकरण',
            'mvf-filter-sec':         'सुरक्षा',
            'mvf-badge-myth':         'मिथक',
            'mvf-badge-fact':         'तथ्य ✓',
            'mvf-no-results':         'कोई परिणाम नहीं मिला। कोई अलग खोज शब्द आज़माएं।',
            'mvf-count':              (n, t) => `${t} में से ${n} कार्ड दिखाए जा रहे हैं`,
            'footer-text':            '© 2026 वोटरट्रस्ट एआई. लोकतंत्र को सशक्त बनाना।',
        },
    };

    /* ── 3. STATE ─────────────────────────────────────────────── */

    let lang           = 'en';
    let activeFilter   = 'all';
    let searchQuery    = '';
    let speakingId     = null;
    const synth        = window.speechSynthesis;
    let cachedVoices   = [];   // populated once at init, reused synchronously

    /* ── 4. DOM HELPERS ──────────────────────────────────────── */

    const $  = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

    /* ── 5. LANGUAGE ─────────────────────────────────────────── */

    const applyTranslations = () => {
        const t = i18n[lang];

        // Static data-translate elements
        $$('[data-translate]').forEach(el => {
            const key = el.dataset.translate;
            if (typeof t[key] === 'string') el.textContent = t[key];
        });

        // Search placeholder
        const search = $('#mvf-search');
        if (search) search.placeholder = t['mvf-search-placeholder'];

        // Lang buttons aria-pressed
        const btnEn = $('#btn-en');
        const btnHi = $('#btn-hi');
        if (btnEn) { btnEn.classList.toggle('active', lang === 'en'); btnEn.setAttribute('aria-pressed', lang === 'en'); }
        if (btnHi) { btnHi.classList.toggle('active', lang === 'hi'); btnHi.setAttribute('aria-pressed', lang === 'hi'); }

        // Re-render cards with new language
        renderCards();

        // Stop any speech
        if (synth && synth.speaking) synth.cancel();
        speakingId = null;
    };

    /* ── 6. FILTER & SEARCH ──────────────────────────────────── */

    const getVisibleCards = () => {
        const q = searchQuery.toLowerCase().trim();
        return cards.filter(c => {
            const matchCategory = activeFilter === 'all' || c.category === activeFilter;
            if (!matchCategory) return false;
            if (!q) return true;
            const myth = (lang === 'en' ? c.myth_en : c.myth_hi).toLowerCase();
            const fact  = (lang === 'en' ? c.fact_en  : c.fact_hi).toLowerCase();
            return myth.includes(q) || fact.includes(q);
        });
    };

    /* ── 7. RENDER ───────────────────────────────────────────── */

    const buildCard = (card) => {
        const t       = i18n[lang];
        const mythTxt = lang === 'en' ? card.myth_en : card.myth_hi;
        const factTxt = lang === 'en' ? card.fact_en  : card.fact_hi;
        const tagMap  = { voting: lang === 'en' ? 'Voting' : 'मतदान', registration: lang === 'en' ? 'Registration' : 'पंजीकरण', security: lang === 'en' ? 'Security' : 'सुरक्षा' };

        const el = document.createElement('article');
        el.className   = 'mvf-card';
        el.dataset.id  = card.id;
        el.setAttribute('role', 'listitem');
        el.setAttribute('aria-label', `${t['mvf-badge-myth']}: ${mythTxt}`);

        el.innerHTML = `
            <div class="mvf-card-myth">
                <span class="mvf-badge mvf-badge--myth">
                    <i class="fas fa-times-circle" aria-hidden="true"></i>
                    ${t['mvf-badge-myth']}
                </span>
                <h3>${mythTxt}</h3>
            </div>
            <div class="mvf-card-fact">
                <span class="mvf-badge mvf-badge--fact">
                    <i class="fas fa-check-circle" aria-hidden="true"></i>
                    ${t['mvf-badge-fact']}
                </span>
                <p>${factTxt}</p>
            </div>
            <div class="mvf-card-footer">
                <span class="mvf-tag"># ${tagMap[card.category] || card.category}</span>
                <button
                    class="mvf-speak-btn"
                    data-card-id="${card.id}"
                    aria-label="${lang === 'en' ? 'Read aloud' : 'ज़ोर से पढ़ें'}"
                    title="${lang === 'en' ? 'Read aloud' : 'ज़ोर से पढ़ें'}"
                >
                    <i class="fas fa-volume-up" aria-hidden="true"></i>
                </button>
            </div>
        `;

        return el;
    };

    const renderCards = () => {
        const grid   = $('#mvf-grid');
        const empty  = $('#mvf-empty');
        const count  = $('#mvf-count');
        if (!grid) return;

        const visible = getVisibleCards();
        const total   = cards.length;

        grid.innerHTML = '';

        if (visible.length === 0) {
            if (empty) empty.hidden = false;
        } else {
            if (empty) empty.hidden = true;
            visible.forEach((card, idx) => {
                const el = buildCard(card);
                grid.appendChild(el);
                // Stagger entrance
                requestAnimationFrame(() => {
                    setTimeout(() => el.classList.add('mvf-card--visible'), idx * 60);
                });
            });
        }

        // Bind speak buttons
        bindSpeakButtons();

        // Update count text
        if (count) {
            const fn = i18n[lang]['mvf-count'];
            count.textContent = typeof fn === 'function' ? fn(visible.length, total) : '';
        }
    };

    /* ── 8. SPEECH ────────────────────────────────────────────── */

    /**
     * Speaks text synchronously (no await) so Chrome's user-gesture
     * requirement for audio is never broken.
     * Voices are pre-cached in init() via loadVoices().
     */
    const speak = (text, cardId) => {
        if (!synth) return;

        // Toggle off — click again while speaking to stop
        if (synth.speaking) {
            synth.cancel();
            if (speakingId === cardId) {
                updateSpeakButton(cardId, false);
                speakingId = null;
                return;
            }
        }

        if (speakingId) updateSpeakButton(speakingId, false);

        const targetLang = lang === 'hi' ? 'hi-IN' : 'en-US';

        // Exact locale match only — never assign an English voice for Hindi
        // (no voice set = Chrome auto-uses its online Hindi TTS)
        const voice = cachedVoices.find(v => v.lang === targetLang) || null;

        const utt  = new SpeechSynthesisUtterance(text);
        utt.lang   = targetLang;
        utt.rate   = 0.85;
        utt.pitch  = 1;
        if (voice) utt.voice = voice;

        utt.onstart = () => { speakingId = cardId; updateSpeakButton(cardId, true); };
        utt.onend   = () => { speakingId = null;   updateSpeakButton(cardId, false); };
        utt.onerror = (e) => {
            console.warn('TTS error:', e.error);
            speakingId = null;
            updateSpeakButton(cardId, false);
        };

        // Chrome bug: cancel() leaves engine paused; resume() unblocks it
        synth.resume();
        synth.speak(utt);
    };


    const updateSpeakButton = (cardId, isSpeaking) => {
        const btn = $(`[data-card-id="${cardId}"]`);
        if (!btn) return;
        btn.classList.toggle('speaking', isSpeaking);
        const icon = btn.querySelector('i');
        if (icon) icon.className = isSpeaking ? 'fas fa-stop' : 'fas fa-volume-up';
    };

    const bindSpeakButtons = () => {
        $$('.mvf-speak-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const cardId = btn.dataset.cardId;
                const card   = cards.find(c => c.id === cardId);
                if (!card) return;
                const myth = lang === 'en' ? card.myth_en : card.myth_hi;
                const fact  = lang === 'en' ? card.fact_en  : card.fact_hi;
                const text  = `${i18n[lang]['mvf-badge-myth']}. ${myth}. ${i18n[lang]['mvf-badge-fact']}. ${fact}`;
                speak(text, cardId);
            });
        });
    };

    /* ── 9. SCROLL ANIMATION (IntersectionObserver) ──────────── */

    const initScrollObserver = () => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('mvf-card--visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        // Re-observe whenever grid updates
        const grid = $('#mvf-grid');
        if (!grid) return;

        const gridObserver = new MutationObserver(() => {
            $$('.mvf-card:not(.mvf-card--visible)', grid).forEach(el => observer.observe(el));
        });
        gridObserver.observe(grid, { childList: true });
    };

    /* ── 10. HEADER SCROLL EFFECT ────────────────────────────── */

    const initHeaderScroll = () => {
        const header = $('.header');
        if (!header) return;
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                header.style.background    = 'rgba(15, 23, 42, 0.95)';
                header.style.boxShadow     = '0 4px 20px rgba(0,0,0,0.2)';
            } else {
                header.style.background    = 'rgba(15, 23, 42, 0.8)';
                header.style.boxShadow     = 'none';
            }
        }, { passive: true });
    };

    /* ── 11. BIND UI EVENTS ──────────────────────────────────── */

    const bindEvents = () => {
        // Language buttons
        const btnEn = $('#btn-en');
        const btnHi = $('#btn-hi');
        if (btnEn) btnEn.addEventListener('click', () => { lang = 'en'; applyTranslations(); });
        if (btnHi) btnHi.addEventListener('click', () => { lang = 'hi'; applyTranslations(); });

        // Search
        const search = $('#mvf-search');
        if (search) {
            search.addEventListener('input', (e) => {
                searchQuery = e.target.value;
                renderCards();
            });
        }

        // Filter buttons
        $$('.mvf-filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                activeFilter = btn.dataset.filter;
                $$('.mvf-filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                renderCards();
            });
        });
    };

    /* ── 12. INIT ────────────────────────────────────────────── */

    /** Pre-loads browser voices so speak() can run fully synchronously. */
    const loadVoices = () => {
        if (!synth) return;
        cachedVoices = synth.getVoices();
        if (cachedVoices.length === 0) {
            synth.addEventListener('voiceschanged', () => {
                cachedVoices = synth.getVoices();
            }, { once: true });
        }
    };

    const init = () => {
        loadVoices();          // must be first — fills cachedVoices before any click
        applyTranslations();   // sets language & renders cards
        bindEvents();
        initScrollObserver();
        initHeaderScroll();
    };

    return { init };

})();

document.addEventListener('DOMContentLoaded', MythsFactsModule.init);
