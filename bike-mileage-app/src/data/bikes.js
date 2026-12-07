// Approximate real-world mileage (km per litre) of a bike in GOOD condition,
// ridden on the reference mix of 70% highway and 30% city, with a solo rider.
// These are typical owner-reported figures, not manufacturer (ARAI) claims,
// which are usually 15–25% higher than what riders actually get.

export const BIKE_CATALOG = [
  { id: 'splendor_plus', name: 'Hero Splendor Plus', cc: 97, kmpl: 65, type: 'commuter' },
  { id: 'hf_deluxe', name: 'Hero HF Deluxe', cc: 97, kmpl: 65, type: 'commuter' },
  { id: 'platina_100', name: 'Bajaj Platina 100', cc: 102, kmpl: 70, type: 'commuter' },
  { id: 'shine_100', name: 'Honda Shine 100', cc: 98, kmpl: 62, type: 'commuter' },
  { id: 'shine_125', name: 'Honda Shine 125', cc: 124, kmpl: 55, type: 'commuter' },
  { id: 'sp_125', name: 'Honda SP 125', cc: 124, kmpl: 58, type: 'commuter' },
  { id: 'raider_125', name: 'TVS Raider 125', cc: 124, kmpl: 55, type: 'commuter' },
  { id: 'unicorn', name: 'Honda Unicorn', cc: 162, kmpl: 50, type: 'commuter' },
  { id: 'pulsar_150', name: 'Bajaj Pulsar 150', cc: 149, kmpl: 45, type: 'sport' },
  { id: 'apache_160_4v', name: 'TVS Apache RTR 160 4V', cc: 160, kmpl: 45, type: 'sport' },
  { id: 'xtreme_160r', name: 'Hero Xtreme 160R', cc: 163, kmpl: 45, type: 'sport' },
  { id: 'fz_s_v3', name: 'Yamaha FZ-S V3', cc: 149, kmpl: 45, type: 'sport' },
  { id: 'r15_v4', name: 'Yamaha R15 V4', cc: 155, kmpl: 40, type: 'sport' },
  { id: 'pulsar_ns200', name: 'Bajaj Pulsar NS200', cc: 199, kmpl: 35, type: 'sport' },
  { id: 'duke_200', name: 'KTM 200 Duke', cc: 199, kmpl: 33, type: 'sport' },
  { id: 'duke_390', name: 'KTM 390 Duke', cc: 399, kmpl: 27, type: 'sport' },
  { id: 'dominar_400', name: 'Bajaj Dominar 400', cc: 373, kmpl: 27, type: 'tourer' },
  { id: 'classic_350', name: 'Royal Enfield Classic 350', cc: 349, kmpl: 35, type: 'cruiser' },
  { id: 'bullet_350', name: 'Royal Enfield Bullet 350', cc: 349, kmpl: 35, type: 'cruiser' },
  { id: 'hunter_350', name: 'Royal Enfield Hunter 350', cc: 349, kmpl: 36, type: 'cruiser' },
  { id: 'activa_6g', name: 'Honda Activa 6G', cc: 110, kmpl: 47, type: 'scooter' },
  { id: 'jupiter', name: 'TVS Jupiter 110', cc: 113, kmpl: 48, type: 'scooter' },
  { id: 'access_125', name: 'Suzuki Access 125', cc: 124, kmpl: 45, type: 'scooter' },
  { id: 'ntorq_125', name: 'TVS Ntorq 125', cc: 124, kmpl: 40, type: 'scooter' },
];

// Fallback estimate for any bike not in the list, from engine size and type.
export function estimateBaselineFromCc(cc, type = 'commuter') {
  const c = Number(cc);
  if (!c || c <= 0) return null;
  let kmpl;
  if (c <= 110) kmpl = 65;
  else if (c <= 135) kmpl = 55;
  else if (c <= 170) kmpl = 45;
  else if (c <= 230) kmpl = 37;
  else if (c <= 360) kmpl = 33;
  else if (c <= 500) kmpl = 27;
  else if (c <= 800) kmpl = 21;
  else kmpl = 17;
  if (type === 'scooter') kmpl *= 0.8; // CVT scooters lose some efficiency
  if (type === 'sport') kmpl *= 0.95;
  return Math.round(kmpl);
}

export function findBike(id) {
  return BIKE_CATALOG.find((b) => b.id === id) || null;
}

// Resolve the user's profile to the baseline figure used everywhere.
export function baselineFor(profile) {
  if (!profile) return null;
  if (profile.customKmpl && Number(profile.customKmpl) > 0) return Number(profile.customKmpl);
  const bike = findBike(profile.bikeId);
  if (bike) return bike.kmpl;
  return estimateBaselineFromCc(profile.cc, profile.type);
}

export function bikeLabel(profile) {
  if (!profile) return 'No bike selected';
  const bike = findBike(profile.bikeId);
  return bike ? bike.name : profile.customName || `Custom ${profile.cc || ''}cc bike`;
}
