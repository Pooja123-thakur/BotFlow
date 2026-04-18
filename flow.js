/**
 * flow.js — Flow Management Layer
 * All conversation logic, intent routing, step handlers, and decision-making.
 * Depends on: data.js (CONFIG, INTENTS, RESPONSES, FAQS, PRICING, HOLIDAY_INFO, BOOKING_FORMS),
 *             ui.js (DOM helpers, modal).
 */

/* ─── Inline SVG icon helpers for quick-reply buttons ──────── */
const _QI = {
  visa:      `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/><line x1="6" y1="15" x2="9" y2="15"/><line x1="12" y1="15" x2="15" y2="15"/></svg>`,
  docs:      `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
  holiday:   `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
  expert:    `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  flight:    `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>`,
  hotel:     `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  insurance: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`,
  combo:     `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-4 0v2"/><path d="M8 7V5a2 2 0 0 0-4 0v2"/><line x1="12" y1="12" x2="12" y2="16"/><line x1="10" y1="14" x2="14" y2="14"/></svg>`,
  flightVisa:`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>`,
  ticket:    `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z"/></svg>`,
  tourism:   `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
  business:  `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><line x1="12" y1="12" x2="12" y2="16"/><line x1="10" y1="14" x2="14" y2="14"/></svg>`,
  family:    `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  study:     `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
  stay:      `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  other:     `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>`,
  pricing:   `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
  info:      `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  check:     `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`,
};
function _qi(key, label) {
  return `<span style="display:inline-flex;align-items:center;gap:5px">${_QI[key] || ''}${label}</span>`;
}

/* ─── Conversation State ────────────────────────────────────── */
const S = {
  chatStarted:  false,
  step:         null,
  data:         {},
  flowType:     null,
  visaData:     {},
  pendingYesNo: null,
  /** Top-bar shortcut: which strip is “open” + scroll target for repeat clicks */
  rscActive:     null,
  rscAnchorEl:   null,
  /** Last main service opened (persists across typed sends) — used for fresh hub vs reuse */
  lastOpenedMainService: null,
  /** Last opened section intent key for reuse/scroll behavior */
  lastSectionIntent: null,
  /** First FAQ Help Center mount in this chat session (for shortcut greeting UX) */
  faqHelpCenterOpened: false,
};

function clearStep() {
  S.step        = null;
  S.data        = {};
  S.flowType    = null;
  S.pendingYesNo = null;
}

function clearRscActive() {
  S.rscActive = null;
  S.rscAnchorEl = null;
  document.querySelectorAll('.rsc-btn.rsc-active').forEach(b => b.classList.remove('rsc-active'));
}

function _rscBtnIdFromKey(key) {
  if (key === 'docs') return 'rsc-docs';
  if (key === 'visa') return 'rsc-visa';
  if (key === 'holiday') return 'rsc-holiday';
  if (key === 'faq') return 'rsc-faq';
  return null;
}

function setRscActive(key) {
  S.rscActive = key;
  document.querySelectorAll('.rsc-btn').forEach(b => b.classList.remove('rsc-active'));
  const id = _rscBtnIdFromKey(key);
  const btn = id ? document.getElementById(id) : null;
  if (btn) btn.classList.add('rsc-active');
}

function pulseRscBtn(id) {
  const b = document.getElementById(id);
  if (!b) return;
  b.classList.remove('rsc-flash');
  void b.offsetWidth;
  b.classList.add('rsc-flash');
  setTimeout(() => b.classList.remove('rsc-flash'), 650);
}

function pulseExpertBtn() {
  const b = document.querySelector('.rexpbtn');
  if (!b) return;
  b.classList.remove('rexp-flash');
  void b.offsetWidth;
  b.classList.add('rexp-flash');
  setTimeout(() => b.classList.remove('rexp-flash'), 650);
}

/** Wipes thread + state so the next panel open is a new chat (welcome, etc.). */
function resetChatToFreshSession() {
  const m = document.getElementById('rmsgs');
  if (m) m.innerHTML = '';
  hideTyping();
  clearStep();
  S.chatStarted = false;
  if (typeof setCtxBadge === 'function') setCtxBadge(null, null);
  S.visaData = {};
  S.lastOpenedMainService = null;
  S.lastSectionIntent = null;
  S.faqHelpCenterOpened = false;
  clearRscActive();
  const bar = document.getElementById('rshortcuts');
  if (bar) bar.classList.remove('visible');
  const inp = document.getElementById('rminp');
  if (inp) {
    inp.value = '';
    inp.style.height = 'auto';
  }
  document.querySelectorAll('.end-chat-card').forEach(n => n.remove());
}

function setPendingYesNo(onYes, onNo) {
  S.pendingYesNo = { yes: onYes, no: onNo };
}

function _findIntentAnchor(intentKey) {
  if (!intentKey) return null;
  return document.querySelector(`.ric[data-intent-key="${intentKey}"], .rmsg[data-intent-key="${intentKey}"]`);
}

function _focusExistingIntent(intentKey) {
  const anchor = _findIntentAnchor(intentKey);
  if (!anchor || !anchor.isConnected) return false;
  rScToContentStart(anchor);
  const nav = document.querySelector(`.rqrrow-v[data-intent-key="${intentKey}"]`);
  if (nav && nav.isConnected) rScToContentStart(nav);
  return true;
}

function _reuseIfSameIntent(intentKey) {
  if (S.lastSectionIntent !== intentKey) return false;
  return _focusExistingIntent(intentKey);
}

