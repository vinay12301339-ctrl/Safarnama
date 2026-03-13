/**
 * Safarnama — Himachal Pradesh Travel Explorer
 * map.js — Interactive Leaflet map with live-location distance calculation
 */

'use strict';

/* ─── Constants ─────────────────────────────────────────────── */
const DELHI_COORDS       = { lat: 28.6139, lng: 77.2090, name: 'Delhi' };
const CHANDIGARH_COORDS  = { lat: 30.7333, lng: 76.7794, name: 'Chandigarh' };
const FUEL_PRICE_PER_L   = 96;   // INR per litre (petrol)
const MILEAGE_KM_PER_L   = 15;   // km/litre

let map = null;
let destinationMarkers = [];
let userMarker = null;
let userLocation = null;
let distanceLines = [];

/* ─── Haversine formula (straight-line distance in km) ───────── */
function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(lat1 * Math.PI / 180) *
            Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/* Estimate road distance ≈ 1.35× straight-line (rule of thumb in Himachal Pradesh hills) */
function estimateRoadDistance(lat1, lng1, lat2, lng2) {
  return haversine(lat1, lng1, lat2, lng2) * 1.35;
}

function estimateFuelCost(distanceKm) {
  return Math.round((distanceKm / MILEAGE_KM_PER_L) * FUEL_PRICE_PER_L);
}

/* ─── Initialise Leaflet map ─────────────────────────────────── */
function initMap() {
  map = L.map('map', { zoomControl: true }).setView([31.8, 77.2], 7);

  // OpenStreetMap tiles (no API key needed)
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);

  // Custom icons
  const destIcon = L.divIcon({
    className: '',
    html: '<div style="background:#1e6b4a;color:#fff;border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:14px;box-shadow:0 2px 6px rgba(0,0,0,0.35);border:2px solid #fff">📍</div>',
    iconSize: [28, 28], iconAnchor: [14, 14]
  });

  const delhiIcon = L.divIcon({
    className: '',
    html: '<div style="background:#1d4ed8;color:#fff;border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:14px;box-shadow:0 2px 6px rgba(0,0,0,0.35);border:2px solid #fff">🏙</div>',
    iconSize: [28, 28], iconAnchor: [14, 14]
  });

  const userIcon = L.divIcon({
    className: '',
    html: '<div style="background:#dc2626;color:#fff;border-radius:50%;width:30px;height:30px;display:flex;align-items:center;justify-content:center;font-size:16px;box-shadow:0 2px 6px rgba(0,0,0,0.4);border:2px solid #fff;animation:pulse 1.5s infinite">📌</div>',
    iconSize: [30, 30], iconAnchor: [15, 15]
  });

  // Add Delhi & Chandigarh reference markers
  L.marker([DELHI_COORDS.lat, DELHI_COORDS.lng], { icon: delhiIcon })
    .bindPopup('<b>Delhi</b><br>Starting reference point')
    .addTo(map);

  L.marker([CHANDIGARH_COORDS.lat, CHANDIGARH_COORDS.lng], { icon: delhiIcon })
    .bindPopup('<b>Chandigarh</b><br>Northern gateway to Himachal Pradesh')
    .addTo(map);

  // Add all destination markers — wait for app data
  const waitForData = setInterval(() => {
    const app = window.SafarnamaApp;
    if (!app) return;
    const destinations = app.allDestinations();
    if (!destinations || destinations.length === 0) return;
    clearInterval(waitForData);

    destinations.forEach(d => {
      const marker = L.marker([d.coordinates.lat, d.coordinates.lng], { icon: destIcon })
        .addTo(map)
        .bindPopup(buildPopupHTML(d));
      destinationMarkers.push({ id: d.id, marker, destination: d });
    });
  }, 200);

  return userIcon;
}

function buildPopupHTML(d) {
  const fuel = d.estimated_fuel_cost_from_delhi.one_way_inr.toLocaleString('en-IN');
  return `
    <div style="min-width:200px;font-family:sans-serif">
      <strong style="font-size:1rem">${d.name}</strong>
      <div style="color:#5a7060;font-size:0.78rem;margin-top:2px">${d.region}</div>
      <hr style="margin:6px 0;border-color:#e0e0e0">
      <div style="font-size:0.82rem;line-height:1.5">
        ⭐ Beauty: <strong>${d.natural_beauty_rating}/10</strong><br>
        👥 Crowd: <strong>${d.crowdedness}</strong><br>
        💰 Budget: <strong>${d.budget_range}</strong><br>
        🚗 From Delhi: <strong>${d.distance_from_cities.Delhi_km} km</strong><br>
        ⛽ Fuel: <strong>₹${fuel}</strong> (one-way)
      </div>
      <a href="${d.google_maps_url}" target="_blank" rel="noopener"
         style="display:inline-block;margin-top:8px;font-size:0.78rem;color:#1e6b4a;font-weight:600">
        Open in Google Maps ↗
      </a>
    </div>`;
}

