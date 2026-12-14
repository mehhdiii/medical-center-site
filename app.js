// Nova Medical Center — prototype
// All data below is sample data. Nothing entered on this site is sent anywhere.

const SERVICES = [
  { id: 'family', icon: '🩺', name: 'Family Medicine', desc: 'Check-ups, chronic conditions, vaccinations and everyday illness for all ages.' },
  { id: 'cardio', icon: '❤️', name: 'Cardiology', desc: 'Heart check-ups, ECG, blood pressure management and cardiac follow-up.' },
  { id: 'peds', icon: '🧸', name: 'Pediatrics', desc: 'Newborn to teen care, growth checks, vaccines and sick visits.' },
  { id: 'women', icon: '🌸', name: "Women's Health", desc: 'Gynecology, prenatal care, screenings and family planning.' },
  { id: 'derm', icon: '🧴', name: 'Dermatology', desc: 'Skin, hair and nail conditions, mole checks and acne treatment.' },
  { id: 'lab', icon: '🧪', name: 'Laboratory', desc: 'Blood tests and screenings on site, with most results within 24 hours.' },
  { id: 'imaging', icon: '🩻', name: 'Imaging', desc: 'X-ray and ultrasound with same-day reporting by our radiologists.' },
  { id: 'tele', icon: '💻', name: 'Video Consultations', desc: 'See a doctor from home for follow-ups, advice and prescription renewals.' },
];

const DOCTORS = [
  { id: 'd1', name: 'Dr. Sara Malik', dept: 'family', role: 'Family Physician', years: 14, langs: 'English, Arabic', color: '#0e7c7b', video: true },
  { id: 'd2', name: 'Dr. James Okafor', dept: 'cardio', role: 'Cardiologist', years: 18, langs: 'English, French', color: '#c0504d', video: true },
  { id: 'd3', name: 'Dr. Lena Hoffmann', dept: 'peds', role: 'Pediatrician', years: 9, langs: 'English, German', color: '#d38b1f', video: false },
  { id: 'd4', name: 'Dr. Priya Raman', dept: 'women', role: 'Obstetrician & Gynecologist', years: 12, langs: 'English, Tamil', color: '#b0477a', video: true },
  { id: 'd5', name: 'Dr. Daniel Reyes', dept: 'derm', role: 'Dermatologist', years: 7, langs: 'English, Spanish', color: '#5a6fc0', video: true },
  { id: 'd6', name: 'Dr. Amir Haddad', dept: 'family', role: 'Family Physician', years: 6, langs: 'English, Farsi', color: '#2f8f5b', video: true },
  { id: 'd7', name: 'Dr. Mei Chen', dept: 'imaging', role: 'Radiologist', years: 15, langs: 'English, Mandarin', color: '#6b5b95', video: false },
  { id: 'd8', name: 'Dr. Noah Bennett', dept: 'lab', role: 'Clinical Pathologist', years: 11, langs: 'English', color: '#3d7ea6', video: false },
];

const serviceById = Object.fromEntries(SERVICES.map(s => [s.id, s]));
const initials = name => name.replace('Dr. ', '').split(' ').map(p => p[0]).join('');
const $ = (sel, root = document) => root.querySelector(sel);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- Render services ---------- */
$('#services-grid').innerHTML = SERVICES.map(s => `
  <article class="service-card">
    <div class="service-icon" aria-hidden="true">${s.icon}</div>
    <h3>${s.name}</h3>
    <p>${s.desc}</p>
    <button class="link-btn" data-book-service="${s.id}">Book ${s.name.toLowerCase()} →</button>
  </article>`).join('');

/* ---------- Render doctors + filters ---------- */
const deptsWithDoctors = SERVICES.filter(s => DOCTORS.some(d => d.dept === s.id));
const filters = $('#doctor-filters');
filters.innerHTML = [`<button class="chip" data-filter="all" aria-pressed="true">All</button>`]
  .concat(deptsWithDoctors.map(s => `<button class="chip" data-filter="${s.id}" aria-pressed="false">${s.name}</button>`)).join('');

