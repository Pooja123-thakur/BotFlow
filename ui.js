/**
 * ui.js — UI / Presentation Layer
 * All DOM manipulation, rendering helpers, and visual utilities.
 * No flow logic. No data definitions. Pure presentation.
 */

/* ─── Timestamp ─────────────────────────────────────────────── */
function ts() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/* ─── HTML Escaping ─────────────────────────────────────────── */
function rEsc(s) {
  return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* ─── Scroll to bottom ──────────────────────────────────────── */
function rScBot() {
  requestAnimationFrame(() => {
    const m = document.getElementById('rmsgs');
    if (m) m.scrollTop = m.scrollHeight;
  });
}

/** Scroll the thread so the top of `el` is visible first (e.g. info card before questionnaire below). */
function rScToContentStart(el) {
  const m = document.getElementById('rmsgs');
  if (!m || !el || !m.contains(el)) return;
  requestAnimationFrame(() => {
    el.scrollIntoView({ block: 'start', behavior: 'smooth', inline: 'nearest' });
  });
}

const _BOT_AVATAR = `<div class="rmav" aria-hidden="true"><svg width="13" height="13" viewBox="0 0 24 24" fill="#fff" xmlns="http://www.w3.org/2000/svg"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg></div>`;

/* ─── Bot message bubble ────────────────────────────────────── */
function botMsg(html, opts = {}) {
  const r = document.createElement('div');
  r.className = 'rmsg';
  r.innerHTML =
    _BOT_AVATAR +
    `<div style="flex:1;min-width:0;max-width:83%">` +
      `<div class="rmbub">${html}</div>` +
      `<div class="rmtime">${ts()}</div>` +
    `</div>`;
  document.getElementById('rmsgs').appendChild(r);
  if (!opts.skipScroll) rScBot();
  if (opts.onAppended) opts.onAppended(r);
  // Show unread badge on FAB when panel is closed
  if (!document.getElementById('rpanel').classList.contains('open')) {
    const badge = document.getElementById('fab-badge');
    if (badge) {
      const n = parseInt(badge.textContent) || 0;
      badge.textContent = Math.min(n + 1, 9);
      badge.hidden = false;
    }
  }
  return r;
}

/* ─── Bot message with typing delay ────────────────────────── */
function botMsgDelayed(html, delayMs = 400) {
  setTimeout(() => botMsg(html), delayMs);
}

const _USER_AVATAR = `<div class="rmav" aria-hidden="true"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>`;

/* ─── User bubble ───────────────────────────────────────────── */
function userBub(txt) {
  const r = document.createElement('div');
  r.className = 'rmsg u';
  r.innerHTML =
    _USER_AVATAR +
    `<div style="flex:1;min-width:0;max-width:83%">` +
      `<div class="rmbub">${rEsc(txt)}</div>` +
      `<div class="rmtime">${ts()}</div>` +
    `</div>`;
  document.getElementById('rmsgs').appendChild(r);
  rScBot();
}

/* ─── Quick-reply button row ────────────────────────────────── */
function showQuickBtns(btns, opts = {}) {
  const row = document.createElement('div');
  row.className = 'rqrrow';
  btns.forEach(b => {
    const btn = document.createElement('button');
    btn.className = 'rqr';
    if (/<svg|<img/.test(b.l)) btn.innerHTML = b.l; else btn.textContent = b.l;
    btn.onclick = () => {
      row.remove();
      if (opts.onBeforePick) opts.onBeforePick();
      b.fn();
    };
    row.appendChild(btn);
  });
  document.getElementById('rmsgs').appendChild(row);
  if (!opts.skipScroll) rScBot();
}

/* ─── Typing indicator ──────────────────────────────────────── */
function showTyping() {
  const el = document.createElement('div');
  el.className = 'typing-indicator';
  el.id = 'typing-ind';
  el.innerHTML =
    _BOT_AVATAR +
    `<div class="typing-dots"><span></span><span></span><span></span></div>`;
  document.getElementById('rmsgs').appendChild(el);
  rScBot();
  return el;
}

function hideTyping() {
  const el = document.getElementById('typing-ind');
  if (el) el.remove();
}

/** Brief typing animation, then bot message. */
function botMsgAfterTyping(html, typingMs = 450) {
  showTyping();
  setTimeout(() => {
    hideTyping();
    botMsg(html);
  }, typingMs);
}

/** Optional gap before typing, then message. */
function botMsgScheduled(html, gapMs = 160, typingMs = 420) {
  setTimeout(() => botMsgAfterTyping(html, typingMs), gapMs);
}

/* ─── Button helpers ────────────────────────────────────────── */
function mkBtn(parent, cls, label, fn) {
  const b = document.createElement('button');
  b.className = cls;
  if (/<svg|<img/.test(label)) b.innerHTML = label; else b.textContent = label;
  b.onclick = fn;
  parent.appendChild(b);
}

function mkLink(parent, cls, label, url) {
  const a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.className = cls;
  if (/<svg|<img/.test(label)) a.innerHTML = label; else a.textContent = label;
  parent.appendChild(a);
}

/* ─── Info card ─────────────────────────────────────────────── */
function makeInfoCard(badgeHtml, titleHtml, bodyHtml) {
  const el = document.createElement('div');
  el.className = 'ric';
  el.innerHTML =
    `<div class="ric-badge">${badgeHtml}</div>` +
    `<div class="ric-title">${titleHtml}</div>` +
    `<div class="ric-desc">${bodyHtml}</div>` +
    `<div class="ric-acts"></div>`;
  return el;
}

/* ─── Confirm card ──────────────────────────────────────────── */
function makeConfirmCard(title, rows) {
  const el = document.createElement('div');
  el.className = 'confirm-card';
  el.innerHTML =
    `<div class="confirm-card-title">${title}</div>` +
    rows
      .filter(([, v]) => v)
      .map(([l, v]) =>
        `<div class="confirm-row"><span class="lbl">${l}</span><span class="val">${rEsc(v)}</span></div>`
      )
      .join('') +
    `<div class="ric-acts" style="margin-top:9px"></div>`;
  return el;
}

const _ICO_PHONE    = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2.18H6.61a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.29 6.29l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7a2 2 0 0 1 1.72 2.02z"/></svg>`;
const _ICO_CHAT     = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`;
const _ICO_MAIL     = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>`;
const _ICO_CLOCK    = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
const _ICO_TEAM     = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;

/* ─── Expert contact card ───────────────────────────────────── */
function makeExpertCard() {
  const el = document.createElement('div');
  el.className = 'rexpert';
  el.innerHTML =
    `<div class="rexpert-title" style="display:flex;align-items:center;gap:6px">${_ICO_TEAM} Contact Our Expert Team</div>` +
    `<div class="rexpert-row"><span class="rexpert-ico">${_ICO_PHONE}</span><span>Phone: <strong>${CONFIG.expertPhone}</strong><br><span style="font-size:.71rem;color:#a0765a;">${CONFIG.expertHours}</span></span></div>` +
    `<div class="rexpert-row"><span class="rexpert-ico">${_ICO_CHAT}</span><span>WhatsApp: <strong>${CONFIG.expertWhatsApp}</strong></span></div>` +
    `<div class="rexpert-row"><span class="rexpert-ico">${_ICO_MAIL}</span><span>Email: <strong>${CONFIG.expertEmail}</strong></span></div>` +
    `<div class="rexpert-row"><span class="rexpert-ico">${_ICO_CLOCK}</span><span>Hours: ${CONFIG.expertHours}</span></div>` +
    `<div class="ric-acts" style="margin-top:10px"></div>`;
  return el;
}

/* ─── End-chat confirmation card ────────────────────────────── */
function makeEndChatCard(onYes, onNo) {
  const el = document.createElement('div');
  el.className = 'end-chat-card';
  el.innerHTML =
    `<div class="end-chat-title">Would you like to end the chat?</div>` +
    `<div class="end-chat-sub">We hope we were helpful! You can always reopen the chat anytime.</div>` +
    `<div class="end-chat-acts"></div>`;
  const a = el.querySelector('.end-chat-acts');
  mkBtn(a, 'rbp', 'Yes, end chat', onYes);
  mkBtn(a, 'rbg', 'No, continue', onNo);
  return el;
}

/* ─── Pricing table card (Plan | Cost | Delivery time) ──────── */
function makePricingCard(rows) {
  const el = document.createElement('div');
  el.className = 'ric price-card-wrap';
  el.innerHTML =
    `<div class="ric-badge" style="display:inline-flex;align-items:center;gap:5px"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg> Pricing</div>` +
    `<div class="ric-title">Plans &amp; delivery</div>` +
    `<div class="price-table">` +
    `<div class="price-table-hdr"><span>Plan</span><span>Cost</span><span>Delivery time</span></div>` +
    rows.map(r => {
      let cost = r.cost;
      let delivery = r.delivery;
      if ((cost == null || cost === '') && r.time) {
        const parts = String(r.time).split(/\s*·\s*/);
        cost = (parts[0] || '').trim();
        delivery = (parts[1] || '—').trim();
      }
      cost = cost != null && cost !== '' ? cost : '—';
      delivery = delivery != null && delivery !== '' ? delivery : '—';
      return (
        `<div class="price-row${r.highlight ? ' highlight' : ''}">` +
        `<div class="price-cell-plan"><div class="price-plan">${r.plan}</div>` +
        (r.note ? `<div class="price-note">${r.note}</div>` : '') +
        `</div>` +
        `<div class="price-cost">${cost}</div>` +
        `<div class="price-delivery">${delivery}</div>` +
        `</div>`
      );
    }).join('') +
    `</div>` +
    `<div class="ric-acts" style="margin-top:12px"></div>`;
  return el;
}

/* ─── Holiday package card ──────────────────────────────────── */
function makeHolidayCard(destination, info) {
  const el = document.createElement('div');
  el.className = 'holiday-card';
  el.innerHTML =
    `<div class="holiday-card-hdr">` +
      `<span class="holiday-flag">${info.flag}</span>` +
      `<div class="holiday-hdr-info">` +
        `<div class="holiday-dest">${destination}</div>` +
        `<div class="holiday-dur">${info.duration}</div>` +
      `</div>` +
      `<div class="holiday-price-badge">${info.price}</div>` +
    `</div>` +
    `<div class="holiday-includes-lbl" style="display:flex;align-items:center;gap:5px"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> What's Included</div>` +
    `<div class="holiday-list">` +
      info.includes.map(item => `<div class="holiday-list-item"><span class="hli-dot" style="display:flex;align-items:center;justify-content:center"><svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span><span>${item}</span></div>`).join('') +
    `</div>` +
    `<div class="ric-acts" style="margin-top:13px"></div>`;
  return el;
}

/* ════════════════════════════════════════════════════════════════
   BOOKING MODAL
════════════════════════════════════════════════════════════════ */

const MS = {
  open:        false,
  type:        null,
  currentTab:  0,
  totalTabs:   0,
  formData:    {},
  submitted:   false,
  hadInput:    false,   // true once user types anything
};

function openBookingModal(type) {
  const config = BOOKING_FORMS[type];
  if (!config) return;

  MS.type       = type;
  MS.currentTab = 0;
  MS.totalTabs  = config.tabs.length;
  MS.formData   = {};
  MS.submitted  = false;
  MS.hadInput   = false;

  // Header
  const _MODAL_ICONS = {
    flight: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>`,
    hotel:  `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  };
  const icoEl = document.getElementById('bm-hdr-ico');
  if (icoEl) icoEl.innerHTML = _MODAL_ICONS[MS.type] || config.icon || '';
  document.getElementById('bm-hdr-title').textContent = config.title;
  document.getElementById('bm-hdr-sub').textContent   = config.subtitle;

  _renderModalTabs(config);
  _renderModalBody(0, config);
  _updateModalFooter();
  _updateModalProgress();

  document.getElementById('bmodal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeBookingModal() {
  document.getElementById('bmodal').classList.remove('open');
  document.body.style.overflow = '';
  MS.open = false;

  if (MS.submitted) return;  // handled by _submitModal

  // Check if any data was entered
  const hasData = Object.values(MS.formData).some(v => v && String(v).trim() !== '');

  if (hasData) {
    // Partial fill
    setTimeout(() => {
      botMsg("It looks like you started filling in the details but didn't complete the request. Would you like to continue or get assistance?");
      setTimeout(() => {
        showQuickBtns([
          { l: 'Continue Filling', fn: () => { openBookingModal(MS.type); } },
          { l: 'Contact Us',       fn: () => { userBub('Contact Us'); showModalContactCard(); } },
        ]);
      }, 350);
    }, 300);
  } else {
    // Empty — no details filled
    setTimeout(() => {
      botMsg("I can see you haven't filled in the details yet. You can complete it later or contact our support team for assistance.");
      setTimeout(() => {
        showQuickBtns([
          { l: 'Contact Us', fn: () => { userBub('Contact Us'); showModalContactCard(); } },
          { l: 'Fill Later',  fn: () => { userBub('Fill Later'); botMsg("No problem! Whenever you're ready, just click <strong>Book Now</strong> and we'll be here."); } },
        ]);
      }, 350);
    }, 300);
  }
}

function _renderModalTabs(config) {
  const el = document.getElementById('bm-tabs');
  const _DONE_ICO = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
  const _TAB_ICONS = {
    passenger: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    document:  `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`,
    travel:    `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>`,
    contact:   `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13 19.79 19.79 0 0 1 1.62 4.33 2 2 0 0 1 3.6 2.18H6.61a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.29 6.29l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
    preferences:`<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/></svg>`,
    notes:     `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>`,
    guest:     `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    stay:      `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
    prefs:     `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  };
  el.innerHTML = config.tabs.map((t, i) => {
    const ico = i < MS.currentTab ? _DONE_ICO : (_TAB_ICONS[t.id] || t.icon || '');
    return `<div class="bm-tab ${i === MS.currentTab ? 'active' : i < MS.currentTab ? 'done' : ''}" data-i="${i}">` +
      `<span class="bm-tab-ico">${ico}</span>` +
      `<span class="bm-tab-lbl">${t.label}</span>` +
    `</div>`;
  }).join('');
}

function _renderModalBody(tabIdx, config) {
  const tab  = config.tabs[tabIdx];
  const body = document.getElementById('bm-body');
  body.innerHTML = '';
  body.scrollTop = 0;

  const wrapper = document.createElement('div');
  wrapper.className = 'bm-fields';

  tab.fields.forEach(field => {
    const group = document.createElement('div');
    group.className = 'bm-field-group';
    group.dataset.field = field.name;

    // showIf: hide if dependency not met
    if (field.showIf) {
      if (MS.formData[field.showIf.field] !== field.showIf.value) {
        group.style.display = 'none';
      }
    }

    const lbl = document.createElement('label');
    lbl.className = 'bm-label';
    lbl.innerHTML = field.label + (field.required ? ' <span class="bm-req">*</span>' : '');
    group.appendChild(lbl);

    if (field.type === 'radio') {
      const opts = document.createElement('div');
      opts.className = 'bm-radio-group';
      field.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bm-radio-btn' + (MS.formData[field.name] === opt ? ' selected' : '');
        btn.textContent = opt;
        btn.onclick = () => {
          MS.formData[field.name] = opt;
          opts.querySelectorAll('.bm-radio-btn').forEach(b => b.classList.remove('selected'));
          btn.classList.add('selected');
          // Update showIf dependent fields
          tab.fields.forEach(f => {
            if (f.showIf && f.showIf.field === field.name) {
              const g = wrapper.querySelector(`[data-field="${f.name}"]`);
              if (g) g.style.display = (opt === f.showIf.value) ? '' : 'none';
            }
          });
        };
        opts.appendChild(btn);
      });
      group.appendChild(opts);

    } else if (field.type === 'select') {
      const sel = document.createElement('select');
      sel.className = 'bm-input';
      const ph = document.createElement('option');
      ph.value = ''; ph.textContent = 'Select an option'; ph.disabled = true;
      ph.selected = !MS.formData[field.name];
      sel.appendChild(ph);
      field.options.forEach(opt => {
        const o = document.createElement('option');
        o.value = opt; o.textContent = opt;
        if (MS.formData[field.name] === opt) o.selected = true;
        sel.appendChild(o);
      });
      sel.onchange = () => { MS.formData[field.name] = sel.value; MS.hadInput = true; };
      group.appendChild(sel);

    } else if (field.type === 'textarea') {
      const ta = document.createElement('textarea');
      ta.className = 'bm-textarea';
      ta.placeholder = field.placeholder || '';
      ta.rows = 5;
      ta.value = MS.formData[field.name] || '';
      ta.oninput = () => { MS.formData[field.name] = ta.value; MS.hadInput = true; };
      group.appendChild(ta);

    } else {
      const inp = document.createElement('input');
      inp.className = 'bm-input';
      inp.type = field.type;
      inp.placeholder = field.placeholder || '';
      inp.value = MS.formData[field.name] || '';
      if (field.min !== undefined) inp.min = field.min;
      if (field.max !== undefined) inp.max = field.max;
      inp.oninput = () => { MS.formData[field.name] = inp.value; MS.hadInput = true; };
      group.appendChild(inp);
    }

    // Render helper hint text if provided
    if (field.hint) {
      const hint = document.createElement('div');
      hint.className = 'bm-hint';
      hint.textContent = field.hint;
      group.appendChild(hint);
    }

    wrapper.appendChild(group);
  });

  body.appendChild(wrapper);
}

