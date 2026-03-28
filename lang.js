/* ================================
   STUDENT HUB — lang.js
   Phase 5: Multi-Language Support
   Languages: English, Zulu, Xhosa, Afrikaans
   ================================ */

const TRANSLATIONS = {

  en: {
    name: 'English',
    flag: '🇿🇦',
    nav: {
      home: 'Home', study: 'Study', caps: 'CAPS',
      opportunities: 'Opportunities', motivation: 'Motivation',
      tools: 'Tools', resources: 'Resources', dashboard: 'Dashboard',
      teachers: 'Teachers', contact: 'Contact', signin: 'Sign In', signout: 'Sign Out',
    },
    hero: {
      badge: 'Built for South African Students',
      heading: 'Upgrade Your Student Life.',
      sub: 'Study smarter. Find opportunities. Build discipline. Everything you need to win — in one place.',
      cta1: 'Explore Hub', cta2: 'Start Studying',
    },
    features: {
      label: "What's Inside",
      heading: 'Everything You Need',
      sub: 'Four powerful tools to help you study, grow, and succeed.',
    },
    study: {
      label: 'Level Up', heading: 'Study Smarter',
      sub: 'Proven techniques, a built-in Pomodoro timer, and focus strategies used by top students worldwide.',
      timer_start: 'Start', timer_pause: 'Pause', timer_resume: 'Resume', timer_reset: 'Reset',
    },
    common: {
      free: 'Free', always: 'Always', explore: 'Explore →',
      get_started: 'Get Started', learn_more: 'Learn More',
      send: 'Send Message', back_to_top: '↑',
    },
    footer: {
      copy: '© 2026 Student Hub · Built by Synapse Systems · CAPS Aligned',
    },
  },

  zu: {
    name: 'isiZulu',
    flag: '🇿🇦',
    nav: {
      home: 'Ikhaya', study: 'Funda', caps: 'CAPS',
      opportunities: 'Amathuba', motivation: 'Ukukhuthazwa',
      tools: 'Amathuluzi', resources: 'Izinsiza', dashboard: 'Ikhasi Lami',
      teachers: 'Othisha', contact: 'Xhumana Nathi', signin: 'Ngena', signout: 'Phuma',
    },
    hero: {
      badge: 'Yakhiwe Ngabafundi baseNingizimu Afrika',
      heading: 'Lungisa Impilo Yakho Njengomfundi.',
      sub: 'Funda ngokukhalipha. Thola amathuba. Qina. Konke okudingekayo ukuze uphumelele — endaweni eyodwa.',
      cta1: 'Hlola I-Hub', cta2: 'Qala Ukufunda',
    },
    features: {
      label: 'Okungaphakathi',
      heading: 'Konke Okudingekayo',
      sub: 'Amathuluzi amane anamandla akusiza ekufundeni, ukukhula, nokuphumelela.',
    },
    study: {
      label: 'Qhubekela Phambili', heading: 'Funda Ngokukhalipha',
      sub: 'Izindlela ezihambelana nezifundo, isikhathi se-Pomodoro, nezindlela zokugxila.',
      timer_start: 'Qala', timer_pause: 'Misa', timer_resume: 'Qhubeka', timer_reset: 'Buyisela',
    },
    common: {
      free: 'Mahhala', always: 'Njalo', explore: 'Hlola →',
      get_started: 'Qala', learn_more: 'Funda Kabanzi',
      send: 'Thumela Umlayezo', back_to_top: '↑',
    },
    footer: {
      copy: '© 2026 Student Hub · Yakhiwe ngu-Synapse Systems · CAPS Ihambisana',
    },
  },

  xh: {
    name: 'isiXhosa',
    flag: '🇿🇦',
    nav: {
      home: 'Ikhaya', study: 'Funda', caps: 'CAPS',
      opportunities: 'Amathuba', motivation: 'Inkuthazo',
      tools: 'Izixhobo', resources: 'Izixhobo', dashboard: 'Ikhasi Lam',
      teachers: 'Ootitshala', contact: 'Qhagamshelana', signin: 'Ngena', signout: 'Phuma',
    },
    hero: {
      badge: 'Yakhiwe Ngabafundi baseNtshona Afrika',
      heading: 'Lungisa Ubomi Bakho Njengomfundi.',
      sub: 'Funda ngobuchule. Fumana amathuba. Ziqeqeshe. Konke okufunekayo ukuphumelela — kwindawo enye.',
      cta1: 'Phonononga I-Hub', cta2: 'Qala Ukufunda',
    },
    features: {
      label: 'Okungaphakathi',
      heading: 'Konke Okufunekayo',
      sub: 'Izixhobo ezine ezinamandla zokunceda ekufundeni, ukukhula, nokuphumelela.',
    },
    study: {
      label: 'Qhubekela Phambili', heading: 'Funda Ngobuchule',
      sub: 'Iindlela ezihambelana, ixesha le-Pomodoro, neendlela zokugxila.',
      timer_start: 'Qala', timer_pause: 'Misa', timer_resume: 'Qhubeka', timer_reset: 'Buyisela',
    },
    common: {
      free: 'Simahla', always: 'Ngalo Lonke Ixesha', explore: 'Phonononga →',
      get_started: 'Qala', learn_more: 'Funda Ngakumbi',
      send: 'Thumela Umyalezo', back_to_top: '↑',
    },
    footer: {
      copy: '© 2026 Student Hub · Yakhiwe ngu-Synapse Systems · CAPS Ihambelana',
    },
  },

  af: {
    name: 'Afrikaans',
    flag: '🇿🇦',
    nav: {
      home: 'Tuis', study: 'Studeer', caps: 'CAPS',
      opportunities: 'Geleenthede', motivation: 'Motivering',
      tools: 'Gereedskap', resources: 'Hulpbronne', dashboard: 'My Paneel',
      teachers: 'Onderwysers', contact: 'Kontak', signin: 'Teken In', signout: 'Teken Uit',
    },
    hero: {
      badge: 'Gebou vir Suid-Afrikaanse Studente',
      heading: 'Verbeter Jou Studentelewe.',
      sub: 'Studeer slimmer. Vind geleenthede. Bou dissipline. Alles wat jy nodig het om te wen — op een plek.',
      cta1: 'Verken Hub', cta2: 'Begin Studeer',
    },
    features: {
      label: "Wat's Binne",
      heading: 'Alles Wat Jy Nodig Het',
      sub: 'Vier kragtige gereedskap om jou te help studeer, groei en slaag.',
    },
    study: {
      label: 'Vorder', heading: 'Studeer Slimmer',
      sub: 'Bewese tegnieke, 'n ingeboude Pomodoro-timer, en fokusstrategieë.',
      timer_start: 'Begin', timer_pause: 'Pouseer', timer_resume: 'Hervat', timer_reset: 'Herstel',
    },
    common: {
      free: 'Gratis', always: 'Altyd', explore: 'Verken →',
      get_started: 'Begin', learn_more: 'Leer Meer',
      send: 'Stuur Boodskap', back_to_top: '↑',
    },
    footer: {
      copy: '© 2026 Student Hub · Gebou deur Synapse Systems · CAPS Belyn',
    },
  },
};