function renderDoctors(filter = 'all') {
  const list = DOCTORS.filter(d => filter === 'all' || d.dept === filter);
  $('#doctors-grid').innerHTML = list.map(d => `
    <article class="doctor-card">
      <div class="avatar" style="background:${d.color}" aria-hidden="true">${initials(d.name)}</div>
      <h3>${d.name}</h3>
      <span class="role">${d.role}</span>
      <p class="meta">${d.years} years' experience · Speaks ${d.langs}</p>
      ${d.video ? '<span class="badge">Video visits available</span>' : ''}
      <button class="btn btn-ghost" data-book-doctor="${d.id}">Book with ${d.name.split(' ')[1]}</button>
    </article>`).join('');
}
renderDoctors();
filters.addEventListener('click', e => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  filters.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c === chip));
  renderDoctors(chip.dataset.filter);
});

/* ---------- Mobile nav ---------- */
const nav = $('#main-nav');
const toggle = $('.nav-toggle');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});
nav.addEventListener('click', e => { if (e.target.tagName === 'A') { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', false); } });

/* ---------- Hours / next slot ---------- */
(function hoursToday() {
  const day = new Date().getDay();
  const text = day === 0 ? 'Closed today · urgent line open' : day === 6 ? '9:00 AM – 3:00 PM' : '8:00 AM – 8:00 PM';
  $('#today-hours').textContent = text;
  if (day === 0) $('.glance-row strong').textContent = 'Today';
  const first = nextOpenDays(1)[0];
  const slots = slotsFor(first, null).filter(s => !s.taken);
  if (slots.length) $('#next-slot').textContent = `${dayLabel(first)}, ${slots[0].label}`;
})();

/* ---------- Scheduling helpers (fake, deterministic availability) ---------- */
function nextOpenDays(n) {
  const out = []; const d = new Date(); d.setHours(0, 0, 0, 0);
  while (out.length < n) { if (d.getDay() !== 0) out.push(new Date(d)); d.setDate(d.getDate() + 1); }
  return out;
}
function dayLabel(d) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const diff = Math.round((d - today) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}
function hash(str) { let h = 0; for (const c of str) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); }
function slotsFor(date, doctorId) {
  const sat = date.getDay() === 6;
  const [start, end] = sat ? [9, 15] : [8, 20];
  const now = new Date();
  const out = [];
  for (let h = start; h < end; h++) for (const m of [0, 30]) {
    const t = new Date(date); t.setHours(h, m);
    const key = `${doctorId}-${date.toDateString()}-${h}-${m}`;
    const taken = t <= new Date(now.getTime() + 60 * 60 * 1000) || hash(key) % 3 === 0;
    out.push({ h, m, taken, label: t.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) });
  }
  return out;
}

/* ---------- Booking wizard ---------- */
const dialog = $('#booking');
const body = $('#step-body');
const nextBtn = $('#step-next');
const backBtn = $('#step-back');
const stepEls = dialog.querySelectorAll('.steps li');
const state = { step: 0, service: null, doctor: null, visit: 'in-person', date: null, slot: null, details: {} };

function openBooking({ service = null, doctor = null } = {}) {
  Object.assign(state, { step: 0, service, doctor, visit: 'in-person', date: null, slot: null, details: {} });
  if (doctor) { state.service = DOCTORS.find(d => d.id === doctor).dept; state.step = 2; }
  else if (service) {
    const docs = doctorsForState();
    if (docs.length === 1) { state.doctor = docs[0].id; state.step = 2; } else state.step = 1;
  }
  render();
  dialog.showModal();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-open-booking],[data-book-service],[data-book-doctor]');
  if (!b) return;
  openBooking({ service: b.dataset.bookService || null, doctor: b.dataset.bookDoctor || null });
});
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });

function canContinue() {
  switch (state.step) {
    case 0: return !!state.service;
    case 1: return !!state.doctor;
    case 2: return !!state.slot;
    case 3: return true;
    default: return false;
  }
}

function render() {
  stepEls.forEach((li, i) => { li.classList.toggle('active', i === state.step); li.classList.toggle('done', i < state.step); });
  backBtn.style.visibility = state.step > 0 && state.step < 4 ? 'visible' : 'hidden';
  nextBtn.textContent = state.step === 3 ? 'Confirm booking' : state.step === 4 ? 'Done' : 'Continue';
  [renderService, renderDoctor, renderTime, renderDetails, renderSuccess][state.step]();
  nextBtn.disabled = state.step < 4 && !canContinue();
}