/* ─── Live location ──────────────────────────────────────────── */
function requestLiveLocation(userIcon) {
  const btn = document.getElementById('locate-btn');
  const statusEl = document.getElementById('locate-status');

  if (!navigator.geolocation) {
    statusEl.textContent = '⚠️ Geolocation is not supported by your browser.';
    btn.disabled = true;
    return;
  }

  btn.addEventListener('click', () => {
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Locating…';
    statusEl.textContent = '';

    navigator.geolocation.getCurrentPosition(
      pos => {
        userLocation = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        placeUserMarker(userLocation, userIcon);
        renderDistanceTable(userLocation);
        btn.disabled = false;
        btn.innerHTML = '📍 Update My Location';
        statusEl.textContent = `✔ Location found: ${userLocation.lat.toFixed(4)}° N, ${userLocation.lng.toFixed(4)}° E`;
      },
      err => {
        btn.disabled = false;
        btn.innerHTML = '📍 Use My Live Location';
        let msg = 'Unable to get location.';
        if (err.code === 1) msg = 'Location access was denied. Please allow it in your browser settings.';
        if (err.code === 2) msg = 'Location unavailable (GPS signal lost?).';
        if (err.code === 3) msg = 'Location request timed out.';
        statusEl.textContent = '⚠️ ' + msg;
        window.SafarnamaApp.showToast('⚠️ ' + msg);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
    );
  });
}

function placeUserMarker(loc, userIcon) {
  if (userMarker) userMarker.remove();
  userMarker = L.marker([loc.lat, loc.lng], { icon: userIcon })
    .addTo(map)
    .bindPopup('<b>You are here</b>')
    .openPopup();

  // Pan map to show user and destinations
  const bounds = L.latLngBounds([[loc.lat, loc.lng]]);
  destinationMarkers.forEach(m => bounds.extend([m.destination.coordinates.lat, m.destination.coordinates.lng]));
  map.fitBounds(bounds, { padding: [40, 40] });
}

/* ─── Distance lines ─────────────────────────────────────────── */
function clearLines() {
  distanceLines.forEach(l => l.remove());
  distanceLines = [];
}

function drawLineToDestination(userLoc, dest) {
  const line = L.polyline(
    [[userLoc.lat, userLoc.lng], [dest.coordinates.lat, dest.coordinates.lng]],
    { color: '#1e6b4a', weight: 1.5, opacity: 0.5, dashArray: '6 4' }
  ).addTo(map);
  distanceLines.push(line);
}

/* ─── Distance table ─────────────────────────────────────────── */
function renderDistanceTable(userLoc) {
  clearLines();

  const resultsEl = document.getElementById('distance-results');
  const tableBody = document.getElementById('distance-table-body');

  const app = window.SafarnamaApp;
  if (!app) return;
  const destinations = app.allDestinations();
  if (!destinations.length) return;

  const rows = destinations.map(d => {
    const straightKm  = haversine(userLoc.lat, userLoc.lng, d.coordinates.lat, d.coordinates.lng);
    const roadKm      = estimateRoadDistance(userLoc.lat, userLoc.lng, d.coordinates.lat, d.coordinates.lng);
    const fuelOneway  = estimateFuelCost(roadKm);
    const fuelRound   = fuelOneway * 2;

    drawLineToDestination(userLoc, d);

    return { d, straightKm, roadKm, fuelOneway, fuelRound };
  }).sort((a, b) => a.roadKm - b.roadKm);

  tableBody.innerHTML = rows.map(({ d, straightKm, roadKm, fuelOneway, fuelRound }) => `
    <tr>
      <td><strong>${d.name}</strong><br><small style="color:#5a7060">${d.region}</small></td>
      <td>${Math.round(straightKm)} km</td>
      <td><strong>${Math.round(roadKm)} km</strong></td>
      <td class="fuel-highlight">₹${fuelOneway.toLocaleString('en-IN')}</td>
      <td class="fuel-highlight">₹${fuelRound.toLocaleString('en-IN')}</td>
      <td>
        <a href="${d.google_maps_url}" target="_blank" rel="noopener"
           style="color:#1e6b4a;font-weight:600;font-size:0.8rem">View ↗</a>
      </td>
    </tr>`).join('');

  resultsEl.classList.add('visible');
  window.SafarnamaApp.showToast('✅ Distances calculated from your location!');
}

/* ─── Entry ──────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  const userIcon = initMap();
  requestLiveLocation(userIcon);
});
