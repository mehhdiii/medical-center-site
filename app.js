// Ghazi Medical Centre — website prototype
// The booking and contact forms run only in the browser. Nothing entered here is sent anywhere.
// Slots are preferred times; the clinic confirms each request on WhatsApp.

const SERVICES = [
  { id: 'general', icon: '👩‍⚕️', name: 'General Physician Check-up', who: 'Dr. Ruqiya Abbas',
    desc: 'Check-ups and treatment for patients of all ages: fever, flu and sore throat, stomach problems, acidity and constipation, diabetes, high cholesterol, anaemia, headaches and allergies.' },
  { id: 'gynae', icon: '🩺', name: 'Gynaecology Consultation', who: 'Dr. Ruqiya Abbas',
    desc: 'Consultation with our Senior Gynaecologist for periods, PCOS, infertility concerns, menopause and other women\'s health problems.' },
  { id: 'pregnancy', icon: '🤰', name: 'Pregnancy Check-up', who: 'Dr. Ruqiya Abbas',
    desc: 'Regular check-ups throughout pregnancy to keep you and your baby healthy, with a scan in the same visit when needed.' },
  { id: 'paeds', icon: '🧒', name: 'Paediatrics & Child Health', who: 'Child specialist (by appointment)',
    desc: 'Care for babies, children and teenagers: fever, coughs and colds, tummy problems, growth and nutrition checks, and vaccination advice.' },
  { id: 'specialist', icon: '💊', name: 'Medical Specialist', who: 'Medical specialist (by appointment)',
    desc: 'Specialist care for long-term and complex illnesses such as diabetes, high blood pressure, thyroid, chest and kidney problems.' },
  { id: 'ultrasound', icon: '🩻', name: 'Ultrasound', who: 'Ultrasound facility',
    desc: 'Ultrasound scanning on site, including pregnancy scans, so you don\'t need to go elsewhere.' },
  { id: 'lab', icon: '🧪', name: 'Laboratory Tests', who: 'On-site laboratory',
    desc: 'Blood, urine and other tests done at the clinic, so your doctor can review the results without you going to a separate lab.' },
  { id: 'cardiology', icon: '❤️', name: 'Cardiologist (On Call)', who: 'Cardiologist (by appointment)',
    desc: 'A cardiologist is available on call for heart concerns such as chest pain, palpitations and high blood pressure. By appointment only: book a time and we\'ll confirm it with you.' },
  { id: 'neuro', icon: '🧠', name: 'Neurophysician', who: 'Neurophysician (by appointment)',
    desc: 'Assessment and treatment for headaches and migraine, fits, dizziness, numbness, weakness and other nerve and brain problems. By appointment only.' },
  { id: 'psychology', icon: '💬', name: 'Clinical Psychologist', who: 'Clinical psychologist (by appointment)',
    desc: 'Confidential sessions for stress, anxiety, low mood and other emotional difficulties, in a safe and private setting. By appointment only.' },
  { id: 'physio', icon: '🦵', name: 'Physiotherapy', who: 'Physiotherapist (by appointment)',
    desc: 'Treatment and exercise plans for back and joint pain, injuries, and recovery after surgery or pregnancy. By appointment only.' },
  { id: 'hydrafacial', icon: '✨', name: 'HydraFacial', who: 'Skin care',
    desc: 'A gentle facial that cleanses, exfoliates and hydrates, for fresh, glowing skin with no downtime.' },
];

const CLINIC_WHATSAPP = '923000616809';
const $ = (sel, root = document) => root.querySelector(sel);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const serviceById = Object.fromEntries(SERVICES.map(s => [s.id, s]));

$('#year').textContent = new Date().getFullYear();

/* ---------- Services ---------- */
$('#services-grid').innerHTML = SERVICES.map(s => `
  <article class="service-card">
    <div class="service-icon" aria-hidden="true">${s.icon}</div>
    <h3>${s.name}</h3>
    <p>${s.desc}</p>
    <button class="link-btn" data-book-service="${s.id}">Book ${s.name} →</button>
  </article>`).join('');

