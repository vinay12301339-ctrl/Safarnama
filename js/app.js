/**
 * Safarnama — Himachal Pradesh Travel Explorer
 * app.js — Destination rendering, filtering, and comparison
 */

'use strict';

/* ─── State ─────────────────────────────────────────────────── */
let allDestinations = [];
let filteredDestinations = [];
let selectedIds = new Set();  // For comparison (max 4)

/* ─── DOM refs ───────────────────────────────────────────────── */
const grid         = document.getElementById('destination-grid');
const searchInput  = document.getElementById('search');
const filterCrowd  = document.getElementById('filter-crowd');
const filterBudget = document.getElementById('filter-budget');
const filterIdeal  = document.getElementById('filter-ideal');
const sortSelect   = document.getElementById('sort');
const compareBar   = document.getElementById('compare-bar');
const compareChips = document.getElementById('compare-chips');
const compareBtn   = document.getElementById('compare-btn');
const resultCount  = document.getElementById('result-count');

/* ─── Bootstrap ──────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', async () => {
  try {
    const res  = await fetch('data/destinations.json');
    if (!res.ok) throw new Error('Could not load destinations data.');
    const data = await res.json();
    allDestinations = data.destinations;
    filteredDestinations = [...allDestinations];
    renderGrid(filteredDestinations);
    setupEventListeners();
  } catch (err) {
    grid.innerHTML = `<div class="empty-state"><span class="icon">⚠️</span><h3>Failed to load destinations</h3><p>${err.message}</p></div>`;
  }
});

/* ─── Rendering ──────────────────────────────────────────────── */
function renderGrid(destinations) {
  resultCount.textContent = destinations.length === allDestinations.length
    ? `Showing all <strong>${destinations.length}</strong> destinations`
    : `Showing <strong>${destinations.length}</strong> of ${allDestinations.length} destinations`;

  if (destinations.length === 0) {
    grid.innerHTML = `<div class="empty-state"><span class="icon">🏔️</span><h3>No destinations match your filters</h3><p>Try adjusting the search or filter options.</p></div>`;
    return;
  }
  grid.innerHTML = destinations.map(d => buildCard(d)).join('');

  // Restore selected state
  grid.querySelectorAll('.card').forEach(card => {
    const id = parseInt(card.dataset.id);
    if (selectedIds.has(id)) card.classList.add('selected');
  });

  // Attach card toggle listeners
  grid.querySelectorAll('.card-compare-toggle').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const id = parseInt(btn.dataset.id);
      toggleCompare(id);
    });
  });

  // Attach detail expand listeners
  grid.querySelectorAll('.card-detail-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.card');
      const detail = card.querySelector('.card-detail');
      const isOpen = detail.style.display !== 'none';
      detail.style.display = isOpen ? 'none' : 'block';
      btn.textContent = isOpen ? '＋ More details' : '－ Less details';
    });
  });
}

