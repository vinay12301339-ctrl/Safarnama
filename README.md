# 🏔️ Safarnama — Himachal Pradesh Travel Explorer

A **static web app** that helps travellers discover, compare, and plan trips to **15 destinations in Himachal Pradesh, India**. It features rich destination data, interactive filtering, a side-by-side comparison tool, an interactive Leaflet map, and a **live-location distance & fuel-cost calculator**.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🗂 **15 HP Destinations** | Famous spots, offbeat villages, trekking hubs, and scenic hamlets |
| 🔍 **Search & Filter** | Filter by crowd level, budget range, traveller type, and free-text search |
| ↕️ **Sort** | By natural beauty rating, distance from Delhi, or fuel cost |
| ⇄ **Compare Tool** | Select up to 4 destinations for a side-by-side comparison table |
| 🗺️ **Interactive Map** | Leaflet/OpenStreetMap map with markers for all destinations + Delhi/Chandigarh |
| 📍 **Live Location** | Use the browser Geolocation API to get distances & fuel costs from your current position |
| ⛽ **Fuel Calculator** | Estimates one-way and round-trip petrol cost (₹96/l at 15 km/l mileage) |
| 📱 **Responsive** | Mobile-first responsive design |

---

## 📂 Project Structure

```
Safarnama/
├── index.html              # Main web app (entry point)
├── css/
│   └── style.css           # All styles
├── js/
│   ├── app.js              # Destination rendering, filtering, comparison logic
│   └── map.js              # Leaflet map + live-location distance calculator
├── data/
│   └── destinations.json   # Structured data for 15 HP destinations
└── README.md
```

---

## 🗃️ Data Structure (`destinations.json`)

Each destination entry contains all fields required by the problem statement:

```jsonc
{
  "id": 1,
  "name": "Shimla",
  "region": "Shimla District",
  "description": "...",
  "natural_beauty_rating": 8,        // 1–10
  "crowdedness": "High",             // Low / Medium / High
  "budget_range": "Medium",          // Low / Medium / High
  "distance_from_cities": {
    "Delhi_km": 350,
    "Chandigarh_km": 110
  },
  "estimated_fuel_cost_from_delhi": {
    "one_way_inr": 2240,
    "round_trip_inr": 4480,
    "formula": "(350 km / 15 kmpl) × ₹96"
  },
  "best_time_to_visit": "...",
  "main_attractions": ["...", "..."],  // 3–5 spots
  "trekking_options": [
    {
      "name": "Trek Name",
      "difficulty": "Easy",           // Easy / Moderate / Hard
      "distance_km": 18,
      "starting_location": "...",
      "coordinates": { "lat": 0.0, "lng": 0.0 }
    }
  ],
  "coordinates": { "lat": 31.1048, "lng": 77.1734 },
  "google_maps_url": "https://maps.google.com/?q=31.1048,77.1734",
  "nearby_hidden_gems": ["...", "...", "..."],
  "ideal_for": ["Couples", "Family trips", "Solo travelers"]
}
```

---

## 🗺️ Destinations Included

| # | Destination | Region | Type |
|---|---|---|---|
| 1 | Shimla | Shimla District | Famous |
| 2 | Manali | Kullu District | Famous / Adventure |
| 3 | Dharamshala & McLeod Ganj | Kangra District | Famous / Spiritual |
| 4 | Kasol | Kullu (Parvati Valley) | Backpacker hub |
| 5 | Spiti Valley (Kaza) | Lahaul & Spiti | Offbeat / Adventure |
| 6 | Chitkul | Kinnaur District | Offbeat / Border village |
| 7 | Tirthan Valley | Kullu District | Offbeat / Eco |
| 8 | Jibhi | Kullu (Banjar Valley) | Offbeat / Scenic village |
| 9 | Bir Billing | Kangra District | Adventure / Paragliding |
| 10 | Kalpa | Kinnaur District | Scenic village |
| 11 | Sangla Valley | Kinnaur District | Scenic valley |
| 12 | Khajjiar | Chamba District | Famous / Mini Switzerland |
| 13 | Kheerganga | Kullu (Parvati Valley) | Trekking hub |
| 14 | Dalhousie | Chamba District | Famous / Colonial |
| 15 | Lahaul Valley (Keylong) | Lahaul & Spiti | Offbeat / Highway |

---

## 🚀 Running Locally

No build step required — it's pure HTML/CSS/JS.

```bash
# Option 1: Python simple server
cd /path/to/Safarnama
python3 -m http.server 8080
# Open http://localhost:8080

# Option 2: Node.js
npx serve .
# Open the printed URL

# Option 3: VS Code Live Server extension
# Right-click index.html → "Open with Live Server"
```

> **Note:** The live-location distance calculator requires the browser's Geolocation API, which only works over HTTPS or `localhost`. Open the page via a local server (not `file://`).

---

## ⛽ Fuel Cost Formula

```
Fuel cost (₹) = (Distance in km ÷ 15 km/l) × ₹96 per litre
```

- Petrol price: ₹96/litre (indicative average)
- Car mileage: 15 km/litre
- Costs shown are **one-way** from Delhi; multiply by 2 for round trip
- Live-location distances use Haversine straight-line × 1.35 multiplier to approximate road distance in hilly terrain

---

## 🛠️ Technologies Used

- **HTML5 / CSS3 / Vanilla JavaScript** (no frameworks, no build step)
- **Leaflet.js 1.9.4** — interactive map (OpenStreetMap tiles, no API key required)
- **Browser Geolocation API** — live location
- **Haversine formula** — straight-line distance calculation

---

## 📄 License

MIT