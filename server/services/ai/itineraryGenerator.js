/**
 * LLM Itinerary Generation
 * - If OPENAI_API_KEY present: calls OpenAI Chat Completions with structured prompt.
 * - Else: deterministic fallback using curated or nearby named places, budget, and weather-aware swapping.
 */
const { breakdown } = require('../../utils/budget');
const { getForecast } = require('../weatherService');
const { getDestinationPlaces } = require('../nearbyPlacesService');
const { getCuratedDestinationPlaces } = require('../../data/destinationPlaces');

function buildItineraryPrompt({ destination, days, budget, travelers, interests, pace, startDate, places }) {
  // Mirrors the live preview's generation style so locally generated plans
  // read like the preview's: 4 named-place activities a day in fixed slots,
  // per-person INR costs, bespoke descriptions, one indoor option per day.
  const placeNotes = places ? [
    `Destination-specific place guide for ${destination.name}:`,
    `Landmarks and attractions: ${(places.sights || []).map(place => place.name).join('; ') || 'No verified landmark list available; use well-known places specific to this destination.'}`,
    `Rain-friendly museums and indoor venues: ${(places.indoor || []).map(place => place.name).join('; ') || 'Choose a real local museum, gallery, covered market, or named cafe.'}`,
    `Restaurants and food stops: ${(places.food || []).map(place => place.name).join('; ') || 'Choose real named local restaurants, cafes, or food markets.'}`
  ].join('\n') : '';
  return [
    { role: 'system', content: 'You are AI TravelMate, an expert travel planner. Return ONLY valid JSON.' },
    { role: 'user', content: `Create a ${days}-day itinerary for ${destination.name}, ${destination.country}. Budget INR ${budget} TOTAL for ${travelers} travelers — keep the whole plan's costs comfortably within this budget. Interests: ${(interests || []).join(', ') || 'general'}. Pace: ${pace}. Start: ${startDate || 'flexible'}.
${placeNotes}
Rules (follow exactly):
- EXACTLY 4 activities per day, in these slots: Morning (09:00), Lunch (13:00), Afternoon (15:30), Evening (19:00). The Lunch slot is always a food activity at a REAL named restaurant/café.
- Every activity names a REAL, specific place in or near ${destination.name}; use the destination-specific place guide above for landmarks and food whenever provided. Never reuse the same generic activities across different destinations and do not invent restaurants.
- Include at least two different landmark/attraction visits and one named local food stop each day when the guide has enough entries. Rotate the choices across days instead of repeating the same places.
- "cost" is the PER-PERSON cost in INR (0 for free sights/walks). Each day's estimatedCost is the sum of that day's 4 activity costs.
- Each description is bespoke to that place with useful concrete detail. Do not claim current opening hours or availability; tell the traveler to verify them when relevant. No boilerplate, no repeated phrasing between activities.
- Weather-aware: include ONE rainy-day-friendly indoor option every day (museum, gallery, covered market, café, spa) so the day still works in bad weather.
- Types: use only sightseeing, food, culture, adventure, relaxation, shopping, transport, stay, indoor, outdoor.
Schema: {"summary":string,"days":[{"day":1,"title":string,"activities":[{"time":"09:00","title":string,"description":string,"type":"sightseeing","cost":number,"duration":"2h"}],"estimatedCost":number}],"tips":[string]}` }
  ];
}

async function generateWithOpenAI(ctx) {
  const messages = buildItineraryPrompt(ctx);
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({ model: process.env.OPENAI_MODEL || 'gpt-4o-mini', messages, temperature: 0.7, response_format: { type: 'json_object' } })
  });
  if (!res.ok) throw new Error(`OpenAI ${res.status}`);
  const data = await res.json();
  return JSON.parse(data.choices[0].message.content);
}

