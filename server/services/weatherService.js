/**
 * Weather service — COORDINATE-BASED.
 * It only needs { name, country, coordinates:{lat,lng} } (or {lat,lng}),
 * so it works unchanged for seeded destinations AND for any worldwide place
 * resolved by services/placesService.js (Kyoto, Reykjavik, Cape Town, ...).
 * This is a deterministic mock; in production call Open-Meteo's free forecast API
 * (https://api.open-meteo.com/v1/forecast?latitude=<lat>&longitude=<lng>&daily=...)
 * with the same coordinates — no API key needed.
 */
const CONDITIONS = ['Sunny', 'Partly Cloudy', 'Sunny', 'Clear', 'Rain', 'Sunny', 'Cloudy'];
function coordsOf(dest = {}) {
  if (dest.coordinates && dest.coordinates.lat != null) return dest.coordinates;
  if (dest.lat != null) return { lat: dest.lat, lng: dest.lng != null ? dest.lng : dest.lon };
  return { lat: 20, lng: 0 };
}
function getForecast(dest, days = 5, startDate) {
  const { lat } = coordsOf(dest || {});
  const name = (dest && dest.name) || 'X';
  const seed = name.charCodeAt(0) + Math.round(Math.abs(lat));
  return Array.from({ length: days }, (_, i) => {
    const c = CONDITIONS[(seed + i * 2) % CONDITIONS.length];
    // Rough latitude-aware base temperature instead of a per-country guess,
    // so southern-hemisphere / arctic worldwide places get plausible values.
    const base = Math.max(-5, Math.round(30 - Math.abs(lat) * 0.55));
    return {
      day: i + 1,
      date: startDate ? new Date(new Date(startDate).getTime() + i * 86400000) : new Date(Date.now() + i * 86400000),
      condition: c, tempC: base + ((seed + i) % 6) - 2, humidity: 50 + ((seed + i) % 30), windKph: 8 + ((seed + i) % 12),
      coordinates: coordsOf(dest || {}),
      advice: c === 'Rain' ? 'Carry umbrella; prefer indoor activities' : c === 'Sunny' ? 'Perfect for outdoor sightseeing' : 'Pleasant for mixed plans'
    };
  });
}
function weatherAwareTips(forecast) {
  return forecast.filter(f => ['Rain', 'Storm'].includes(f.condition)).map(f => ({ day: f.day, message: `Day ${f.day}: ${f.condition} expected - indoor alternatives scheduled` }));
}
module.exports = { getForecast, weatherAwareTips, coordsOf };