function renderService() {
  body.innerHTML = `<h3>What do you need help with?</h3>
    <div class="option-grid">${SERVICES.filter(s => DOCTORS.some(d => d.dept === s.id) || s.id === 'tele').map(s => `
      <button type="button" class="option" data-val="${s.id}" aria-pressed="${state.service === s.id}">
        <span aria-hidden="true">${s.icon}</span><span>${s.name}</span></button>`).join('')}</div>`;
  body.onclick = e => {
    const o = e.target.closest('.option'); if (!o) return;
    state.service = o.dataset.val; state.doctor = null; state.slot = null;
    if (state.service === 'tele') state.visit = 'video';
    render();
  };
}

function doctorsForState() {
  if (state.service === 'tele') return DOCTORS.filter(d => d.video);
  return DOCTORS.filter(d => d.dept === state.service);
}

function renderDoctor() {
  const docs = doctorsForState();
  body.innerHTML = `<h3>Choose a doctor</h3>
    <div class="option-grid">${docs.map(d => `
      <button type="button" class="option" data-val="${d.id}" aria-pressed="${state.doctor === d.id}">
        <span class="avatar" style="background:${d.color}" aria-hidden="true">${initials(d.name)}</span>
        <span>${d.name}<small>${d.role}</small></span></button>`).join('')}</div>
    ${docs.length > 1 ? `<button type="button" class="link-btn" style="margin-top:1rem" data-any>No preference: first available doctor</button>` : ''}`;
  body.onclick = e => {
    if (e.target.closest('[data-any]')) { state.doctor = docs[0].id; state.slot = null; state.step = 2; render(); return; }
    const o = e.target.closest('.option'); if (!o) return;
    state.doctor = o.dataset.val; state.slot = null; render();
  };
}

function renderTime() {
  const doc = DOCTORS.find(d => d.id === state.doctor);
  const days = nextOpenDays(10);
  if (!state.date) state.date = days.find(d => slotsFor(d, doc.id).some(s => !s.taken)) || days[0];
  const slots = slotsFor(state.date, doc.id);
  const free = slots.filter(s => !s.taken).length;
  body.innerHTML = `<h3>Pick a time with ${doc.name}</h3>
    <div class="date-strip" role="group" aria-label="Choose a date">${days.map(d => {
      const anyFree = slotsFor(d, doc.id).some(s => !s.taken);
      return `<button type="button" class="date-btn" data-date="${d.toISOString()}" aria-pressed="${d.toDateString() === state.date.toDateString()}" ${anyFree ? '' : 'disabled'}>
        <small>${d.toLocaleDateString(undefined, { weekday: 'short' })}</small><strong>${d.getDate()}</strong></button>`;
    }).join('')}</div>
    ${free ? `<div class="slot-grid" role="group" aria-label="Available times">${slots.map((s, i) => `
      <button type="button" class="slot" data-i="${i}" ${s.taken ? 'disabled aria-label="' + s.label + ' unavailable"' : ''} aria-pressed="${state.slot && state.slot.label === s.label}">${s.label}</button>`).join('')}</div>`
      : `<p class="empty">No free slots this day. Try another date.</p>`}
    ${doc.video ? `<div class="visit-type" role="group" aria-label="Visit type">
      <button type="button" class="option" data-visit="in-person" aria-pressed="${state.visit === 'in-person'}">🏥 In person</button>
      <button type="button" class="option" data-visit="video" aria-pressed="${state.visit === 'video'}">💻 Video call</button></div>` : ''}`;
  if (!doc.video) state.visit = 'in-person';
  body.onclick = e => {
    const dateBtn = e.target.closest('[data-date]');
    if (dateBtn) { state.date = new Date(dateBtn.dataset.date); state.slot = null; render(); return; }
    const slotBtn = e.target.closest('.slot');
    if (slotBtn) { state.slot = slots[+slotBtn.dataset.i]; render(); return; }
    const v = e.target.closest('[data-visit]');
    if (v) { state.visit = v.dataset.visit; render(); }
  };
}

