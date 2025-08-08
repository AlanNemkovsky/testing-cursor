const state = {
  events: [],
  filtered: [],
};

const byDateAsc = (a, b) => new Date(a.date) - new Date(b.date);

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

function $(sel, root = document) { return root.querySelector(sel); }
function $all(sel, root = document) { return Array.from(root.querySelectorAll(sel)); }

async function loadEvents() {
  try {
    const res = await fetch('/data/events.json', { cache: 'no-store' });
    const json = await res.json();
    state.events = json.events.sort(byDateAsc);
    state.filtered = state.events;
    renderStats();
    renderHomeEvents();
    renderEventsPage();
  } catch (e) {
    console.error('Failed to load events', e);
  }
}

function renderStats() {
  const elEvents = $('#stat-events');
  const elCities = $('#stat-cities');
  const elArtists = $('#stat-artists');
  if (!elEvents) return;
  const upcoming = state.events.filter(e => new Date(e.date) >= new Date());
  elEvents.textContent = String(upcoming.length);
  elCities.textContent = String(new Set(upcoming.map(e => e.city)).size);
  elArtists.textContent = String(new Set(upcoming.flatMap(e => e.artists || [])).size || '—');
}

function renderHomeEvents() {
  const grid = $('#events-grid');
  if (!grid) return;
  const upcoming = state.events.filter(e => new Date(e.date) >= new Date()).slice(0, 3);
  grid.innerHTML = upcoming.map(cardHTML).join('');
}

function cardHTML(e) {
  return `
  <article class="card">
    <img src="${e.banner || '/assets/placeholder.svg'}" alt="${e.title} banner" />
    <div class="content">
      <h3>${e.title}</h3>
      <div class="meta">
        <span>📅 ${formatDate(e.date)}</span>
        <span>📍 ${e.city}${e.venue ? ' — ' + e.venue : ''}</span>
      </div>
      <div class="actions">
        ${e.tickets ? `<a class="btn btn-primary" href="${e.tickets}" target="_blank" rel="noopener">Tickets</a>` : ''}
        ${e.more ? `<a class="btn" href="${e.more}">Details</a>` : ''}
      </div>
    </div>
  </article>`;
}

function renderEventsPage() {
  const list = $('#events-list');
  if (!list) return;
  const monthSel = $('#month');
  const citySel = $('#city');
  const months = new Set();
  const cities = new Set();
  state.events.forEach(e => { months.add(new Date(e.date).toLocaleString(undefined, { month: 'long', year: 'numeric' })); cities.add(e.city); });
  if (monthSel && monthSel.options.length === 1) {
    [...months].forEach(m => { const o = document.createElement('option'); o.value = m; o.text = m; monthSel.add(o); });
  }
  if (citySel && citySel.options.length === 1) {
    [...cities].sort().forEach(c => { const o = document.createElement('option'); o.value = c; o.text = c; citySel.add(o); });
  }
  list.innerHTML = state.filtered.map(itemHTML).join('');
}

function itemHTML(e) {
  return `
  <div class="list-item">
    <div class="date">${formatDate(e.date)}</div>
    <div class="info">
      <div class="title">${e.title}</div>
      <div class="where">${e.city}${e.venue ? ' · ' + e.venue : ''}</div>
    </div>
    <div class="act">
      ${e.tickets ? `<a class="btn btn-primary" href="${e.tickets}" target="_blank" rel="noopener">Tickets</a>` : '<span class="muted">Soon</span>'}
    </div>
  </div>`;
}

window.filterEvents = function filterEvents() {
  const q = ($('#q')?.value || '').toLowerCase();
  const month = $('#month')?.value || '';
  const city = $('#city')?.value || '';
  state.filtered = state.events.filter(e => {
    const matchesQ = !q || [e.title, e.city, e.venue, ...(e.artists||[])].join(' ').toLowerCase().includes(q);
    const matchesMonth = !month || new Date(e.date).toLocaleString(undefined, { month: 'long', year: 'numeric' }) === month;
    const matchesCity = !city || e.city === city;
    return matchesQ && matchesMonth && matchesCity;
  });
  renderEventsPage();
}

window.subscribe = function subscribe(ev) {
  ev.preventDefault();
  const email = $('#email')?.value.trim();
  if (!email) return;
  alert(`Thanks! We will keep ${email} in the loop.`);
  $('#email').value = '';
}

window.sendMessage = function sendMessage(ev) {
  ev.preventDefault();
  const status = $('#contact-status');
  status.textContent = 'Sending…';
  setTimeout(() => { status.textContent = 'Message sent. Thank you!'; }, 600);
}

function initNav() {
  const nav = $('.nav');
  const toggle = $('.nav-toggle');
  if (!toggle || !nav) return;
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  $all('.nav-links a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }));
}

function setYear() {
  const y = $('#year');
  if (y) y.textContent = String(new Date().getFullYear());
}

window.addEventListener('DOMContentLoaded', () => {
  initNav();
  setYear();
  loadEvents();
});