function _updateModalTabs() {
  const config = BOOKING_FORMS[MS.type];
  _renderModalTabs(config);
}

function _updateModalProgress() {
  const pct = ((MS.currentTab + 1) / MS.totalTabs) * 100;
  const bar = document.getElementById('bm-progress-bar');
  if (bar) bar.style.width = pct + '%';
  const lbl = document.getElementById('bm-step-lbl');
  if (lbl) lbl.textContent = `Step ${MS.currentTab + 1} of ${MS.totalTabs}`;
}

function _updateModalFooter() {
  const prev = document.getElementById('bm-prev');
  const next = document.getElementById('bm-next');
  if (!prev || !next) return;
  prev.style.visibility = MS.currentTab === 0 ? 'hidden' : 'visible';
  const isLast = MS.currentTab === MS.totalTabs - 1;
  next.innerHTML = isLast
    ? `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;margin-right:5px"><polyline points="20 6 9 17 4 12"/></svg>Submit Request`
    : `Next <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;margin-left:4px"><polyline points="9 18 15 12 9 6"/></svg>`;
  next.className   = isLast ? 'bm-btn-primary submit' : 'bm-btn-primary';
}

function nextModalTab() {
  const config = BOOKING_FORMS[MS.type];
  if (!_validateCurrentTab(config)) return;
  const isLast = MS.currentTab === MS.totalTabs - 1;
  if (isLast) {
    const btn = document.getElementById('bm-next');
    if (btn) { btn.disabled = true; btn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" style="animation:spin .7s linear infinite;vertical-align:middle;margin-right:5px"><path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" opacity=".25"/><path d="M21 12a9 9 0 0 1-9 9"/></svg>Submitting…`; }
    setTimeout(() => _submitModal(), 600);
    return;
  }
  if (MS.currentTab < MS.totalTabs - 1) {
    MS.currentTab++;
    _renderModalBody(MS.currentTab, config);
    _updateModalTabs();
    _updateModalProgress();
    _updateModalFooter();
  } else {
    _submitModal();
  }
}

function _validateCurrentTab(config) {
  const tab     = config.tabs[MS.currentTab];
  const body    = document.getElementById('bm-body');
  let   allOk   = true;

  tab.fields.forEach(field => {
    const group = body.querySelector(`[data-field="${field.name}"]`);
    if (!group || group.style.display === 'none') return;

    // Clear previous error
    group.classList.remove('has-error');
    let errEl = group.querySelector('.bm-error');
    if (!errEl) {
      errEl = document.createElement('div');
      errEl.className = 'bm-error';
      group.appendChild(errEl);
    }

    const val = (MS.formData[field.name] || '').toString().trim();
    let   err = '';

    if (field.required && !val) {
      err = 'This field is required.';
    } else if (val) {
      if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        err = 'Please enter a valid email address.';
      } else if (field.type === 'tel' && !/^\+?[\d\s\-().]{7,20}$/.test(val)) {
        err = 'Please enter a valid phone number.';
      } else if (field.type === 'date') {
        const d = new Date(val);
        if (isNaN(d)) { err = 'Please enter a valid date.'; }
        else if (field.name === 'returnDate' || field.name === 'checkout') {
          const startKey = field.name === 'returnDate' ? 'travelDate' : 'checkin';
          const startVal = MS.formData[startKey];
          if (startVal && new Date(val) <= new Date(startVal)) {
            err = field.name === 'returnDate'
              ? 'Return date must be after departure date.'
              : 'Check-out must be after check-in date.';
          }
        }
      } else if ((field.name === 'adultsCount' || field.name === 'guests' || field.name === 'rooms') && parseInt(val) < 1) {
        err = 'Must be at least 1.';
      }
    }

    if (err) {
      group.classList.add('has-error');
      errEl.textContent = err;
      allOk = false;
    }
  });

  return allOk;
}

function prevModalTab() {
  if (MS.currentTab > 0) {
    const config = BOOKING_FORMS[MS.type];
    MS.currentTab--;
    _renderModalBody(MS.currentTab, config);
    _updateModalTabs();
    _updateModalProgress();
    _updateModalFooter();
  }
}

function _submitModal() {
  const config = BOOKING_FORMS[MS.type];
  const type   = MS.type;
  const data   = Object.assign({}, MS.formData);
  MS.submitted = true;

  document.getElementById('bmodal').classList.remove('open');
  document.body.style.overflow = '';
  MS.open = false;

  botMsg(`Thank you! Your booking request has been submitted successfully. Here are your details:`);

  setTimeout(() => {
    appendEl(_makeConfirmCard(type, config, data));
    setTimeout(() => {
      botMsg(`Our team will get back to you within <strong>24 hours</strong>. 🕐`);
      setTimeout(() => askAnythingElse(), 600);
    }, 500);
  }, 400);
}

function _makeConfirmCard(type, _config, data) {
  // hl:true = highlighted in blue/bold (dates, guests, category, class)
  const sections = [];

  if (type === 'flight') {
    sections.push({
      label: 'Flight Details',
      rows: [
        { l: 'From',       v: data.fromCity    || '—', hl: false },
        { l: 'To',         v: data.toCity      || '—', hl: false },
        { l: 'Departure',  v: data.travelDate  || '—', hl: true  },
        { l: 'Return',     v: data.returnDate  || 'One-way', hl: true  },
        { l: 'Adults',     v: data.adultsCount || '—', hl: true  },
        { l: 'Children',   v: data.childCount  || '0', hl: false },
        { l: 'Infants',    v: data.infantCount || '0', hl: false },
        { l: 'Class',      v: data.travelClass || '—', hl: true  },
      ],
    });
    sections.push({
      label: 'Personal Info',
      rows: [
        { l: 'Name',        v: data.fullName                          || '—', hl: false },
        { l: 'Nationality', v: data.nationality                       || '—', hl: false },
        { l: 'Passport No', v: data.passportNumber || data.docNumber  || '—', hl: false },
        { l: 'Mobile',      v: data.mobile                            || '—', hl: false },
        { l: 'Email',       v: data.email                             || '—', hl: false },
      ],
    });
  } else if (type === 'hotel') {
    sections.push({
      label: 'Hotel Details',
      rows: [
        { l: 'Destination', v: data.city       || '—', hl: false },
        { l: 'Check-in',    v: data.checkin    || '—', hl: true  },
        { l: 'Check-out',   v: data.checkout   || '—', hl: true  },
        { l: 'Guests',      v: data.guests     || '—', hl: true  },
        { l: 'Rooms',       v: data.rooms      || '—', hl: true  },
        { l: 'Category',    v: data.hotelType  || '—', hl: true  },
        { l: 'Board Basis', v: data.boardBasis || '—', hl: false },
      ],
    });
    sections.push({
      label: 'Personal Info',
      rows: [
        { l: 'Name',   v: data.fullName || '—', hl: false },
        { l: 'Mobile', v: data.mobile   || '—', hl: false },
        { l: 'Email',  v: data.email    || '—', hl: false },
      ],
    });
  }

  const card = document.createElement('div');
  card.className = 'rmsg';
  card.style.paddingLeft = '33px';

  const inner = document.createElement('div');
  inner.style.cssText = 'flex:1;min-width:0;max-width:100%';

  const wrap = document.createElement('div');
  wrap.className = 'bm-confirm-card';

  // Flat sections — no tabs
  sections.forEach(sec => {
    let html = `<div class="bm-confirm-section-hdr">${rEsc(sec.label)}</div>`;
    sec.rows.forEach(({ l, v, hl }) => {
      html +=
        `<div class="bm-confirm-row">` +
        `<span class="bm-confirm-lbl">${rEsc(l)}</span>` +
        `<span class="bm-confirm-val${hl ? ' hl' : ''}">${rEsc(String(v))}</span>` +
        `</div>`;
    });
    const section = document.createElement('div');
    section.className = 'bm-confirm-section';
    section.innerHTML = html;
    wrap.appendChild(section);
  });

  inner.appendChild(wrap);

  const time = document.createElement('div');
  time.className = 'rmtime';
  time.textContent = ts();
  inner.appendChild(time);

  card.appendChild(inner);
  return card;
}

function showModalContactCard() {
  botMsg(
    `<strong>Contact Our Support Team</strong><br><br>` +
    `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;margin-right:4px"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.65 3.36 2 2 0 0 1 3.62 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6.29 6.29l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg><strong>Phone:</strong> ${CONFIG.expertPhone}<br>` +
    `<small style="color:#888;margin-left:18px">Mon–Sat, 9am – 7pm EST</small><br><br>` +
    `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;margin-right:4px"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><strong>WhatsApp:</strong> ${CONFIG.expertWhatsApp}<br>` +
    `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;margin-right:4px"><path d="M4 4h16c1.1 0 2 .9 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg><strong>Email:</strong> help@schengenvisaitinerary.com`
  );
}

/* ─── Wire modal buttons (called once from initChat) ────────── */
function wireModal() {
  document.getElementById('bm-close').addEventListener('click', closeBookingModal);
  document.getElementById('bm-prev').addEventListener('click',  prevModalTab);
  document.getElementById('bm-next').addEventListener('click',  nextModalTab);
  // Close on overlay click
  document.getElementById('bmodal').addEventListener('click', e => {
    if (e.target === document.getElementById('bmodal')) closeBookingModal();
  });
}

/* ─── Popup / panel open-close ──────────────────────────────── */
const _fab   = () => document.getElementById('fab');
const _popup = () => document.getElementById('popup');
const _panel = () => document.getElementById('rpanel');

let _popupOpen = false;

function openPopup() {
  _popupOpen = true;
  _fab().classList.add('open');
  _popup().classList.add('open');
}

function closePopup() {
  _popupOpen = false;
  _fab().classList.remove('open');
  _popup().classList.remove('open');
}

function togglePopup() {
  _popupOpen ? closePopup() : openPopup();
}

function openPanel() {
  closePopup();
  _panel().classList.add('open');
  // Clear unread badge
  const badge = document.getElementById('fab-badge');
  if (badge) badge.hidden = true;
  requestAnimationFrame(() => {
    const inp = document.getElementById('rminp');
    if (inp) inp.focus({ preventScroll: true });
  });
}

/* ─── Context badge (shows active service flow) ─────────────── */
function setCtxBadge(icon, label) {
  const badge = document.getElementById('ctx-badge');
  const iconEl = document.getElementById('ctx-badge-icon');
  const labelEl = document.getElementById('ctx-badge-label');
  if (!badge) return;
  if (!icon && !label) { badge.hidden = true; return; }
  if (iconEl) { if (/<svg/.test(icon || '')) iconEl.innerHTML = icon; else iconEl.textContent = icon || ''; }
  if (labelEl) labelEl.textContent = label || '';
  badge.hidden = false;
}
document.addEventListener('DOMContentLoaded', () => {
  const closeCtx = document.getElementById('ctx-badge-close');
  if (closeCtx) closeCtx.addEventListener('click', () => setCtxBadge(null, null));
});

function closePanel() {
  _panel().classList.remove('open');
}

function isPopupOpen() { return _popupOpen; }

/* ─── Search bar wiring ─────────────────────────────────────── */
function wireSearchBar(onSelect) {
  const inp = document.getElementById('pm-search');
  const res = document.getElementById('pm-search-results');
  if (!inp || !res || typeof onSelect !== 'function') return;

  inp.addEventListener('input', function () {
    const q = this.value.toLowerCase().trim();
    if (!q) { res.classList.remove('visible'); res.innerHTML = ''; return; }

    const hits = SEARCH_OPTIONS
      .filter(o => o.k.some(k => k.includes(q) || q.includes(k)))
      .slice(0, 4);

    if (!hits.length) { res.classList.remove('visible'); res.innerHTML = ''; return; }

    res.innerHTML = hits.map((h, i) =>
      `<div class="pm-sr-item" data-i="${i}">${h.l}</div>`
    ).join('');
    res.classList.add('visible');

    hits.forEach((h, i) => {
      res.querySelector(`[data-i="${i}"]`).onclick = () => {
        inp.value = '';
        res.classList.remove('visible');
        onSelect(h.flow);
      };
    });
  });
}

/* ─── Chat composer: block native GET submit (reloads page) + Enter + send button ─ */
function wireInput(onSend) {
  const inp  = document.getElementById('rminp');
  const form = document.getElementById('rchat-form');
  const sbtn = document.getElementById('rsbtn');
  if (!inp || typeof onSend !== 'function') return;

  const runSend = e => {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
    try {
      onSend();
    } catch (err) {
      console.error(err);
    }
  };

  /* Enter in a single-field form can submit before bubble listeners run; capture + keydown prevents navigation. */
  inp.addEventListener(
    'keydown',
    e => {
      if (e.key !== 'Enter' && e.code !== 'Enter' && e.code !== 'NumpadEnter' && e.keyCode !== 13) return;
      if (e.shiftKey || e.isComposing || e.keyCode === 229) return;
      e.preventDefault();
      e.stopPropagation();
      try {
        onSend();
      } catch (err) {
        console.error(err);
      }
    },
    true
  );

  if (form) {
    form.addEventListener('submit', runSend, true);
  } else if (sbtn) {
    sbtn.type = 'button';
    sbtn.addEventListener('click', runSend);
    inp.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.code !== 'Enter' && e.code !== 'NumpadEnter' && e.keyCode !== 13) return;
      if (e.shiftKey || e.isComposing || e.keyCode === 229) return;
      e.preventDefault();
      onSend();
    });
  }

  if (inp.tagName === 'TEXTAREA') {
    inp.addEventListener('input', () => {
      inp.style.height = 'auto';
      inp.style.height = Math.min(inp.scrollHeight, 76) + 'px';
    });
  }
}

