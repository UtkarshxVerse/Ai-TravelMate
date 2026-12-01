const test = require('node:test');
const assert = require('node:assert/strict');
const { fallbackGenerate, buildItineraryPrompt } = require('../services/ai/itineraryGenerator');
const { getCuratedDestinationPlaces } = require('../data/destinationPlaces');
const { normalizeNearbyPlaces } = require('../services/nearbyPlacesService');

function makeDestination(name, country) {
  return {
    name,
    country,
    coordinates: { lat: 0, lng: 0 },
    bestMonths: [],
    highlights: [`Explore ${name} highlights`, 'Local food tour', `Sunset in ${name}`],
    outdoorActivities: [`${name} sightseeing tour`, 'Nature walk', 'Sunset viewpoint', 'Local market walk'],
    indoorActivities: ['Local museum', 'Spa and wellness', 'Cooking class', 'Cafe hopping'],
    cuisine: ['Local special thali', 'Street food favourites', 'Seafood / regional curry']
  };
}

test('fallback itinerary uses destination-specific sights and restaurant names', () => {
  const goa = fallbackGenerate({
    destination: makeDestination('Goa', 'India'),
    days: 2,
    budget: 50000,
    travelers: 2
  });
  const tokyo = fallbackGenerate({
    destination: makeDestination('Tokyo', 'Japan'),
    days: 2,
    budget: 50000,
    travelers: 2
  });
  const goaTitles = goa.days.flatMap(day => day.activities.map(activity => activity.title));
  const tokyoTitles = tokyo.days.flatMap(day => day.activities.map(activity => activity.title));

  assert.ok(goaTitles.some(title => title.includes('Fort Aguada')));
  assert.ok(goaTitles.some(title => title.includes('Vinayak Family Restaurant')));
  assert.ok(tokyoTitles.some(title => title.includes('Sensō-ji Temple')));
  assert.ok(tokyoTitles.some(title => title.includes('Ichiran Shibuya')));
  assert.notDeepEqual(goaTitles, tokyoTitles);
  assert.ok(goa.days.every(day => day.activities.length === 4));
});

test('prompt includes verified local attractions and food stops', () => {
  const destination = makeDestination('Jaipur', 'India');
  const prompt = buildItineraryPrompt({
    destination,
    days: 2,
    budget: 20000,
    travelers: 1,
    pace: 'moderate',
    places: getCuratedDestinationPlaces(destination)
  });
  assert.match(prompt[1].content, /Amber Fort/);
  assert.match(prompt[1].content, /Rawat Mishthan Bhandar/);
});

test('curated Paris places are not applied to Paris, Texas', () => {
  assert.equal(getCuratedDestinationPlaces(makeDestination('Paris', 'United States')), null);
});

test('featured and common worldwide destinations have named sight, indoor, and food data', () => {
  const destinations = [
    ['Goa', 'India'], ['Manali', 'India'], ['Jaipur', 'India'], ['Kerala', 'India'],
    ['Munnar', 'India'], ['Varanasi', 'India'], ['Rishikesh', 'India'], ['Udaipur', 'India'],
    ['Bali', 'Indonesia'], ['Dubai', 'United Arab Emirates'], ['Paris', 'France'],
    ['Tokyo', 'Japan'], ['Maldives', 'Maldives'], ['Singapore', 'Singapore'],
    ['Bangkok', 'Thailand'], ['Switzerland', 'Switzerland'], ['Kyoto', 'Japan'],
    ['Rome', 'Italy'], ['Amsterdam', 'The Netherlands'], ['Cape Town', 'South Africa'],
    ['Reykjavik', 'Iceland'], ['Queenstown', 'New Zealand'], ['London', 'England'],
    ['New York', 'United States']
  ];

  for (const [name, country] of destinations) {
    const guide = getCuratedDestinationPlaces(makeDestination(name, country));
    assert.ok(guide?.sights.length, `${name} should have landmarks`);
    assert.ok(guide?.indoor.length, `${name} should have indoor venues`);
    assert.ok(guide?.food.length, `${name} should have food venues`);
  }
});

test('nearby place normalization separates attractions, indoor venues, and food', () => {
  const places = normalizeNearbyPlaces([
    { class: 'historic', type: 'fort', name: 'Old Fort', lat: '1', lon: '2', importance: 0.4 },
    { class: 'tourism', type: 'museum', name: 'City Museum', lat: '1.1', lon: '2.1' },
    { class: 'amenity', type: 'restaurant', name: 'Noodle House', lat: '1.2', lon: '2.2', address: { city: 'Kyoto' } }
  ]);
  assert.ok(places.sights.some(place => place.name === 'Old Fort'));
  assert.ok(places.indoor.some(place => place.name === 'City Museum'));
  assert.ok(places.food.some(place => place.name === 'Noodle House'));
  assert.equal(places.food.find(place => place.name === 'Noodle House').detail, 'Located in Kyoto.');
});