function buildCard(d) {
  const crowdClass  = d.crowdedness.toLowerCase().replace(' ', '-');
  const budgetClass = d.budget_range.toLowerCase().replace(' ', '-');
  const isSelected  = selectedIds.has(d.id);

  const attractionsHTML = d.main_attractions
    .map(a => `<li>${a}</li>`).join('');

  const treksHTML = d.trekking_options.map(t => {
    const diffClass = `diff-${t.difficulty.toLowerCase()}`;
    return `
      <div class="trek-pill">
        <span class="trek-name">${t.name}</span>
        <span class="trek-meta">
          <span class="${diffClass}">${t.difficulty}</span>
          <span>${t.distance_km} km</span>
        </span>
      </div>`;
  }).join('');

  const idealHTML = d.ideal_for.map(i => `<span class="ideal-tag">${i}</span>`).join('');

  const gemsHTML = d.nearby_hidden_gems
    .map(g => `<li>${g}</li>`).join('');

  const fuelOneWay  = d.estimated_fuel_cost_from_delhi.one_way_inr.toLocaleString('en-IN');
  const fuelRound   = d.estimated_fuel_cost_from_delhi.round_trip_inr.toLocaleString('en-IN');

  return `
  <div class="card${isSelected ? ' selected' : ''}" data-id="${d.id}">
    <div class="card-header">
      <div class="card-header-left">
        <div class="card-title">📍 ${d.name}</div>
        <div class="card-region">${d.region}</div>
      </div>
      <div class="card-rating">
        <span class="star">⭐</span>${d.natural_beauty_rating}/10
      </div>
    </div>

    <div class="card-body">
      <p class="description">${d.description}</p>

      <div class="badge-row">
        <span class="badge badge-${crowdClass}">👥 ${d.crowdedness} crowd</span>
        <span class="badge badge-${budgetClass}">💰 ${d.budget_range} budget</span>
        <span class="badge badge-low">🗓 ${d.best_time_to_visit.split('(')[0].trim()}</span>
      </div>

      <div class="metric-grid">
        <div class="metric">
          <div class="label">🏙 Distance from Delhi</div>
          <div class="value">${d.distance_from_cities.Delhi_km} km</div>
        </div>
        <div class="metric">
          <div class="label">🏙 From Chandigarh</div>
          <div class="value">${d.distance_from_cities.Chandigarh_km} km</div>
        </div>
        <div class="metric">
          <div class="label">⛽ Fuel (one-way)</div>
          <div class="value fuel-highlight">₹${fuelOneWay}</div>
        </div>
        <div class="metric">
          <div class="label">⛽ Fuel (round trip)</div>
          <div class="value fuel-highlight">₹${fuelRound}</div>
        </div>
      </div>

      <!-- Attractions always visible -->
      <div>
        <div class="section-title">Main Attractions</div>
        <ul class="attraction-list">${attractionsHTML}</ul>
      </div>

      <!-- Expandable detail section -->
      <div class="card-detail" style="display:none;">
        <div>
          <div class="section-title">🥾 Trekking Options</div>
          <div class="trek-pills">${treksHTML}</div>
        </div>
        <div>
          <div class="section-title">🌿 Nearby Hidden Gems</div>
          <ul class="attraction-list">${gemsHTML}</ul>
        </div>
        <div>
          <div class="section-title">Ideal For</div>
          <div class="ideal-list">${idealHTML}</div>
        </div>
        <div>
          <div class="section-title">📍 Coordinates</div>
          <div style="font-size:0.82rem; color:var(--text-muted);">${d.coordinates.lat}° N, ${d.coordinates.lng}° E</div>
        </div>
      </div>
    </div>

    <div class="card-footer">
      <button class="btn btn-outline card-detail-btn">＋ More details</button>
      <div style="display:flex;gap:0.5rem;">
        <a class="btn btn-accent" href="${d.google_maps_url}" target="_blank" rel="noopener noreferrer">🗺 Maps</a>
        <button class="btn ${isSelected ? 'btn-danger' : 'btn-primary'} card-compare-toggle" data-id="${d.id}">
          ${isSelected ? '✕ Remove' : '⇄ Compare'}
        </button>
      </div>
    </div>
  </div>`;
}

/* ─── Compare logic ──────────────────────────────────────────── */
function toggleCompare(id) {
  if (selectedIds.has(id)) {
    selectedIds.delete(id);
    showToast('Removed from comparison.');
  } else {
    if (selectedIds.size >= 4) {
      showToast('⚠️ You can compare up to 4 destinations at a time.');
      return;
    }
    selectedIds.add(id);
    showToast('Added to comparison ✓');
  }
  refreshCompareBar();
  refreshCardStates();
}

function refreshCompareBar() {
  if (selectedIds.size === 0) {
    compareBar.classList.remove('visible');
    return;
  }
  compareBar.classList.add('visible');

  const chips = [...selectedIds].map(id => {
    const d = allDestinations.find(x => x.id === id);
    return `<span class="chip">${d.name} <span class="remove" data-id="${id}" title="Remove">×</span></span>`;
  }).join('');

  compareChips.innerHTML = chips;

  // Remove chip click
  compareChips.querySelectorAll('.remove').forEach(el => {
    el.addEventListener('click', () => toggleCompare(parseInt(el.dataset.id)));
  });
}

function refreshCardStates() {
  grid.querySelectorAll('.card').forEach(card => {
    const id = parseInt(card.dataset.id);
    const btn = card.querySelector('.card-compare-toggle');
    if (selectedIds.has(id)) {
      card.classList.add('selected');
      btn.textContent = '✕ Remove';
      btn.className = 'btn btn-danger card-compare-toggle';
    } else {
      card.classList.remove('selected');
      btn.textContent = '⇄ Compare';
      btn.className = 'btn btn-primary card-compare-toggle';
    }
  });
}

compareBtn.addEventListener('click', () => {
  if (selectedIds.size < 2) {
    showToast('⚠️ Select at least 2 destinations to compare.');
    return;
  }
  openCompareModal();
});

