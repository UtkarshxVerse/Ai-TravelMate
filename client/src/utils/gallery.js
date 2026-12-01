// Interactive-image helpers: every destination / hotel should feel like a
// gallery, even when the API only returns a single `image`/`images[0]`.
// `ensureGallery()` returns a de-duplicated array of >= 1 (ideally 3) URLs:
// the entity's own images first, then themed Unsplash fallbacks chosen
// deterministically from its tags / type, so the same place always shows
// the same gallery and different places don't all look identical.

const U = (id) => `https://images.unsplash.com/photo-${id}?w=1200&q=80`;

export const FALLBACK_GALLERIES = {
  beach: [U('1507525428034-b723cf961d3e'), U('1519046904884-53103b34b206'), U('1505142468610-359e7d316be0')],
  mountain: [U('1506905925346-21bda4d32df4'), U('1464822759023-fed622ff2c3b'), U('1501785888041-af3ef285b470')],
  snow: [U('1506905925346-21bda4d32df4'), U('1454496522488-7a8e488e8606'), U('1470071459604-3b5ec3a7fe05')],
  nature: [U('1441974231531-c6227db76b6e'), U('1470071459604-3b5ec3a7fe05'), U('1502082553048-f009c37129b9')],
  peaceful: [U('1476514525535-07fb3b4ae5f1'), U('1439066615861-d1af74d74000'), U('1501785888041-af3ef285b470')],
  culture: [U('1524492412937-b28074a5d7da'), U('1548013146-72479768bada'), U('1477587458883-47145ed94245')],
  heritage: [U('1477587458883-47145ed94245'), U('1548013146-72479768bada'), U('1524492412937-b28074a5d7da')],
  city: [U('1449824913935-59a10b8d2000'), U('1477959858617-67f85cf4f1df'), U('1480714378408-67cf0d13bc1b')],
  food: [U('1504674900247-0877df9cc836'), U('1414235077428-338989a2e8c0'), U('1521017432531-fbd92d768814')],
  hotel: [U('1566073771259-6a8506099945'), U('1582719508461-905c673771fd'), U('1571896349842-33c89424de2d')],
  resort: [U('1520250497591-112f2f40a3f4'), U('1540541338287-41700207dee6'), U('1571896349842-33c89424de2d')],
  default: [U('1488646953014-85cb44e25828'), U('1500835556837-99ac94a94552'), U('1469474968028-56623f02e42e')],
};

// Specific curated galleries used when a seeded destination's own images
// are missing / a single repeated placeholder (keyed by lowercase name).
export const DESTINATION_GALLERIES = {
  goa: FALLBACK_GALLERIES.beach,
  manali: FALLBACK_GALLERIES.mountain,
  jaipur: FALLBACK_GALLERIES.heritage,
  kerala: [U('1602216056096-3b40cc0c9944'), ...FALLBACK_GALLERIES.nature.slice(0, 2)],
  varanasi: [U('1561361513-2d000a50f0dc'), U('1476514525535-07fb3b4ae5f1'), U('1524492412937-b28074a5d7da')],
  rishikesh: [U('1506126613408-eca07ce68773'), U('1476514525535-07fb3b4ae5f1'), U('1506905925346-21bda4d32df4')],
  udaipur: [U('1568495248636-6caca4ff1e73'), U('1476514525535-07fb3b4ae5f1'), U('1548013146-72479768bada')],
  bali: [U('1537996194471-e657df975ab4'), U('1518548419970-58e3b4079ab2'), U('1507525428034-b723cf961d3e')],
  dubai: [U('1512453979798-5ea266f8880c'), U('1518684079-3c830dcef090'), U('1449824913935-59a10b8d2000')],
  paris: [U('1502602898657-3e91760cbb34'), U('1499856871958-5b9627545d1a'), U('1508050919630-b135583b29ab')],
  tokyo: [U('1540959733332-eab4deabeeaf'), U('1493976040374-85c8e12f0c0e'), U('1480796927426-f609979314bd')],
  maldives: [U('1514282401047-d79a71a590e8'), U('1573843981267-be1999de37cd'), U('1544551763-46a013bb70d5')],
  singapore: [U('1525625293386-3f8f99389edd'), U('1565967511849-76a60a516170'), U('1477959858617-67f85cf4f1df')],
  bangkok: [U('1508009603885-50cf7c579365'), U('1528181304800-259b08848526'), U('1552465011-b4e21bf6e79a')],
  switzerland: [U('1527668752968-14dc70a27c95'), U('1506905925346-21bda4d32df4'), U('1531210483974-4f8c1f33fd35')],
};

export const HOTEL_FALLBACK_POOL = [
  U('1566073771259-6a8506099945'), U('1582719508461-905c673771fd'),
  U('1571896349842-33c89424de2d'), U('1520250497591-112f2f40a3f4'),
  U('1540541338287-41700207dee6'), U('1571003123894-1f0594d2b5d9'),
  U('1590490360182-c33d57733427'), U('1611892440504-42a792e24d32'),
  U('1445019980597-93fa8acb246c'), U('1414235077428-338989a2e8c0'),
];

function hashCode(str = '') {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/**
 * Build a gallery (array of image URLs) for a destination or hotel.
 * @param {object} entity  Destination ({images,tags,name}) or Hotel ({images,type,name})
 * @param {'destination'|'hotel'} kind
 * @returns {string[]} de-duplicated gallery, own images first, min length 1
 */
export function ensureGallery(entity, kind = 'destination') {
  if (!entity) return [...FALLBACK_GALLERIES.default];
  // A fetched place cover (Wikimedia, for worldwide places) wins first place,
  // then the entity's own gallery / single image.
  const own = [...(entity.coverUrl ? [entity.coverUrl] : []), ...(entity.images || (entity.image ? [entity.image] : []))].filter(Boolean);
  const key = (entity.name || '').toLowerCase().split(' - ')[0].trim();

  let themed = [];
  if (kind === 'hotel') {
    themed = FALLBACK_GALLERIES[entity.type] || FALLBACK_GALLERIES.hotel;
    // Rotate the shared hotel pool by name so hotels don't all look the same.
    const start = hashCode(entity.name || '') % HOTEL_FALLBACK_POOL.length;
    themed = [...themed, HOTEL_FALLBACK_POOL[start], HOTEL_FALLBACK_POOL[(start + 3) % HOTEL_FALLBACK_POOL.length]];
  } else if (DESTINATION_GALLERIES[key] && own.length < 3) {
    themed = DESTINATION_GALLERIES[key];
  } else {
    const tag = (entity.tags || []).find((t) => FALLBACK_GALLERIES[String(t).toLowerCase()]);
    themed = tag ? FALLBACK_GALLERIES[String(tag).toLowerCase()] : FALLBACK_GALLERIES.default;
  }
  return [...new Set([...own, ...themed])].slice(0, 6);
}

export default ensureGallery;