/* ---------- Mobile nav ---------- */
const nav = $('#main-nav');
const toggle = $('.nav-toggle');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});
nav.addEventListener('click', e => { if (e.target.tagName === 'A') { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', false); } });

/* ---------- Clinic hours: Monday – Saturday, 5 PM – 10 PM ---------- */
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
function slotsFor(date, serviceId) {
  const [start, end] = [17, 22];
  const now = new Date();
  const out = [];
  for (let h = start; h < end; h++) for (const m of [0, 30]) {
    const t = new Date(date); t.setHours(h, m);
    const taken = t <= new Date(now.getTime() + 60 * 60 * 1000);
    out.push({ taken, label: t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) });
  }
  return out;
}

/* ---------- Booking wizard: Service → Time → Details → Done ---------- */
const dialog = $('#booking');
const body = $('#step-body');
const nextBtn = $('#step-next');
const backBtn = $('#step-back');
const stepEls = dialog.querySelectorAll('.steps li');
const state = { step: 0, service: null, date: null, slot: null, details: {} };

function openBooking(service = null) {
  Object.assign(state, { step: service ? 1 : 0, service, date: null, slot: null, details: {} });
  render();
  dialog.showModal();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-open-booking],[data-book-service]');
  if (!b) return;
  openBooking(b.dataset.bookService || null);
});
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });

const canContinue = () => [!!state.service, !!state.slot, true][state.step] ?? false;

function render() {
  stepEls.forEach((li, i) => { li.classList.toggle('active', i === state.step); li.classList.toggle('done', i < state.step); });
  backBtn.style.visibility = state.step > 0 ? 'visible' : 'hidden';
  nextBtn.textContent = state.step === 3 ? 'Close' : 'Continue';
  [renderService, renderTime, renderDetails, renderSuccess][state.step]();
  nextBtn.disabled = state.step < 3 && !canContinue();
}

function renderService() {
  body.innerHTML = `<h3>What would you like to book?</h3>
    <div class="option-grid">${SERVICES.map(s => `
      <button type="button" class="option" data-val="${s.id}" aria-pressed="${state.service === s.id}">
        <span aria-hidden="true">${s.icon}</span><span>${s.name}<small>${s.who}</small></span></button>`).join('')}</div>`;
  body.onclick = e => {
    const o = e.target.closest('.option'); if (!o) return;
    state.service = o.dataset.val; state.slot = null; state.date = null; render();
  };
}

function renderTime() {
  const svc = serviceById[state.service];
  const days = nextOpenDays(10);
  if (!state.date) state.date = days.find(d => slotsFor(d, svc.id).some(s => !s.taken)) || days[0];
  const slots = slotsFor(state.date, svc.id);
  const free = slots.some(s => !s.taken);
  body.innerHTML = `<h3>${svc.name}: pick a time</h3>
    <div class="date-strip" role="group" aria-label="Choose a date">${days.map(d => {
      const anyFree = slotsFor(d, svc.id).some(s => !s.taken);
      return `<button type="button" class="date-btn" data-date="${d.toISOString()}" aria-pressed="${d.toDateString() === state.date.toDateString()}" ${anyFree ? '' : 'disabled'}>
        <small>${d.toLocaleDateString(undefined, { weekday: 'short' })}</small><strong>${d.getDate()}</strong></button>`;
    }).join('')}</div>
    ${free ? `<div class="slot-grid" role="group" aria-label="Available times">${slots.map((s, i) => `
      <button type="button" class="slot" data-i="${i}" ${s.taken ? `disabled aria-label="${s.label} unavailable"` : ''} aria-pressed="${!!state.slot && state.slot.label === s.label}">${s.label}</button>`).join('')}</div>`
      : `<p class="empty">No free slots this day. Try another date.</p>`}`;
  body.onclick = e => {
    const dateBtn = e.target.closest('[data-date]');
    if (dateBtn) { state.date = new Date(dateBtn.dataset.date); state.slot = null; render(); return; }
    const slotBtn = e.target.closest('.slot');
    if (slotBtn) { state.slot = slots[+slotBtn.dataset.i]; render(); }
  };
}