/** Floating scroll control: plane nose up = scroll to top; nose down = scroll to latest. */
function wireMsgScrollJump() {
  const msgs = document.getElementById('rmsgs');
  const btn = document.getElementById('rmsg-jump');
  if (!msgs || !btn) return;

  const TH = 72;
  const planePath =
    'M12 2.2 13.1 8.4 21 10.2 21 12.4 13.6 12.4 14.1 18.9 16.4 20.3 12 21.8 7.6 20.3 9.9 18.9 10.4 12.4 3 12.4 3 10.2 10.9 8.4 Z';
  const planeToTop =
    `<svg class="rmsg-jump-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="${planePath}"/></svg>`;
  const planeToLatest =
    `<svg class="rmsg-jump-svg rmsg-jump-svg-flip" viewBox="0 0 24 24" aria-hidden="true"><path d="${planePath}"/></svg>`;
  const update = () => {
    const max = Math.max(0, msgs.scrollHeight - msgs.clientHeight);
    if (max < 20) {
      btn.hidden = true;
      return;
    }
    btn.hidden = false;
    const nearBottom = msgs.scrollTop >= max - TH;
    btn.innerHTML = nearBottom ? planeToTop : planeToLatest;
    btn.setAttribute('aria-label', nearBottom ? 'Scroll to top' : 'Scroll to bottom');
    btn.onclick = () => {
      const m = Math.max(0, msgs.scrollHeight - msgs.clientHeight);
      const nb = msgs.scrollTop >= m - TH;
      if (nb) msgs.scrollTo({ top: 0, behavior: 'smooth' });
      else msgs.scrollTo({ top: msgs.scrollHeight, behavior: 'smooth' });
    };
  };

  msgs.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(msgs);
  update();
}

/* ─── Header FAQ actions ───────────────────────────────────── */
function wireHeaderFaqButtons(onPanelFaq, onPopupFaq) {
  const rBtnFaq = document.getElementById('rBtnFaq');
  const pBtnFaq = document.getElementById('pBtnFaq');
  if (rBtnFaq && typeof onPanelFaq === 'function') {
    rBtnFaq.addEventListener('click', onPanelFaq);
  }
  if (pBtnFaq && typeof onPopupFaq === 'function') {
    pBtnFaq.addEventListener('click', onPopupFaq);
  }
}

/* ─── Read + clear input ────────────────────────────────────── */
function readInput() {
  const inp = document.getElementById('rminp');
  if (!inp) return '';
  const val = inp.value.trim();
  inp.value = '';
  inp.style.height = 'auto';
  return val;
}

/* ─── Append element to messages list ──────────────────────── */
function appendEl(el, opts = {}) {
  document.getElementById('rmsgs').appendChild(el);
  if (!opts.skipScroll) rScBot();
}