/* ================================
   LANGUAGE ENGINE
   ================================ */
const Lang = {
  current: 'en',

  init() {
    const saved = localStorage.getItem('sh-lang') || 'en';
    this.apply(saved);
    this.renderSwitcher();
  },

  apply(code) {
    if (!TRANSLATIONS[code]) code = 'en';
    this.current = code;
    localStorage.setItem('sh-lang', code);

    const t = TRANSLATIONS[code];
    document.documentElement.lang = code === 'zu' ? 'zu' : code === 'xh' ? 'xh' : code === 'af' ? 'af' : 'en';

    // Apply nav translations
    this._translateNav(t.nav);

    // Apply data-lang attributes across the page
    document.querySelectorAll('[data-lang]').forEach(el => {
      const key = el.dataset.lang;
      const val = this._resolve(t, key);
      if (val) el.textContent = val;
    });

    // Update switcher active state
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === code);
    });
  },

  _translateNav(nav) {
    const map = {
      'index.html':          nav.home,
      'study.html':          nav.study,
      'curriculum.html':     nav.caps,
      'opportunities.html':  nav.opportunities,
      'motivation.html':     nav.motivation,
      'tools.html':          nav.tools,
      'resources.html':      nav.resources,
      'dashboard.html':      nav.dashboard,
      'teacher-portal.html': nav.teachers,
      'contact.html':        nav.contact,
    };
    document.querySelectorAll('.nav-links a, .mobile-nav a').forEach(a => {
      const href = a.getAttribute('href');
      if (map[href]) a.textContent = map[href];
    });
  },

  _resolve(obj, path) {
    return path.split('.').reduce((acc, key) => acc?.[key], obj);
  },

  renderSwitcher() {
    const switchers = document.querySelectorAll('.lang-switcher');
    switchers.forEach(sw => {
      sw.innerHTML = Object.entries(TRANSLATIONS).map(([code, t]) => `
        <button class="lang-btn ${code === this.current ? 'active' : ''}"
          data-lang="${code}"
          onclick="Lang.apply('${code}')"
          title="${t.name}">
          ${t.flag} ${t.name}
        </button>
      `).join('');
    });
  }
};

// Auto-init when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => Lang.init());
} else {
  Lang.init();
}
