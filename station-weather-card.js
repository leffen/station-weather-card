// station-weather-card: a weather dashboard card for Home Assistant.
// One file, no dependencies, no build step. Shows a local weather station
// (any sensors) next to a forecast from any weather entity, with the last
// 24 hours and long-term history from the recorder.
// https://github.com/leffen/station-weather-card · MIT licence

export const VERSION = "0.1.2";

// ── Translations ────────────────────────────────────────────────────────────

const STRINGS = {
  en: {
    cond: {
      "clear-night": "Clear", cloudy: "Cloudy", exceptional: "Exceptional", fog: "Fog", hail: "Hail",
      lightning: "Thunder", "lightning-rainy": "Thunder and rain", partlycloudy: "Partly cloudy",
      pouring: "Heavy rain", rainy: "Rain", snowy: "Snow", "snowy-rainy": "Sleet", sunny: "Sunny",
      windy: "Windy", "windy-variant": "Wind and clouds",
    },
    beaufort: ["Calm", "Light air", "Light breeze", "Gentle breeze", "Moderate breeze", "Fresh breeze", "Strong breeze",
      "Near gale", "Gale", "Strong gale", "Storm", "Violent storm", "Hurricane"],
    compass: ["N", "NE", "E", "SE", "S", "SW", "W", "NW"],
    feels: "Feels like", today: "Today", strongestToday: "Strongest today", from: "from", measured: "Measured", now: "Now",
    nextHours: "Next hours", nextDays: "Next days", last24: "Last 24 hours", hoverHint: "station, hover for values",
    history: "History", d7: "7 days", d30: "30 days", year: "Year",
    wind: "Wind", gust: "Gust", gusts: "Gusts", humidity: "Humidity", dew: "Dew point", pressure: "Pressure",
    temperature: "Temperature", steady: "Steady over 3 h", rising: "Rising {v} {u} over 3 h", falling: "Falling {v} {u} over 3 h",
    rainToday: "Rain today", rainingNow: "Raining now", thisMonth: "{v} {u} this month", dry: "Dry",
    uv: "UV index", uvLevels: ["Low", "Moderate", "High", "Very high", "Extreme"],
    minMax: "Min-max", mean: "Mean", meanWind: "Mean wind", maxGust: "Strongest gust", rain: "Rain",
    rainPerDay: "Rain per day", rainPerWeek: "Rain per week", noData: "No data yet", loading: "Loading forecast...",
  },
  nb: {
    cond: {
      "clear-night": "Klarvær", cloudy: "Overskyet", exceptional: "Ekstremvær", fog: "Tåke", hail: "Hagl",
      lightning: "Torden", "lightning-rainy": "Torden og regn", partlycloudy: "Delvis skyet",
      pouring: "Kraftig regn", rainy: "Regn", snowy: "Snø", "snowy-rainy": "Sludd", sunny: "Sol",
      windy: "Vind", "windy-variant": "Vind og skyer",
    },
    beaufort: ["Stille", "Flau vind", "Svak vind", "Lett bris", "Laber bris", "Frisk bris", "Liten kuling",
      "Stiv kuling", "Sterk kuling", "Liten storm", "Full storm", "Sterk storm", "Orkan"],
    compass: ["N", "NØ", "Ø", "SØ", "S", "SV", "V", "NV"],
    feels: "Føles som", today: "I dag", strongestToday: "Sterkeste i dag", from: "fra", measured: "Målt", now: "Nå",
    nextHours: "Neste timer", nextDays: "Neste dager", last24: "Siste døgn", hoverHint: "værstasjonen, hold over grafen for verdier",
    history: "Historikk", d7: "7 dager", d30: "30 dager", year: "År",
    wind: "Vind", gust: "Kast", gusts: "Kast", humidity: "Luftfuktighet", dew: "Duggpunkt", pressure: "Lufttrykk",
    temperature: "Temperatur", steady: "Stabilt siste 3 t", rising: "Stiger {v} {u} siste 3 t", falling: "Faller {v} {u} siste 3 t",
    rainToday: "Nedbør i dag", rainingNow: "Det regner nå", thisMonth: "{v} {u} denne måneden", dry: "Opphold",
    uv: "UV-indeks", uvLevels: ["Lav", "Moderat", "Høy", "Svært høy", "Ekstrem"],
    minMax: "Min-maks", mean: "Snitt", meanWind: "Snittvind", maxGust: "Sterkeste kast", rain: "Nedbør",
    rainPerDay: "Nedbør per døgn", rainPerWeek: "Nedbør per uke", noData: "Ingen data ennå", loading: "Henter værmelding ...",
  },
};
STRINGS.no = STRINGS.nb;
STRINGS.nn = STRINGS.nb;

export function pickLanguage(configured, hassLanguage) {
  for (const l of [configured, hassLanguage, String(hassLanguage || "").split("-")[0]]) if (l && STRINGS[l]) return l;
  return "en";
}

const ICON = {
  "clear-night": "mdi:weather-night", cloudy: "mdi:weather-cloudy", exceptional: "mdi:alert-circle-outline",
  fog: "mdi:weather-fog", hail: "mdi:weather-hail", lightning: "mdi:weather-lightning",
  "lightning-rainy": "mdi:weather-lightning-rainy", partlycloudy: "mdi:weather-partly-cloudy",
  pouring: "mdi:weather-pouring", rainy: "mdi:weather-rainy", snowy: "mdi:weather-snowy",
  "snowy-rainy": "mdi:weather-snowy-rainy", sunny: "mdi:weather-sunny", windy: "mdi:weather-windy",
  "windy-variant": "mdi:weather-windy-variant",
};

// ── Pure helpers (exported for tests) ───────────────────────────────────────

const TO_MS = { "m/s": 1, "km/h": 1 / 3.6, mph: 0.44704, kn: 0.514444, kt: 0.514444, "ft/s": 0.3048 };

export function toMetresPerSecond(v, unit) {
  if (v == null) return null;
  const k = TO_MS[unit] ?? 1;
  return v * k;
}

// Beaufort force from wind speed in m/s (WMO upper limits).
const BFT_LIMITS = [0.2, 1.5, 3.3, 5.4, 7.9, 10.7, 13.8, 17.1, 20.7, 24.4, 28.4, 32.6];
export function beaufort(ms) {
  if (ms == null || isNaN(ms)) return null;
  const i = BFT_LIMITS.findIndex((lim) => ms <= lim);
  return i === -1 ? 12 : i;
}