function fallbackGenerate({ destination, days = 3, budget = 50000, travelers = 2, interests = [], pace = 'moderate', startDate, places }) {
  const forecast = getForecast(destination, days, startDate);
  const bb = breakdown(budget, days);
  const guide = places || getCuratedDestinationPlaces(destination) || {};
  const nameOf = item => typeof item === 'string' ? item : item.name;
  const descriptionOf = item => typeof item === 'string' ? '' : item.detail || '';
  const isGeneric = value => /^(explore .+ highlights|local food tour|.+ sightseeing tour|walking tour of .+|day trip from .+|nature walk|sunset viewpoint|viewpoint \/ sunset spot|local market walk|local museum|spa and wellness|cooking class|cafe hopping|local special thali|local specialties|street food favourites|street food|seafood \/ regional curry)$/i.test(value);
  const sights = (guide.sights || []).filter(item => item && nameOf(item) && !isGeneric(nameOf(item)));
  const indoor = (guide.indoor || []).filter(item => item && nameOf(item) && !isGeneric(nameOf(item)));
  const foods = (guide.food || []).filter(item => item && nameOf(item) && !isGeneric(nameOf(item)));
  const legacySights = [...(destination.highlights || []), ...(destination.outdoorActivities || [])]
    .filter(name => typeof name === 'string' && !isGeneric(name))
    .map(name => ({ name }));
  const sightPool = sights.length ? sights : legacySights.length ? legacySights : [{ name: `${destination.name} city centre`, detail: `Explore the central neighbourhoods of ${destination.name}.` }];
  const foodPool = foods.length ? foods : (destination.cuisine || []).filter(name => typeof name === 'string' && !isGeneric(name)).map(name => ({ name }));
  const indoorPool = indoor.length ? indoor : foodPool.length ? foodPool : sightPool;
  const slots = pace === 'relaxed'
    ? ['09:00', '13:00', '16:00']
    : pace === 'packed'
      ? ['08:30', '12:00', '15:00', '18:00', '20:00']
      : ['09:00', '13:00', '15:30', '19:00'];
  const perPersonDailyBudget = Math.max(0, Number(budget) / Math.max(1, days * travelers));
  const activityBudget = Math.floor(perPersonDailyBudget * 0.4);
  const outDays = [];
  for (let d = 0; d < days; d++) {
    const w = forecast[d % forecast.length];
    const isBad = ['Rain', 'Storm', 'Snow', 'Thunderstorm'].includes(w.condition);
    const acts = [];
    let sightIndex = d * 2;
    for (let i = 0; i < slots.length; i++) {
      const isLunch = i === 1;
      const isEveningFood = i === slots.length - 1 && slots.length > 3 && foodPool.length > 1;
      const item = isLunch || isEveningFood
        ? foodPool.length ? foodPool[(d + (isEveningFood ? 1 : 0)) % foodPool.length] : { name: `Local food in ${destination.name}` }
        : isBad && indoorPool.length ? indoorPool[(d + i) % indoorPool.length] : sightPool[sightIndex++ % sightPool.length];
      const title = isLunch ? `Lunch at ${nameOf(item)}` : isEveningFood ? `Dinner at ${nameOf(item)}` : isBad && indoorPool.length ? `Rain-friendly visit: ${nameOf(item)}` : nameOf(item);
      const placeDetail = descriptionOf(item);
      const detail = isLunch || isEveningFood
        ? `${placeDetail ? `${placeDetail} ` : ''}Try a local speciality and check the venue's current hours before setting out.`
        : `${placeDetail ? `${placeDetail} ` : ''}Allow time to explore, and check entry details before your visit.`;
      acts.push({
        time: slots[i], title,
        description: isBad && !isLunch && !isEveningFood ? `${detail} Indoor-friendly plan for the ${w.condition.toLowerCase()} forecast.` : detail,
        type: isLunch || isEveningFood ? 'food' : isBad ? 'indoor' : 'sightseeing',
        cost: Math.floor(activityBudget / slots.length), duration: isLunch || isEveningFood ? '1-1.5h' : '1.5-2h',
        coordinates: item.coordinates || destination.coordinates, weatherDependent: !isBad && !isLunch && !isEveningFood
      });
    }
    const estimatedCost = acts.reduce((sum, activity) => sum + activity.cost, 0);
    outDays.push({
      day: d + 1,
      date: startDate ? new Date(new Date(startDate).getTime() + d * 86400000) : undefined,
      title: `${destination.name}: ${nameOf(sightPool[(d * 2) % sightPool.length])}${d === days - 1 ? ' and departure' : ''}`,
      weather: { condition: w.condition, tempC: w.tempC, note: isBad ? `Weather-aware swap: outdoor plans moved indoors due to ${w.condition}.` : 'Great weather for outdoor plans.' },
      activities: acts, estimatedCost
    });
  }
  return {
    summary: `${days}-day ${pace} trip to ${destination.name} for ${travelers} traveler(s) within INR ${budget}.`,
    days: outDays,
    tips: [`Best months: ${(destination.bestMonths || []).join(', ') || 'year-round'}`, `Per-person daily activity estimate: INR ${Math.floor(activityBudget)}`, 'Check current opening hours, entry rules and restaurant availability before you go.'],
    budgetBreakdown: bb, generatedBy: 'fallback'
  };
}

async function generateItinerary(ctx) {
  const enrichedContext = { ...ctx, places: ctx.places || await getDestinationPlaces(ctx.destination) };
  if (process.env.OPENAI_API_KEY) {
    try {
      const parsed = await generateWithOpenAI(enrichedContext);
      validateItineraryPlaces(parsed, enrichedContext);
      return { ...parsed, budgetBreakdown: breakdown(ctx.budget || 50000, ctx.days || (parsed.days ? parsed.days.length : 3)), generatedBy: 'openai' };
    } catch (e) { console.warn('OpenAI failed, using fallback:', e.message); }
  }
  return fallbackGenerate(enrichedContext);
}

function validateItineraryPlaces(result, { days, places }) {
  const expectedDays = Number(days) || 3;
  if (!Array.isArray(result?.days) || result.days.length !== expectedDays) {
    throw new Error('The itinerary did not include the requested number of days');
  }
  const normalized = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  for (const day of result.days) {
    if (!Array.isArray(day.activities) || day.activities.length !== 4) {
      throw new Error(`Day ${day.day} did not contain exactly four activities`);
    }
    const titles = day.activities.map(activity => normalized(activity.title));
    const namedSights = (places?.sights || []).filter(place => titles.some(title => title.includes(normalized(place.name))));
    const hasNamedFood = (places?.food || []).some(place => titles.some(title => title.includes(normalized(place.name))));
    if (namedSights.length < 2 || !hasNamedFood) {
      throw new Error(`Day ${day.day} did not use two destination-specific attractions and a food venue`);
    }
  }
}
module.exports = { generateItinerary, buildItineraryPrompt, fallbackGenerate };
