import Decimal from 'decimal.js';

const MIN_LON = 67.8;
const MAX_LON = 97.6;
const MIN_LAT = 6.5;
const MAX_LAT = 37.3;
const LON_COS = 0.927;
const SVG_WIDTH = 560;
const SVG_HEIGHT = 620;
const PADDING = 24;

const SCALE = Math.min(
  (SVG_WIDTH - PADDING * 2) / ((MAX_LON - MIN_LON) * LON_COS),
  (SVG_HEIGHT - PADDING * 2) / (MAX_LAT - MIN_LAT)
);

export const INDIA_MAP_VIEWBOX = `0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`;

export function projectIndia(lat, lon) {
  const x = PADDING + (lon - MIN_LON) * LON_COS * SCALE;
  const y = PADDING + (MAX_LAT - lat) * SCALE;
  return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
}

/**
 * Calibrated geographic boundary polygon ([lat, lon]) tracing mainland India.
 * Both boundary and city markers pass through projectIndia() so pins align identically.
 */
const INDIA_MAINLAND_COORDS = [
  [37.1, 76.8],
  [35.5, 78.0],
  [34.3, 79.0],
  [32.7, 78.6],
  [31.1, 79.0],
  [29.9, 80.2],
  [28.8, 80.1],
  [27.5, 83.0],
  [26.8, 85.8],
  [26.5, 88.2],
  [27.9, 88.6],
  [27.1, 88.9],
  [26.8, 89.8],
  [26.9, 91.6],
  [27.5, 92.6],
  [29.1, 95.8],
  [28.1, 97.4],
  [27.1, 96.1],
  [26.1, 95.1],
  [24.7, 94.6],
  [23.8, 93.3],
  [22.0, 92.9],
  [23.2, 92.3],
  [24.0, 91.3],
  [24.9, 92.2],
  [25.2, 90.0],
  [26.1, 89.8],
  [25.5, 88.9],
  [24.4, 88.4],
  [22.8, 88.9],
  [21.6, 88.3],
  [21.5, 87.1],
  [20.3, 86.7],
  [19.3, 85.0],
  [17.7, 83.3],
  [16.3, 81.2],
  [14.5, 80.2],
  [13.1, 80.3],
  [11.9, 79.8],
  [10.3, 79.9],
  [9.3, 79.3],
  [8.08, 77.55],
  [9.9, 76.25],
  [11.8, 75.4],
  [12.9, 74.8],
  [15.5, 73.78],
  [17.0, 73.3],
  [19.05, 72.82],
  [21.1, 72.65],
  [22.2, 72.3],
  [21.5, 71.9],
  [20.7, 70.9],
  [22.4, 68.9],
  [22.9, 70.1],
  [23.7, 68.2],
  [24.4, 70.9],
  [25.7, 70.3],
  [27.0, 69.6],
  [28.5, 72.5],
  [30.0, 73.9],
  [31.6, 74.6],
  [32.8, 74.7],
  [34.1, 73.9],
  [35.2, 74.4],
  [36.5, 74.9],
];

export const INDIA_MAINLAND_PATH =
  INDIA_MAINLAND_COORDS.map(([lat, lon], idx) => {
    const { x, y } = projectIndia(lat, lon);
    return `${idx === 0 ? 'M' : 'L'}${x} ${y}`;
  }).join(' ') + ' Z';

export const INDIA_ISLAND_CLUSTERS = [
  {
    name: 'Lakshadweep',
    points: [
      [11.2, 72.8],
      [10.5, 72.6],
      [8.3, 73.0],
    ].map(([lat, lon]) => projectIndia(lat, lon)),
  },
  {
    name: 'Andaman & Nicobar',
    points: [
      [13.3, 92.9],
      [12.4, 92.8],
      [11.6, 92.7],
      [10.7, 92.5],
      [9.1, 92.8],
      [7.0, 93.8],
    ].map(([lat, lon]) => projectIndia(lat, lon)),
  },
];