function summaryHTML() {
  const doc = DOCTORS.find(d => d.id === state.doctor);
  return `<div class="summary-box">
    <div><span>Doctor</span><strong>${doc.name}</strong></div>
    <div><span>When</span><strong>${dayLabel(state.date)}, ${state.slot.label}</strong></div>
    <div><span>Visit</span><strong>${state.visit === 'video' ? 'Video call' : 'In person, 120 Harbor Ave'}</strong></div>
  </div>`;
}

function renderDetails() {
  const d = state.details;
  body.innerHTML = `${summaryHTML()}
    <form class="details-form" id="details-form" novalidate>
      <div class="row">
        <label>Full name <input name="name" required autocomplete="name" value="${esc(d.name || '')}"></label>
        <label>Date of birth <input name="dob" type="date" required value="${esc(d.dob || '')}"></label>
      </div>
      <div class="row">
        <label>Phone <input name="phone" type="tel" required autocomplete="tel" value="${esc(d.phone || '')}"></label>
        <label>Email <input name="email" type="email" autocomplete="email" value="${esc(d.email || '')}"></label>
      </div>
      <label>Insurance <select name="insurance">
        ${['Self-pay', 'BlueShield', 'MediCare+', 'Allianz Care', 'Cigna', 'AXA Health', 'Aetna'].map(i => `<option ${d.insurance === i ? 'selected' : ''}>${i}</option>`).join('')}
      </select></label>
      <label>Reminder by <select name="reminder">
        ${['SMS', 'WhatsApp', 'Email'].map(i => `<option ${d.reminder === i ? 'selected' : ''}>${i}</option>`).join('')}
      </select></label>
      <label class="checkbox"><input type="checkbox" name="consent" required ${d.consent ? 'checked' : ''}> I agree to the privacy policy and to be contacted about this appointment.</label>
    </form>`;
  body.onclick = null;
}

function renderSuccess() {
  const ref = 'NMC-' + Math.random().toString(36).slice(2, 7).toUpperCase();
  const first = esc((state.details.name || '').split(' ')[0]);
  body.innerHTML = `<div class="success">
    <div class="check" aria-hidden="true">✓</div>
    <h3>You're booked${first ? ', ' + first : ''}!</h3>
    <p class="muted">Reference <span class="ref">${ref}</span><br>We'll send a ${esc(state.details.reminder)} reminder the day before.</p>
    ${summaryHTML()}
    <p class="small muted">This is a prototype: no booking was actually made and no data left your browser.</p>
  </div>`;
  body.onclick = null;
}

nextBtn.addEventListener('click', () => {
  if (state.step === 4) { dialog.close(); return; }
  if (state.step === 3) {
    const form = $('#details-form');
    let ok = true;
    form.querySelectorAll('[required]').forEach(el => {
      const valid = el.type === 'checkbox' ? el.checked : el.value.trim() !== '';
      el.classList.toggle('invalid', !valid);
      if (!valid) ok = false;
    });
    if (!ok) { form.querySelector('.invalid').focus(); return; }
    const fd = new FormData(form);
    state.details = { ...Object.fromEntries(fd), consent: true };
  }
  if (state.step === 0 && state.service) {
    const docs = doctorsForState();
    if (docs.length === 1) { state.doctor = docs[0].id; state.step = 2; render(); return; }
  }
  state.step++;
  render();
});
backBtn.addEventListener('click', () => {
  if (state.step === 3) { const f = $('#details-form'); if (f) state.details = { ...Object.fromEntries(new FormData(f)), consent: f.consent.checked }; }
  state.step--;
  if (state.step === 1 && doctorsForState().length === 1) state.step = 0;
  render();
});

/* ---------- Contact form (demo) ---------- */
$('#contact-form').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target; let ok = true;
  f.querySelectorAll('[required]').forEach(el => {
    const valid = el.type === 'checkbox' ? el.checked : el.value.trim() !== '';
    el.classList.toggle('invalid', !valid); if (!valid) ok = false;
  });
  const status = f.querySelector('.form-status');
  if (!ok) { status.textContent = 'Please fill in the highlighted fields.'; status.style.color = 'var(--coral)'; return; }
  status.style.color = ''; status.textContent = 'Thanks! We usually reply within one business day. (Prototype: nothing was sent.)';
  f.reset();
});