function openCompareModal() {
  const chosen = [...selectedIds].map(id => allDestinations.find(x => x.id === id));
  const modal  = document.getElementById('compare-modal');
  const body   = document.getElementById('compare-modal-body');

  const rows = [
    { label: 'Region / District', fn: d => d.region },
    { label: 'Natural Beauty (/10)', fn: d => `⭐ ${d.natural_beauty_rating}` },
    { label: 'Crowdedness',  fn: d => d.crowdedness },
    { label: 'Budget Range', fn: d => d.budget_range },
    { label: 'Dist. from Delhi', fn: d => `${d.distance_from_cities.Delhi_km} km` },
    { label: 'Dist. from Chandigarh', fn: d => `${d.distance_from_cities.Chandigarh_km} km` },
    { label: 'Fuel (one-way, from Delhi)', fn: d => `₹${d.estimated_fuel_cost_from_delhi.one_way_inr.toLocaleString('en-IN')}` },
    { label: 'Fuel (round-trip)', fn: d => `₹${d.estimated_fuel_cost_from_delhi.round_trip_inr.toLocaleString('en-IN')}` },
    { label: 'Best Time to Visit', fn: d => d.best_time_to_visit },
    { label: 'No. of Treks', fn: d => d.trekking_options.length },
    { label: 'Trek Difficulties', fn: d => [...new Set(d.trekking_options.map(t => t.difficulty))].join(', ') },
    { label: 'Ideal For', fn: d => d.ideal_for.join(', ') },
    { label: 'Hidden Gems', fn: d => d.nearby_hidden_gems.join('; ') },
    { label: 'Coordinates', fn: d => `${d.coordinates.lat}° N, ${d.coordinates.lng}° E` },
  ];

  const headerCells = chosen.map(d => `<th>${d.name}<br><small style="font-weight:400;opacity:0.8">${d.region}</small></th>`).join('');

  const bodyRows = rows.map(row => {
    const cells = chosen.map(d => `<td>${row.fn(d)}</td>`).join('');
    return `<tr><td>${row.label}</td>${cells}</tr>`;
  }).join('');

  body.innerHTML = `
    <table class="compare-table">
      <thead><tr><th>Feature</th>${headerCells}</tr></thead>
      <tbody>${bodyRows}</tbody>
    </table>`;

  modal.classList.add('open');
}

document.getElementById('compare-modal').addEventListener('click', e => {
  if (e.target === document.getElementById('compare-modal')) closeCompareModal();
});
document.getElementById('modal-close').addEventListener('click', closeCompareModal);
function closeCompareModal() { document.getElementById('compare-modal').classList.remove('open'); }

/* ─── Filtering & Sorting ────────────────────────────────────── */
function applyFilters() {
  const q      = searchInput.value.trim().toLowerCase();
  const crowd  = filterCrowd.value;
  const budget = filterBudget.value;
  const ideal  = filterIdeal.value;
  const sort   = sortSelect.value;

  filteredDestinations = allDestinations.filter(d => {
    if (crowd  && d.crowdedness  !== crowd)  return false;
    if (budget && d.budget_range !== budget) return false;
    if (ideal  && !d.ideal_for.includes(ideal)) return false;
    if (q) {
      const searchable = [d.name, d.region, d.description, ...d.main_attractions, ...d.ideal_for].join(' ').toLowerCase();
      if (!searchable.includes(q)) return false;
    }
    return true;
  });

  // Sort
  filteredDestinations = [...filteredDestinations].sort((a, b) => {
    switch (sort) {
      case 'beauty-desc': return b.natural_beauty_rating - a.natural_beauty_rating;
      case 'beauty-asc':  return a.natural_beauty_rating - b.natural_beauty_rating;
      case 'dist-asc':    return a.distance_from_cities.Delhi_km - b.distance_from_cities.Delhi_km;
      case 'dist-desc':   return b.distance_from_cities.Delhi_km - a.distance_from_cities.Delhi_km;
      case 'fuel-asc':    return a.estimated_fuel_cost_from_delhi.one_way_inr - b.estimated_fuel_cost_from_delhi.one_way_inr;
      case 'fuel-desc':   return b.estimated_fuel_cost_from_delhi.one_way_inr - a.estimated_fuel_cost_from_delhi.one_way_inr;
      default:            return a.id - b.id;
    }
  });

  renderGrid(filteredDestinations);
}

function setupEventListeners() {
  searchInput.addEventListener('input',  applyFilters);
  filterCrowd.addEventListener('change', applyFilters);
  filterBudget.addEventListener('change', applyFilters);
  filterIdeal.addEventListener('change', applyFilters);
  sortSelect.addEventListener('change',  applyFilters);

  document.getElementById('reset-filters').addEventListener('click', () => {
    searchInput.value = '';
    filterCrowd.value = '';
    filterBudget.value = '';
    filterIdeal.value  = '';
    sortSelect.value   = 'default';
    applyFilters();
    showToast('Filters reset ✓');
  });
}

/* ─── Toast ──────────────────────────────────────────────────── */
function showToast(msg) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3100);
}

/* Export for map.js */
window.SafarnamaApp = { allDestinations: () => allDestinations, showToast };