function _markIntentOpened(intentKey, anchorEl) {
  S.lastSectionIntent = intentKey;
  if (anchorEl) anchorEl.dataset.intentKey = intentKey;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/* ══════════════════════════════════════════════════════════════
   SECTION 1 — ENTRY POINTS
══════════════════════════════════════════════════════════════ */

function popupFlow(type) {
  closePopup();
  openPanel();

  if (!S.chatStarted) {
    S.chatStarted = true;
    setTimeout(() => {
      if      (type === 'visa')    { startWelcomeAndVisa();    }
      else if (type === 'docs')    { startWelcomeAndDocs();    }
      else if (type === 'holiday') { startWelcomeAndHoliday(); }
      else if (type === 'expert')  { startWelcome(); setTimeout(rShowExpert, 400); }
      else                         { startWelcome();            }
    }, 80);
  } else {
    if      (type === 'visa')    { startVisaFlow();       }
    else if (type === 'docs')    { showTravelDocsMenu();  }
    else if (type === 'holiday') { startHolidayFlow();    }
    else if (type === 'expert')  { rShowExpert();         }
    else                         { showMainMenu();         }
  }
}

/* ─── Sticky shortcut bar ───────────────────────────────────── */
function showShortcutBar() {
  const bar = document.getElementById('rshortcuts');
  if (bar) bar.classList.add('visible');
}

/* ─── Welcome messages ──────────────────────────────────────── */
function startWelcome() {
  showShortcutBar();
  botMsgAfterTyping(`Hi there! Welcome to <strong>${CONFIG.brandName}</strong>. How can I help you today?`, 480);
  setTimeout(() => {
    showQuickBtns([
      { l: _qi('visa',    'Visa Services'),        fn: startVisaFlow        },
      { l: _qi('docs',    'Travel Documentation'), fn: showTravelDocsMenu   },
      { l: _qi('holiday', 'Holiday Packages'),     fn: startHolidayFlow     },
    ]);
  }, 980);
}

function startWelcomeAndVisa() {
  showShortcutBar();
  botMsgAfterTyping(`Welcome! Let's get started with <strong>visa services</strong>.`, 420);
  setTimeout(startVisaFlow, 880);
}
function startWelcomeAndDocs() {
  showShortcutBar();
  botMsgAfterTyping(`Welcome! Let's sort out your <strong>travel documents</strong>.`, 420);
  setTimeout(showTravelDocsMenu, 880);
}
function startWelcomeAndHoliday() {
  showShortcutBar();
  botMsgAfterTyping(`Welcome! Let's explore <strong>holiday packages</strong>.`, 420);
  setTimeout(startHolidayFlow, 880);
}

/* ══════════════════════════════════════════════════════════════
   SECTION 2 — CONVERSATIONAL INTENT HANDLERS
══════════════════════════════════════════════════════════════ */

function handleGreeting()  { botMsgAfterTyping(pick(RESPONSES.greetings), 450);  setTimeout(showMainMenu, 980); }
function handleHowAreYou() { botMsgAfterTyping(pick(RESPONSES.howAreYou), 450);  setTimeout(showMainMenu, 980); }
function handleWhoAreYou() {
  botMsgAfterTyping(RESPONSES.whoAreYou, 500);
  setTimeout(() => {
    showQuickBtns([
      { l: _qi('visa',    'Visa Services'),        fn: startVisaFlow      },
      { l: _qi('docs',    'Travel Documentation'), fn: showTravelDocsMenu },
      { l: _qi('holiday', 'Holiday Packages'),     fn: startHolidayFlow   },
      { l: _qi('expert',  'Contact Us'),           fn: rShowExpert        },
    ]);
  }, 1040);
}

function handleYes() {
  if (S.pendingYesNo) { const fn = S.pendingYesNo.yes; S.pendingYesNo = null; fn(); }
  else { botMsg("Great! 😊 Let me know what you'd like to do."); setTimeout(showMainMenu, 400); }
}

function handleNo() {
  if (S.pendingYesNo) { const fn = S.pendingYesNo.no; S.pendingYesNo = null; fn(); }
  else {
    botMsg('No problem! Did you want to try something else, or wrap up the chat for now?');
    setTimeout(() => {
      showQuickBtns([
        { l: _qi('visa', 'Main menu'),  fn: () => { userBub('Main menu'); showMainMenu(); } },
        { l: `<span style="display:inline-flex;align-items:center;gap:5px"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>End chat</span>`, fn: () => { userBub('End chat'); closingMsg(); } },
      ]);
    }, 350);
  }
}

function handleThanks() {
  botMsg(pick(RESPONSES.thanks));
  setTimeout(() => {
    botMsg("Is there anything else I can help you with?");
    setTimeout(() => {
      setPendingYesNo(
        () => { userBub('Yes'); showMainMenu(); },
        () => { userBub('No');  closingMsg();   }
      );
      showQuickBtns([
        { l: 'Yes, help me with something', fn: () => { S.pendingYesNo = null; showMainMenu(); } },
        { l: "No, I'm good thank you",       fn: () => { S.pendingYesNo = null; closingMsg();  } },
      ]);
    }, 350);
  }, 400);
}

function handleBye() {
  botMsg(RESPONSES.bye);
  setTimeout(() => {
    resetChatToFreshSession();
    closePanel();
  }, 1800);
}

/* ══════════════════════════════════════════════════════════════
   SECTION 3 — VISA FLOW
══════════════════════════════════════════════════════════════ */

/* ── Visa service: compact starter questions + grouped accordion ── */
function _getVisaHelpCenterCtaConfig(question) {
  const q = _normalizeVisaQuestion(question);
  const checkEligibilityQs = new Set([
    'which type of visa are you looking for',
    'do we need a visa for this country',
    'what types of visa are available',
  ]);
  const applyNowQs = new Set([
    'do you support online visa application',
    'do you provide appointment booking support',
    'what is the step by step visa process',
    'how is visa application submitted',
    'how to apply for visa services',
  ]);

  if (checkEligibilityQs.has(q)) {
    return { primary: 'check', secondary: null };
  }
  if (applyNowQs.has(q)) {
    return { primary: 'apply', secondary: null };
  }
  if (q === 'how do we track visa status') {
    return { primary: 'expert', secondary: 'check' };
  }
  return { primary: 'expert', secondary: null };
}

function _renderVisaFaqAnswerCard(question, answer) {
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">❓ Visa Question</div>` +
    `<div class="ric-title">${rEsc(question)}</div>` +
    `<div class="ric-desc">${rEsc(answer || 'Our team can guide you based on your destination and profile.')}</div>` +
    `<div class="ric-note">ℹ️ Final visa decision is always made by the embassy/consulate.</div>` +
    `<div class="ric-acts"></div>`;
  const cta = _getVisaHelpCenterCtaConfig(question);
  const a = el.querySelector('.ric-acts');

  const addApplyNow = (primary) => {
    if (primary) mkLink(a, 'rbp', 'Apply Now', `${CONFIG.appUrl}/visa-services`);
    else mkLink(a, 'rbg', 'Apply Now', `${CONFIG.appUrl}/visa-services`);
  };
  const addCheckEligibility = (primary) => {
    if (primary) mkLink(a, 'rbp', _qi('info', 'Check Eligibility'), `${CONFIG.appUrl}/visa-services`);
    else mkLink(a, 'rbg', _qi('info', 'Check Eligibility'), `${CONFIG.appUrl}/visa-services`);
  };
  const addTalkToExpert = (primary) => {
    const cls = primary ? 'rbp' : 'rbg';
    mkBtn(a, cls, _qi('expert', 'Talk to Expert'), () => { rShowExpert(); });
  };

  if (cta.primary === 'apply') addApplyNow(true);
  else if (cta.primary === 'check') addCheckEligibility(true);
  else addTalkToExpert(true);

  if (cta.secondary === 'apply') addApplyNow(false);
  else if (cta.secondary === 'check') addCheckEligibility(false);
  else if (cta.secondary === 'expert') addTalkToExpert(false);

  // Back should reveal the reopened Visa Help Center section at the bottom.
  mkBtn(a, 'rbg', '⬅ Back', () => {
    startVisaFlow({ keepPosition: true });
    setTimeout(() => rScBot(), 420);
  });
  appendEl(el);
  return el;
}

function _normalizeVisaQuestion(text) {
  return String(text || '').toLowerCase().replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function _hasInsuranceKeyword(text) {
  const q = String(text || '');
  return /\binsurance\b|\binsuran\w*\b|\bisnurance\b/i.test(q);
}

function _visaQuestionSectionLabel(sectionId) {
  if (sectionId === 'basics') return 'Application Basics';
  if (sectionId === 'documents') return 'Documents & Templates';
  if (sectionId === 'pricing') return 'Fees, Pricing & Refunds';
  if (sectionId === 'process') return 'Process, Interview & Appointment';
  if (sectionId === 'tracking') return 'Status, Results & Next Steps';
  return 'Other Visa Questions';
}

function _visaQuestionSectionId(question) {
  const q = _normalizeVisaQuestion(question);
  const exactSectionMap = {
    'which type of visa are you looking for': 'basics',
    'do we need a visa for this country': 'basics',
    'what types of visa are available': 'basics',
    'what is visa assistance service': 'basics',
    'how long is visa assistance support valid': 'basics',
    'what are checklist documents for visa application': 'documents',
    'what should i carry on visa interview day': 'documents',
    'do you provide checklist documents by country': 'documents',
    'do you provide templates like cover letter and sponsorship letter': 'documents',
    'how much does visa assistance cost': 'pricing',
    'what is total estimated cost with docs': 'pricing',
    'what is refund policy for visa assistance': 'pricing',
    'do you have questions about the visa process': 'process',
    'do you support online visa application': 'process',
    'do you provide appointment booking support': 'process',
    'what is the step by step visa process': 'process',
    'how is visa application submitted': 'process',
    'who can attend the visa interview': 'process',
    'how can i prepare for visa interview questions': 'process',
    'how to apply for visa services': 'process',
    'do you provide visa approval and rejection statistics': 'tracking',
    'what happens if visa is rejected': 'tracking',
    'what should we do once visa is approved': 'tracking',
    'how do we track visa status': 'tracking',
    'does visa assistance guarantee approval': 'tracking',
    'are you visa agents': 'other',
  };
  if (exactSectionMap[q]) return exactSectionMap[q];
  if (/\b(cost|price|pricing|fee|refund|total|charges?)\b/.test(q)) return 'pricing';
  if (/\b(document|checklist|template|cover letter|sponsorship|carry)\b/.test(q)) return 'documents';
  if (/\b(track|status|approved|approval|rejected|rejection)\b/.test(q)) return 'tracking';
  if (/\b(appointment|interview|submit|submitted|process|step|apply|application)\b/.test(q)) return 'process';
  if (/\b(type|available|assist|agent|support|service|visa for)\b/.test(q)) return 'basics';
  return 'other';
}

function _buildVisaQuestionGroups() {
  const sectionOrder = ['basics', 'documents', 'pricing', 'process', 'tracking', 'other'];
  const grouped = sectionOrder.map(id => ({ id, title: _visaQuestionSectionLabel(id), items: [] }));
  const pushed = new Set();
  const indexById = grouped.reduce((acc, g, idx) => {
    acc[g.id] = idx;
    return acc;
  }, {});

  const ensurePush = (item, sectionOverride) => {
    const key = _normalizeVisaQuestion(item && item.q);
    if (!key || pushed.has(key)) return;
    pushed.add(key);
    const sectionId = sectionOverride || _visaQuestionSectionId(item.q);
    const idx = indexById[sectionId] != null ? indexById[sectionId] : indexById.other;
    grouped[idx].items.push(item);
  };

  // Include the two previously hardcoded visa questions in grouped options.
  ensurePush({
    q: 'Which type of visa are you looking for?',
    e: '🌍',
    fn: () => { userBub('Type of visa'); showVisaTypes(); },
  }, 'basics');
  ensurePush({
    q: 'Do you have questions about the visa process?',
    e: '❓',
    fn: () => { userBub('Visa process questions'); startVisaQuestionnaire(); },
  }, 'process');

  const kbFaq = (((window.KB || {}).services || {}).visa || {}).faq || [];
  kbFaq.forEach(item => {
    if (!item || !item.q) return;
    ensurePush({
      q: item.q,
      e: '•',
      fn: () => {
        const answerEl = _renderVisaFaqAnswerCard(item.q, item.a);
        setTimeout(() => {
          showVisaServiceBtns(answerEl, { keepPosition: true });
          rScToContentStart(answerEl);
        }, 260);
      },
    });
  });

  return grouped.filter(g => g.items.length > 0);
}

function tryRouteVisaQuestionCatalog(lo, txt) {
  const input = _normalizeVisaQuestion(txt);
  if (!input) return false;

  const specialQuestions = [
    {
      q: 'Which type of visa are you looking for?',
      match: _normalizeVisaQuestion('Which type of visa are you looking for?'),
      fn: () => showVisaTypes(),
    },
    {
      q: 'Do you have questions about the visa process?',
      match: _normalizeVisaQuestion('Do you have questions about the visa process?'),
      fn: () => startVisaQuestionnaire(),
    },
  ];

  for (const item of specialQuestions) {
    if (input === item.match || input.includes(item.match) || item.match.includes(input)) {
      item.fn();
      return true;
    }
  }

  const faqItems = (((window.KB || {}).services || {}).visa || {}).faq || [];
  const inputWords = input.split(' ').filter(w => w.length > 2);
  const hasVisaContext = /\bvisa|embassy|vfs|consulate|appointment|interview|checklist|documents?|refund|approval|rejection|status\b/i.test(lo);

  let best = null;
  let bestScore = 0;
  faqItems.forEach(item => {
    if (!item || !item.q) return;
    const qNorm = _normalizeVisaQuestion(item.q);
    if (!qNorm) return;

    if (input === qNorm || input.includes(qNorm) || (input.length > 11 && qNorm.includes(input))) {
      best = item;
      bestScore = 1;
      return;
    }

    if (!hasVisaContext) return;
    const qWords = qNorm.split(' ').filter(w => w.length > 2);
    const overlap = inputWords.filter(w => qWords.includes(w)).length;
    const score = qWords.length ? overlap / qWords.length : 0;
    if (overlap >= 2 && score > bestScore) {
      best = item;
      bestScore = score;
    }
  });

  if (best && bestScore >= 0.35) {
    _renderVisaFaqAnswerCard(best.q, best.a);
    return true;
  }

  return false;
}

function showVisaServiceBtns(anchorEl, opts = {}) {
  _clearNavRows('visa');
  const wrap = document.createElement('div');
  wrap.className = 'rqrrow-v visa-q-wrap';
  wrap.dataset.navKind = 'visa';

  const ctaRow = document.createElement('div');
  ctaRow.className = 'visa-cta-row';
  const ctaItems = [
    { l: 'Apply Now',         fn: () => { userBub('Apply Now');         window.open(`${CONFIG.appUrl}/visa-services`, '_blank');      showVisaApplySuccess(); } },
    { l: 'Check Eligibility', fn: () => {
        userBub('Check Eligibility');
        window.open(`${CONFIG.appUrl}/visa-services`, '_blank');
        setTimeout(() => {
          botMsg("Hope you were able to check your eligibility successfully. If not, you can contact our support team for assistance.");
          setTimeout(() => {
            const el = makeExpertCard();
            const a  = el.querySelector('.ric-acts');
            mkLink(a, 'rbp', 'WhatsApp Us',          `https://wa.me/${CONFIG.expertWhatsApp.replace(/\D/g, '')}`);
            mkBtn(a,  'rbg', '⬅ Back',               () => { el.remove(); showTravelDocsMenu(); });
            mkBtn(a,  'rbg', 'Back to Visa Services', () => { el.remove(); startVisaFlow(); });
            appendEl(el, { skipScroll: true });
            setTimeout(() => showVisaServiceBtns(el), 400);
          }, 500);
        }, 400);
      } },
    { l: 'Pricing',           fn: () => { userBub('Pricing'); showVisaPricing(); } },
  ];
  ctaItems.forEach(item => {
    const btn = document.createElement('button');
    btn.className = 'rqr rqr-primary visa-cta-pill';
    btn.textContent = item.l;
    btn.onclick = () => { clearRscActive(); item.fn(); };
    ctaRow.appendChild(btn);
  });
  wrap.appendChild(ctaRow);

  const grouped = _buildVisaQuestionGroups();
  const moreWrap = document.createElement('div');
  moreWrap.className = 'visa-accordion-wrap';
  const hdr = document.createElement('div');
  hdr.className = 'visa-accordion-head';
  hdr.innerHTML = `<span class="visa-accordion-kicker">Visa Help Center</span><span class="visa-accordion-sub">Tap a topic to view questions</span>`;
  moreWrap.appendChild(hdr);

  grouped.forEach(group => {
    const item = document.createElement('div');
    item.className = 'visa-accordion-item';

    const toggle = document.createElement('button');
    toggle.className = 'visa-accordion-toggle';
    toggle.type = 'button';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.innerHTML = `<span>${group.title}</span><span class="visa-accordion-caret">⌄</span>`;

    const panel = document.createElement('div');
    panel.className = 'visa-accordion-panel';
    group.items.forEach(qItem => {
      panel.appendChild(_makeAccordionQuestionBtn(qItem.q, () => { clearRscActive(); qItem.fn(); }));
    });

    _setAccordionToggle(toggle, item, panel);

    item.appendChild(toggle);
    item.appendChild(panel);
    moreWrap.appendChild(item);
  });

  wrap.appendChild(moreWrap);
  document.getElementById('rmsgs').appendChild(wrap);
  if (!opts.keepPosition && anchorEl) rScToContentStart(anchorEl);
  else if (!opts.keepPosition) rScBot();
}

function startVisaFlow(opts = {}) {
  if (!opts.keepPosition && _reuseIfSameIntent('visa-main')) return;
  clearStep();
  if (typeof setCtxBadge === 'function') setCtxBadge(_QI.visa, 'Visa Services');

  const switchedFromOtherService =
    S.lastOpenedMainService != null && S.lastOpenedMainService !== 'visa';
  const forceFresh = opts.forceFresh === true || switchedFromOtherService;
  const reuseHub = !forceFresh;

  let existingHub = document.querySelector('.ric[data-visa-hub="1"]');
  if (reuseHub && existingHub && existingHub.isConnected) {
    setRscActive('visa');
    S.lastOpenedMainService = 'visa';
    S.rscAnchorEl = existingHub;
    if (!opts.keepPosition) rScToContentStart(existingHub);
    setTimeout(() => showVisaServiceBtns(existingHub, { keepPosition: !!opts.keepPosition }), 280);
    if (opts.fromShortcut) pulseRscBtn('rsc-visa');
    return;
  }

  if (forceFresh) {
    document.querySelectorAll('.ric[data-visa-hub="1"]').forEach(node => {
      node.removeAttribute('data-visa-hub');
    });
  }

  setRscActive('visa');
  S.lastOpenedMainService = 'visa';
  S.lastSectionIntent = 'visa-main';

  const el = document.createElement('div');
  el.className = 'ric';
  el.dataset.visaHub = '1';
  el.innerHTML =
    `<div class="ric-badge">Visa Services</div>` +
    `<div class="ric-title">What is Our Visa Service?</div>` +
    `<div class="ric-desc">We provide <strong>end-to-end visa assistance</strong> for travellers worldwide — from document preparation to submission support. Our experts ensure your application is complete, accurate, and embassy-verified.</div>` +
    `<div class="ric-features">` +
      ['Schengen (26 countries)', 'United Kingdom', 'United States & Canada', 'Asia Pacific', 'Middle East & Africa', 'All other destinations']
        .map(f => `<div class="ric-feat-item"><span class="feat-check">✓</span><span>${f}</span></div>`).join('') +
    `</div>` +
    `<div class="ric-note" style="margin-top:10px">➡️ Our service fee starts from <strong>$170 per person</strong>. Embassy fees are charged separately.</div>`;
  appendEl(el, { skipScroll: true });
  _markIntentOpened('visa-main', el);
  S.rscAnchorEl = el;
  setTimeout(() => showVisaServiceBtns(el), 350);
}

function showVisaWhy() {
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">📖 Why Use Our Visa Service</div>` +
    `<div class="ric-title">Why choose us over DIY?</div>` +
    `<div class="ric-desc">Applying for a visa yourself can be overwhelming. Our experts handle the entire process — reducing the risk of rejection due to missing or incorrect documents.</div>` +
    `<div class="ric-req-list">` +
      [
        'Expert document checklist tailored to your nationality & destination',
        'Embassy-verified application review before submission',
        'Accurate travel itinerary & hotel confirmation included',
        'Dedicated support throughout the application process',
        'Higher approval rates vs self-submitted applications',
        'We handle Schengen, UK, US/Canada & 100+ destinations',
      ].map(r => `<div class="ric-req-item"><span class="ric-req-dot"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#0f7a45" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span><span>${r}</span></div>`).join('') +
    `</div>`;
  appendEl(el, { skipScroll: true });
  setTimeout(() => showVisaServiceBtns(el), 350);
}

function showVisaRequirements() {
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">General Requirements</div>` +
    `<div class="ric-title">What You'll Need</div>` +
    `<div class="ric-desc">Requirements vary by destination and visa type, but the following are typically required for most applications:</div>` +
    `<div class="ric-req-list">` +
      [
        'Valid passport (minimum 6 months validity)',
        'Completed visa application form',
        'Recent passport-size photographs',
        'Flight itinerary (round-trip)',
        'Hotel confirmation / accommodation proof',
        'Travel insurance (min €30,000 for Schengen)',
        'Bank statements (last 3–6 months)',
        'Cover letter explaining the purpose of travel',
      ].map(r => `<div class="ric-req-item"><span class="ric-req-dot">📌</span><span>${r}</span></div>`).join('') +
    `</div>` +
    `<div class="ric-note">ℹ️ Exact requirements depend on your nationality, destination, and visa type. Contact us for a personalised checklist.</div>`;
  appendEl(el, { skipScroll: true });
  setTimeout(() => showVisaServiceBtns(el), 350);
}

function showVisaPricing() {
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">Visa Fee Structure</div>` +
    `<div class="ric-title">Pricing Overview</div>` +
    `<div class="ric-desc">Our service fee starts from <strong>$170 per person</strong>. Embassy and VFS fees are charged separately and are non-refundable.</div>` +

    `<div class="ric-req-title" style="margin:12px 0 6px;font-weight:600">🏢 Our Service Fee</div>` +
    `<div class="price-table">` +
    `<div class="price-table-hdr"><span>Plan</span><span>Cost</span><span>Delivery time</span></div>` +
    `<div class="price-row highlight">` +
    `<div class="price-cell-plan"><div class="price-plan">Visa Assistance</div><div class="price-note">Document prep, review &amp; submission support</div></div>` +
    `<div class="price-cost">From $170 / person</div>` +
    `<div class="price-delivery">12–24 hrs</div>` +
    `</div>` +
    `</div>` +

    `<div class="ric-req-title" style="margin:14px 0 6px;font-weight:600">Schengen Short-Stay Visa (Type C) &amp; Airport Transit</div>` +
    `<div class="price-table">` +
    `<div class="price-table-hdr"><span>Plan</span><span>Cost</span><span>Delivery time</span></div>` +
    [
      { cat: 'Standard fee',                      fee: '€90',     note: 'Adults & children aged 12+', del: 'At appointment' },
      { cat: 'Reduced fee',                       fee: '€45',     note: 'Children aged 6–12 years', del: 'At appointment' },
      { cat: 'Free of charge',                    fee: 'Waived',  note: 'Children under 6 years', del: '—' },
      { cat: 'EU/EEA/Swiss national spouse',      fee: 'Waived',  note: 'Family members of EU/EEA/Swiss nationals', del: '—' },
      { cat: 'Special / facilitation agreement',  fee: 'From €35',note: 'Eligible nationalities — varies by bilateral agreement', del: 'At appointment' },
    ].map(r =>
      `<div class="price-row">` +
      `<div class="price-cell-plan"><div class="price-plan">${r.cat}</div><div class="price-note">${r.note}</div></div>` +
      `<div class="price-cost">${r.fee}</div>` +
      `<div class="price-delivery">${r.del}</div>` +
      `</div>`
    ).join('') +
    `</div>` +

    `<div class="ric-req-title" style="margin:14px 0 6px;font-weight:600">Long-Stay Visa (Type D)</div>` +
    `<div class="price-table">` +
    `<div class="price-table-hdr"><span>Plan</span><span>Cost</span><span>Delivery time</span></div>` +
    [
      { cat: 'Standard fee',                fee: '€99',    note: 'Standard long-stay applications', del: 'At appt.' },
      { cat: 'Reduced fee',                 fee: '€50',    note: 'Students under approved programs', del: 'At appt.' },
      { cat: 'Spouse of Schengen national', fee: 'Waived', note: 'Subject to national regulations', del: '—' },
    ].map(r =>
      `<div class="price-row">` +
      `<div class="price-cell-plan"><div class="price-plan">${r.cat}</div><div class="price-note">${r.note}</div></div>` +
      `<div class="price-cost">${r.fee}</div>` +
      `<div class="price-delivery">${r.del}</div>` +
      `</div>`
    ).join('') +
    `</div>` +
    `<div class="ric-note" style="margin-top:10px">⚠️ Embassy fees are <strong>non-refundable</strong> regardless of outcome. Additional VFS / VAC service charges may apply. Fees may vary by country — check the official consulate website for your destination.</div>`;
  appendEl(el, { skipScroll: true });
  setTimeout(() => showVisaServiceBtns(el), 350);
}

function showUrgencyPricingInfo(context = 'visa') {
  const key = String(context || 'visa').toLowerCase();
  const cfg = {
    visa: {
      badge: 'Urgent Visa Processing',
      title: 'Urgency Pricing — Visa Services',
      desc: 'Use urgent visa support when your appointment is close and you need fast document readiness with priority handling.',
      rows: [
        ['Standard support', 'From $170 / person', '12-24 hrs'],
        ['Urgent support', 'Priority case handling', 'As fast as possible'],
        ['Flight itinerary add-on', 'Base + $15 (8h) / +$30 (6h)', '6-8 hrs'],
        ['Hotel confirmation add-on', 'Base + $15 (8h) / +$30 (6h)', '6-8 hrs'],
        ['Insurance add-on', 'Base + $15 (8h) / +$30 (6h)', '6-8 hrs'],
      ],
      covered: [
        'Visa form guidance and document review',
        'Priority preparation for visa-ready documentation',
        'Fast-track flight, hotel, and insurance support where needed',
      ],
    },
    flight: {
      badge: 'Urgent Flight Itinerary',
      title: 'Urgency Pricing — Flight Itinerary for Visa',
      desc: 'Choose urgent when your visa appointment is near and you need a verifiable itinerary quickly.',
      rows: [
        ['Standard itinerary', '$50-$60', '12-24 hrs'],
        ['Urgent add-on (8 hours)', 'Base + $15', '8 hrs'],
        ['Urgent add-on (6 hours)', 'Base + $30', '6 hrs'],
      ],
      covered: ['Verifiable PNR itinerary', 'Visa-compliant travel proof', 'Email delivery and support'],
    },
    hotel: {
      badge: 'Urgent Hotel Confirmation',
      title: 'Urgency Pricing — Hotel Booking for Visa',
      desc: 'Choose urgent confirmation when embassy timelines are tight and accommodation proof is needed quickly.',
      rows: [
        ['Standard confirmation', '$20-$40', '12-24 hrs'],
        ['Urgent add-on (8 hours)', 'Base + $15', '8 hrs'],
        ['Urgent add-on (6 hours)', 'Base + $30', '6 hrs'],
      ],
      covered: ['Verifiable booking reference', 'Visa submission-use reservation', 'Email delivery and revisions support'],
    },
    insurance: {
      badge: 'Urgent Travel Insurance',
      title: 'Urgency Pricing — Insurance for Visa',
      desc: 'Urgent issuance is ideal when your appointment is close and insurance proof is pending.',
      rows: [
        ['Standard insurance', 'Starts from $25', '12-24 hrs'],
        ['Urgent add-on (8 hours)', 'Base + $15', '8 hrs'],
        ['Urgent add-on (6 hours)', 'Base + $30', '6 hrs'],
      ],
      covered: ['Schengen-compliant policy', 'Minimum €30,000 medical coverage', 'Fast delivery with policy details'],
    },
  }[key] || null;

  if (!cfg) return;

  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">${cfg.badge}</div>` +
    `<div class="ric-title">${cfg.title}</div>` +
    `<div class="ric-desc">${cfg.desc}</div>` +
    `<div class="price-table">` +
    `<div class="price-table-hdr"><span>Plan</span><span>Cost</span><span>Delivery time</span></div>` +
    cfg.rows.map(([plan, cost, del], idx) =>
      `<div class="price-row${idx > 0 ? ' highlight' : ''}">` +
      `<div class="price-cell-plan"><div class="price-plan">${plan}</div></div>` +
      `<div class="price-cost">${cost}</div>` +
      `<div class="price-delivery">${del}</div>` +
      `</div>`
    ).join('') +
    `</div>` +
    `<div class="ric-req-list" style="margin-top:10px"><div class="ric-req-title">What is covered</div>` +
    cfg.covered.map(item => `<div class="ric-req-item"><span class="ric-req-dot"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#0f7a45" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span><span>${item}</span></div>`).join('') +
    `</div>` +
    `<div class="ric-note">ℹ️ Urgent options are best when your travel date or appointment is close. Availability depends on request volume and destination.</div>` +
    `<div class="ric-acts"></div>`;
  const a = el.querySelector('.ric-acts');
  mkLink(a, 'rbp', 'Apply Now', `${CONFIG.appUrl}/visa-services`);
  mkLink(a, 'rbg', 'Check Eligibility', `${CONFIG.appUrl}/visa-services`);
  mkBtn(a, 'rbg', 'Contact Us', () => { el.remove(); openContactPageWithAck(); });
  appendEl(el, { skipScroll: true });
  if (key === 'visa') setTimeout(() => showVisaServiceBtns(el), 350);
}

function showVisaFAQ() {
  window.open(`${CONFIG.appUrl}/faq`, '_blank');
  botMsg(`I've opened a separate tab for <strong>Visa Services FAQs</strong>. 🔗`);
  setTimeout(showVisaServiceBtns, 350);
}

function startVisaQuestionnaire() {
  clearStep();
  botMsg("Where are you travelling to? Please select a region:");
  setTimeout(() => {
    showQuickBtns([
      { l: 'Schengen Countries',       fn: () => { userBub('Schengen Countries');     askVisaPurpose('Schengen');              } },
      { l: '🇬🇧 United Kingdom',         fn: () => { userBub('United Kingdom');         askVisaPurpose('UK');                   } },
      { l: '🇺🇸 United States & Canada', fn: () => { userBub('United States & Canada'); askVisaPurpose('US/Canada');            } },
      { l: 'Asia Pacific',             fn: () => { userBub('Asia Pacific');           askVisaPurpose('Asia Pacific');         } },
      { l: 'Middle East & Africa',     fn: () => { userBub('Middle East & Africa');   askVisaPurpose('Middle East & Africa'); } },
      { l: 'Other',                    fn: () => { userBub('Other');                  askVisaPurpose('Other');                } },
    ]);
  }, 350);
}

function showVisaTypes() {
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge"> Visa Types We Handle</div>` +
    `<div class="ric-title">Available Visa Categories</div>` +
    `<div class="ric-req-list">` +
    [
      ['Schengen Visa (26 countries)', 'Travel across 26 Schengen countries with one short-stay visa for tourism, business, family visits, or events.'],
      ['🇬🇧 United Kingdom Visa', 'Support for UK visit visa applications with complete documentation and submission guidance.'],
      ['🇺🇸 United States & Canada', 'Assistance for US and Canada visit visa documentation, appointment support, and checklist guidance.'],
      ['Asia Pacific Visas', 'Coverage for major Asia Pacific destinations with country-specific requirement support.'],
      ['Middle East & Africa', 'Regional visa support with tailored documentation and eligibility guidance.'],
      ['Other Destinations', 'End-to-end visa assistance for additional countries based on your travel plan.'],
    ].map(([t, d]) =>
      `<div class="ric-req-item"><span class="ric-req-dot"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#1038b8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg></span><span><strong>${t}</strong><br><small style="color:#666">${d}</small></span></div>`
    ).join('') +
    `</div>`;
  appendEl(el, { skipScroll: true });
  setTimeout(() => showVisaServiceBtns(el), 350);
}

function showVisaTrackStatus() {
  botMsg("To track your visa application status, please contact our team directly with your booking reference and we'll provide a real-time update.");
  setTimeout(rShowExpert, 500);
}

function askVisaPurpose(region) {
  S.visaData = { region };
  botMsg('What is the purpose of your visit?');
  setTimeout(() => {
    showQuickBtns([
      { l: _qi('tourism',  'Tourism'),         fn: () => { userBub('Tourism');               S.visaData.purpose = 'Tourism';      askVisaPassport(); } },
      { l: _qi('business', 'Business'),        fn: () => { userBub('Business');              S.visaData.purpose = 'Business';     askVisaPassport(); } },
      { l: _qi('family',   'Family / friends'),fn: () => { userBub('Family / friends visit');S.visaData.purpose = 'Family visit'; askVisaPassport(); } },
      { l: _qi('study',    'Study'),           fn: () => { userBub('Study');                 S.visaData.purpose = 'Study';        askVisaPassport(); } },
      { l: _qi('other',    'Other'),           fn: () => { userBub('Other purpose'); S.step = 'visa_purpose_other'; botMsg('Please briefly describe your visit purpose (e.g. transit, conference).'); } },
    ]);
  }, 350);
}

function askVisaPassport() {
  S.step = 'visa_passport';
  botMsg("Which passport do you hold? (e.g. Indian, Pakistani, Nigerian)");
}

function handleVisaPassport(txt) {
  S.visaData.passport = txt;
  S.step = 'visa_residence';
  botMsg(`Got it — <strong>${rEsc(txt)}</strong> passport`);
  setTimeout(() => botMsg('Where are you currently residing?'), 400);
}

function handleVisaResidence(txt) {
  S.visaData.residence = txt;
  S.step = null;
  showVisaOptions();
}

function showVisaOptions() {
  const vd = S.visaData;
  botMsg(`Great! Here's what I can help you with for a <strong>${vd.region}</strong> ${vd.purpose} visa:`);
  setTimeout(() => {
    showQuickBtns([
      { l: _qi('info',    'Learn More'),       fn: () => { userBub('Learn More');       showVisaLearnMore(); } },
      { l: _qi('pricing', 'Visa Costs'),       fn: () => { userBub('Visa Costs');       showVisaCost();      } },
      { l: _qi('check',   'Apply Now'),        fn: () => { userBub('Apply Now');        window.open(`${CONFIG.appUrl}/visa-services`, '_blank');      showVisaApplySuccess(); } },
      { l: _qi('visa',    'Book Appointment'), fn: () => { userBub('Book Appointment'); window.open(`${CONFIG.appUrl}/visa-appointments`, '_blank'); showVisaApplySuccess(); } },
    ]);
  }, 350);
}

function showVisaLearnMore() {
  const vd = S.visaData;
  const isS = vd.region === 'Schengen';
  const rp = rEsc(vd.passport || '');
  const rs = rEsc(vd.residence || '');
  const rgn = rEsc(vd.region || '');
  const pur = rEsc(vd.purpose || '');
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">${rgn} Visa — ${pur}</div>` +
    `<div class="ric-title">${rgn} ${pur} Visa</div>` +
    `<div class="ric-desc">` +
    (isS
      ? `The <strong>Schengen Type-C visa</strong> allows you to travel freely across <strong>26 European countries</strong> for up to 90 days within any 180-day period.<br><br>As a <strong>${rp}</strong> passport holder residing in <strong>${rs}</strong>, you will need to apply at the consulate of your <em>main destination</em> or <em>first point of entry</em>.`
      : `As a <strong>${rp}</strong> passport holder, you will need to apply for a <strong>${rgn} ${pur} visa</strong> through the relevant embassy or consulate in <strong>${rs}</strong>.`
    ) +
    `</div>` +
    (isS
      ? `<div class="ric-pb"><div class="ric-pr"><span class="lbl">Visa type</span><span class="val">Schengen Type-C</span></div><div class="ric-pr"><span class="lbl">Max stay</span><span class="val">90 days / 180 days</span></div><div class="ric-pr"><span class="lbl">Valid countries</span><span class="val">26 Schengen states</span></div><div class="ric-pr"><span class="lbl">Processing time</span><span class="val">15 working days</span></div></div>` +
        `<div class="ric-req-list"><div class="ric-req-title">Required Documents</div>` +
        ['Valid passport (6+ months validity)', 'Flight itinerary (round-trip)', 'Hotel confirmation', 'Travel insurance (min €30,000)', 'Bank statements (last 3 months)', 'Cover letter & visa application form', 'Passport-size photographs']
          .map(d => `<div class="ric-req-item"><span class="ric-req-dot"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#0f7a45" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span><span>${d}</span></div>`).join('') +
        `</div>`
      : `<div class="ric-req-list"><div class="ric-req-title">Typical Requirements</div>` +
        ['Valid passport', 'Completed visa application form', 'Travel itinerary (flights & hotels)', 'Travel insurance', 'Proof of financial means', 'Supporting documents per purpose']
          .map(d => `<div class="ric-req-item"><span class="ric-req-dot"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#0f7a45" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span><span>${d}</span></div>`).join('') +
        `</div>`
    ) +
    `<div class="ric-note">ℹ️ Visa approval is at the sole discretion of the embassy. We ensure your documents are complete &amp; embassy-verified.</div>` +
    `<div class="ric-acts"></div>`;
  const a = el.querySelector('.ric-acts');
  mkLink(a, 'rbp', 'Apply Now', `${CONFIG.appUrl}/visa-services`);
  mkLink(a, 'rbg', 'Book Appointment', `${CONFIG.appUrl}/visa-appointments`);
  mkBtn(a, 'rbg', 'See Costs', () => { el.remove(); showVisaCost();    });
  mkBtn(a, 'rbg', '⬅ Back',       () => { el.remove(); showVisaOptions(); });
  appendEl(el);
  setTimeout(askAnythingElse, 500);
}

function showVisaCost() {
  const vd = S.visaData;
  const isS = vd.region === 'Schengen';
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">${vd.region} Visa Fees</div>` +
    `<div class="ric-title">Visa Fee Breakdown</div>` +
    (isS
      ? `<div class="ric-pb"><div class="ric-pr"><span class="lbl">Schengen visa fee (embassy)</span><span class="val">€80 (~₹7,200)</span></div><div class="ric-pr"><span class="lbl">VFS service fee</span><span class="val">€30 (~₹2,700)</span></div><div class="ric-pr"><span class="lbl">Our assistance fee</span><span class="val">From $170 / person</span></div></div><div class="ric-note">ℹ️ Embassy &amp; VFS fees are non-refundable. Our fee covers document prep, review &amp; support (aligned with our main visa service pricing).</div>`
      : `<div class="ric-pb"><div class="ric-pr"><span class="lbl">Embassy / consulate fee</span><span class="val">Varies by country</span></div><div class="ric-pr"><span class="lbl">Our assistance fee</span><span class="val">From $170 / person</span></div></div><div class="ric-note">ℹ️ Please contact us for exact embassy fee details for ${rEsc(vd.region)} visas.</div>`
    ) +
    `<div class="ric-req-list" style="margin-top:9px"><div class="ric-req-title">Urgency Pricing (When to use)</div>` +
      [
        'Use urgent support when appointment/travel timelines are close',
        'Urgent travel-doc add-ons: +$15 (8 hours) or +$30 (6 hours)',
        'Covers priority handling for flight itinerary, hotel confirmation, and insurance support',
      ].map(item => `<div class="ric-req-item"><span class="ric-req-dot"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#0f7a45" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span><span>${item}</span></div>`).join('') +
    `</div>` +
    `<div class="ric-acts"></div>`;
  const a = el.querySelector('.ric-acts');
  mkLink(a, 'rbp', 'Apply Now', `${CONFIG.appUrl}/visa-services`);
  mkLink(a, 'rbg', 'Check Eligibility', `${CONFIG.appUrl}/visa-services`);
  mkBtn(a, 'rbg', 'Learn More', () => { el.remove(); showVisaLearnMore(); });
  mkBtn(a, 'rbg', '⬅ Back',        () => { el.remove(); showVisaOptions();   });
  appendEl(el);
}

/* ══════════════════════════════════════════════════════════════
   SECTION 4 — TRAVEL DOCS FLOW
══════════════════════════════════════════════════════════════ */

function showTravelDocsMenu(opts = {}) {
  if (_reuseIfSameIntent('travel-docs-menu')) return;
  clearStep();
  if (!opts.fromShortcut) clearRscActive();
  S.lastOpenedMainService = 'docs';
  if (typeof setCtxBadge === 'function') setCtxBadge('', 'Travel Documents');
  S.lastSectionIntent = 'travel-docs-menu';
  const botOpts = opts.fromShortcut ? { onAppended: row => { S.rscAnchorEl = row; } } : {};
  const row = botMsg("Which travel document do you need?", botOpts);
  if (row) row.dataset.intentKey = 'travel-docs-menu';
  setTimeout(() => {
    showQuickBtns([
      { l: _qi('flight',    'Flight Itinerary'), fn: () => { userBub('Flight Itinerary'); showFlightAmbiguous(null);  } },
      { l: _qi('hotel',     'Hotel Booking'),    fn: () => { userBub('Hotel Booking');    showHotelAmbiguous(null);   } },
      { l: _qi('insurance', 'Travel Insurance'), fn: () => { userBub('Travel Insurance'); startInsuranceFlow();       } },
      { l: _qi('combo',     'Combo Packages'),   fn: () => { userBub('Combo Packages');   startComboPackagesFlow();   } },
    ], { onBeforePick: clearRscActive });
  }, 350);
}

/* ══════════════════════════════════════════════════════════════
   SECTION 5 — FLIGHT FLOW  (enhanced)
══════════════════════════════════════════════════════════════ */

function _flightItineraryVisaFromQuery(queryLo) {
  const q = String(queryLo || '').toLowerCase();
  const priceHit =
    /price|cost|charges?|pricing|how\s+much|fee|rate|cheap|costing/i.test(q);
  const docHit =
    /documents?|requirements?|requirement|checklist|details?\s+needed|needed\s+information|information\s+needed/i.test(q);
  const policyHit = /\bpolicy|policies|rules?\b/i.test(q);
  const timingHit =
    /\btiming|schedule|timetable\b|\btime(s)?\b|valid|validity|duration/i.test(q);
  if (priceHit) showFlightItineraryPricing();
  else if (docHit) showFlightItineraryRequired();
  else if (timingHit) showFlightItineraryValidity();
  else if (policyHit) showFlightItineraryWhy();
  else startFlightVisaFlow();
}

/** @param {string|null} queryLo original user message (lowercase) for smart follow-up after pick */
function showFlightAmbiguous(queryLo = null) {
  botMsg("What would you like for your flight?");
  setTimeout(() => {
    showQuickBtns([
      {
        l: _qi('flightVisa', 'Flight Itinerary for Visa'),
        fn: () => {
          userBub('Flight Itinerary for Visa');
          _flightItineraryVisaFromQuery(queryLo);
        },
      },
      {
        l: _qi('ticket', 'Flight Booking'),
        fn: () => {
          userBub('Flight Booking');
          const q = String(queryLo || '').toLowerCase();
          const priceHit = /price|cost|charges?|pricing|how\s+much|fee|rate|cheap/i.test(q);
          if (priceHit) {
            botMsg(
              '<strong>Flight Booking</strong> selected<br><br>To get accurate flight prices, please provide:<br>- Departure city<br>- Destination<br>- Travel date<br>- Number of passengers<br><br>Flight prices are dynamic and may change in real-time.'
            );
          } else {
            startFlightActualFlow();
          }
        },
      },
    ]);
  }, 350);
}

/* ── Cross-service suggestion row ─────────────────────────── */
// context: 'flight' | 'hotel' | 'insurance' | 'visa'
function _showCrossServiceBtns(context) {
  const all = {
    flight:    { l: _qi('flight', 'Flight Itinerary'), fn: () => { userBub('Flight Itinerary'); startFlightVisaFlow();  } },
    hotel:     { l: _qi('hotel', 'Hotel Booking'),     fn: () => { userBub('Hotel Booking');    startHotelVisaFlow();   } },
    insurance: { l: _qi('insurance', 'Travel Insurance'), fn: () => { userBub('Travel Insurance'); startInsuranceFlow(); } },
    visa:      { l: 'Visa Services',       fn: () => { userBub('Visa Services');    startVisaFlow();         } },
  };

  const btns = Object.entries(all)
    .filter(([key]) => key !== context)
    .map(([, val]) => val);

  const wrap = document.createElement('div');
  wrap.className = 'rqr-cross-wrap';
  wrap.innerHTML = '<div class="rqr-cross-lbl">Also explore</div>';
  const row = document.createElement('div');
  row.className = 'rqr-cross-row';
  btns.forEach(b => {
    const btn = document.createElement('button');
    btn.className = 'rqr-cross';
    btn.textContent = b.l;
    btn.onclick = () => { wrap.remove(); b.fn(); };
    row.appendChild(btn);
  });
  wrap.appendChild(row);
  document.getElementById('rmsgs').appendChild(wrap);
  rScBot();
}

/* ── Flight sub-page navigation helper ────────────────────── */
// 'exclude' is one of: 'why' | 'required' | 'validity' | 'pricing' | 'faq'
// anchorEl: optional main info card to scroll into view (top) after nav loads — avoids jumping to questionnaire
function _getServiceFaqEntries(serviceKey) {
  const entries = (window.KB && window.KB.services && window.KB.services[serviceKey] && window.KB.services[serviceKey].faq) || [];
  if (!Array.isArray(entries)) return [];
  return entries.filter(item => item && item.q && item.a);
}

function _showServiceFaqAnswerCard(question, answer) {
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">❓ Question</div>` +
    `<div class="ric-title">${rEsc(question)}</div>` +
    `<div class="ric-desc">${rEsc(answer || 'Our team can help you with this question.')}</div>`;
  appendEl(el, { skipScroll: true });
  return el;
}

function _buildServiceFaqQuestionItems(serviceKey, navFn) {
  const entries = _getServiceFaqEntries(serviceKey);
  return entries.map((item, idx) => ({
    key: `faq-${idx}`,
    q: item.q,
    e: '❓',
    fn: () => {
      const answerCard = _showServiceFaqAnswerCard(item.q, item.a);
      navFn(`faq-${idx}`, answerCard);
    }
  }));
}

function _clearNavRows(navKind) {
  document.querySelectorAll(`.rqrrow-v[data-nav-kind="${navKind}"]`).forEach(node => node.remove());
}

function _makeAccordionQuestionBtn(questionText, onClick) {
  const btn = document.createElement('button');
  btn.className = 'visa-accordion-q';
  btn.type = 'button';
  const dot = document.createElement('span');
  dot.className = 'visa-accordion-dot';
  dot.textContent = '•';
  const text = document.createElement('span');
  text.textContent = questionText;
  btn.appendChild(dot);
  btn.appendChild(text);
  btn.onclick = onClick;
  return btn;
}

function _setAccordionToggle(toggle, item, panel) {
  panel.style.maxHeight = '0px';
  toggle.onclick = () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', open ? 'false' : 'true');
    item.classList.toggle('open', !open);
    panel.style.maxHeight = open ? '0px' : `${panel.scrollHeight}px`;
  };
}

function _flightQuestionSectionLabel(sectionId) {
  if (sectionId === 'basics') return 'Flight Itinerary Basics';
  if (sectionId === 'documents') return 'Required Details & Documents';
  if (sectionId === 'booking') return 'Booking & Usage Rules';
  if (sectionId === 'pricing') return 'Fees, Pricing & Urgent Charges';
  if (sectionId === 'validity') return 'Validity, Timing & Updates';
  return 'Other Questions';
}

function _flightQuestionSectionId(question) {
  const q = _normalizeVisaQuestion(question);
  if (!q) return 'other';
  if (/\b(price|pricing|cost|fee|charges?|urgent)\b/.test(q)) return 'pricing';
  if (/\b(valid|validity|when should|expires?|cancel|updated?|modification|timing|days?)\b/.test(q)) return 'validity';
  if (/\b(required|information|details|passport|route|dates?|destination|sectors?)\b/.test(q)) return 'documents';
  if (/\b(boarding|check in|airline|payment|paid|booking|reservation|ticket)\b/.test(q)) return 'booking';
  if (/\b(what is|why|need|real|verifiable|dummy|itinerary|visa)\b/.test(q)) return 'basics';
  return 'other';
}

function _buildFlightQuestionGroups(exclude) {
  const sectionOrder = ['basics', 'documents', 'booking', 'pricing', 'validity', 'other'];
  const grouped = sectionOrder.map(id => ({ id, title: _flightQuestionSectionLabel(id), items: [] }));
  const idxById = grouped.reduce((acc, g, idx) => {
    acc[g.id] = idx;
    return acc;
  }, {});
  const questions = _buildServiceFaqQuestionItems('flight', _showFlightNavBtns).filter(b => b.key !== exclude);

  questions.forEach(item => {
    const secId = _flightQuestionSectionId(item.q);
    const idx = idxById[secId] != null ? idxById[secId] : idxById.other;
    grouped[idx].items.push(item);
  });

  return grouped.filter(group => group.items.length > 0);
}

function _hotelQuestionSectionLabel(sectionId) {
  if (sectionId === 'basics') return 'Hotel Confirmation Basics';
  if (sectionId === 'documents') return 'Required Details & Documents';
  if (sectionId === 'booking') return 'Booking & Usage Rules';
  if (sectionId === 'pricing') return 'Fees, Pricing & Urgent Charges';
  if (sectionId === 'validity') return 'Validity, Timing & Updates';
  return 'Other Questions';
}

function _hotelQuestionSectionId(question) {
  const q = _normalizeVisaQuestion(question);
  if (!q) return 'other';
  if (/\b(price|pricing|cost|fee|charges?|urgent)\b/.test(q)) return 'pricing';
  if (/\b(valid|validity|when should|expires?|cancel|updated?|modification|timing|days?)\b/.test(q)) return 'validity';
  if (/\b(required|information|details|passport|check in|check out|destination|guests?|rooms?)\b/.test(q)) return 'documents';
  if (/\b(boarding|check in|hotel|payment|paid|booking|reservation|checkin)\b/.test(q)) return 'booking';
  if (/\b(what is|why|need|real|verifiable|confirmation|visa)\b/.test(q)) return 'basics';
  return 'other';
}

function _buildHotelQuestionGroups(exclude) {
  const sectionOrder = ['basics', 'documents', 'booking', 'pricing', 'validity', 'other'];
  const grouped = sectionOrder.map(id => ({ id, title: _hotelQuestionSectionLabel(id), items: [] }));
  const idxById = grouped.reduce((acc, g, idx) => {
    acc[g.id] = idx;
    return acc;
  }, {});
  const questions = _buildServiceFaqQuestionItems('hotel', _showHotelNavBtns).filter(b => b.key !== exclude);

  questions.forEach(item => {
    const secId = _hotelQuestionSectionId(item.q);
    const idx = idxById[secId] != null ? idxById[secId] : idxById.other;
    grouped[idx].items.push(item);
  });

  return grouped.filter(group => group.items.length > 0);
}

function _insuranceQuestionSectionLabel(sectionId) {
  if (sectionId === 'basics') return 'Insurance Basics';
  if (sectionId === 'coverage') return 'Coverage & Policy Details';
  if (sectionId === 'documents') return 'Required Details & Eligibility';
  if (sectionId === 'pricing') return 'Fees, Pricing & Urgent Charges';
  if (sectionId === 'validity') return 'Validity, Cancellation & Updates';
  return 'Other Questions';
}

function _insuranceQuestionSectionId(question) {
  const q = _normalizeVisaQuestion(question);
  if (!q) return 'other';
  if (/\b(price|pricing|cost|fee|charges?|urgent|cheaper)\b/.test(q)) return 'pricing';
  if (/\b(cancel|cancellation|refund|modify|updated?|approval|valid|validity)\b/.test(q)) return 'validity';
  if (/\b(passport|beneficiary|mailing address|address|over 60|required|information|details)\b/.test(q)) return 'documents';
  if (/\b(cover|coverage|medical|policy|travelers?|insurer)\b/.test(q)) return 'coverage';
  if (/\b(what is|why|need|real|verifiable|insurance|embassies)\b/.test(q)) return 'basics';
  return 'other';
}

function _buildInsuranceQuestionGroups(exclude) {
  const sectionOrder = ['basics', 'coverage', 'documents', 'pricing', 'validity', 'other'];
  const grouped = sectionOrder.map(id => ({ id, title: _insuranceQuestionSectionLabel(id), items: [] }));
  const idxById = grouped.reduce((acc, g, idx) => {
    acc[g.id] = idx;
    return acc;
  }, {});
  const questions = _buildServiceFaqQuestionItems('insurance', _showInsuranceNavBtns).filter(b => b.key !== exclude);

  questions.forEach(item => {
    const secId = _insuranceQuestionSectionId(item.q);
    const idx = idxById[secId] != null ? idxById[secId] : idxById.other;
    grouped[idx].items.push(item);
  });

  return grouped.filter(group => group.items.length > 0);
}

function _showFlightNavBtns(exclude, anchorEl) {
  _clearNavRows('flight');
  const bookFn = () => { userBub('Book Now'); window.open(`${CONFIG.appUrl}/travel-documentation/booking`, '_blank'); showFlightBookingSuccess(); };
  const grouped = _buildFlightQuestionGroups(exclude);
  setTimeout(() => {
    const wrap = document.createElement('div');
    wrap.className = 'rqrrow-v';
    wrap.dataset.navKind = 'flight';
    const ctaRow = document.createElement('div');
    ctaRow.style.cssText = 'display:flex;margin-bottom:3px;';
    const ctaBtn = document.createElement('button');
    ctaBtn.className = 'rqr rqr-primary';
    ctaBtn.textContent = '🛒 Book Now';
    ctaBtn.onclick = () => { wrap.remove(); bookFn(); };
    ctaRow.appendChild(ctaBtn);
    const pricingBtn = document.createElement('button');
    pricingBtn.className = 'rqr';
    pricingBtn.textContent = 'Pricing';
    pricingBtn.onclick = () => { wrap.remove(); userBub('Pricing'); showFlightItineraryPricing(); };
    ctaRow.appendChild(pricingBtn);
    wrap.appendChild(ctaRow);

    const moreWrap = document.createElement('div');
    moreWrap.className = 'visa-accordion-wrap';
    const hdr = document.createElement('div');
    hdr.className = 'visa-accordion-head';
    hdr.innerHTML = `<span class="visa-accordion-kicker">Flight Itinerary Help Center</span><span class="visa-accordion-sub">Tap a topic to view questions</span>`;
    moreWrap.appendChild(hdr);

    grouped.forEach(group => {
      const item = document.createElement('div');
      item.className = 'visa-accordion-item';

      const toggle = document.createElement('button');
      toggle.className = 'visa-accordion-toggle';
      toggle.type = 'button';
      toggle.setAttribute('aria-expanded', 'false');
      toggle.innerHTML = `<span>${group.title}</span><span class="visa-accordion-caret">⌄</span>`;

      const panel = document.createElement('div');
      panel.className = 'visa-accordion-panel';
      group.items.forEach(qItem => {
        panel.appendChild(_makeAccordionQuestionBtn(qItem.q, () => { wrap.remove(); qItem.fn(); }));
      });

      _setAccordionToggle(toggle, item, panel);

      item.appendChild(toggle);
      item.appendChild(panel);
      moreWrap.appendChild(item);
    });
    wrap.appendChild(moreWrap);
    document.getElementById('rmsgs').appendChild(wrap);
    if (anchorEl) rScToContentStart(anchorEl);
    else rScBot();
  }, 350);
}

/* ── Flight Itinerary for Visa ─────────────────────────────── */
function startFlightVisaFlow() {
  if (_reuseIfSameIntent('flight-visa')) return;
  clearStep();

  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">Flight Itinerary for Visa</div>` +
    `<div class="ric-title">What is a Flight Itinerary for Visa?</div>` +
    `<div class="ric-desc">A flight itinerary is a <strong>temporary reservation document</strong> showing your intended travel details — without requiring you to buy a ticket. It looks exactly like a real ticket but is not a paid booking.</div>` +
    `<div class="ric-features">` +
      ['Passenger name(s)', 'Departure & arrival cities', 'Travel dates', 'Flight numbers & airline', 'Booking reference (PNR)', 'Verifiable on airline website']
        .map(f => `<div class="ric-feat-item"><span class="feat-check">✓</span><span>${f}</span></div>`).join('') +
    `</div>` +
    `<div class="ric-note" style="margin-top:10px">➡️ It looks like a real ticket — but it is <strong>not</strong> a fully paid ticket. Valid for visa submission only.</div>`;
  appendEl(el, { skipScroll: true });
  _markIntentOpened('flight-visa', el);

  _showFlightNavBtns('intro', el);
}

function showFlightItineraryWhy() {
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">📖 Why You Need a Flight Itinerary</div>` +
    `<div class="ric-title">Why embassies require it</div>` +
    `<div class="ric-desc">Schengen and most other embassies require proof of your intended travel before approving your visa. Buying a <strong>fully paid ticket before visa approval</strong> is risky — you could lose money if rejected.</div>` +
    `<div class="ric-req-list">` +
      [
        'Embassies need to see your planned entry & exit dates',
        'Proves you intend to leave the country within the visa validity',
        'Avoids financial risk of buying a real ticket before approval',
        'Accepted by all Schengen embassies and most worldwide',
        'Verifiable PNR ensures the document is authentic',
      ].map(r => `<div class="ric-req-item"><span class="ric-req-dot"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#0f7a45" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span><span>${r}</span></div>`).join('') +
    `</div>`;
  appendEl(el, { skipScroll: true });

  _showFlightNavBtns('why', el);
}

function showFlightItineraryRequired() {
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">What We Need From You</div>` +
    `<div class="ric-title">Required Information</div>` +
    `<div class="ric-desc">To prepare your flight itinerary, please share the following details:</div>` +
    `<div class="ric-req-list">` +
      [
        'Full name as on passport / travel document',
        'Departure city and destination city',
        'Intended travel dates (outbound & return)',
        'Number of passengers',
        'Passport number (for international itinerary)',
        'Email address for delivery',
      ].map(r => `<div class="ric-req-item"><span class="ric-req-dot">📌</span><span>${r}</span></div>`).join('') +
    `</div>` +
    `<div class="ric-note">ℹ️ That's it! No real booking needed. We do the rest.</div>`;
  appendEl(el, { skipScroll: true });

  _showFlightNavBtns('required', el);
}

function showFlightItineraryValidity() {
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">🕐 Validity & Revisions</div>` +
    `<div class="ric-title">How Long Is It Valid?</div>` +
    `<div class="ric-pb">` +
      `<div class="ric-pr"><span class="lbl">Document validity</span><span class="val">Up to 14 days</span></div>` +
      `<div class="ric-pr"><span class="lbl">Free revisions</span><span class="val">3 months</span></div>` +
      `<div class="ric-pr"><span class="lbl">Accepted by</span><span class="val">All Schengen embassies</span></div>` +
      `<div class="ric-pr"><span class="lbl">PNR verification</span><span class="val">✓ Real & verifiable</span></div>` +
    `</div>` +
    `<div class="ric-note">ℹ️ If your visa appointment is delayed, we offer free revisions for up to 3 months from your order date.</div>`;
  appendEl(el, { skipScroll: true });

  _showFlightNavBtns('validity', el);
}

function showFlightItineraryPricing() {
  const pc = makePricingCard(PRICING.flightItinerary);
  // Remove the ric-acts div (no internal CTAs needed)
  const acts = pc.querySelector('.ric-acts');
  if (acts) acts.remove();
  appendEl(pc, { skipScroll: true });

  _showFlightNavBtns('pricing', pc);
}

function showFlightItineraryFAQ() {
  window.open(`${CONFIG.appUrl}/faq`, '_blank');
  botMsg(`I've opened a separate tab for <strong>Flight Itinerary FAQs</strong>. 🔗`);
  _showFlightNavBtns('faq');
}

/* ── Actual Flight Booking (modal) ─────────────────────────── */
function startFlightActualFlow() {
  clearStep();
  botMsg("Let's book your flight! I'll open a quick form to capture your details.");
  setTimeout(() => {
    openBookingModal('flight');
  }, 400);
}

/* ══════════════════════════════════════════════════════════════
   SECTION 6 — HOTEL FLOW  (enhanced)
══════════════════════════════════════════════════════════════ */

function _hotelConfirmationForVisaFromQuery(queryLo) {
  const q = String(queryLo || '').toLowerCase();
  const priceHit =
    /price|cost|charges?|pricing|how\s+much|fee|rate|cheap|costing/i.test(q);
  const docHit =
    /documents?|requirements?|requirement|checklist|details?\s+needed|needed\s+information|information\s+needed/i.test(q);
  const policyHit = /\bpolicy|policies|rules?\b/i.test(q);
  const timingHit =
    /\btiming|schedule|timetable\b|\btime(s)?\b|valid|validity|duration/i.test(q);
  if (priceHit) showHotelConfirmationPricing();
  else if (docHit) showHotelConfirmationRequired();
  else if (timingHit) showHotelConfirmationValidity();
  else if (policyHit) showHotelConfirmationWhy();
  else startHotelVisaFlow();
}

/** @param {string|null} queryLo original user message (lowercase) for smart follow-up after pick */
function showHotelAmbiguous(queryLo = null) {
  botMsg("What would you like for your hotel?");
  setTimeout(() => {
    showQuickBtns([
      {
        l: _qi('hotel', 'Hotel Confirmation for Visa'),
        fn: () => {
          userBub('Hotel Confirmation for Visa');
          _hotelConfirmationForVisaFromQuery(queryLo);
        },
      },
      {
        l: _qi('stay', 'Actual Hotel Booking'),
        fn: () => {
          userBub('Actual Hotel Booking');
          const q = String(queryLo || '').toLowerCase();
          const priceHit = /price|cost|charges?|pricing|how\s+much|fee|rate|cheap/i.test(q);
          if (priceHit) {
            botMsg(
              '🛏️ <strong>Hotel Booking</strong> selected<br><br>Please share:<br>- City<br>- Check-in / Check-out dates<br>- Guests<br><br>💡 Prices vary based on availability and season.'
            );
          } else {
            startHotelActualFlow();
          }
        },
      },
    ]);
  }, 350);
}

/* ── Hotel sub-page navigation helper ─────────────────────── */
// 'exclude' is one of: 'why' | 'required' | 'validity' | 'pricing' | 'faq'
function _showHotelNavBtns(exclude, anchorEl) {
  _clearNavRows('hotel');
  const bookFn = () => { userBub('Book Now'); window.open(`${CONFIG.appUrl}/travel-documentation/booking`, '_blank'); showFlightBookingSuccess(); };
  const grouped = _buildHotelQuestionGroups(exclude);
  setTimeout(() => {
    const wrap = document.createElement('div');
    wrap.className = 'rqrrow-v';
    wrap.dataset.navKind = 'hotel';
    const ctaRow = document.createElement('div');
    ctaRow.style.cssText = 'display:flex;margin-bottom:3px;';
    const ctaBtn = document.createElement('button');
    ctaBtn.className = 'rqr rqr-primary';
    ctaBtn.textContent = '🛒 Book Now';
    ctaBtn.onclick = () => { wrap.remove(); bookFn(); };
    ctaRow.appendChild(ctaBtn);
    const pricingBtn = document.createElement('button');
    pricingBtn.className = 'rqr';
    pricingBtn.textContent = 'Pricing';
    pricingBtn.onclick = () => { wrap.remove(); userBub('Pricing'); showHotelConfirmationPricing(); };
    ctaRow.appendChild(pricingBtn);
    wrap.appendChild(ctaRow);
    const moreWrap = document.createElement('div');
    moreWrap.className = 'visa-accordion-wrap';
    const hdr = document.createElement('div');
    hdr.className = 'visa-accordion-head';
    hdr.innerHTML = `<span class="visa-accordion-kicker">Hotel Confirmation Help Center</span><span class="visa-accordion-sub">Tap a topic to view questions</span>`;
    moreWrap.appendChild(hdr);

    grouped.forEach(group => {
      const item = document.createElement('div');
      item.className = 'visa-accordion-item';
      const toggle = document.createElement('button');
      toggle.className = 'visa-accordion-toggle';
      toggle.type = 'button';
      toggle.setAttribute('aria-expanded', 'false');
      toggle.innerHTML = `<span>${group.title}</span><span class="visa-accordion-caret">⌄</span>`;
      const panel = document.createElement('div');
      panel.className = 'visa-accordion-panel';
      group.items.forEach(qItem => {
        panel.appendChild(_makeAccordionQuestionBtn(qItem.q, () => { wrap.remove(); qItem.fn(); }));
      });
      _setAccordionToggle(toggle, item, panel);
      item.appendChild(toggle);
      item.appendChild(panel);
      moreWrap.appendChild(item);
    });
    wrap.appendChild(moreWrap);
    document.getElementById('rmsgs').appendChild(wrap);
    if (anchorEl) rScToContentStart(anchorEl);
    else rScBot();
  }, 350);
}

function startHotelVisaFlow() {
  if (_reuseIfSameIntent('hotel-visa')) return;
  clearStep();
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">Hotel Confirmation for Visa</div>` +
    `<div class="ric-title">What is a Hotel Confirmation for Visa?</div>` +
    `<div class="ric-desc">A hotel confirmation is a <strong>verifiable reservation document</strong> with a real booking reference — accepted by all Schengen embassies.<br><br>This is <strong>not a prepaid booking</strong>. It's a reservation document for visa purposes only.</div>` +
    `<div class="ric-features">` +
      ['Guest name(s)', 'Hotel name & address', 'Check-in & check-out dates', 'Real booking reference (PNR)', 'Verifiable on hotel website', 'Accepted by all Schengen embassies']
        .map(f => `<div class="ric-feat-item"><span class="feat-check">✓</span><span>${f}</span></div>`).join('') +
    `</div>` +
    `<div class="ric-note" style="margin-top:10px">➡️ It looks like a real reservation — but it is <strong>not</strong> a fully paid booking. Valid for visa submission only.</div>`;
  appendEl(el, { skipScroll: true });
  _markIntentOpened('hotel-visa', el);
  _showHotelNavBtns('intro', el);
}

function showHotelConfirmationWhy() {
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">📖 Why You Need Hotel Confirmation</div>` +
    `<div class="ric-title">Why embassies require it</div>` +
    `<div class="ric-desc">Schengen and most other embassies require proof of your accommodation before approving your visa. Prepaying for a hotel <strong>before visa approval</strong> is risky — you could lose money if rejected.</div>` +
    `<div class="ric-req-list">` +
      [
        'Embassies need proof of where you\'ll be staying',
        'Shows your planned accommodation for the full trip',
        'Avoids financial risk of prepaying before approval',
        'Accepted by all Schengen embassies and most worldwide',
        'Real booking reference ensures the document is authentic',
      ].map(r => `<div class="ric-req-item"><span class="ric-req-dot"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#0f7a45" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span><span>${r}</span></div>`).join('') +
    `</div>`;
  appendEl(el, { skipScroll: true });
  _showHotelNavBtns('why', el);
}

function showHotelConfirmationRequired() {
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">What We Need From You</div>` +
    `<div class="ric-title">Required Information</div>` +
    `<div class="ric-desc">To prepare your hotel confirmation, please share the following details:</div>` +
    `<div class="ric-req-list">` +
      [
        'Full name as on passport / travel document',
        'Destination city / country',
        'Check-in and check-out dates',
        'Number of guests',
        'Passport number',
        'Email address for delivery',
      ].map(r => `<div class="ric-req-item"><span class="ric-req-dot">📌</span><span>${r}</span></div>`).join('') +
    `</div>` +
    `<div class="ric-note">ℹ️ That's it! No real payment needed. We do the rest.</div>`;
  appendEl(el, { skipScroll: true });
  _showHotelNavBtns('required', el);
}

function showHotelConfirmationValidity() {
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">🕐 Validity & Revisions</div>` +
    `<div class="ric-title">How Long Is It Valid?</div>` +
    `<div class="ric-pb">` +
      `<div class="ric-pr"><span class="lbl">Document validity</span><span class="val">Up to 14 days</span></div>` +
      `<div class="ric-pr"><span class="lbl">Free revisions</span><span class="val">3 months</span></div>` +
      `<div class="ric-pr"><span class="lbl">Accepted by</span><span class="val">All Schengen embassies</span></div>` +
      `<div class="ric-pr"><span class="lbl">Booking reference</span><span class="val">✓ Real & verifiable</span></div>` +
    `</div>` +
    `<div class="ric-note">ℹ️ If your visa appointment is delayed, we offer free revisions for up to 3 months from your order date.</div>`;
  appendEl(el, { skipScroll: true });
  _showHotelNavBtns('validity', el);
}

function showHotelConfirmationPricing() {
  const pc = makePricingCard(PRICING.hotelConfirmation);
  const acts = pc.querySelector('.ric-acts');
  if (acts) acts.remove();
  appendEl(pc, { skipScroll: true });
  _showHotelNavBtns('pricing', pc);
}

function showHotelConfirmationFAQ() {
  window.open(`${CONFIG.appUrl}/faq`, '_blank');
  botMsg(`I've opened a separate tab for <strong>Hotel Confirmation FAQs</strong>. 🔗`);
  _showHotelNavBtns('faq');
}

function startHotelActualFlow() {
  clearStep();
  botMsg("Let's find you the perfect hotel! I'll open a quick form to capture your stay details.");
  setTimeout(() => {
    openBookingModal('hotel');
  }, 400);
}

/* ══════════════════════════════════════════════════════════════
   SECTION 7 — INSURANCE FLOW
══════════════════════════════════════════════════════════════ */

/* ── Insurance sub-page navigation helper ─────────────────── */
// 'exclude' is one of: 'why' | 'required' | 'coverage' | 'pricing' | 'faq'
function _showInsuranceNavBtns(exclude, anchorEl) {
  _clearNavRows('insurance');
  const bookFn = () => { userBub('Book Now'); window.open(`${CONFIG.appUrl}/travel-documentation/booking`, '_blank'); showFlightBookingSuccess(); };
  const grouped = _buildInsuranceQuestionGroups(exclude);
  setTimeout(() => {
    const wrap = document.createElement('div');
    wrap.className = 'rqrrow-v';
    wrap.dataset.navKind = 'insurance';
    const ctaRow = document.createElement('div');
    ctaRow.style.cssText = 'display:flex;margin-bottom:3px;';
    const ctaBtn = document.createElement('button');
    ctaBtn.className = 'rqr rqr-primary';
    ctaBtn.textContent = '🛒 Book Now';
    ctaBtn.onclick = () => { wrap.remove(); bookFn(); };
    ctaRow.appendChild(ctaBtn);
    const pricingBtn = document.createElement('button');
    pricingBtn.className = 'rqr';
    pricingBtn.textContent = 'Pricing';
    pricingBtn.onclick = () => { wrap.remove(); userBub('Pricing'); showInsurancePricing(); };
    ctaRow.appendChild(pricingBtn);
    wrap.appendChild(ctaRow);
    const moreWrap = document.createElement('div');
    moreWrap.className = 'visa-accordion-wrap';
    const hdr = document.createElement('div');
    hdr.className = 'visa-accordion-head';
    hdr.innerHTML = `<span class="visa-accordion-kicker">Insurance Help Center</span><span class="visa-accordion-sub">Tap a topic to view questions</span>`;
    moreWrap.appendChild(hdr);

    grouped.forEach(group => {
      const item = document.createElement('div');
      item.className = 'visa-accordion-item';
      const toggle = document.createElement('button');
      toggle.className = 'visa-accordion-toggle';
      toggle.type = 'button';
      toggle.setAttribute('aria-expanded', 'false');
      toggle.innerHTML = `<span>${group.title}</span><span class="visa-accordion-caret">⌄</span>`;
      const panel = document.createElement('div');
      panel.className = 'visa-accordion-panel';
      group.items.forEach(qItem => {
        panel.appendChild(_makeAccordionQuestionBtn(qItem.q, () => { wrap.remove(); qItem.fn(); }));
      });
      _setAccordionToggle(toggle, item, panel);
      item.appendChild(toggle);
      item.appendChild(panel);
      moreWrap.appendChild(item);
    });
    wrap.appendChild(moreWrap);
    document.getElementById('rmsgs').appendChild(wrap);
    if (anchorEl) rScToContentStart(anchorEl);
    else rScBot();
  }, 350);
}

function startInsuranceFlow() {
  if (_reuseIfSameIntent('insurance-visa')) return;
  clearStep();
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">Travel Insurance for Visa</div>` +
    `<div class="ric-title">What is Travel Insurance for Visa?</div>` +
    `<div class="ric-desc">Travel insurance is a <strong>mandatory requirement</strong> for Schengen visa applications. It provides <strong>minimum €30,000 medical coverage</strong> for the duration of your trip.</div>` +
    `<div class="ric-features">` +
      ['Min €30,000 emergency medical cover', 'Repatriation coverage included', 'Covers all Schengen countries', 'Valid for entire visa duration', 'Accepted by all Schengen embassies', 'Instant digital delivery']
        .map(f => `<div class="ric-feat-item"><span class="feat-check">✓</span><span>${f}</span></div>`).join('') +
    `</div>` +
    `<div class="ric-note" style="margin-top:10px">➡️ Schengen embassies <strong>require</strong> travel insurance at the time of visa application.</div>`;
  appendEl(el, { skipScroll: true });
  _markIntentOpened('insurance-visa', el);
  _showInsuranceNavBtns('intro', el);
}

function showInsuranceAmbiguous() {
  botMsg("What type of insurance do you need?");
  setTimeout(() => {
    showQuickBtns([
      { l: '📋 Insurance for Visa', fn: () => { userBub('Insurance for Visa'); startInsuranceFlow();        } },
      { l: '🧳 Travel Insurance',   fn: () => { userBub('Travel Insurance');   startInsuranceRegularFlow(); } },
    ]);
  }, 350);
}

function startInsuranceRegularFlow() {
  clearStep();
  botMsg(
    `<strong>Travel Insurance selected</strong><br><br>` +
    `Please provide:<br>` +
    `- Destination country<br>` +
    `- Travel dates<br>` +
    `- Traveller age(s)<br><br>` +
    `Insurance cost depends on duration and coverage.`
  );
}

function showInsuranceWhy() {
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">📖 Why You Need Travel Insurance</div>` +
    `<div class="ric-title">Why embassies require it</div>` +
    `<div class="ric-desc">Schengen countries require all visa applicants to hold valid travel insurance as proof you can cover medical emergencies without burdening the host country.</div>` +
    `<div class="ric-req-list">` +
      [
        'Mandatory for all Schengen visa applications',
        'Protects you against emergency medical expenses abroad',
        'Covers repatriation in case of serious illness or death',
        'Proves financial responsibility to the embassy',
        'Required from arrival date through departure',
      ].map(r => `<div class="ric-req-item"><span class="ric-req-dot"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#0f7a45" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span><span>${r}</span></div>`).join('') +
    `</div>`;
  appendEl(el, { skipScroll: true });
  _showInsuranceNavBtns('why', el);
}

function showInsuranceRequired() {
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">What We Need From You</div>` +
    `<div class="ric-title">Required Information</div>` +
    `<div class="ric-desc">To arrange your travel insurance, please share the following details:</div>` +
    `<div class="ric-req-list">` +
      [
        'Full name as on passport / travel document',
        'Travel dates (outbound & return)',
        'Destination country / countries',
        'Number of travellers',
        'Age(s) of each traveller',
        'Email address for delivery',
      ].map(r => `<div class="ric-req-item"><span class="ric-req-dot">📌</span><span>${r}</span></div>`).join('') +
    `</div>` +
    `<div class="ric-note">ℹ️ That's it! We'll issue your policy document instantly.</div>`;
  appendEl(el, { skipScroll: true });
  _showInsuranceNavBtns('required', el);
}

function showInsuranceCoverage() {
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">Coverage Details</div>` +
    `<div class="ric-title">What Is Covered?</div>` +
    `<div class="ric-pb">` +
      `<div class="ric-pr"><span class="lbl">Medical cover</span><span class="val">Min €30,000</span></div>` +
      `<div class="ric-pr"><span class="lbl">Repatriation</span><span class="val">✓ Included</span></div>` +
      `<div class="ric-pr"><span class="lbl">Countries covered</span><span class="val">All Schengen states</span></div>` +
      `<div class="ric-pr"><span class="lbl">Policy validity</span><span class="val">Entire visa duration</span></div>` +
    `</div>` +
    `<div class="ric-note">ℹ️ Policy is accepted by all Schengen embassies and consulates worldwide.</div>`;
  appendEl(el, { skipScroll: true });
  _showInsuranceNavBtns('coverage', el);
}

function showInsurancePricing() {
  const el = document.createElement('div');
  el.className = 'ric price-card-wrap';
  el.innerHTML =
    `<div class="ric-badge">Pricing</div>` +
    `<div class="ric-title">Insurance Plans</div>` +
    `<div class="price-table">` +
    `<div class="price-table-hdr"><span>Plan</span><span>Cost</span><span>Delivery time</span></div>` +
    [
      { plan: '10-Day Policy (per person)', cost: '$25',      delivery: '12–24 hrs', note: 'Adult or child · min €30,000 coverage',       highlight: false },
      { plan: '2 Adults',                   cost: '$50',      delivery: '12–24 hrs', note: '10-day combined policy',                      highlight: false },
      { plan: '2 Adults + 1 Child',         cost: '$55–$60',  delivery: '12–24 hrs', note: 'Pricing varies by age, duration & coverage',  highlight: false },
      { plan: 'Each Child (2–12 yrs)',       cost: '+$10',     delivery: '12–24 hrs', note: 'Per additional child',                        highlight: false },
    ].map(r =>
      `<div class="price-row${r.highlight ? ' highlight' : ''}">` +
      `<div class="price-cell-plan"><div class="price-plan">${r.plan}</div><div class="price-note">${r.note}</div></div>` +
      `<div class="price-cost">${r.cost}</div>` +
      `<div class="price-delivery">${r.delivery}</div>` +
      `</div>`
    ).join('') +
    `</div>` +
    `<div class="ric-note" style="margin-top:10px;color:#d7263d;font-weight:600">⚠️ This is the starting price. Final pricing depends on number of travel days and traveler age.</div>`;
  appendEl(el, { skipScroll: true });
  _showInsuranceNavBtns('pricing', el);
}

function showInsuranceFAQ() {
  window.open(`${CONFIG.appUrl}/faq`, '_blank');
  botMsg(`I've opened a separate tab for <strong>Travel Insurance FAQs</strong>. 🔗`);
  _showInsuranceNavBtns('faq');
}

/* ══════════════════════════════════════════════════════════════
   SECTION 7b — COMBO PACKAGES FLOW
══════════════════════════════════════════════════════════════ */

/* ── Combo nav helper: Book Now CTA + other combos as questions ── */
function _buildComboPackageItems(exclude) {
  return [
    { key: 'flight-hotel',     q: 'Flight + Hotel Package',              fn: () => { userBub('Flight + Hotel Package');    startFlightHotelCombo(); } },
    { key: 'hotel-insurance',  q: 'Hotel + Insurance Package',           fn: () => { userBub('Hotel + Insurance Package');  startHotelInsuranceCombo(); } },
    { key: 'flight-insurance', q: 'Flight + Insurance Package',          fn: () => { userBub('Flight + Insurance Package'); startFlightInsuranceCombo(); } },
    { key: 'complete',         q: 'Complete Travel Document Package',    fn: () => { userBub('Complete Travel Document Package'); startCompletePackageCombo(); } },
  ].filter(item => item.key !== exclude);
}

function _appendComboPackagesAccordion(container, items) {
  const moreWrap = document.createElement('div');
  moreWrap.className = 'rqrrow-v';
  items.forEach(qItem => {
    const btn = document.createElement('button');
    btn.className = 'rqr-q';
    btn.type = 'button';
    const arrow = document.createElement('span');
    arrow.className = 'rqr-arrow';
    arrow.textContent = '➤';
    const text = document.createElement('span');
    text.className = 'rqr-text';
    text.textContent = qItem.q;
    btn.appendChild(arrow);
    btn.appendChild(text);
    btn.onclick = () => { container.remove(); qItem.fn(); };
    moreWrap.appendChild(btn);
  });

  container.appendChild(moreWrap);
}

function _showComboNavBtns(exclude, anchorEl) {
  _clearNavRows('combo');
  const bookFn = () => { userBub('Book Now'); window.open(`${CONFIG.appUrl}/travel-documentation/booking`, '_blank'); showFlightBookingSuccess(); };
  const items = _buildComboPackageItems(exclude);
  setTimeout(() => {
    const wrap = document.createElement('div');
    wrap.className = 'rqrrow-v';
    wrap.dataset.navKind = 'combo';
    wrap.dataset.intentKey = 'combo-packages';
    const ctaRow = document.createElement('div');
    ctaRow.style.cssText = 'display:flex;margin-bottom:3px;';
    const ctaBtn = document.createElement('button');
    ctaBtn.className = 'rqr rqr-primary';
    ctaBtn.textContent = '🛒 Book Now';
    ctaBtn.onclick = () => { wrap.remove(); bookFn(); };
    ctaRow.appendChild(ctaBtn);
    wrap.appendChild(ctaRow);
    _appendComboPackagesAccordion(wrap, items);
    document.getElementById('rmsgs').appendChild(wrap);
    if (anchorEl) rScToContentStart(anchorEl);
    else rScBot();
  }, 350);
}

/* ── Combo Packages landing ────────────────────────────────── */
function startComboPackagesFlow() {
  if (_reuseIfSameIntent('combo-packages')) return;
  clearStep();
  _clearNavRows('combo');
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">Combo Packages</div>` +
    `<div class="ric-title">Bundle & Save on Travel Documents</div>` +
    `<div class="ric-desc">Get all the documents your visa application needs in one go. Our combo packages bundle multiple services at a <strong>reduced rate</strong> — saving you time and money.</div>` +
    `<div class="ric-features">` +
      ['Save on individual service fees', 'All documents delivered together', 'Accepted by all Schengen embassies', 'Free revisions on all documents', 'Priority processing available']
        .map(f => `<div class="ric-feat-item"><span class="feat-check">✓</span><span>${f}</span></div>`).join('') +
    `</div>` +
    `<div class="ric-note" style="margin-top:10px">➡️ Choose a package below to see what's included and pricing.</div>`;
  appendEl(el, { skipScroll: true });
  _markIntentOpened('combo-packages', el);
  setTimeout(() => {
    const wrap = document.createElement('div');
    wrap.className = 'rqrrow-v';
    wrap.dataset.navKind = 'combo';
    wrap.dataset.intentKey = 'combo-packages';
    const items = _buildComboPackageItems();
    _appendComboPackagesAccordion(wrap, items);
    document.getElementById('rmsgs').appendChild(wrap);
    rScToContentStart(el);
  }, 350);
}

/* ── Flight + Hotel Combo ──────────────────────────────────── */
function startFlightHotelCombo() {
  clearStep();
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">Flight + Hotel Package</div>` +
    `<div class="ric-title">Flight Itinerary + Hotel Confirmation</div>` +
    `<div class="price-table" style="margin-top:10px">` +
    `<div class="price-table-hdr"><span>Plan</span><span>Cost</span><span>Delivery time</span></div>` +
    `<div class="price-row highlight">` +
    `<div class="price-cell-plan"><div class="price-plan">Flight + Hotel bundle</div><div class="price-note">Per person · both documents together</div></div>` +
    `<div class="price-cost">$70.00</div>` +
    `<div class="price-delivery">12–24 hours</div>` +
    `</div></div>` +
    `<div class="ric-desc">Get both your <strong>flight itinerary</strong> and <strong>hotel confirmation</strong> in one bundle — everything your embassy needs as travel proof, delivered together.</div>` +
    `<div class="ric-features">` +
      ['Verifiable flight itinerary with real PNR', 'Real hotel confirmation with booking reference', 'Both documents delivered together', 'Free revisions for 3 months', 'Accepted by all Schengen embassies']
        .map(f => `<div class="ric-feat-item"><span class="feat-check">✓</span><span>${f}</span></div>`).join('') +
    `</div>` +
    `<div class="ric-note" style="margin-top:10px">➡️ Save compared to ordering flight itinerary and hotel confirmation separately.</div>`;
  appendEl(el, { skipScroll: true });
  _showComboNavBtns('flight-hotel', el);
}

/* ── Hotel + Insurance Combo ───────────────────────────────── */
function startHotelInsuranceCombo() {
  clearStep();
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">Hotel + Insurance Package</div>` +
    `<div class="ric-title">Hotel Confirmation + Travel Insurance</div>` +
    `<div class="price-table" style="margin-top:10px">` +
    `<div class="price-table-hdr"><span>Plan</span><span>Cost</span><span>Delivery time</span></div>` +
    `<div class="price-row highlight">` +
    `<div class="price-cell-plan"><div class="price-plan">Hotel + Insurance bundle</div><div class="price-note">Per person · combined package</div></div>` +
    `<div class="price-cost">$45.00</div>` +
    `<div class="price-delivery">12–24 hours</div>` +
    `</div></div>` +
    `<div class="ric-desc">Bundle your <strong>hotel confirmation</strong> and <strong>travel insurance</strong> — two mandatory Schengen visa requirements — at a combined price.</div>` +
    `<div class="ric-features">` +
      ['Real hotel confirmation with booking reference', 'Min €30,000 travel insurance policy', 'Zero cancellation fees', 'Valid across Schengen zone', 'Instant insurance policy delivery']
        .map(f => `<div class="ric-feat-item"><span class="feat-check">✓</span><span>${f}</span></div>`).join('') +
    `</div>` +
    `<div class="ric-note" style="margin-top:10px">➡️ Save compared to ordering hotel confirmation and travel insurance separately.</div>`;
  appendEl(el, { skipScroll: true });
  _showComboNavBtns('hotel-insurance', el);
}

/* ── Flight + Insurance Combo ──────────────────────────────── */
function startFlightInsuranceCombo() {
  clearStep();
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">Flight + Insurance Package</div>` +
    `<div class="ric-title">Flight Itinerary + Travel Insurance</div>` +
    `<div class="price-table" style="margin-top:10px">` +
    `<div class="price-table-hdr"><span>Plan</span><span>Cost</span><span>Delivery time</span></div>` +
    `<div class="price-row highlight">` +
    `<div class="price-cell-plan"><div class="price-plan">Flight + Insurance bundle</div><div class="price-note">Per person · both documents together</div></div>` +
    `<div class="price-cost">$75.00</div>` +
    `<div class="price-delivery">12–24 hours</div>` +
    `</div></div>` +
    `<div class="ric-desc">Combine your <strong>flight itinerary</strong> and <strong>travel insurance</strong> — two key Schengen visa requirements — in one convenient bundle.</div>` +
    `<div class="ric-features">` +
      ['Complete flight documentation with real PNR', 'Comprehensive travel insurance (min €30,000)', 'Multi-city routes supported', 'COVID-19 coverage included', 'Both documents delivered together']
        .map(f => `<div class="ric-feat-item"><span class="feat-check">✓</span><span>${f}</span></div>`).join('') +
    `</div>` +
    `<div class="ric-note" style="margin-top:10px">➡️ Save compared to ordering flight itinerary and travel insurance separately.</div>`;
  appendEl(el, { skipScroll: true });
  _showComboNavBtns('flight-insurance', el);
}

/* ── Complete Package Combo ────────────────────────────────── */
function startCompletePackageCombo() {
  clearStep();
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">Complete Travel Document Package</div>` +
    `<div class="ric-title">Flight + Hotel + Insurance — All in One</div>` +
    `<div class="price-table" style="margin-top:10px">` +
    `<div class="price-table-hdr"><span>Plan</span><span>Cost</span><span>Delivery time</span></div>` +
    `<div class="price-row highlight">` +
    `<div class="price-cell-plan"><div class="price-plan">Complete bundle</div><div class="price-note">Flight + hotel + insurance · per person</div></div>` +
    `<div class="price-cost">From $95.00</div>` +
    `<div class="price-delivery">12–24 hours</div>` +
    `</div></div>` +
    `<div class="ric-desc">Our most popular bundle. Get <strong>all three documents</strong> your Schengen visa application requires — flight itinerary, hotel confirmation, and travel insurance — in one complete package at the best price.</div>` +
    `<div class="ric-features">` +
      ['No cancellation fees or financial risk', 'Multi-city & multi-country supported', 'Fully visa-compliant for Schengen', 'No need to buy real tickets or hotels', 'All three documents delivered together', 'Free revisions for 3 months']
        .map(f => `<div class="ric-feat-item"><span class="feat-check">✓</span><span>${f}</span></div>`).join('') +
    `</div>` +
    `<div class="ric-note" style="margin-top:10px">➡️ The most complete solution for your visa application — everything in one order.</div>`;
  appendEl(el, { skipScroll: true });
  _showComboNavBtns('complete', el);
}

/* ══════════════════════════════════════════════════════════════
   SECTION 8 — HOLIDAY FLOW
══════════════════════════════════════════════════════════════ */

function startHolidayFlow(opts = {}) {
  if (_reuseIfSameIntent('holiday-main')) return;
  clearStep();
  S.lastOpenedMainService = 'holiday';
  S.lastSectionIntent = 'holiday-main';
  if (typeof setCtxBadge === 'function') setCtxBadge(_QI.holiday, 'Holiday Packages');
  if (!opts.fromShortcut) clearRscActive();
  const botOpts = {
    skipScroll: true,
    ...(opts.fromShortcut ? { onAppended: row => { S.rscAnchorEl = row; } } : {}),
  };
  const welcomeRow = botMsg("Welcome to our Holiday Packages! What would you like to explore?", botOpts);
  if (welcomeRow) welcomeRow.dataset.intentKey = 'holiday-main';
  setTimeout(() => {
    const wrap = document.createElement('div');
    wrap.className = 'rqrrow-v';
    [
      { q: 'Explore destinations',    e: '🗺️', fn: () => { userBub('Explore destinations');    showHolidayDestinations(); } },
      { q: 'Customized packages',     e: '✨', fn: () => { userBub('Customized packages');     showHolidayCustomized();   } },
      { q: 'Holiday FAQs',            e: '❓', fn: () => { userBub('Holiday FAQs');            showHolidayFAQ();          } },
      { q: 'Talk to a travel expert', e: '👤', fn: () => { userBub('Talk to a travel expert'); rShowExpert();             } },
    ].forEach(item => {
      const btn = document.createElement('button');
      btn.className = 'rqr-q';
      const arrow = document.createElement('span');
      arrow.className = 'rqr-arrow';
      arrow.textContent = '➤';
      const text = document.createElement('span');
      text.className = 'rqr-text';
      text.textContent = item.q;
      const emoji = document.createElement('span');
      emoji.className = 'rqr-emoji';
      emoji.textContent = item.e;
      btn.appendChild(arrow);
      btn.appendChild(text);
      btn.appendChild(emoji);
      btn.onclick = () => { clearRscActive(); wrap.remove(); item.fn(); };
      wrap.appendChild(btn);
    });
    document.getElementById('rmsgs').appendChild(wrap);
    rScToContentStart(welcomeRow);
  }, 350);
}

function showHolidayDestinations() {
  S.step = 'holiday_destination';
  botMsg("Which destination would you like to explore? Please type your destination below.");
}

function handleHolidayDestination(txt) {
  S.step = null;
  botMsg(`Great choice! 🌟 We'll navigate you to the page where you can customize your <strong>${txt}</strong> package.`);
  setTimeout(() => {
    window.open(`${CONFIG.appUrl}/holiday-packages/booking`, '_blank');
    setTimeout(askAnythingElse, 600);
  }, 500);
}

function showHolidayCustomized() {
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">Customized Holiday Packages</div>` +
    `<div class="ric-title">Build Your Perfect Trip</div>` +
    `<div class="ric-desc">Looking for something tailored to your preferences, budget, and travel dates? Our travel experts will design a <strong>fully customized holiday package</strong> just for you.</div>` +
    `<div class="ric-req-list">` +
    [
      'Choose any destination worldwide',
      'Flexible travel dates & duration',
      'Hotel selection tailored to your budget',
      'Personalised sightseeing & activities',
      'Visa assistance where required',
      'Dedicated personal travel manager',
    ].map(i => `<div class="ric-req-item"><span class="ric-req-dot"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#0f7a45" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span><span>${i}</span></div>`).join('') +
    `</div>` +
    `<div class="ric-note" style="margin-top:10px">➡️ Connect with our team to get your personalized itinerary and quote.</div>`;
  appendEl(el, { skipScroll: true });
  setTimeout(() => {
    const wrap = document.createElement('div');
    wrap.className = 'rqrrow-v';
    const btn = document.createElement('button');
    btn.className = 'rqr-q';
    btn.innerHTML = `<span class="rqr-arrow">➤</span><span class="rqr-text">Explore Destinations</span><span class="rqr-emoji">🗺️</span>`;
    btn.onclick = () => { wrap.remove(); userBub('Explore Destinations'); showHolidayDestinations(); };
    wrap.appendChild(btn);
    document.getElementById('rmsgs').appendChild(wrap);
    rScToContentStart(el);
  }, 400);
}

function showHolidayFAQ() {
  const faqs = [
    ['What destinations do you offer packages for?',      'We offer curated packages for France, Italy, Spain, Greece, and Switzerland. We also create fully customized packages for any destination worldwide.'],
    ['Do holiday packages include visa assistance?',       'Yes — Schengen visa assistance is included in our European holiday packages. Our team handles document preparation and application support.'],
    ['Are flights included in the packages?',             'Yes — our standard packages include return flights from India. Customized packages can be tailored to your departure city.'],
    ['Can I customize the hotel or itinerary?',           'Absolutely! Contact our travel experts and we\'ll tailor the package to your preferences and budget.'],
    ['What is the cancellation policy for holidays?',     'Cancellation terms depend on hotel and airline supplier policies. Our team will provide full details at the time of booking.'],
    ['How do I get a quote for a holiday package?',       'Connect with our travel experts via WhatsApp or phone. We\'ll provide a personalized quote within 24 hours based on your requirements.'],
  ];
  const el = document.createElement('div');
  el.className = 'ric';
  let h = `<div class="ric-badge">❓ Holiday FAQs</div>`;
  faqs.forEach(([q, a]) => {
    h += `<div class="faq-item"><div class="faq-q">${q}</div><div class="faq-a">${a}</div></div>`;
  });
  el.innerHTML = h;
  appendEl(el, { skipScroll: true });
  setTimeout(() => {
    showQuickBtns([
      { l: '🗺️ Explore Destinations', fn: () => { userBub('Explore Destinations'); showHolidayDestinations(); } },
      { l: _qi('expert', 'Talk to Expert'),       fn: () => { userBub('Talk to Expert');       rShowExpert();             } },
      { l: '⬅ Back',                  fn: () => { userBub('Back');                 startHolidayFlow();        } },
    ], { skipScroll: true });
    rScToContentStart(el);
  }, 400);
}

/* ══════════════════════════════════════════════════════════════
   SECTION 9 — EXPERT / CALLBACK FLOW
══════════════════════════════════════════════════════════════ */

function rShowExpert() {
  const existing = document.querySelector('.rexpert');
  if (existing) {
    existing.scrollIntoView({ behavior: 'smooth', block: 'center' });
    pulseExpertBtn();
    return;
  }
  const el = makeExpertCard();
  const a  = el.querySelector('.ric-acts');
  mkLink(a, 'rbp', '💬 WhatsApp Us',      `https://wa.me/${CONFIG.expertWhatsApp.replace(/\D/g, '')}`);
  mkBtn(a,  'rbg', '📩 Contact Us',       () => { el.remove(); openContactPageWithAck(); });
  mkBtn(a,  'rbg', '⬅ Back',             () => { el.remove(); showTravelDocsMenu(); });
  appendEl(el);
}

function showFlightBookingSuccess(backFn) {
  botMsg("Hopefully your booking has been done successfully! In case it was not submitted or if you're having any issues, please contact us below.");
  setTimeout(() => {
    const el = makeExpertCard();
    const a  = el.querySelector('.ric-acts');
    mkLink(a, 'rbp', '💬 WhatsApp Us',      `https://wa.me/${CONFIG.expertWhatsApp.replace(/\D/g, '')}`);
    mkBtn(a,  'rbg', '📩 Contact Us',       () => { el.remove(); openContactPageWithAck(); });
    mkBtn(a,  'rbg', '⬅ Back',             () => { el.remove(); (backFn || showTravelDocsMenu)(); });
    appendEl(el);
  }, 500);
}

function showVisaApplySuccess() {
  botMsg("Hope you were able to complete your visa application successfully! If not, you can reach out to our team for guidance.");
  setTimeout(() => {
    const el = makeExpertCard();
    const a  = el.querySelector('.ric-acts');
    mkLink(a, 'rbp', '💬 WhatsApp Us',          `https://wa.me/${CONFIG.expertWhatsApp.replace(/\D/g, '')}`);
    mkBtn(a,  'rbg', '📩 Contact Us',           () => { openContactPageWithAck(); });
    mkBtn(a,  'rbg', '⬅ Back',               () => { showTravelDocsMenu(); });
    mkBtn(a,  'rbg', '⬅ Back to Visa Services', () => {
      startVisaFlow({ keepPosition: true });
      setTimeout(() => rScBot(), 420);
    });
    appendEl(el, { skipScroll: true });
    setTimeout(() => showVisaServiceBtns(el), 400);
  }, 500);
}


/* ══════════════════════════════════════════════════════════════
   SECTION 10 — FAQ FLOW
══════════════════════════════════════════════════════════════ */

function askFaqQuestion() {
  S.step = 'faq_question';
  botMsg("Please go ahead and type your question below — I'll do my best to help! 😊");
}

/** Brand / “about the company” — route before generic FAQ word-match or fallback. */
function isAboutCompanyQuery(lo) {
  const compact = lo.replace(/[^a-z0-9]/g, '');
  if (compact.includes('schengenvisaitinerary')) return true;
  if (
    /\b(about\s+(us|your\s+company|the\s+company)|your\s+business|company\s+info|who\s+(runs|owns)\s+this|tell\s+me\s+about\s+(you|your\s+company))\b/i.test(lo)
  ) return true;
  if (
    /\b(years?\s+of\s+experience|customer\s+rating|how\s+many\s+customers|are\s+you\s+verifiable|trustworthy|legitimate|legit\b|reputable)\b/i.test(lo) &&
    !/\bvisa\b.*\b(application|apply|reject|refus)/i.test(lo)
  ) return true;
  if (/\b(where\s+(are\s+you\s+based|is\s+your\s+office|do\s+you\s+operate)|head\s*(office|quarters))\b/i.test(lo)) return true;
  if (/\b(working\s+hours|support\s+hours|business\s+hours)\b/i.test(lo) && !/\bembassy\b|\bvfs\b|\bappointment\b/i.test(lo)) return true;
  return false;
}

function openContactPageWithAck() {
  window.open('https://app.schengenvisaitinerary.com/contact', '_blank');
  setTimeout(() => {
    botMsg('Thanks for contacting us. We will get back to you within <strong>24 hours</strong>.');
  }, 280);
}

function isSupportContactQuery(lo) {
  return /\b(contact\s+us|call\s+me|whatsapp|phone|telephone|email\s+us|talk\s+to\s+expert|customer\s+care|speak\s+to\s+(agent|expert)|connect\s+me)\b/i.test(lo);
}

function isGeneralServicesQuery(lo) {
  const q = String(lo || '').trim();
  if (/^(services?|our\s+services?)$/.test(q)) return true;
  return /\b(what|which)\s+services?\b|\bservices?\s+(do\s+you\s+offer|you\s+offer|do\s+you\s+provide|you\s+provide)\b|\bwhat\s+do\s+you\s+offer\b/.test(q);
}

function showServicesOverview() {
  botMsg(
    `<strong>Here are the services we offer:</strong><br><br>` +
    `🛂 <strong>Visa Services</strong><br>` +
    `📄 <strong>Travel Documentation</strong><br>` +
    `🌴 <strong>Holiday Packages</strong><br><br>` +
    `Please choose a service to continue.`
  );
  setTimeout(() => {
    showQuickBtns([
      { l: 'Visa Services', fn: () => { userBub('Visa Services'); startVisaFlow(); } },
      { l: 'Travel Documentation', fn: () => { userBub('Travel Documentation'); showTravelDocsMenu(); } },
      { l: 'Holiday Packages', fn: () => { userBub('Holiday Packages'); startHolidayFlow(); } },
    ]);
  }, 320);
}

function _policyTypeFromQuery(lo) {
  if (/\b(refund|return\s+money)\b/i.test(lo)) return 'refund';
  if (/\b(cancel|cancellation)\b/i.test(lo)) return 'cancellation';
  if (/\b(modif|modify|modification|change\s+booking|amend)\b/i.test(lo)) return 'modification';
  return null;
}

function _policyServiceFromQuery(lo) {
  if (/\bflight|itinerar|pnr|dummy.*ticket/i.test(lo)) return 'flight';
  if (/\bhotel|accommodation|\bstay\b/i.test(lo)) return 'hotel';
  if (_hasInsuranceKeyword(lo)) return 'insurance';
  return null;
}

function _policyFlightSubtypeFromQuery(lo) {
  if (/\bitinerar|pnr|dummy.*ticket|visa/i.test(lo)) return 'itinerary';
  if (/\bflight\s*booking|booked\s*flight|airline\s*ticket|ticket\b/i.test(lo)) return 'booking';
  return null;
}

function _policyHotelSubtypeFromQuery(lo) {
  if (/\bhotel\s*confirmation|visa\b/i.test(lo)) return 'confirmation';
  if (/\bhotel\s*booking|booked\s*hotel|reservation\b/i.test(lo)) return 'booking';
  return null;
}

function _policyTypeLabel(type) {
  if (type === 'refund') return 'Refund Policy';
  if (type === 'cancellation') return 'Cancellation Policy';
  return 'Modification Policy';
}

function _showPolicyTypePicker() {
  botMsg("We have three types of policies. Please select the one you're looking for:");
  setTimeout(() => {
    showQuickBtns([
      { l: _qi('pricing', 'Refund Policy'),       fn: () => { userBub('Refund Policy');       _showPolicyContextPicker('refund'); } },
      { l: _qi('info', 'Cancellation Policy'),    fn: () => { userBub('Cancellation Policy'); _showPolicyContextPicker('cancellation'); } },
      { l: _qi('check', 'Modification Policy'),   fn: () => { userBub('Modification Policy'); _showPolicyContextPicker('modification'); } },
    ]);
  }, 320);
}

function _showPolicyContextPicker(policyType) {
  botMsg("I can help with that! Do you have an existing booking with us, or would you like to know our general policy?");
  setTimeout(() => {
    showQuickBtns([
      { l: _qi('check', 'I have an existing booking'), fn: () => { userBub('I have an existing booking'); _showExistingBookingPolicyPicker(policyType); } },
      { l: _qi('info', 'General policy info'),         fn: () => { userBub('General policy info');        _showGeneralPolicyByType(policyType); } },
    ]);
  }, 320);
}

function _showPolicyFlightChoice(policyType, bookingMode) {
  botMsg('What would you like for your flight?');
  setTimeout(() => {
    showQuickBtns([
      {
        l: _qi('flight', 'Flight Itinerary for Visa'),
        fn: () => {
          userBub('Flight Itinerary for Visa');
          _showFlightItineraryPolicy(policyType, bookingMode);
        }
      },
      {
        l: _qi('ticket', 'Flight Booking'),
        fn: () => {
          userBub('Flight Booking');
          _showFlightBookingPolicy(policyType, bookingMode);
        }
      },
    ]);
  }, 320);
}

function _showPolicyHotelChoice(policyType, bookingMode) {
  botMsg('What would you like for your hotel?');
  setTimeout(() => {
    showQuickBtns([
      {
        l: '📋 Hotel Confirmation for Visa',
        fn: () => {
          userBub('Hotel Confirmation for Visa');
          _showHotelConfirmationPolicy(policyType, bookingMode);
        }
      },
      {
        l: '🏩 Hotel Booking',
        fn: () => {
          userBub('Hotel Booking');
          _showHotelBookingPolicy(policyType, bookingMode);
        }
      },
    ]);
  }, 320);
}

function _showFlightItineraryPolicy(policyType, bookingMode) {
  const title = _policyTypeLabel(policyType);
  let body = 'Flight itinerary for visa is generally non-refundable once issued.';
  if (policyType === 'cancellation') body = 'Flight itinerary reservations auto-expire by supplier validity and are not cancellable like paid tickets.';
  if (policyType === 'modification') body = 'Free revisions are available as per timeline policy (typically up to 3 months from issue date).';
  botMsg(`<strong>Flight Itinerary ${title}</strong><br><br>${body}`);
  if (bookingMode) setTimeout(rShowExpert, 450);
}

function _showFlightBookingPolicy(policyType, bookingMode) {
  const title = _policyTypeLabel(policyType);
  botMsg(`<strong>Flight Booking ${title}</strong><br><br>This depends on airline fare rules and ticket conditions. Our team can verify exact charges and possibilities with your booking details.`);
  if (bookingMode) setTimeout(rShowExpert, 450);
}

function _showHotelConfirmationPolicy(policyType, bookingMode) {
  const title = _policyTypeLabel(policyType);
  let body = 'Hotel confirmation for visa is generally non-refundable once issued.';
  if (policyType === 'cancellation') body = 'Visa-use hotel confirmations follow supplier validity windows and are not treated as prepaid stays.';
  if (policyType === 'modification') body = 'Modifications are supported within policy limits and timeline feasibility.';
  botMsg(`<strong>Hotel Confirmation ${title}</strong><br><br>${body}`);
  if (bookingMode) setTimeout(rShowExpert, 450);
}

function _showHotelBookingPolicy(policyType, bookingMode) {
  const title = _policyTypeLabel(policyType);
  botMsg(`<strong>Hotel Booking ${title}</strong><br><br>This depends on hotel rate rules (free cancellation / non-refundable / partial charges) and booking source terms.`);
  if (bookingMode) setTimeout(rShowExpert, 450);
}

function _showInsurancePolicy(policyType, bookingMode) {
  const kbCommon = (window.KB && window.KB.shared && window.KB.shared.commonPolicies) || null;
  const refund = kbCommon && kbCommon.refund ? kbCommon.refund : 'Insurance refunds depend on insurer rules and timeline before policy start date.';
  const cancellation = kbCommon && kbCommon.cancellation ? kbCommon.cancellation : 'Insurance cancellation is usually allowed before policy start, with applicable charges.';
  const modification = kbCommon && kbCommon.modification ? kbCommon.modification : 'Insurance date updates and corrections are handled as per insurer policy terms.';
  const text = policyType === 'refund' ? refund : policyType === 'cancellation' ? cancellation : modification;
  botMsg(`<strong>Insurance ${_policyTypeLabel(policyType)}</strong><br><br>${text}`);
  if (bookingMode) setTimeout(rShowExpert, 450);
}

function _showGeneralPolicyByType(policyType) {
  botMsg(`Please select a service for <strong>${_policyTypeLabel(policyType)}</strong>:`);
  setTimeout(() => {
    showQuickBtns([
      { l: _qi('flight', 'Flight'),       fn: () => { userBub('Flight');    _showPolicyFlightChoice(policyType, false); } },
      { l: _qi('hotel', 'Hotel'),         fn: () => { userBub('Hotel');     _showPolicyHotelChoice(policyType, false); } },
      { l: _qi('insurance', 'Insurance'), fn: () => { userBub('Insurance'); _showInsurancePolicy(policyType, false); } },
    ]);
  }, 320);
}

function _showExistingBookingPolicyPicker(policyType) {
  botMsg('Please provide your booking ID or select your service:');
  setTimeout(() => {
    showQuickBtns([
      { l: _qi('flight', 'Flight'),       fn: () => { userBub('Flight');    _showPolicyFlightChoice(policyType, true); } },
      { l: _qi('hotel', 'Hotel'),         fn: () => { userBub('Hotel');     _showPolicyHotelChoice(policyType, true); } },
      { l: _qi('insurance', 'Insurance'), fn: () => { userBub('Insurance'); _showInsurancePolicy(policyType, true); } },
    ]);
  }, 320);
}

function _showServiceSpecificPolicy(serviceType, policyType, lo = '') {
  if (serviceType === 'flight') {
    const subtype = _policyFlightSubtypeFromQuery(lo);
    if (subtype === 'itinerary') { _showFlightItineraryPolicy(policyType, false); return; }
    if (subtype === 'booking') { _showFlightBookingPolicy(policyType, false); return; }
    _showPolicyFlightChoice(policyType, false);
    return;
  }
  if (serviceType === 'hotel') {
    const subtype = _policyHotelSubtypeFromQuery(lo);
    if (subtype === 'confirmation') { _showHotelConfirmationPolicy(policyType, false); return; }
    if (subtype === 'booking') { _showHotelBookingPolicy(policyType, false); return; }
    _showPolicyHotelChoice(policyType, false);
    return;
  }
  _showInsurancePolicy(policyType, false);
}

function tryHandlePolicyIntent(lo) {
  const hasPolicySignal = /\b(policy|refund|cancellation|cancel|modif|modify|modification|refund\s+policy|change\s+booking|modify\s+booking|amend)\b/i.test(lo);
  if (!hasPolicySignal) return false;
  const service = _policyServiceFromQuery(lo);
  const policyType = _policyTypeFromQuery(lo);
  const insuranceCoverageContext = service === 'insurance' && /\b(cover|coverage|what\s+does.*cover)\b/i.test(lo);
  if (insuranceCoverageContext && !policyType) return false;

  // Step 3: if service + policy type are present, show direct service policy.
  if (service && policyType) {
    _showServiceSpecificPolicy(service, policyType, lo);
    return true;
  }

  // Service mentioned but policy type unclear -> ask policy type for that service.
  if (service && !policyType) {
    botMsg('Could you please specify which policy you\'re looking for?');
    setTimeout(() => {
      showQuickBtns([
        { l: 'Refund',       fn: () => { userBub('Refund');       _showServiceSpecificPolicy(service, 'refund', lo); } },
        { l: 'Cancellation', fn: () => { userBub('Cancellation'); _showServiceSpecificPolicy(service, 'cancellation', lo); } },
        { l: 'Modification', fn: () => { userBub('Modification'); _showServiceSpecificPolicy(service, 'modification', lo); } },
      ]);
    }, 320);
    return true;
  }

  // Step 1: generic policy intent -> policy type picker.
  if (!policyType) {
    _showPolicyTypePicker();
    return true;
  }

  // Step 2: policy type identified, but no service -> ask existing vs general.
  _showPolicyContextPicker(policyType);
  return true;
}

function handleFaqQuestion(txt) {
  const lo = txt.toLowerCase();

  if (tryHandlePolicyIntent(lo)) return;
  if (/^\s*travel\s*$/.test(lo)) { startHolidayFlow(); return; }

  if (/\burgenc|urgent|express\b/i.test(lo) && /\b(pricing|price|cost|fee|fees|charges?)\b/i.test(lo)) {
    if (/\bflight\b/i.test(lo)) { showUrgencyPricingInfo('flight'); return; }
    if (/\bhotel\b/i.test(lo))  { showUrgencyPricingInfo('hotel'); return; }
    if (_hasInsuranceKeyword(lo)) { showUrgencyPricingInfo('insurance'); return; }
    showUrgencyPricingInfo('visa');
    return;
  }

  if (_hasInsuranceKeyword(lo)) { showFAQ('insurance'); return; }

  if (isAboutCompanyQuery(lo)) {
    showFAQ('company');
    return;
  }

  if (/\b(payment|card|credit|debit|zelle|paid|double\s+pay|payment\s+reject|payment\s+confirmation)\b/i.test(lo)) { showFAQ('payment'); return; }
  if (isSupportContactQuery(lo) || /\b(sms|text|login|guest\s+login|communication)\b/i.test(lo)) { rShowExpert(); return; }
  if (/\b(privacy|secure|safe|data\s+retention|share\s+data)\b/i.test(lo)) { showFAQ('privacy'); return; }
  if (/\b(discount|promo|promotion|coupon|code|offer)\b/i.test(lo)) { showFAQ('discounts'); return; }
  if (/\b(safe\s+to\s+travel|emergency|tour\s+guide|best\s+time\s+to\s+travel|currency|travel\s+card|credit\s+card\s+allowed|what\s+not\s+to\s+carry|what\s+not\s+to\s+do|cheap\s+season|winter\s+cheap)\b/i.test(lo)) { showFAQ('travelGuide'); return; }
  if (/\b(checklist|schengen\s+checklist|uk\s+checklist|asia\s+checklist)\b/i.test(lo)) { showFAQ('checklists'); return; }
  if (/\b(template|cover\s+letter|invitation\s+letter|sponsorship\s+letter|daily\s+itinerary)\b/i.test(lo)) { showFAQ('templates'); return; }

  const allFaqs = [
    ...FAQS.visa,
    ...FAQS.docs,
    ...FAQS.insurance,
    ...FAQS.policy,
    ...FAQS.company,
    ...(FAQS.payment || []),
    ...(FAQS.communication || []),
    ...(FAQS.privacy || []),
    ...(FAQS.discounts || []),
    ...(FAQS.travelGuide || []),
    ...(FAQS.checklists || []),
    ...(FAQS.templates || []),
  ];
  const words   = lo.split(/\s+/).filter(w => w.length > 3);
  const found   = allFaqs.find(([q]) => {
    const qlo = q.toLowerCase();
    return words.some(w => qlo.includes(w) || lo.includes(qlo.slice(0, 12)));
  });

  if (found) {
    botMsg(`<strong>${found[0]}</strong><br><br>${found[1]}`);
    setTimeout(() => {
      botMsg("Does that answer your question?");
      setTimeout(() => {
        setPendingYesNo(
          () => { userBub('Yes, that helped!');    askAnythingElse();  },
          () => { userBub('I have more questions'); askFaqQuestion();  }
        );
        showQuickBtns([
          { l: 'Yes, that helped!',       fn: () => { S.pendingYesNo = null; userBub('Yes, that helped!');    askAnythingElse(); } },
          { l: 'I have another question', fn: () => { S.pendingYesNo = null; userBub('I have another question'); askFaqQuestion(); } },
        ]);
      }, 350);
    }, 500);
  } else {
    botMsg(RESPONSES.fallback);
    setTimeout(() => {
      showQuickBtns([
        { l: _qi('expert', 'Talk to Expert'), fn: () => { userBub('Talk to Expert'); rShowExpert(); } },
        { l: 'No thanks',         fn: () => { userBub('No thanks');       closingMsg();  } },
      ]);
    }, 350);
  }
}

function handleExistingBookingPolicy() {
  _showExistingBookingPolicyPicker('modification');
}

function showFaqCategoryPicker(opts = {}) {
  clearStep();
  const withGreeting = !!opts.withGreeting;

  function mountFaqPicker() {
    _clearNavRows('faq-categories');
    const wrap = document.createElement('div');
    wrap.className = 'rqrrow-v';
    wrap.dataset.navKind = 'faq-categories';

    const moreWrap = document.createElement('div');
    moreWrap.className = 'visa-accordion-wrap';
    const hdr = document.createElement('div');
    hdr.className = 'visa-accordion-head';
    hdr.innerHTML = `<span class="visa-accordion-kicker">FAQ Help Center</span><span class="visa-accordion-sub">Select a category to view questions</span>`;
    moreWrap.appendChild(hdr);

    const topSections = [
      {
        title: 'Visa Services',
        items: [
          { l: 'Application Basics', fn: () => { wrap.remove(); userBub('Application Basics'); showFAQ('visa', { title: 'Application Basics', filter: (q) => /\b(type|available|assist|agent|support|service|visa for|what is|who can)\b/i.test(q) }); } },
          { l: 'Documents & Checklists', fn: () => { wrap.remove(); userBub('Documents & Checklists'); showFAQ('visa', { title: 'Documents & Checklists', filter: (q) => /\b(document|checklist|template|cover letter|sponsorship|carry)\b/i.test(q) }); } },
          { l: 'Process, Interview & Appointment', fn: () => { wrap.remove(); userBub('Process, Interview & Appointment'); showFAQ('visa', { title: 'Process, Interview & Appointment', filter: (q) => /\b(appointment|interview|submit|submitted|process|step|apply|application)\b/i.test(q) }); } },
          { l: 'Fees, Pricing & Refunds', fn: () => { wrap.remove(); userBub('Fees, Pricing & Refunds'); showFAQ('visa', { title: 'Fees, Pricing & Refunds', filter: (q) => /\b(cost|price|pricing|fee|refund|total|charges?)\b/i.test(q) }); } },
          { l: 'Status, Results & Next Steps', fn: () => { wrap.remove(); userBub('Status, Results & Next Steps'); showFAQ('visa', { title: 'Status, Results & Next Steps', filter: (q) => /\b(track|status|approved|approval|rejected|rejection|next)\b/i.test(q) }); } },
          { l: 'Visa Document Checklists', fn: () => { wrap.remove(); userBub('Visa Document Checklists'); showFAQ('checklists'); } },
          { l: 'Cover Letter Templates', fn: () => { wrap.remove(); userBub('Cover Letter Templates'); showFAQ('templates'); } },
          { l: 'Sponsorship Letter Templates', fn: () => { wrap.remove(); userBub('Sponsorship Letter Templates'); showFAQ('templates'); } },
        ],
      },
      {
        title: 'Travel Documentation for Visa',
        items: [
          { l: 'Flight Itinerary for Visa', fn: () => { wrap.remove(); userBub('Flight Itinerary for Visa'); showFAQ('docs', { title: 'Flight Itinerary for Visa FAQs', filter: (q) => /\b(flight|itinerar|pnr|airline|ticket|sector)\b/i.test(q) }); } },
          { l: 'Hotel Confirmation for Visa', fn: () => { wrap.remove(); userBub('Hotel Confirmation for Visa'); showFAQ('docs', { title: 'Hotel Confirmation for Visa FAQs', filter: (q) => /\b(hotel|accommodation|check-in|check out|room|stay)\b/i.test(q) }); } },
          { l: 'Travel Insurance for Visa', fn: () => { wrap.remove(); userBub('Travel Insurance for Visa'); showFAQ('insurance', { title: 'Travel Insurance for Visa FAQs' }); } },
        ],
      },
    ];

    topSections.forEach(group => {
      const item = document.createElement('div');
      item.className = 'visa-accordion-item';
      const toggle = document.createElement('button');
      toggle.className = 'visa-accordion-toggle';
      toggle.type = 'button';
      toggle.setAttribute('aria-expanded', 'false');
      toggle.innerHTML = `<span>${group.title}</span><span class="visa-accordion-caret">⌄</span>`;

      const panel = document.createElement('div');
      panel.className = 'visa-accordion-panel';
      group.items.forEach(qItem => {
        panel.appendChild(_makeAccordionQuestionBtn(qItem.l, qItem.fn));
      });

      _setAccordionToggle(toggle, item, panel);
      item.appendChild(toggle);
      item.appendChild(panel);
      moreWrap.appendChild(item);
    });

    const othersWrap = document.createElement('div');
    othersWrap.className = 'visa-accordion-wrap';
    const othersHdr = document.createElement('div');
    othersHdr.className = 'visa-accordion-head';
    othersHdr.innerHTML = `<span class="visa-accordion-kicker">Other Sections</span><span class="visa-accordion-sub">Direct FAQ links</span>`;
    othersWrap.appendChild(othersHdr);
    const othersPanel = document.createElement('div');
    othersPanel.className = 'visa-accordion-panel';
    othersPanel.style.display = 'block';
    othersPanel.style.maxHeight = 'none';
    [
      { l: 'Holiday Packages',      fn: () => { wrap.remove(); userBub('Holiday Packages');      showFAQ('travelGuide'); } },
      { l: 'Policy and Refunds',    fn: () => { wrap.remove(); userBub('Policy and Refunds');    showFAQ('policy'); } },
      { l: 'Payment',               fn: () => { wrap.remove(); userBub('Payment');               showFAQ('payment'); } },
      { l: 'Communication',         fn: () => { wrap.remove(); userBub('Communication');         showFAQ('communication'); } },
      { l: 'Privacy',               fn: () => { wrap.remove(); userBub('Privacy');               showFAQ('privacy'); } },
      { l: 'Discounts and Offers',  fn: () => { wrap.remove(); userBub('Discounts and Offers');  showFAQ('discounts'); } },
      { l: 'Travel Guide',          fn: () => { wrap.remove(); userBub('Travel Guide');          showFAQ('travelGuide'); } },
      { l: 'About Us',              fn: () => { wrap.remove(); userBub('About Us');              showFAQ('company'); } },
    ].forEach(item => othersPanel.appendChild(_makeAccordionQuestionBtn(item.l, item.fn)));
    othersWrap.appendChild(othersPanel);

    wrap.appendChild(moreWrap);
    wrap.appendChild(othersWrap);
    document.getElementById('rmsgs').appendChild(wrap);

    requestAnimationFrame(() => {
      moreWrap.querySelectorAll('.visa-accordion-item').forEach((item, idx) => {
        if (idx >= 2) return;
        const toggle = item.querySelector('.visa-accordion-toggle');
        const panel = item.querySelector('.visa-accordion-panel');
        if (!toggle || !panel) return;
        toggle.setAttribute('aria-expanded', 'true');
        item.classList.add('open');
        panel.style.maxHeight = `${Math.max(panel.scrollHeight, 120)}px`;
      });
    });

    if (opts.fromShortcut) S.rscAnchorEl = wrap;
    S.faqHelpCenterOpened = true;
    rScBot();
  }

  if (withGreeting) {
    showShortcutBar();
    botMsgAfterTyping(
      `Hi there! Welcome to <strong>${CONFIG.brandName}</strong>. Here are our FAQ topics — explore the sections below or type your question anytime.`,
      480
    );
    setTimeout(mountFaqPicker, 520);
  } else {
    showShortcutBar();
    mountFaqPicker();
  }
}

function showGeneralPolicy() {
  _showPolicyTypePicker();
}

function showFAQ(type, opts = {}) {
  const sourceFaqs = FAQS[type] || FAQS.docs;
  const faqs = typeof opts.filter === 'function' ? sourceFaqs.filter(([q, a]) => opts.filter(q, a)) : sourceFaqs;
  const el   = document.createElement('div');
  el.className = 'ric';
  const title = opts.title || 'Frequently Asked Questions';
  let h = `<div class="ric-badge">FAQ</div><div class="ric-title">${rEsc(title)}</div>`;
  (faqs.length ? faqs : sourceFaqs).forEach(([q, a]) => {
    h += `<div class="faq-item"><div class="faq-q">${q}</div><div class="faq-a">${a}</div></div>`;
  });
  el.innerHTML = h;
  const acts = document.createElement('div');
  acts.className = 'ric-acts';
  acts.style.marginTop = '8px';
  mkBtn(acts, 'rbg', '⬅ More FAQ topics', () => { el.remove(); showFaqCategoryPicker({ withGreeting: false }); });
  mkBtn(acts, 'rbg', '🏠 Main menu', () => { el.remove(); showMainMenu(); });
  el.appendChild(acts);
  appendEl(el, { skipScroll: true });
  setTimeout(() => rScToContentStart(el), 30);
  setTimeout(() => {
    botMsg("Do you have any further questions?", { skipScroll: true });
    setTimeout(() => {
      setPendingYesNo(() => askFaqQuestion(), () => closingMsg());
      showQuickBtns([
        { l: 'Yes, I have more questions', fn: () => { S.pendingYesNo = null; userBub('Yes, I have more questions'); askFaqQuestion(); } },
        { l: "No, I'm good thank you",     fn: () => { S.pendingYesNo = null; userBub("No, I'm good thank you");     closingMsg();     } },
      ], { skipScroll: true });
      rScToContentStart(el);
    }, 350);
  }, 400);
}

/* ══════════════════════════════════════════════════════════════
   SECTION 11 — STEP HANDLER
══════════════════════════════════════════════════════════════ */

function _isGuidedDataStep(step) {
  return step === 'visa_purpose_other' || step === 'visa_passport' || step === 'visa_residence' || step === 'holiday_destination';
}

/** User typed a new topic / question instead of a short step answer — exit the step and use normal routing. */
function _shouldBreakOutOfGuidedStep(txt) {
  const t = String(txt || '').trim();
  if (!t) return false;
  if (/\?/.test(t)) return true;
  if (t.length >= 72) return true;
  const lo = t.toLowerCase();
  if (/\b(how\s+(much|do|long|many|can)|what\s+(is|are|if|does)|why\s+(is|would|do)|when\s+(should|can|do)|where\s+(can|do|to)|can\s+you|could\s+you|tell\s+me\s+about|need\s+to\s+know|looking\s+for|i\s+have\s+a\s+question)\b/i.test(lo)) return true;
  if (/\b(processing\s*time|visa\s+fee|document\s+list|requirements?\s+for|discount|coupon|insurance\s+policy|refund\s+policy|schengen\s+visa|apply\s+for)\b/i.test(lo)) return true;
  return false;
}

function handleStep(txt) {
  if (!S.step) return false;

  const guided = _isGuidedDataStep(S.step);
  if (guided && (INTENTS.navigation.test(txt) || _shouldBreakOutOfGuidedStep(txt))) {
    clearStep();
    return false;
  }
  if (!guided && INTENTS.navigation.test(txt)) {
    clearStep();
    return false;
  }

  switch (S.step) {
    case 'visa_purpose_other':
      userBub(txt);
      if (!String(txt || '').trim() || String(txt).trim().length < 2) {
        botMsg('Please add a short description (at least 2 characters).');
        return true;
      }
      S.visaData.purpose = txt.trim();
      S.step = 'visa_passport';
      botMsg(`Thanks — noted as <strong>${rEsc(txt.trim())}</strong>. Which passport do you hold? (e.g. Indian, Pakistani, Nigerian)`);
      return true;
    case 'visa_passport':        userBub(txt); handleVisaPassport(txt);        return true;
    case 'visa_residence':       userBub(txt); handleVisaResidence(txt);       return true;
    case 'holiday_destination':  userBub(txt); handleHolidayDestination(txt);  return true;

    /* FAQ free-text */
    case 'faq_question': userBub(txt); S.step = null; handleFaqQuestion(txt); return true;

    default: return false;
  }
}

/* ══════════════════════════════════════════════════════════════
   SECTION 11b — VISA KEYWORD ROUTING (typed queries)
══════════════════════════════════════════════════════════════ */

/**
 * Maps common visa-related phrases to the right in-chat section.
 * Returns true if handled. Generic visa requests (e.g. “visa”, “France visa”) open Visa Services.
 */
function tryRouteVisaKeywords(lo, txt) {
  lo = String(lo || '').replace(/\bv{2,}isa\b/gi, 'visa');
  const t = txt.trim();
  if (/\b(flight|itinerar|dummy|pnr)\b/i.test(lo) && /\bschengen\b/i.test(lo) && !/\bvisa\b/i.test(lo)) return false;

  const visaRelated =
    /\bvisa\b/i.test(lo) ||
    /^\s*schengen\s*[!.?]*\s*$/i.test(t) ||
    /\b(embassy|vfs|consulate)\b/i.test(lo) ||
    /\bimmigration\b/i.test(lo) ||
    /(tourist|business|student|work|transit|schengen|immigration)\s+visa\b/i.test(lo);

  if (!visaRelated) return false;

  if (
    /\b(france|greece|italy|spain|switzerland|germany|portugal|netherlands|belgium|austria|malta|poland|hungary|czech|denmark|sweden|finland|norway)\s+visa\b/i.test(lo)
  ) {
    botMsgAfterTyping('I can see you are looking for a visa service for that country. You can apply now and check eligibility here.', 360);
    setTimeout(() => startVisaFlow({ forceFresh: true }), 760);
    return true;
  }

  if (/^\s*schengen(\s+visa)?\s*[!.?]*\s*$/i.test(t)) {
    botMsgAfterTyping('I can see you are looking for a Schengen visa. You can apply now and check eligibility here.', 360);
    setTimeout(() => startVisaFlow({ forceFresh: true }), 760);
    return true;
  }

  if (
    /\b(track|tracking)\b.*\b(visa|application)\b|\b(visa|application)\b.*\b(status|track)\b|check\s+visa\s+status|visa\s+status\s+check|visa\s+application\s+status|track\s+visa\b/i.test(lo)
  ) {
    showVisaTrackStatus();
    return true;
  }

  if (
    /\breject|refus|denied|reapply|appeal\b/i.test(lo) &&
    (/\bvisa\b/i.test(lo) || /\bapplication\b/i.test(lo) || /\bembassy\b/i.test(lo))
  ) {
    botMsgAfterTyping(
      'Visa refusals and appeals depend on the embassy’s decision. Our team can review your case and suggest next steps, including reapplication when appropriate.',
      420
    );
    setTimeout(rShowExpert, 920);
    return true;
  }

  if (
    /\b(urgent|express)\s+visa\b/i.test(lo) ||
    /\bvisa\b.*\b(fee|fees|cost|pricing|charge|charges|payment)\b|\b(fee|fees|cost|pricing|charge|charges)\b.*\bvisa\b|\bembassy\s+fees?\b|\bservice\s+fees?\b|\bvisa\s+fee\b|\bvisa\s+cost\b|\bvisa\s+pricing\b|\bvisa\s+charges?\b|\bvisa\s+fee\s+payment\b|\burgent\s+visa\s+fees?\b|\bexpress\s+visa\s+cost\b/i.test(lo)
  ) {
    if (/\b(urgent|express)\b/i.test(lo)) showUrgencyPricingInfo('visa');
    else {
      const vd = S.visaData;
      if (vd && vd.region && vd.purpose && vd.passport && vd.residence) showVisaCost();
      else showVisaPricing();
    }
    return true;
  }

  if (
    /\b(documents?|checklist|supporting\s+documents?|passport\s+requirements?|financial\s+documents?|invitation\s+letter|cover\s+letter)\b.*\bvisa\b|\bvisa\b.*\b(documents?|checklist|supporting|invitation|cover\s+letter)\b|required\s+documents?\s+for\s+visa|documents?\s+for\s+visa|visa\s+document\s+checklist|travel\s+itinerary\s+for\s+visa/i.test(lo)
  ) {
    showVisaRequirements();
    return true;
  }

  if (
    /\bvisa\s+requirements?\b|\brequirements?\s+for\s+visa\b|eligib|visa\s+criteria|entry\s+requirements?|immigration\s+requirements?|country[-\s]?specific.*visa|visa\s+eligib/i.test(lo)
  ) {
    showVisaRequirements();
    return true;
  }

  if (
    /\bvisa\s+processing\s+time\b|processing\s+time.*\bvisa\b|how\s+long.*\bvisa\b|\bvisa\s+duration\b|urgent\s+visa\s+processing|express\s+visa\s+service\b/i.test(lo)
  ) {
    showVisaFAQ();
    return true;
  }

  if (
    /\bapply\s+for\s+visa\b|\bonline\s+visa\s+application\b|\bvisa\s+application\b(?!\s+status)|\bapply\s+visa\b|appoint(?:ment)?s?\s+.*\bvisa\b|\bvisa\s+appoint|book\s+.*\bvisa\s+appoint/i.test(lo)
  ) {
    startVisaQuestionnaire();
    return true;
  }

  if (/(tourist|business|student|work|transit|schengen|immigration)\s+visa\b/i.test(lo)) {
    showVisaTypes();
    return true;
  }

  if (
    /\bvisa\s+(assistance|help|guidance|consultancy|consultant|services)\b|visa\s+agent|agent\s+near|visa\s+help\s+services|interview\s+prep|prep(?:aration)?\s+.*\bvisa\s+interview\b/i.test(lo)
  ) {
    startVisaFlow();
    return true;
  }

  if (/\bvisa\s+process\b|how\s+the\s+visa\s+process/i.test(lo)) {
    startVisaFlow();
    return true;
  }

  if (/\bvisa\s+approval\b|\bvisa\s+approved\b/i.test(lo)) {
    showVisaFAQ();
    return true;
  }

  if (/\bvisa\b/i.test(lo)) {
    startVisaFlow();
    return true;
  }

  return false;
}

function classifyTravelIntent(lo, priceQ) {
  const hasFlight = /\bflight\b|itinerar|dummy.*ticket|pnr|air\s*ticket/i.test(lo);
  const hasHotel = /\bhotel\b|\baccommodat|\bstay\b/i.test(lo);
  const hasInsurance = _hasInsuranceKeyword(lo);

  const visaContext =
    /\bfor\s+visa\b|\bvisa\b|visa\s+application|embassy|consulate|vfs|schengen|dummy|itinerar|pnr|visa[-\s]?compliant|documents?\b/i.test(lo);
  const bookingSignals = /\b(book|booking|reserve|reservation|availability|available|details?)\b/i.test(lo);

  const explicitFlightVisa = /flight.*visa|itinerar.*visa|dummy.*ticket|pnr|flight\s+itinerary\s+for\s+visa/i.test(lo);
  const explicitFlightRegular = /actual.*flight|book.*flight|buy.*ticket|real.*flight|regular.*flight|normal.*flight/i.test(lo);

  const explicitHotelVisa = /hotel.*visa|hotel.*confirm|hotel\s+confirmation\s+for\s+visa/i.test(lo);
  const explicitHotelRegular = /actual.*hotel|book.*hotel|real.*hotel|regular.*hotel|normal.*hotel/i.test(lo);

  const explicitInsuranceVisa = hasInsurance && /\b(visa|schengen|embassy|document)\b/i.test(lo);
  const explicitInsuranceRegular = hasInsurance && /\b(travel|book|booking|regular|normal)\b/i.test(lo);
  const hasHolidaySignals = /\b(holiday|vacation|tour|trip|getaway|package|packages?)\b/i.test(lo);
  const destinationTravelIntent = /\btravel\s+to\s+(paris|france|greece|italy|spain|switzerland)\b/i.test(lo);
  const countryPackageIntent =
    /\b(paris|france|greece|italy|spain|switzerland)\b/i.test(lo) &&
    (/\b(package|packages?|holiday|vacation|trip|travel)\b/i.test(lo) || /\btravel\s+to\b/i.test(lo));

  return {
    hasFlight, hasHotel, hasInsurance, visaContext, bookingSignals, priceQ,
    explicitFlightVisa, explicitFlightRegular,
    explicitHotelVisa, explicitHotelRegular,
    explicitInsuranceVisa, explicitInsuranceRegular,
    hasHolidaySignals, destinationTravelIntent, countryPackageIntent,
  };
}

function tryRouteTravelIntent(lo, txt, priceQ) {
  const i = classifyTravelIntent(lo, priceQ);

  if (i.destinationTravelIntent || i.countryPackageIntent || (i.hasHolidaySignals && !i.hasInsurance && !i.hasFlight && !i.hasHotel)) {
    startHolidayFlow();
    return true;
  }

  if (!i.hasFlight && !i.hasHotel && !i.hasInsurance) return false;

  if (i.hasFlight) {
    if (i.explicitFlightVisa || (i.visaContext && !i.explicitFlightRegular)) { startFlightVisaFlow(); return true; }
    if (i.explicitFlightRegular)                                               { startFlightActualFlow(); return true; }
    if (i.priceQ || i.bookingSignals || i.hasFlight)                           { showFlightAmbiguous(lo); return true; }
  }

  if (i.hasHotel) {
    if (i.explicitHotelVisa || (i.visaContext && !i.explicitHotelRegular)) { startHotelVisaFlow(); return true; }
    if (i.explicitHotelRegular)                                             { startHotelActualFlow(); return true; }
    if (i.priceQ || i.bookingSignals || i.hasHotel)                         { showHotelAmbiguous(lo); return true; }
  }

  if (i.hasInsurance) {
    if (i.countryPackageIntent) { startHolidayFlow(); return true; }
    if (i.explicitInsuranceVisa || (i.visaContext && !i.explicitInsuranceRegular)) { startInsuranceFlow(); return true; }
    if (i.explicitInsuranceRegular && !i.visaContext)                               { startInsuranceRegularFlow(); return true; }
    if (i.priceQ || i.bookingSignals || i.hasInsurance)                              { showInsuranceAmbiguous(); return true; }
  }

  return false;
}

/**
 * Explicit visa-service intents: skip generic pickers and open the exact screen.
 * - Hotel + for visa + docs/requirements/booking → hotel confirmation required (or pricing if cost asked)
 * - Flight/itinerary + for visa + cost OR itinerary + cost → flight itinerary pricing
 * - Generic flight/ticket cost (no visa/itinerary) → leave to normal flow
 */
function tryRouteVisaServiceDirect(lo, txt, priceQ) {
  const wantsMoney =
    priceQ || /\b(cost|pricing|price|fees?|how\s+much|cheap|charges?|costing)\b/i.test(lo);
  const wantsUrgent = /\b(urgent|express)\b/i.test(lo);

  if (wantsUrgent && /\bflight\b/i.test(lo) && /\bvisa\b/i.test(lo)) { showUrgencyPricingInfo('flight'); return true; }
  if (wantsUrgent && /\bhotel\b/i.test(lo)  && /\bvisa\b/i.test(lo)) { showUrgencyPricingInfo('hotel'); return true; }
  if (wantsUrgent && _hasInsuranceKeyword(lo) && /\bvisa\b/i.test(lo)) { showUrgencyPricingInfo('insurance'); return true; }

  const hotelVisaDocsIntent =
    /\bhotel\b[\s\S]{0,100}\b(documents?|requirement|requirements?)\b[\s\S]{0,60}\b(for\s+visa|visa)\b/i.test(lo) ||
    /\bhotel\b[\s\S]{0,80}\bbooking\b[\s\S]{0,40}\bfor\s+visa\b/i.test(lo) ||
    /\bdocuments?\s+for\s+hotel\b[\s\S]{0,80}\b(itinerary|visa)\b/i.test(lo) ||
    /\b(documents?|requirement|requirements?)\b[\s\S]{0,60}\bfor\s+visa\b[\s\S]{0,60}\bhotel\b/i.test(lo);

  if (hotelVisaDocsIntent && /\bhotel\b/i.test(lo)) {
    if (wantsMoney) showHotelConfirmationPricing();
    else showHotelConfirmationRequired();
    return true;
  }

  if (
    /\bhotel\b/i.test(lo) &&
    /\bfor\s+visa\b/i.test(lo) &&
    wantsMoney &&
    !/\b(documents?|requirement|requirements?)\b/i.test(lo)
  ) {
    showHotelConfirmationPricing();
    return true;
  }

  const flightVisaDocIntent =
    /\b(flight|itinerar|itinerary|ticket|air\s*ticket|booking)\b/i.test(lo) &&
    /\bvisa\b/i.test(lo) &&
    /\b(documents?|requirements?|requirement)\b/i.test(lo);

  if (flightVisaDocIntent) {
    showFlightItineraryRequired();
    return true;
  }

  const genericFlightCostOnly =
    (/\bflight\s+(cost|pricing|price)\b/i.test(lo) || /\bticket\s+price\b/i.test(lo)) &&
    !/\b(itinerar|itinerary|for\s+visa|\bvisa\b|dummy|pnr)\b/i.test(lo);

  if (genericFlightCostOnly) return false;

  const flightVisaPricingIntent =
    (/\bfor\s+visa\b/i.test(lo) &&
      wantsMoney &&
      /\b(flight|itinerar|itinerary|ticket|booking|air\s*ticket)\b/i.test(lo)) ||
    /\bflight\s+visa\b[\s\S]{0,50}\b(price|pricing|cost|fees?|costing)\b/i.test(lo) ||
    /\b(flight|ticket)\b[\s\S]{0,40}\bfor\s+visa\b[\s\S]{0,40}\b(price|pricing|cost|fees?|costing)\b/i.test(lo) ||
    /\bflight\s+itinerary\b[\s\S]{0,40}\b(cost|pricing|price|fees?|how\s+much)\b/i.test(lo) ||
    /\bflight\s+booking\s+for\s+visa\b[\s\S]{0,40}\b(cost|pricing|price|fees?|how\s+much)\b/i.test(lo);

  if (flightVisaPricingIntent && wantsMoney) {
    showFlightItineraryPricing();
    return true;
  }

  return false;
}

function tryRouteGuidedServiceQuery(lo, txt, priceQ) {
  const wantsPricing = priceQ || /\b(cheap|offer|offers|charges?)\b/i.test(lo);
  const wantsInfo = /\b(requirements?|documents?|checklist|process|details?|information|info|how|what|criteria|eligib|rules?)\b/i.test(lo);
  if (!wantsPricing && !wantsInfo) return false;

  // Keep explicit booking paths unchanged to avoid regressions.
  if (/actual.*flight|book.*flight|buy.*ticket|real.*flight|actual.*hotel|book.*hotel|real.*hotel|insurance\s+booking|book.*insurance/i.test(lo)) {
    return false;
  }

  const hasFlight = /\bflight\b|itinerar|dummy.*ticket|pnr|air\s*ticket/i.test(lo);
  const hasHotel = /\bhotel\b|\baccommodat|\bstay\b/i.test(lo);
  const hasInsurance = _hasInsuranceKeyword(lo);
  const hasVisa = /\bvisa\b|schengen|embassy|consulate|vfs|immigration/i.test(lo);
  const infoMode = !wantsPricing;

  if (hasFlight) {
    botMsg("What would you like for your flight?");
    setTimeout(() => {
      showQuickBtns([
        {
          l: _qi('flight', 'Flight Itinerary for Visa'),
          fn: () => {
            userBub('Flight Itinerary for Visa');
            _flightItineraryVisaFromQuery(lo);
          },
        },
        {
          l: _qi('ticket', 'Flight Booking'),
          fn: () => {
            userBub('Flight Booking');
            const q = String(lo || '').toLowerCase();
            const priceHit = /price|cost|charges?|pricing|how\s+much|fee|rate|cheap/i.test(q);
            if (priceHit) {
              botMsg(
                '<strong>Flight Booking</strong> selected<br><br>To get accurate flight prices, please provide:<br>- Departure city<br>- Destination<br>- Travel date<br>- Number of passengers<br><br>Flight prices are dynamic and may change in real-time.'
              );
            } else {
              startFlightActualFlow();
            }
          },
        },
      ]);
    }, 350);
    return true;
  }

  if (hasHotel) {
    botMsg("What would you like for your stay?");
    setTimeout(() => {
      showQuickBtns([
        {
          l: _qi('hotel', 'Hotel Booking for Visa'),
          fn: () => {
            userBub('Hotel Booking for Visa');
            _hotelConfirmationForVisaFromQuery(lo);
          },
        },
        {
          l: _qi('stay', 'Hotel Booking'),
          fn: () => {
            userBub('Hotel Booking');
            const q = String(lo || '').toLowerCase();
            const priceHit = /price|cost|charges?|pricing|how\s+much|fee|rate|cheap/i.test(q);
            if (priceHit) {
              botMsg(
                '<strong>Hotel Booking</strong> selected<br><br>Please share:<br>- City<br>- Check-in / Check-out dates<br>- Guests<br><br>Prices vary based on availability and season.'
              );
            } else {
              startHotelActualFlow();
            }
          },
        },
      ]);
    }, 350);
    return true;
  }

  if (hasInsurance) {
    if (wantsPricing) {
      showInsurancePricing();
      return true;
    }
    if (wantsInfo) {
      if (/required|requirements?|documents?|checklist/i.test(lo)) showInsuranceRequired();
      else if (/cover|coverage|include/i.test(lo)) showInsuranceCoverage();
      else showInsuranceWhy();
      return true;
    }

    botMsg("What type of insurance do you need?");
    setTimeout(() => {
      showQuickBtns([
        {
          l: '📋 Insurance for Visa',
          fn: () => {
            userBub('Insurance for Visa');
            if (wantsPricing) showInsurancePricing();
            else if (/required|requirements?|documents?|checklist/i.test(lo)) showInsuranceRequired();
            else if (/cover|coverage|include/i.test(lo)) showInsuranceCoverage();
            else showInsuranceWhy();
          },
        },
        {
          l: '🧳 Travel Insurance',
          fn: () => {
            userBub('Travel Insurance');
            if (wantsPricing || infoMode) startInsuranceRegularFlow();
          },
        },
      ]);
    }, 350);
    return true;
  }

  if (hasVisa) {
    if (wantsPricing) {
      const vd = S.visaData;
      if (vd && vd.region && vd.purpose && vd.passport && vd.residence) showVisaCost();
      else showVisaPricing();
      return true;
    }
    if (wantsInfo) {
      if (/process|how long|duration|timeline/i.test(lo)) showVisaFAQ();
      else showVisaRequirements();
      return true;
    }

    botMsg("Visa Assistance<br><br>I can help you with requirements, process, and pricing. What would you like to proceed with?");
    setTimeout(() => {
      showQuickBtns([
        {
          l: '💰 Visa Fees & Pricing',
          fn: () => {
            userBub('Visa Fees & Pricing');
            const vd = S.visaData;
            if (vd && vd.region && vd.purpose && vd.passport && vd.residence) showVisaCost();
            else showVisaPricing();
          },
        },
        {
          l: '📋 Visa Requirements & Process',
          fn: () => {
            userBub('Visa Requirements & Process');
            if (/process|how long|duration|timeline/i.test(lo)) showVisaFAQ();
            else showVisaRequirements();
          },
        },
      ]);
    }, 350);
    return true;
  }

  return false;
}

/* ══════════════════════════════════════════════════════════════
   SECTION 12 — MAIN SEND HANDLER
══════════════════════════════════════════════════════════════ */

function rHandleSend() {
  const txt = readInput();
  if (!txt) return;

  if (handleStep(txt)) return;

  userBub(txt);
  clearRscActive();

  const lo = txt.toLowerCase();
  if (isAboutCompanyQuery(lo)) { showFAQ('company'); return; }

  if (INTENTS.greeting.test(txt))  { handleGreeting();   return; }
  if (INTENTS.howAreYou.test(txt)) { handleHowAreYou();  return; }
  if (INTENTS.whoAreYou.test(txt)) { handleWhoAreYou();  return; }
  if (INTENTS.yes.test(txt))       { handleYes();         return; }
  if (INTENTS.no.test(txt))        { handleNo();          return; }
  if (INTENTS.thanks.test(txt))    { handleThanks();      return; }
  if (INTENTS.bye.test(txt))       { handleBye();         return; }
  if (isGeneralServicesQuery(lo))  { showServicesOverview(); return; }
  if (/^\s*travel\s*$/.test(lo))   { startHolidayFlow(); return; }

  const priceQ = /price|cost|how much|fee|rate|pricing/i.test(lo);

  if (/\bfaq\b|frequently asked/i.test(lo))                              { showFaqCategoryPicker({ withGreeting: false }); return; }
  if (/\b(combo|combo\s+travel\s+documentation|combo\s+deal|combo\s+package|combo\s+packages)\b/i.test(lo)) {
    startComboPackagesFlow();
    return;
  }
  if (tryHandlePolicyIntent(lo))                                          { return; }
  if (tryRouteVisaQuestionCatalog(lo, txt))                               { return; }
  if (tryRouteVisaServiceDirect(lo, txt, priceQ))                         { return; }
  if (tryRouteGuidedServiceQuery(lo, txt, priceQ))                        { return; }
  if (tryRouteTravelIntent(lo, txt, priceQ))                             { return; }
  if (/\btravel\s+to\s+(france|greece|italy|spain|switzerland)\b|\b(france|greece|italy|spain|switzerland)\b.*\b(package|holiday|vacation|trip)\b/i.test(lo)) {
    startHolidayFlow();
    return;
  }
  if (/holiday|vacation|tour\b|getaway|package/i.test(lo))               { startHolidayFlow();          return; }

  if (priceQ && /\b(visa|schengen|embassy|vfs|consulate)\b/i.test(lo)) {
    const vd = S.visaData;
    if (vd && vd.region && vd.purpose && vd.passport && vd.residence) {
      showVisaCost();
    } else {
      showVisaPricing();
    }
    return;
  }
  if (priceQ && /\b(hotel|accommodation|stay)\b/i.test(lo))              { showHotelConfirmationPricing(); return; }
  if (priceQ && _hasInsuranceKeyword(lo))                                { showInsurancePricing();        return; }
  if (priceQ && /\b(flight|itinerar|pnr|sector)\b|dummy.*ticket/i.test(lo)) { showFlightItineraryPricing(); return; }
  if (priceQ)                                                            { showTravelDocsMenu();          return; }

  if (tryRouteVisaKeywords(lo, txt)) return;

  if (isSupportContactQuery(lo))                                          { rShowExpert();               return; }
  if (/contact\s+us/i.test(lo))                                           { rShowExpert();               return; }
  if (/human|agent|expert|call me|whatsapp|contact|phone/i.test(lo))     { rShowExpert();               return; }
  if (/document|doc\b/i.test(lo))                                         { showTravelDocsMenu();       return; }

  handleFaqQuestion(txt);
}

/* ══════════════════════════════════════════════════════════════
   SECTION 13 — UTILITY FLOWS
══════════════════════════════════════════════════════════════ */

function showMainMenu() {
  clearStep();
  botMsg("Is there anything else I can help you with?");
  setTimeout(() => {
    showQuickBtns([
      { l: _qi('visa',    'Visa Services'),        fn: () => { userBub('Visa Services');        startVisaFlow();      } },
      { l: _qi('docs',    'Travel Documentation'), fn: () => { userBub('Travel Documentation'); showTravelDocsMenu(); } },
      { l: _qi('holiday', 'Holiday Packages'),     fn: () => { userBub('Holiday Packages');     startHolidayFlow();   } },
      { l: _qi('expert',  'Contact Us'),           fn: () => { userBub('Contact Us');           rShowExpert();        } },
    ]);
  }, 350);
}

function askAnythingElse() {
  setPendingYesNo(() => showMainMenu(), () => closingMsg());
  botMsg("Is there anything else I can help you with?");
  setTimeout(() => {
    showQuickBtns([
      { l: 'Visa Services',        fn: () => { S.pendingYesNo = null; userBub('Visa Services');       startVisaFlow();      } },
      { l: 'Travel Documentation', fn: () => { S.pendingYesNo = null; userBub('Travel Documentation'); showTravelDocsMenu(); } },
      { l: 'Holiday Packages',     fn: () => { S.pendingYesNo = null; userBub('Holiday Packages');    startHolidayFlow();   } },
      { l: "No, I'm good thank you",  fn: () => { S.pendingYesNo = null; userBub("No, I'm good thank you"); closingMsg();     } },
    ]);
  }, 350);
}

function closingMsg() {
  botMsg(`Thank you for choosing <strong>${CONFIG.brandName}</strong>. Have a wonderful trip!`);
}

function showEndChatConfirmation() {
  document.querySelectorAll('.end-chat-card').forEach(n => n.remove());
  const el = makeEndChatCard(
    () => {
      el.remove();
      userBub('Yes, end chat');
      closingMsg();
      setTimeout(() => {
        resetChatToFreshSession();
        closePanel();
      }, 1100);
    },
    () => { el.remove(); userBub('No, continue');  botMsg("Great! How can I help you further? 😊"); setTimeout(showMainMenu, 400); }
  );
  appendEl(el);
}

/* ══════════════════════════════════════════════════════════════
   SECTION 14 — BOOTSTRAP
══════════════════════════════════════════════════════════════ */

function initChat() {
  document.getElementById('fab').addEventListener('click', e => {
    e.stopPropagation();
    togglePopup();
  });

  document.addEventListener(
    'click',
    e => {
      const popup = document.getElementById('popup');
      const fab = document.getElementById('fab');
      const panel = document.getElementById('rpanel');
      if (!isPopupOpen() || !popup || !fab) return;
      const t = e.target;
      if (!(t instanceof Node)) return;
      if (popup.contains(t) || fab.contains(t)) return;
      if (panel && panel.classList.contains('open') && panel.contains(t)) return;
      closePopup();
    },
    true
  );

  document.getElementById('rBtnClose').addEventListener('click', showEndChatConfirmation);
  document.getElementById('rBtnNewChat').addEventListener('click', () => {
    resetChatToFreshSession();
    startWelcome();
  });
  document.querySelector('.rexpbtn').addEventListener('click', rShowExpert);
  wireHeaderFaqButtons(
    () => {
      userBub('FAQs');
      showFaqCategoryPicker({ withGreeting: false });
    },
    () => {
      closePopup();
      openPanel();
      if (!S.chatStarted) {
        S.chatStarted = true;
        showFaqCategoryPicker({ withGreeting: true });
      } else {
        userBub('FAQs');
        showFaqCategoryPicker({ withGreeting: false });
      }
    }
  );

  document.getElementById('rsc-docs').addEventListener('click', () => {
    showShortcutBar();
    if (S.rscActive === 'docs' && S.rscAnchorEl && S.rscAnchorEl.isConnected) {
      pulseRscBtn('rsc-docs');
      rScToContentStart(S.rscAnchorEl);
      return;
    }
    setRscActive('docs');
    userBub('Docs');
    showTravelDocsMenu({ fromShortcut: true });
  });
  document.getElementById('rsc-visa').addEventListener('click', () => {
    showShortcutBar();
    if (S.rscActive === 'visa' && S.rscAnchorEl && S.rscAnchorEl.isConnected) {
      pulseRscBtn('rsc-visa');
      rScToContentStart(S.rscAnchorEl);
      return;
    }
    setRscActive('visa');
    userBub('Visa');
    startVisaFlow({ fromShortcut: true });
  });
  document.getElementById('rsc-holiday').addEventListener('click', () => {
    showShortcutBar();
    if (S.rscActive === 'holiday' && S.rscAnchorEl && S.rscAnchorEl.isConnected) {
      pulseRscBtn('rsc-holiday');
      rScToContentStart(S.rscAnchorEl);
      return;
    }
    setRscActive('holiday');
    userBub('Packages');
    startHolidayFlow({ fromShortcut: true });
  });
  document.getElementById('rsc-faq').addEventListener('click', () => {
    showShortcutBar();
    if (S.rscActive === 'faq' && S.rscAnchorEl && S.rscAnchorEl.isConnected) {
      pulseRscBtn('rsc-faq');
      rScToContentStart(S.rscAnchorEl);
      return;
    }
    const greetOnce = !S.faqHelpCenterOpened;
    setRscActive('faq');
    if (!greetOnce) userBub('FAQ');
    showFaqCategoryPicker({ fromShortcut: true, withGreeting: greetOnce });
  });

  /* Wire composer first: if optional popup search markup is missing, wireSearchBar must not throw and skip initChat. */
  wireInput(rHandleSend);
  wireSearchBar(popupFlow);
  wireMsgScrollJump();
  wireModal();

  // Social proof ticker in popup header
  const _TICKER_MSGS = [
    'Get your visa \u0026 travel sorted\u2014fast',
    '\u2713 10,000+ happy travellers',
    '\u26a1 Documents ready in 24 hours',
    '\uD83D\uDD12 Embassy-verified \u0026 trusted',
  ];
  let _tickerIdx = 0;
  const _tickerEl = document.getElementById('ph-ticker');
  if (_tickerEl) {
    setInterval(() => {
      _tickerEl.style.opacity = '0';
      setTimeout(() => {
        _tickerIdx = (_tickerIdx + 1) % _TICKER_MSGS.length;
        _tickerEl.textContent = _TICKER_MSGS[_tickerIdx];
        _tickerEl.style.opacity = '1';
      }, 400);
    }, 3000);
  }

  // Static input placeholder
  const _inp = document.getElementById('rminp');
  if (_inp) _inp.placeholder = 'Type a message\u2026';

  // One-time onboarding tooltip (once per session)
  if (!sessionStorage.getItem('svi_welcomed')) {
    sessionStorage.setItem('svi_welcomed', '1');
    setTimeout(() => {
      const ob = document.getElementById('fab-onboard');
      if (ob) {
        ob.hidden = false;
        setTimeout(() => { if (ob) ob.hidden = true; }, 8000);
      }
    }, 1500);
  }
}

document.addEventListener('DOMContentLoaded', initChat);