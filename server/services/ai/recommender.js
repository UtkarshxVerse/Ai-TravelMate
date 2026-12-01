/** Recommendation Engine - weighted scoring with explanations */
function scoreDestination(dest, prefs = {}) {
  const { budgetPerDay = 5000, interests = [], month = new Date().getMonth() + 1 } = prefs;
  let score = 0; const reasons = [];
  const budgetFit = dest.avgDailyCost <= budgetPerDay ? 1 - Math.abs(budgetPerDay - dest.avgDailyCost) / (budgetPerDay * 2) : Math.max(0, 1 - (dest.avgDailyCost - budgetPerDay) / budgetPerDay);
  score += Math.max(0, budgetFit) * 25; if (budgetFit > 0.7) reasons.push('Fits your budget');
  const tagSet = new Set((dest.tags || []).map(t => t.toLowerCase()));
  const matched = interests.filter(i => tagSet.has(i.toLowerCase()));
  const interestScore = interests.length ? matched.length / interests.length : 0.5;
  score += interestScore * 30; if (matched.length) reasons.push(`Matches interests: ${matched.join(', ')}`);
  score += (dest.rating || 0) / 5 * 20; if (dest.rating >= 4.5) reasons.push(`Highly rated (${dest.rating})`);
  score += (dest.popularity || 50) / 100 * 15; if (dest.popularity > 80) reasons.push('Trending and popular');
  const seasonFit = dest.bestMonths && dest.bestMonths.includes(month) ? 1 : 0.5;
  score += seasonFit * 10; if (seasonFit === 1) reasons.push('Great season to visit now');
  return { destination: dest, score: Math.round(score * 10) / 10, reasons };
}
function recommend(destinations, prefs = {}, limit = 10) {
  return destinations.map(d => scoreDestination(d, prefs)).sort((a, b) => b.score - a.score).slice(0, limit);
}
function recommendHotels(hotels, prefs = {}) {
  const { budgetPerNight = 4000 } = prefs;
  return hotels.map(h => {
    let s = (h.rating || 0) / 5 * 50 + (h.pricePerNight <= budgetPerNight ? 30 : Math.max(0, 30 - (h.pricePerNight - budgetPerNight) / 100)) + (h.amenities ? h.amenities.length : 0) * 2;
    return { hotel: h, score: Math.round(s), reasons: [h.pricePerNight <= budgetPerNight ? 'Within nightly budget' : 'Premium pick', `${h.rating} rated`] };
  }).sort((a, b) => b.score - a.score);
}
module.exports = { scoreDestination, recommend, recommendHotels };