export function compassPoint(deg, points) {
  if (deg == null || isNaN(deg)) return null;
  return points[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}

export function makeFormat(locale) {
  return (v, d = 1) => {
    if (v == null || isNaN(v)) return "-";
    return new Intl.NumberFormat(locale, { minimumFractionDigits: d, maximumFractionDigits: d }).format(Number(v));
  };
}

export const num = (v) => {
  const n = parseFloat(v);
  return isNaN(n) ? null : n;
};

export function niceStep(raw) {
  const p = Math.pow(10, Math.floor(Math.log10(raw || 1))), f = raw / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
}

// Temperature colour for the daily range bars, cold blue to warm orange (°C).
const TSCALE = [[-10, [37, 125, 224]], [0, [79, 179, 232]], [6, [0, 184, 148]], [14, [242, 166, 0]], [24, [244, 114, 48]]];
export function tempColor(c) {
  if (c <= TSCALE[0][0]) return `rgb(${TSCALE[0][1]})`;
  for (let i = 1; i < TSCALE.length; i++) {
    const [t1, c1] = TSCALE[i], [t0, c0] = TSCALE[i - 1];
    if (c <= t1) { const k = (c - t0) / (t1 - t0); return `rgb(${c0.map((x, j) => Math.round(x + (c1[j] - x) * k))})`; }
  }
  return `rgb(${TSCALE[TSCALE.length - 1][1]})`;
}
const toCelsius = (v, unit) => (unit === "°F" ? (v - 32) / 1.8 : v);

// Average readings into fixed buckets; carry the last value into empty ones so
// sparse sensors stay continuous. Gusts use the bucket maximum.
export function bucket(pts, t0, t1, agg = "mean", ms = 15 * 60e3) {
  if (!pts?.length) return [];
  const out = [];
  let last = null, i = 0;
  for (let b = Math.floor(t0 / ms) * ms; b < t1; b += ms) {
    const v = [];
    while (i < pts.length && pts[i][0] < b + ms) { if (pts[i][0] >= b) v.push(pts[i][1]); else last = pts[i][1]; i++; }
    if (v.length) last = agg === "max" ? Math.max(...v) : v.reduce((a, c) => a + c, 0) / v.length;
    if (last != null) out.push([b + ms / 2, last]);
  }
  return out;
}

export function normaliseConfig(c) {
  if (!c || typeof c !== "object") throw new Error("station-weather-card: configuration is missing");
  const e = c.entities || {};
  if (!c.weather && !e.temperature) throw new Error("station-weather-card: set `weather`, `entities.temperature`, or both");
  return {
    weather: c.weather || null,
    title: c.title ?? null,
    language: c.language || null,
    footer: c.footer || null,
    sun: c.sun === false ? null : c.sun || "sun.sun",
    history: c.history !== false,
    e: {
      temp: e.temperature, feels: e.feels_like, dew: e.dew_point, hum: e.humidity, pres: e.pressure,
      wind: e.wind_speed, gust: e.wind_gust, dir: e.wind_bearing, rainDay: e.rain_today, rainMonth: e.rain_month,
      raining: e.raining, uv: e.uv_index, lux: e.illuminance,
    },
  };
}

// ── Styles ──────────────────────────────────────────────────────────────────

const CSS = `
:host {
  --s1: #257de0; --s2: #f47230; --s3: #00b894;
  --grid: color-mix(in srgb, var(--primary-text-color) 9%, transparent);
  --muted: var(--secondary-text-color);
  --tile: color-mix(in srgb, var(--primary-text-color) 4%, var(--card-background-color, #fff));
  display: block;
}
:host([dark]) { --s1: #338ced; --s2: #e76624; --s3: #00a888; }
* { box-sizing: border-box; }
[hidden] { display: none !important; }
.wrap { max-width: 1180px; margin: 0 auto; padding: 8px 16px 40px; font-family: var(--paper-font-body1_-_font-family, system-ui, sans-serif); color: var(--primary-text-color); }
.hero {
  position: relative; overflow: hidden; border-radius: 24px; padding: 28px 32px; color: #fff;
  background: var(--hero-bg); display: grid; grid-template-columns: 1fr auto; gap: 24px; align-items: end;
  min-height: 230px;
}
.hero::after { content: ""; position: absolute; inset: 0; background: radial-gradient(circle at 85% 10%, rgba(255,255,255,.22), transparent 55%); pointer-events: none; }
.hero .place { font-size: 15px; letter-spacing: .08em; text-transform: uppercase; opacity: .85; display: flex; gap: 6px; align-items: center; min-height: 18px; }
.hero .temp { font-size: 104px; font-weight: 300; line-height: 1; margin: 14px 0 6px; letter-spacing: -.03em; }
.hero .temp sup { font-size: 40px; vertical-align: top; position: relative; top: 14px; margin-left: 4px; opacity: .9; }
.hero .cond { font-size: 22px; display: flex; gap: 10px; align-items: center; }
.hero .sub { margin-top: 10px; font-size: 15px; opacity: .9; display: flex; flex-wrap: wrap; gap: 6px 18px; }
.hero .right { text-align: right; z-index: 1; display: flex; flex-direction: column; gap: 10px; align-items: flex-end; }
.hero .big-icon { --mdc-icon-size: 120px; opacity: .95; filter: drop-shadow(0 6px 18px rgba(0,0,0,.18)); }
.hero .sun { display: flex; gap: 16px; font-size: 14px; opacity: .92; }
.hero .sun span { display: inline-flex; gap: 5px; align-items: center; --mdc-icon-size: 18px; }
.hero .left { z-index: 1; }
.hero .updated { font-size: 12px; opacity: .75; }

.tiles { display: grid; grid-template-columns: repeat(6, minmax(0,1fr)); gap: 12px; margin-top: 16px; }
.tiles:empty { display: none; }
@media (max-width: 900px) { .tiles { grid-template-columns: repeat(2, minmax(0,1fr)); } }
.tile { background: var(--card-background-color); border-radius: 18px; padding: 16px 16px 14px; box-shadow: var(--ha-card-box-shadow, 0 1px 2px rgba(0,0,0,.06)); border: 1px solid var(--divider-color); min-height: 118px; display: flex; flex-direction: column; }
.tile .lbl { font-size: 13px; color: var(--muted); display: flex; gap: 6px; align-items: center; --mdc-icon-size: 18px; }
.tile .val { font-size: 30px; font-weight: 500; margin-top: 8px; letter-spacing: -.01em; }
.tile .val small { font-size: 15px; font-weight: 400; color: var(--muted); margin-left: 3px; }
.tile .note { font-size: 13px; color: var(--muted); margin-top: auto; padding-top: 6px; }
.tile.wind { grid-column: span 2; flex-direction: row; gap: 16px; align-items: center; }
.tile.wind .info { flex: 1; display: flex; flex-direction: column; height: 100%; }
.tile.wind .gust { font-size: 15px; margin-top: 4px; }
.tile.wind .gust b { font-size: 20px; font-weight: 500; }
.compass { width: 112px; height: 112px; flex: none; }

.card { background: var(--card-background-color); border-radius: 20px; padding: 20px 22px; margin-top: 16px; border: 1px solid var(--divider-color); box-shadow: var(--ha-card-box-shadow, 0 1px 2px rgba(0,0,0,.06)); }
.card h2 { font-size: 17px; font-weight: 500; margin: 0 0 14px; display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
.card h2 .hint { font-size: 13px; font-weight: 400; color: var(--muted); }
.grid2 { display: grid; grid-template-columns: minmax(0,1.35fr) minmax(0,1fr); gap: 16px; align-items: start; }
.grid2 > .card { margin-top: 16px; }
.grid3 { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 24px; }
@media (max-width: 900px) { .grid2, .grid3 { grid-template-columns: minmax(0,1fr); } .hero .temp { font-size: 80px; } .hero .big-icon { --mdc-icon-size: 84px; } }

.hours { display: flex; gap: 4px; overflow-x: auto; padding-bottom: 6px; scrollbar-width: thin; }
.hour { flex: 0 0 62px; text-align: center; padding: 10px 4px; border-radius: 14px; display: flex; flex-direction: column; gap: 6px; align-items: center; }
.hour.now { background: var(--tile); }
.hour .t { font-size: 13px; color: var(--muted); }
.hour ha-icon { --mdc-icon-size: 28px; }
.hour .v { font-size: 17px; font-weight: 500; }
.hour .p { font-size: 12px; color: var(--s1); min-height: 15px; font-weight: 500; }
.hour .w { font-size: 12px; color: var(--muted); display: flex; align-items: center; gap: 2px; }
.hour .w svg { width: 11px; height: 11px; }

.days { display: flex; flex-direction: column; }
.day { display: grid; grid-template-columns: 52px 30px 62px minmax(40px,1fr) 30px 84px; gap: 10px; align-items: center; padding: 9px 0; border-top: 1px solid var(--divider-color); font-size: 15px; }
.day:first-child { border-top: none; }
.day .dn { font-weight: 500; }
.day ha-icon { --mdc-icon-size: 26px; }
.day .lo { color: var(--muted); text-align: right; }
.day .rain { font-size: 12px; color: var(--s1); text-align: right; font-weight: 500; white-space: nowrap; }
.day .ws { color: var(--muted); font-size: 12px; }
.range { position: relative; height: 6px; border-radius: 3px; background: var(--grid); }
.range i { position: absolute; top: 0; bottom: 0; border-radius: 3px; }

.chart { position: relative; }
.chart svg { display: block; width: 100%; overflow: visible; }
.chart .tip { position: absolute; pointer-events: none; background: var(--card-background-color); border: 1px solid var(--divider-color); border-radius: 10px; padding: 8px 10px; font-size: 12px; box-shadow: 0 4px 14px rgba(0,0,0,.14); white-space: nowrap; opacity: 0; transition: opacity .12s; z-index: 2; }
.chart .tip b { display: block; font-weight: 500; margin-bottom: 4px; color: var(--muted); }
.chart .tip .r { display: flex; gap: 8px; align-items: center; justify-content: space-between; }
.chart .tip .k { display: inline-block; width: 10px; height: 3px; border-radius: 2px; margin-right: 6px; vertical-align: middle; }
.legend { display: flex; gap: 14px; font-size: 13px; color: var(--muted); margin: -6px 0 8px; flex-wrap: wrap; }
.legend span { display: inline-flex; align-items: center; gap: 6px; }
.legend i { width: 14px; height: 3px; border-radius: 2px; display: inline-block; }
.legend i.band { height: 10px; opacity: .3; }
.seg { display: inline-flex; background: var(--tile); border-radius: 10px; padding: 3px; gap: 2px; }
.seg button { border: 0; background: transparent; color: var(--muted); font: inherit; font-size: 13px; padding: 5px 12px; border-radius: 8px; cursor: pointer; }
.seg button.on { background: var(--card-background-color); color: var(--primary-text-color); box-shadow: 0 1px 2px rgba(0,0,0,.12); }
.empty { color: var(--muted); font-size: 14px; padding: 30px 0; text-align: center; }
.foot { margin-top: 18px; font-size: 12px; color: var(--muted); text-align: center; }
`;

// ── Drawing ─────────────────────────────────────────────────────────────────

function heroBg(cond, day) {
  if (!day) return "linear-gradient(160deg, #1b2a4a 0%, #2c3e6b 55%, #47507d 100%)";
  if (cond === "sunny") return "linear-gradient(160deg, #2f80d8 0%, #4aa3f0 55%, #f6b04b 140%)";
  if (["partlycloudy", "windy-variant"].includes(cond)) return "linear-gradient(160deg, #3d7fc4 0%, #6ea6d8 60%, #a8c4dc 100%)";
  if (["rainy", "pouring", "lightning-rainy", "lightning"].includes(cond)) return "linear-gradient(160deg, #3b4f66 0%, #56708c 60%, #7b90a6 100%)";
  if (["snowy", "snowy-rainy", "hail"].includes(cond)) return "linear-gradient(160deg, #6d86a3 0%, #9fb3c8 60%, #d3dee9 100%)";
  return "linear-gradient(160deg, #4f6680 0%, #6f879f 60%, #9aaec0 100%)";
}

// Small arrow pointing the way the wind blows (from deg toward deg + 180).
function arrow(deg) {
  return `<svg viewBox="0 0 12 12"><g transform="rotate(${(deg + 180) % 360} 6 6)"><path d="M6 1 L9.5 10 L6 8 L2.5 10 Z" fill="currentColor"/></g></svg>`;
}

function compassSvg(deg, speedTxt, unit, cardinals) {
  const ticks = [];
  for (let i = 0; i < 72; i++) {
    const a = (i * 5 * Math.PI) / 180, long = i % 18 === 0, mid = i % 9 === 0;
    const r1 = long ? 40 : mid ? 42 : 44, r2 = 47;
    ticks.push(`<line x1="${50 + r1 * Math.sin(a)}" y1="${50 - r1 * Math.cos(a)}" x2="${50 + r2 * Math.sin(a)}" y2="${50 - r2 * Math.cos(a)}" stroke="currentColor" stroke-opacity="${long ? 0.7 : 0.25}" stroke-width="${long ? 1.6 : 1}"/>`);
  }
  const lbl = [[cardinals[0], 50, 13], [cardinals[2], 88, 53.5], [cardinals[4], 50, 93], [cardinals[6], 12, 53.5]]
    .map(([t, x, y]) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="9" font-weight="600" fill="currentColor" fill-opacity=".65">${t}</text>`).join("");
  return `<svg class="compass" viewBox="0 0 100 100">${ticks.join("")}${lbl}
    ${deg != null ? `<g transform="rotate(${deg} 50 50)">
      <line x1="50" y1="5" x2="50" y2="26" stroke="var(--s2)" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M50 30 L56 19 L50 22 L44 19 Z" fill="var(--s2)"/>
    </g>` : ""}
    <circle cx="50" cy="50" r="21" fill="var(--card-background-color)" stroke="var(--divider-color)"/>
    <text x="50" y="52" text-anchor="middle" font-size="15" font-weight="600" fill="currentColor">${speedTxt}</text>
    <text x="50" y="63" text-anchor="middle" font-size="7.5" fill="currentColor" fill-opacity=".6">${unit}</text>
  </svg>`;
}

// Minimal SVG line/band/bar chart with a crosshair tooltip.
// series: [{key, name, color, type: 'line'|'bar'|'band', pts: [[ms, v]] or [[ms, lo, hi]], area}]
function renderChart(el, { series, unit, height = 180, t0, t1, tickFmt, yMin, yZero = false, decimals = 1, fmt, noData }) {
  const W = Math.max(el.clientWidth, 280), H = height, L = 38, R = 12, T = 10, B = 24;
  const all = [];
  series.forEach((s) => s.pts.forEach((p) => { if (p[1] != null) all.push(p[1]); if (p[2] != null) all.push(p[2]); }));
  if (!all.length) { el.innerHTML = `<div class="empty">${noData}</div>`; return; }
  let lo = Math.min(...all), hi = Math.max(...all);
  if (yZero) lo = Math.min(0, lo);
  if (yMin != null) lo = Math.min(lo, yMin);
  if (hi - lo < 1) { hi += 0.5; lo -= yZero ? 0 : 0.5; }
  const step = niceStep((hi - lo) / 4);
  lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
  if (yZero && lo < 0 && Math.min(...all) >= 0) lo = 0;
  const x = (t) => L + ((t - t0) / (t1 - t0)) * (W - L - R);
  const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  let g = "";
  for (let v = lo; v <= hi + 1e-9; v += step) {
    g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--grid)"/>`;
    g += `<text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="var(--muted)" style="font-variant-numeric:tabular-nums">${fmt(v, Number.isInteger(step) ? 0 : 1)}</text>`;
  }
  tickFmt.ticks(t0, t1).forEach((t) => {
    g += `<text x="${x(t)}" y="${H - 6}" text-anchor="middle" font-size="11" fill="var(--muted)">${tickFmt.label(new Date(t))}</text>`;
  });
  let marks = "";
  series.forEach((s) => {
    if (s.type === "band") {
      const top = s.pts.map((p) => `${x(p[0])},${y(p[2])}`), bot = s.pts.slice().reverse().map((p) => `${x(p[0])},${y(p[1])}`);
      if (s.pts.length) marks += `<polygon points="${top.concat(bot).join(" ")}" fill="${s.color}" fill-opacity=".16"/>`;
    } else if (s.type === "bar") {
      // Width from the time each bar covers, so a lone bar stays a bar.
      const slot = s.slotMs ? ((W - L - R) * s.slotMs) / (t1 - t0) : (W - L - R) / Math.max(s.pts.length, 1);
      const bw = Math.max(3, Math.min(slot * 0.6, 36));
      s.pts.forEach((p) => {
        if (!p[1]) return;
        const h = Math.max(y(lo) - y(p[1]), 2), bx = x(p[0]) - bw / 2, by = y(p[1]), r = Math.min(4, bw / 2, h);
        marks += `<path d="M${bx},${by + h} V${by + r} Q${bx},${by} ${bx + r},${by} H${bx + bw - r} Q${bx + bw},${by} ${bx + bw},${by + r} V${by + h} Z" fill="${s.color}"/>`;
      });
    } else {
      const fp = s.pts.filter((p) => p[1] != null);
      const d = fp.map((p, i) => `${i ? "L" : "M"}${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`).join("");
      if (s.area && fp.length) marks += `<path d="${d}L${x(fp[fp.length - 1][0])},${y(lo)}L${x(fp[0][0])},${y(lo)}Z" fill="url(#g-${s.key})"/>`;
      marks += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
      if (fp.length <= 16) fp.forEach((p) => { marks += `<circle cx="${x(p[0])}" cy="${y(p[1])}" r="4" fill="${s.color}" stroke="var(--card-background-color)" stroke-width="2"/>`; });
    }
  });
  const defs = series.filter((s) => s.area).map((s) => `<linearGradient id="g-${s.key}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${s.color}" stop-opacity=".28"/><stop offset="1" stop-color="${s.color}" stop-opacity="0"/></linearGradient>`).join("");
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}"><defs>${defs}</defs>${g}${marks}<g class="hv"></g><rect x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}" fill="transparent"/></svg><div class="tip"></div>`;
  const svg = el.querySelector("svg"), hv = el.querySelector(".hv"), tip = el.querySelector(".tip");
  const near = (pts, t) => {
    let best = null, bd = Infinity;
    for (const p of pts) { const dd = Math.abs(p[0] - t); if (dd < bd) { bd = dd; best = p; } }
    return best;
  };
  const leave = () => { hv.innerHTML = ""; tip.style.opacity = 0; };
  const move = (ev) => {
    const r = svg.getBoundingClientRect(), px = ((ev.clientX - r.left) / r.width) * W;
    if (px < L || px > W - R) return leave();
    const t = t0 + ((px - L) / (W - L - R)) * (t1 - t0);
    let rows = "", dots = "", tx = null;
    series.forEach((s) => {
      const p = near(s.pts, t);
      if (!p) return;
      tx = tx ?? p[0];
      if (s.type === "band") rows += `<div class="r"><span><i class="k" style="background:${s.color};opacity:.4;height:8px"></i>${s.name}</span><span>${fmt(p[1], decimals)}–${fmt(p[2], decimals)} ${unit}</span></div>`;
      else {
        rows += `<div class="r"><span><i class="k" style="background:${s.color}"></i>${s.name}</span><span>${fmt(p[1], decimals)} ${unit}</span></div>`;
        if (s.type !== "bar" && p[1] != null) dots += `<circle cx="${x(p[0])}" cy="${y(p[1])}" r="4.5" fill="${s.color}" stroke="var(--card-background-color)" stroke-width="2"/>`;
      }
    });
    if (tx == null) return leave();
    hv.innerHTML = `<line x1="${x(tx)}" x2="${x(tx)}" y1="${T}" y2="${H - B}" stroke="var(--muted)" stroke-opacity=".5" stroke-dasharray="3 3"/>${dots}`;
    tip.innerHTML = `<b>${tickFmt.tip(new Date(tx))}</b>${rows}`;
    const cx = (x(tx) / W) * r.width;
    tip.style.left = `${Math.min(Math.max(cx + 12, 0), r.width - tip.offsetWidth)}px`;
    if (cx + 12 + tip.offsetWidth > r.width) tip.style.left = `${Math.max(cx - tip.offsetWidth - 12, 0)}px`;
    tip.style.top = "4px";
    tip.style.opacity = 1;
  };
  svg.addEventListener("mousemove", move);
  svg.addEventListener("touchstart", (e) => move(e.touches[0]), { passive: true });
  svg.addEventListener("touchmove", (e) => move(e.touches[0]), { passive: true });
  svg.addEventListener("mouseleave", leave);
}

// ── The card ────────────────────────────────────────────────────────────────

// HTMLElement is missing outside the browser; the stub lets the helpers be tested in Node.
const Base = typeof HTMLElement === "undefined" ? class {} : HTMLElement;

class StationWeatherCard extends Base {
  static getStubConfig(hass) {
    const weather = Object.keys(hass?.states || {}).find((id) => id.startsWith("weather."));
    return { weather: weather || "weather.home", entities: {} };
  }

  setConfig(c) {
    this._cfg = normaliseConfig(c);
    if (this._hass) { this._ready = false; this._setup(); }
  }
  getCardSize() { return 20; }
  getGridOptions() { return { columns: "full" }; }

  set hass(h) {
    this._hass = h;
    this.toggleAttribute("dark", !!h.themes?.darkMode);
    if (!this._ready) this._setup();
    const ids = Object.values(this._cfg.e).concat([this._cfg.weather, this._cfg.sun]).filter(Boolean);
    const sig = ids.map((e) => h.states[e]?.state).join("|");
    if (sig !== this._sig) { this._sig = sig; this._renderNow(); }
  }

  // Locale, translations and formatters.
  get _locale() { return this._hass?.locale?.language || this._hass?.language || "en"; }
  _strings() {
    const lang = pickLanguage(this._cfg.language, this._locale);
    const locale = this._cfg.language || this._locale;
    this.t = STRINGS[lang];
    this.fmt = makeFormat(locale);
    this._wd = new Intl.DateTimeFormat(locale, { weekday: "short" });
    this._mon = new Intl.DateTimeFormat(locale, { month: "short" });
    this._dm = new Intl.DateTimeFormat(locale, { day: "numeric", month: "numeric" });
    this._hm = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    this._h = new Intl.DateTimeFormat(locale, { hour: "2-digit", hourCycle: "h23" });
  }
  _cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  _setup() {
    if (!this._cfg || !this._hass) return;
    this._ready = true;
    this._strings();
    this._range = this._range || 7;
    const t = this.t, c = this._cfg;
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    clearInterval(this._timer);
    this._fcUnsub?.forEach((u) => u.then?.((f) => f()));
    this.shadowRoot.innerHTML = `<style>${CSS}</style><div class="wrap">
      <section class="hero" id="hero"></section>
      <section class="tiles" id="tiles"></section>
      <div class="grid2" ${c.weather ? "" : "hidden"}>
        <section class="card"><h2>${t.nextHours}</h2><div class="hours" id="hours"><div class="empty">${t.loading}</div></div></section>
        <section class="card"><h2>${t.nextDays}</h2><div class="days" id="days"></div></section>
      </div>
      <section class="card" ${c.history && c.e.temp ? "" : "hidden"}><h2>${t.last24} <span class="hint">${t.hoverHint}</span></h2>
        <div class="grid3">
          <div><div class="legend" id="lg-t"></div><div class="chart" id="c-temp"></div></div>
          <div ${c.e.wind ? "" : "hidden"}><div class="legend" id="lg-w"></div><div class="chart" id="c-wind"></div></div>
          <div ${c.e.pres ? "" : "hidden"}><div class="legend" id="lg-p"></div><div class="chart" id="c-pres"></div></div>
        </div>
      </section>
      <section class="card" ${c.history && c.e.temp ? "" : "hidden"}><h2>${t.history} <span class="seg" id="seg">
        <button data-d="7">${t.d7}</button><button data-d="30">${t.d30}</button><button data-d="365">${t.year}</button></span></h2>
        <div class="grid3">
          <div><div class="legend" id="lg-ht"></div><div class="chart" id="h-temp"></div></div>
          <div ${c.e.wind ? "" : "hidden"}><div class="legend" id="lg-hw"></div><div class="chart" id="h-wind"></div></div>
          <div ${c.e.rainDay ? "" : "hidden"}><div class="legend" id="lg-hr"></div><div class="chart" id="h-rain"></div></div>
        </div>
      </section>
      ${c.footer ? `<div class="foot" id="foot"></div>` : ""}
    </div>`;
    this.$ = (id) => this.shadowRoot.getElementById(id);
    if (c.footer) this.$("foot").textContent = c.footer;
    this.$("seg").addEventListener("click", (e) => { const d = e.target.dataset?.d; if (d) { this._range = +d; this._loadStats(); } });
    if (c.weather) this._subForecast();
    if (c.history && c.e.temp) {
      this._loadHistory();
      this._loadStats();
      this._timer = setInterval(() => { this._loadHistory(); this._loadStats(); }, 5 * 60 * 1000);
    }
    if (!this._ro) {
      this._ro = new ResizeObserver(() => { clearTimeout(this._rt); this._rt = setTimeout(() => { this._drawHistory(); this._drawStats(); }, 150); });
      this._ro.observe(this);
    }
    this._sig = null;
  }

  st(k) { const id = this._cfg.e[k]; return id ? this._hass.states[id] : undefined; }
  n(k) { return num(this.st(k)?.state); }
  u(k, fallback = "") { return this.st(k)?.attributes?.unit_of_measurement || fallback; }

  _isDay() {
    const sun = this._cfg.sun && this._hass.states[this._cfg.sun];
    return sun ? sun.state === "above_horizon" : true;
  }

  _windText() {
    const ms = toMetresPerSecond(this.n("wind"), this.u("wind", "m/s"));
    const b = beaufort(ms);
    const from = compassPoint(this.n("dir"), this.t.compass);
    return { name: b == null ? null : this.t.beaufort[b], from };
  }

  _renderNow() {
    if (!this.$) return;
    const h = this._hass, c = this._cfg, t = this.t, fmt = this.fmt;
    const w = c.weather ? h.states[c.weather] : null;
    const sun = c.sun ? h.states[c.sun] : null;
    const day = this._isDay();
    const cond = w?.state || null;
    const cTxt = cond ? t.cond[cond] || cond : "";
    const cIcon = cond === "sunny" && !day ? "mdi:weather-night" : cond === "partlycloudy" && !day ? "mdi:weather-night-partly-cloudy" : ICON[cond] || "mdi:thermometer";
    const temp = c.e.temp ? this.n("temp") : num(w?.attributes?.temperature);
    const tUnit = c.e.temp ? this.u("temp", "°C") : w?.attributes?.temperature_unit || "°C";
    const feels = this.n("feels");
    const upd = this.st("temp")?.last_updated ? new Date(this.st("temp").last_updated) : null;
    const rise = sun?.attributes?.next_rising ? new Date(sun.attributes.next_rising) : null;
    const set = sun?.attributes?.next_setting ? new Date(sun.attributes.next_setting) : null;
    const mm = this._todayMinMax;
    const wt = this._windText();
    const hero = this.$("hero");
    hero.style.setProperty("--hero-bg", heroBg(cond, day));
    const title = c.title == null ? w?.attributes?.friendly_name || "" : c.title;
    hero.innerHTML = `<div class="left">
        <div class="place">${title ? `<ha-icon icon="mdi:map-marker" style="--mdc-icon-size:16px"></ha-icon><span id="title"></span>` : ""}</div>
        <div class="temp">${fmt(temp)}<sup>${tUnit}</sup></div>
        <div class="cond">${cTxt}</div>
        <div class="sub">${feels != null ? `<span>${t.feels} ${fmt(feels)}°</span>` : ""}${mm ? `<span>${t.today} ${fmt(mm[0])}° / ${fmt(mm[1])}°</span>` : ""}${wt.name ? `<span>${wt.name}${wt.from ? ` ${t.from} ${wt.from}` : ""}${this.n("gust") != null ? `, ${t.gust.toLowerCase()} ${fmt(this.n("gust"))} ${this.u("gust", "m/s")}` : ""}</span>` : ""}</div>
      </div>
      <div class="right">
        <ha-icon class="big-icon" icon="${cIcon}"></ha-icon>
        <div class="sun">${rise ? `<span><ha-icon icon="mdi:weather-sunset-up"></ha-icon>${this._hm.format(rise)}</span>` : ""}${set ? `<span><ha-icon icon="mdi:weather-sunset-down"></ha-icon>${this._hm.format(set)}</span>` : ""}</div>
        <div class="updated">${upd ? `${t.measured} ${this._hm.format(upd)}` : ""}</div>
      </div>`;
    if (title) this.$("title").textContent = title;

    const tile = (icon, lbl, val, unit, note) => `<div class="tile"><div class="lbl"><ha-icon icon="${icon}"></ha-icon>${lbl}</div><div class="val">${val}${unit ? `<small>${unit}</small>` : ""}</div><div class="note">${note || "&nbsp;"}</div></div>`;
    let tiles = "";
    if (c.e.wind) {
      const wu = this.u("wind", "m/s"), dir = this.n("dir");
      const gust = this.n("gust"), gu = this.u("gust", wu);
      const gb = gust != null ? beaufort(toMetresPerSecond(gust, gu)) : null;
      const mg = this._todayMaxGust;
      const bits = [mg != null ? `${t.strongestToday} ${fmt(mg)} ${gu}` : null, wt.from ? `${t.from} ${wt.from} (${fmt(dir, 0)}°)` : null].filter(Boolean);
      tiles += `<div class="tile wind">${compassSvg(dir, fmt(this.n("wind")), wu, t.compass)}
        <div class="info"><div class="lbl"><ha-icon icon="mdi:weather-windy"></ha-icon>${t.wind}</div>
          <div class="val">${wt.name || "-"}</div>
          ${gust != null ? `<div class="gust">${t.gust} <b>${fmt(gust)}</b> ${gu}${gb != null ? ` · ${t.beaufort[gb].toLowerCase()}` : ""}</div>` : ""}
          <div class="note">${bits.join(" · ")}</div></div></div>`;
    }
    if (c.e.hum) tiles += tile("mdi:water-percent", t.humidity, fmt(this.n("hum"), 0), "%", c.e.dew ? `${t.dew} ${fmt(this.n("dew"))}°` : "");
    if (c.e.pres) {
      const pu = this.u("pres", "hPa"), tr = this._presTrend;
      const trTxt = tr == null ? "" : Math.abs(tr) < 0.5 ? t.steady : (tr > 0 ? t.rising : t.falling).replace("{v}", fmt(Math.abs(tr))).replace("{u}", pu);
      tiles += tile("mdi:gauge", t.pressure, fmt(this.n("pres"), 0), pu, trTxt);
    }
    if (c.e.rainDay || c.e.raining) {
      const raining = this.st("raining")?.state === "on", rd = this.n("rainDay"), rm = this.n("rainMonth"), ru = this.u("rainDay", "mm");
      const note = raining ? t.rainingNow : rm != null ? t.thisMonth.replace("{v}", fmt(rm)).replace("{u}", this.u("rainMonth", ru)) : t.dry;
      tiles += tile(raining ? "mdi:weather-pouring" : "mdi:water-outline", t.rainToday, rd == null ? "-" : fmt(rd), c.e.rainDay ? ru : "", note);
    }
    if (c.e.uv) {
      const uv = this.n("uv"), lux = this.n("lux");
      const lvl = uv == null ? "" : t.uvLevels[uv < 3 ? 0 : uv < 6 ? 1 : uv < 8 ? 2 : uv < 11 ? 3 : 4];
      const luxTxt = lux == null ? "" : lux >= 1000 ? `${fmt(lux / 1000)} klx` : `${fmt(lux, 0)} lx`;
      tiles += tile("mdi:sun-wireless-outline", t.uv, fmt(uv, 0), "", [lvl, luxTxt].filter(Boolean).join(" · "));
    }
    this.$("tiles").innerHTML = tiles;
    this._renderForecast();
  }

  _subForecast() {
    // Not every provider has both hourly and daily forecasts; a missing one stays empty.
    const sub = (type) => this._hass.connection.subscribeMessage(
      (m) => { this[`_fc_${type}`] = m.forecast; this._renderForecast(); },
      { type: "weather/subscribe_forecast", forecast_type: type, entity_id: this._cfg.weather },
    ).catch((err) => { console.info(`station-weather-card: no ${type} forecast`, err?.message || err); });
    this._fcUnsub = [sub("hourly"), sub("daily")];
  }

  _renderForecast() {
    if (!this.$ || !this._cfg.weather) return;
    const t = this.t, fmt = this.fmt;
    const w = this._hass.states[this._cfg.weather];
    const pu = w?.attributes?.precipitation_unit || "mm", tu = w?.attributes?.temperature_unit || "°C", wu = w?.attributes?.wind_speed_unit || "m/s";
    const sun = this._cfg.sun && this._hass.states[this._cfg.sun];
    const isDay = (d) => {
      // Daytime between the clock times of the next sunrise and sunset.
      const r = sun?.attributes?.next_rising && new Date(sun.attributes.next_rising), s = sun?.attributes?.next_setting && new Date(sun.attributes.next_setting);
      if (!r || !s) return true;
      const m = d.getHours() * 60 + d.getMinutes(), rm = r.getHours() * 60 + r.getMinutes(), sm = s.getHours() * 60 + s.getMinutes();
      return m >= rm && m < sm;
    };
    const icon = (c, d) => {
      const base = ICON[c] || "mdi:weather-cloudy";
      if (d) return base;
      return c === "sunny" || c === "clear-night" ? "mdi:weather-night" : c === "partlycloudy" ? "mdi:weather-night-partly-cloudy" : base;
    };
    const hf = this._fc_hourly;
    if (hf?.length) {
      this.$("hours").innerHTML = hf.slice(0, 25).map((f, i) => {
        const d = new Date(f.datetime), p = f.precipitation;
        return `<div class="hour ${i === 0 ? "now" : ""}"><div class="t">${i === 0 ? t.now : this._h.format(d)}</div>
          <ha-icon icon="${icon(f.condition, isDay(d))}"></ha-icon>
          <div class="v">${Math.round(f.temperature)}°</div>
          <div class="p">${p ? fmt(p) : ""}</div>
          <div class="w">${f.wind_bearing != null ? arrow(f.wind_bearing) : ""}${f.wind_speed != null ? Math.round(f.wind_speed) : ""}</div></div>`;
      }).join("");
    }
    const df = this._fc_daily;
    if (df?.length) {
      const days = df.slice(0, 8);
      const gLo = Math.min(...days.map((d) => d.templow ?? d.temperature)), gHi = Math.max(...days.map((d) => d.temperature));
      const pct = (v) => ((v - gLo) / Math.max(gHi - gLo, 1)) * 100;
      const col = (v) => tempColor(toCelsius(v, tu));
      this.$("days").innerHTML = days.map((f, i) => {
        const d = new Date(f.datetime), lo = f.templow ?? f.temperature, hi = f.temperature;
        return `<div class="day"><div class="dn">${i === 0 ? t.today : this._cap(this._wd.format(d))}</div>
          <ha-icon icon="${icon(f.condition, true)}"></ha-icon>
          <div class="rain">${f.precipitation ? `${fmt(f.precipitation)} ${pu}` : ""}</div>
          <div class="range"><i style="left:${pct(lo)}%;width:${Math.max(pct(hi) - pct(lo), 3)}%;background:linear-gradient(90deg, ${col(lo)}, ${col(hi)})"></i></div>
          <div class="lo">${Math.round(lo)}°</div><div>${Math.round(hi)}° ${f.wind_speed != null ? `<span class="ws">${Math.round(f.wind_speed)} ${wu}</span>` : ""}</div></div>`;
      }).join("");
    }
  }

  async _loadHistory() {
    const e = this._cfg.e, now = Date.now(), start = new Date(now - 24 * 3600e3).toISOString();
    const ids = [e.temp, e.dew, e.wind, e.gust, e.pres].filter(Boolean);
    try {
      const r = await this._hass.callWS({ type: "history/history_during_period", start_time: start, end_time: new Date(now).toISOString(), entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: false });
      const out = {};
      for (const [id, arr] of Object.entries(r)) out[id] = arr.map((x) => [(x.lu ?? x.lc) * 1000, num(x.s)]).filter((p) => p[1] != null);
      this._hist = out;
      this._histT = [now - 24 * 3600e3, now];
      const tp = out[e.temp] || [];
      const mid = new Date(); mid.setHours(0, 0, 0, 0);
      const today = tp.filter((p) => p[0] >= mid.getTime()).map((p) => p[1]);
      this._todayMinMax = today.length ? [Math.min(...today), Math.max(...today)] : null;
      const gp = (out[e.gust] || []).filter((p) => p[0] >= mid.getTime()).map((p) => p[1]);
      this._todayMaxGust = gp.length ? Math.max(...gp) : null;
      const pp = out[e.pres] || [];
      if (pp.length > 1) {
        const ref = pp.filter((p) => p[0] <= now - 3 * 3600e3).pop() || pp[0];
        this._presTrend = pp[pp.length - 1][1] - ref[1];
      }
      this._sig = null; this._renderNow();
      this._drawHistory();
    } catch (err) { console.warn("station-weather-card history", err); }
  }

  _hoursFmt() {
    return {
      ticks: (t0, t1) => { const out = [], d = new Date(t0); d.setMinutes(0, 0, 0); while (d.getHours() % 6) d.setHours(d.getHours() + 1); for (; d.getTime() <= t1; d.setHours(d.getHours() + 6)) out.push(d.getTime()); return out; },
      label: (d) => this._h.format(d),
      tip: (d) => `${this._wd.format(d)} ${this._hm.format(d)}`,
    };
  }

  _daysFmt(span) {
    return {
      ticks: (t0, t1) => {
        const out = [], d = new Date(t0); d.setHours(0, 0, 0, 0);
        const every = span <= 8 ? 1 : span <= 31 ? 7 : 0;
        if (every) { for (; d.getTime() <= t1; d.setDate(d.getDate() + every)) if (d.getTime() >= t0) out.push(d.getTime()); }
        else { d.setDate(1); for (; d.getTime() <= t1; d.setMonth(d.getMonth() + 1)) if (d.getTime() >= t0) out.push(d.getTime()); }
        return out;
      },
      label: (d) => (span > 31 ? this._mon.format(d) : this._dm.format(d)),
      tip: (d) => `${this._wd.format(d)} ${this._dm.format(d)}${span > 31 ? ` ${d.getFullYear()}` : ""}`,
    };
  }

  _drawHistory() {
    if (!this._hist || !this.$) return;
    const [t0, t1] = this._histT, H = this._hist, e = this._cfg.e, t = this.t, fmt = this.fmt, noData = t.noData;
    const b = (id, agg) => bucket(H[id], t0, t1, agg);
    const s1 = "var(--s1)", s2 = "var(--s2)", tf = this._hoursFmt();
    this.$("lg-t").innerHTML = `<span><i style="background:${s2}"></i>${t.temperature}</span>${e.dew ? `<span><i style="background:${s1}"></i>${t.dew}</span>` : ""}`;
    renderChart(this.$("c-temp"), { t0, t1, fmt, noData, unit: this.u("temp", "°C"), tickFmt: tf, series: [
      ...(e.dew ? [{ key: "dew", name: t.dew, color: s1, pts: b(e.dew) }] : []),
      { key: "temp", name: t.temperature, color: s2, pts: b(e.temp), area: true },
    ] });
    if (e.wind) {
      this.$("lg-w").innerHTML = `<span><i style="background:${s1}"></i>${t.wind}</span>${e.gust ? `<span><i style="background:${s2}"></i>${t.gusts}</span>` : ""}`;
      renderChart(this.$("c-wind"), { t0, t1, fmt, noData, unit: this.u("wind", "m/s"), yZero: true, tickFmt: tf, series: [
        { key: "wind", name: t.wind, color: s1, pts: b(e.wind), area: true },
        ...(e.gust ? [{ key: "gust", name: t.gusts, color: s2, pts: b(e.gust, "max") }] : []),
      ] });
    }
    if (e.pres) {
      this.$("lg-p").innerHTML = `<span><i style="background:var(--s3)"></i>${t.pressure}</span>`;
      renderChart(this.$("c-pres"), { t0, t1, fmt, noData, unit: this.u("pres", "hPa"), tickFmt: tf, series: [
        { key: "pres", name: t.pressure, color: "var(--s3)", pts: b(e.pres), area: true },
      ] });
    }
  }

  async _loadStats() {
    const e = this._cfg.e, days = this._range, now = new Date();
    const start = new Date(now); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - days + 1);
    this.$("seg").querySelectorAll("button").forEach((btn) => btn.classList.toggle("on", +btn.dataset.d === days));
    const period = days > 60 ? "week" : "day";
    try {
      const ids = [e.temp, e.wind, e.gust, e.rainDay].filter(Boolean);
      const r = await this._hass.callWS({ type: "recorder/statistics_during_period", start_time: start.toISOString(), end_time: now.toISOString(), statistic_ids: ids, period, types: ["mean", "min", "max", "change"], units: {} });
      this._stats = { r, t0: start.getTime(), t1: now.getTime(), period };
      this._drawStats();
    } catch (err) { console.warn("station-weather-card statistics", err); }
  }

  _drawStats() {
    if (!this._stats || !this.$) return;
    const { r, t0, t1, period } = this._stats, e = this._cfg.e, t = this.t, fmt = this.fmt, noData = t.noData;
    const half = period === "week" ? 3.5 * 86400e3 : 43200e3;
    const tf = this._daysFmt(this._range);
    const g = (id) => (id ? r[id] || [] : []).map((x) => ({ ...x, t: x.start + half }));
    const temp = g(e.temp);
    this.$("lg-ht").innerHTML = `<span><i class="band" style="background:var(--s2)"></i>${t.minMax}</span><span><i style="background:var(--s2)"></i>${t.mean}</span>`;
    renderChart(this.$("h-temp"), { t0, t1, fmt, noData, unit: this.u("temp", "°C"), tickFmt: tf, series: [
      { key: "tb", name: t.minMax, type: "band", color: "var(--s2)", pts: temp.map((x) => [x.t, x.min, x.max]) },
      { key: "tm", name: t.mean, color: "var(--s2)", pts: temp.map((x) => [x.t, x.mean]) },
    ] });
    if (e.wind) {
      const wind = g(e.wind), gust = g(e.gust);
      this.$("lg-hw").innerHTML = `<span><i style="background:var(--s1)"></i>${t.meanWind}</span>${e.gust ? `<span><i style="background:var(--s2)"></i>${t.maxGust}</span>` : ""}`;
      renderChart(this.$("h-wind"), { t0, t1, fmt, noData, unit: this.u("wind", "m/s"), yZero: true, tickFmt: tf, series: [
        { key: "wm", name: t.meanWind, color: "var(--s1)", pts: wind.map((x) => [x.t, x.mean]), area: true },
        ...(e.gust ? [{ key: "gm", name: t.maxGust, color: "var(--s2)", pts: gust.map((x) => [x.t, x.max]) }] : []),
      ] });
    }
    if (e.rainDay) {
      const rain = g(e.rainDay);
      this.$("lg-hr").innerHTML = `<span><i style="background:var(--s1);height:10px"></i>${period === "week" ? t.rainPerWeek : t.rainPerDay}</span>`;
      renderChart(this.$("h-rain"), { t0, t1, fmt, noData, unit: this.u("rainDay", "mm"), yZero: true, yMin: 0, tickFmt: tf, series: [
        { key: "rn", name: t.rain, type: "bar", slotMs: period === "week" ? 7 * 86400e3 : 86400e3, color: "var(--s1)", pts: rain.map((x) => [x.t, Math.max(x.change ?? 0, 0)]) },
      ] });
    }
  }
}

if (typeof customElements !== "undefined" && !customElements.get("station-weather-card")) {
  customElements.define("station-weather-card", StationWeatherCard);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: "station-weather-card",
    name: "Station weather",
    description: "A weather dashboard: your own station next to the forecast, with history.",
    preview: false,
  });
}