function summaryHTML() {
  const svc = serviceById[state.service];
  return `<div class="summary-box">
    <div><span>Service</span><strong>${svc.name}</strong></div>
    <div><span>With</span><strong>${svc.who}</strong></div>
    <div><span>When</span><strong>${dayLabel(state.date)}, ${state.slot.label}</strong></div>
  </div>`;
}

function renderDetails() {
  const d = state.details;
  body.innerHTML = `${summaryHTML()}
    <form class="details-form" id="details-form" novalidate>
      <div class="row">
        <label>Full name <input name="name" required autocomplete="name" value="${esc(d.name || '')}"></label>
        <label>Age <input name="age" type="number" min="0" max="120" inputmode="numeric" value="${esc(d.age || '')}"></label>
      </div>
      <label>Phone / WhatsApp <input name="phone" type="tel" required autocomplete="tel" value="${esc(d.phone || '')}"></label>
      <label>Send confirmation by <select name="reminder">
        ${['WhatsApp', 'SMS', 'Phone call'].map(i => `<option ${d.reminder === i ? 'selected' : ''}>${i}</option>`).join('')}
      </select></label>
      <label class="checkbox"><input type="checkbox" name="consent" required ${d.consent ? 'checked' : ''}> I agree to be contacted about this appointment.</label>
    </form>`;
  body.onclick = null;
}

function waBookingLink() {
  const svc = serviceById[state.service];
  const d = state.details;
  const dateText = state.date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const lines = [
    'Assalam o Alaikum, I would like to book an appointment.',
    `Service: ${svc.name}`,
    `Preferred time: ${dateText}, ${state.slot.label}`,
    `Name: ${d.name}`,
    d.age ? `Age: ${d.age}` : '',
    `Phone: ${d.phone}`,
    `Please confirm by: ${d.reminder}`,
  ].filter(Boolean);
  return `https://wa.me/${CLINIC_WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
}

function renderSuccess() {
  const first = esc((state.details.name || '').split(' ')[0]);
  body.innerHTML = `<div class="success">
    <div class="check wa" aria-hidden="true">💬</div>
    <h3>Almost done${first ? ', ' + first : ''}!</h3>
    <p class="muted">Send your request to the clinic on WhatsApp. We'll reply to confirm your appointment.</p>
    ${summaryHTML()}
    <a class="btn btn-whatsapp btn-block" href="${waBookingLink()}" target="_blank" rel="noopener">Send request on WhatsApp</a>
    <p class="small muted" style="margin-top:.8rem">No WhatsApp? Call us at <a href="tel:+923000616809">+92 300 0616809</a>.</p>
  </div>`;
  body.onclick = null;
}

function readDetails() {
  const f = $('#details-form');
  if (f) state.details = { ...Object.fromEntries(new FormData(f)), consent: f.consent.checked };
  return f;
}

nextBtn.addEventListener('click', () => {
  if (state.step === 3) { dialog.close(); return; }
  if (state.step === 2) {
    const form = readDetails();
    let ok = true;
    form.querySelectorAll('[required]').forEach(el => {
      const valid = el.type === 'checkbox' ? el.checked : el.value.trim() !== '';
      el.classList.toggle('invalid', !valid);
      if (!valid) ok = false;
    });
    if (!ok) { form.querySelector('.invalid').focus(); return; }
  }
  state.step++;
  render();
});
backBtn.addEventListener('click', () => {
  if (state.step === 2) readDetails();
  state.step--;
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
  const text = `Assalam o Alaikum, my name is ${f.name.value.trim()} (${f.contact.value.trim()}).\n${f.message.value.trim()}`;
  window.open(`https://wa.me/${CLINIC_WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  status.style.color = ''; status.textContent = 'WhatsApp is opening with your message. Press Send there and we will reply soon.';
  f.reset();
});