export const INDIA_CITIES = [
  { id: 'mumbai', name: 'Mumbai', state: 'Maharashtra', lat: 19.08, lon: 72.88, aliases: ['bombay', 'navi mumbai'] },
  { id: 'new-delhi', name: 'New Delhi', state: 'Delhi NCR', lat: 28.61, lon: 77.21, aliases: ['delhi'] },
  { id: 'gurugram', name: 'Gurugram', state: 'Haryana', lat: 28.46, lon: 77.03, aliases: ['gurgaon'] },
  { id: 'noida', name: 'Noida', state: 'Uttar Pradesh', lat: 28.54, lon: 77.39, aliases: [] },
  { id: 'bengaluru', name: 'Bengaluru', state: 'Karnataka', lat: 12.97, lon: 77.59, aliases: ['bangalore'] },
  { id: 'ahmedabad', name: 'Ahmedabad', state: 'Gujarat', lat: 23.02, lon: 72.57, aliases: [] },
  { id: 'surat', name: 'Surat', state: 'Gujarat', lat: 21.17, lon: 72.83, aliases: [] },
  { id: 'vadodara', name: 'Vadodara', state: 'Gujarat', lat: 22.31, lon: 73.18, aliases: ['baroda'] },
  { id: 'pune', name: 'Pune', state: 'Maharashtra', lat: 18.52, lon: 73.86, aliases: [] },
  { id: 'hyderabad', name: 'Hyderabad', state: 'Telangana', lat: 17.39, lon: 78.49, aliases: [] },
  { id: 'chennai', name: 'Chennai', state: 'Tamil Nadu', lat: 13.08, lon: 80.27, aliases: ['madras'] },
  { id: 'kolkata', name: 'Kolkata', state: 'West Bengal', lat: 22.57, lon: 88.36, aliases: ['calcutta'] },
  { id: 'jaipur', name: 'Jaipur', state: 'Rajasthan', lat: 26.91, lon: 75.79, aliases: [] },
  { id: 'udaipur', name: 'Udaipur', state: 'Rajasthan', lat: 24.58, lon: 73.71, aliases: [] },
  { id: 'kochi', name: 'Kochi', state: 'Kerala', lat: 9.93, lon: 76.27, aliases: ['cochin'] },
  { id: 'goa', name: 'Goa', state: 'Goa', lat: 15.49, lon: 73.82, aliases: ['panaji', 'vagator'] },
  { id: 'chandigarh', name: 'Chandigarh', state: 'Chandigarh', lat: 30.73, lon: 76.78, aliases: [] },
  { id: 'indore', name: 'Indore', state: 'Madhya Pradesh', lat: 22.72, lon: 75.86, aliases: [] },
  { id: 'lucknow', name: 'Lucknow', state: 'Uttar Pradesh', lat: 26.85, lon: 80.95, aliases: [] },
  { id: 'nagpur', name: 'Nagpur', state: 'Maharashtra', lat: 21.15, lon: 79.09, aliases: [] },
  { id: 'bhopal', name: 'Bhopal', state: 'Madhya Pradesh', lat: 23.26, lon: 77.41, aliases: [] },
  { id: 'bhubaneswar', name: 'Bhubaneswar', state: 'Odisha', lat: 20.30, lon: 85.82, aliases: [] },
  { id: 'guwahati', name: 'Guwahati', state: 'Assam', lat: 26.14, lon: 91.74, aliases: [] },
  { id: 'patna', name: 'Patna', state: 'Bihar', lat: 25.59, lon: 85.14, aliases: [] },
  { id: 'visakhapatnam', name: 'Visakhapatnam', state: 'Andhra Pradesh', lat: 17.69, lon: 83.22, aliases: ['vizag'] },
  { id: 'srinagar', name: 'Srinagar', state: 'Jammu & Kashmir', lat: 34.08, lon: 74.80, aliases: [] },
].map((city) => ({
  ...city,
  ...projectIndia(city.lat, city.lon),
}));

export function matchIndianCity(venue = '') {
  const normalized = String(venue || '').toLowerCase();
  if (!normalized) return null;

  for (const city of INDIA_CITIES) {
    if (normalized.includes(city.name.toLowerCase())) {
      return city;
    }
    if (city.aliases.some((alias) => normalized.includes(alias))) {
      return city;
    }
  }
  return null;
}

export function aggregateRevenueByCity(revenueEvents = []) {
  const byCityId = new Map();
  let totalPlatformRevenue = new Decimal('0');

  for (const city of INDIA_CITIES) {
    byCityId.set(city.id, {
      ...city,
      revenueDecimal: new Decimal('0'),
      ticketsSold: 0,
      confirmedBookingsCount: 0,
      totalSeats: 0,
      availableSeats: 0,
      events: [],
    });
  }

  for (const ev of revenueEvents) {
    const revDec = new Decimal(ev.revenue || '0');
    totalPlatformRevenue = totalPlatformRevenue.add(revDec);

    const matched = matchIndianCity(ev.venue);
    if (!matched) continue;

    const entry = byCityId.get(matched.id);
    entry.revenueDecimal = entry.revenueDecimal.add(revDec);
    entry.ticketsSold += Number(ev.ticketsSold || 0);
    entry.confirmedBookingsCount += Number(ev.confirmedBookingsCount || 0);
    entry.totalSeats += Number(ev.totalSeats || 0);
    entry.availableSeats += Number(ev.availableSeats || 0);
    entry.events.push({
      ...ev,
      revenueNumber: revDec.toNumber(),
      revenueFixed: revDec.toFixed(2),
    });
  }

  const cities = Array.from(byCityId.values()).map((entry) => {
    const bookedSeats = Math.max(0, entry.totalSeats - entry.availableSeats);
    const occupancyPct =
      entry.totalSeats > 0 ? Math.round((bookedSeats / entry.totalSeats) * 100) : 0;
    const sharePct = totalPlatformRevenue.gt(0)
      ? Number(entry.revenueDecimal.div(totalPlatformRevenue).mul(100).toFixed(1))
      : 0;

    return {
      id: entry.id,
      name: entry.name,
      state: entry.state,
      lat: entry.lat,
      lon: entry.lon,
      x: entry.x,
      y: entry.y,
      revenue: entry.revenueDecimal.toNumber(),
      revenueFixed: entry.revenueDecimal.toFixed(2),
      ticketsSold: entry.ticketsSold,
      confirmedBookingsCount: entry.confirmedBookingsCount,
      eventsCount: entry.events.length,
      occupancyPct,
      sharePct,
      events: entry.events.sort((a, b) => b.revenueNumber - a.revenueNumber),
    };
  });

  const activeCities = cities
    .filter((c) => c.eventsCount > 0)
    .sort((a, b) => b.revenue - a.revenue || b.ticketsSold - a.ticketsSold);

  return {
    cities,
    activeCities,
    totalRevenue: totalPlatformRevenue.toFixed(2),
  };
}
