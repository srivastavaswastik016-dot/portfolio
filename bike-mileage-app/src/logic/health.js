// Bike health check: questions -> score out of 100 -> diagnosis.
// Each answer carries a penalty and the issue ids it points to. Issues hold
// the explanation: likely causes, parts to check or replace, what gets
// damaged if ignored, how much mileage it typically costs, and the care tip.

export const QUESTIONS = [
  {
    id: 'service',
    section: 'Maintenance',
    text: 'How many km since the last full service?',
    options: [
      { label: 'Under 1,500 km', penalty: 0 },
      { label: '1,500 – 3,000 km', penalty: 3 },
      { label: '3,000 – 5,000 km', penalty: 8, issues: ['service_due'] },
      { label: 'Over 5,000 km / not sure', penalty: 14, issues: ['service_overdue'] },
    ],
  },
  {
    id: 'oil',
    section: 'Maintenance',
    text: 'When was the engine oil last changed?',
    options: [
      { label: 'Within the last 2,000 km', penalty: 0 },
      { label: '2,000 – 3,500 km ago', penalty: 4 },
      { label: 'More than 3,500 km ago', penalty: 12, issues: ['oil_overdue'] },
      { label: "Don't know / oil looks black and thin", penalty: 12, issues: ['oil_overdue'] },
    ],
  },
  {
    id: 'air_filter',
    section: 'Maintenance',
    text: 'When was the air filter cleaned or replaced?',
    options: [
      { label: 'Within 5,000 km', penalty: 0 },
      { label: '5,000 – 10,000 km ago', penalty: 4, issues: ['air_filter'] },
      { label: 'Over 10,000 km / never', penalty: 8, issues: ['air_filter'] },
    ],
  },
  {
    id: 'spark_plug',
    section: 'Maintenance',
    text: 'How old is the spark plug?',
    options: [
      { label: 'Under 10,000 km', penalty: 0 },
      { label: '10,000 – 20,000 km', penalty: 4, issues: ['spark_plug'] },
      { label: 'Over 20,000 km / not sure', penalty: 6, issues: ['spark_plug'] },
    ],
  },
  {
    id: 'sound',
    section: 'Engine',
    text: 'How does the engine sound?',
    options: [
      { label: 'Smooth and even', penalty: 0 },
      { label: 'Light ticking / tapping from the top', penalty: 6, issues: ['tappet'] },
      { label: 'Knocking or pinging when accelerating', penalty: 12, issues: ['knocking'] },
      { label: 'Rattling / metallic noise', penalty: 12, issues: ['cam_chain'] },
    ],
  },
  {
    id: 'smoke',
    section: 'Engine',
    text: 'What colour is the exhaust smoke (engine warm)?',
    options: [
      { label: 'None / clear', penalty: 0 },
      { label: 'Black', penalty: 10, issues: ['smoke_black'] },
      { label: 'White, even when warm', penalty: 8, issues: ['smoke_white'] },
      { label: 'Blue / bluish-grey', penalty: 16, issues: ['smoke_blue'] },
    ],
  },
  {
    id: 'starting',
    section: 'Engine',
    text: 'How does the bike start?',
    options: [
      { label: 'First press, every time', penalty: 0 },
      { label: 'Needs a few tries', penalty: 5, issues: ['hard_start'] },
      { label: 'Hard in the morning / needs choke for long', penalty: 6, issues: ['hard_start'] },
      { label: 'Self-start weak, kick works', penalty: 5, issues: ['battery'] },
    ],
  },
  {
    id: 'pickup',
    section: 'Engine',
    text: 'How is the pick-up (acceleration)?',
    options: [
      { label: 'Strong, like new', penalty: 0 },
      { label: 'A bit weaker than before', penalty: 4, issues: ['low_pickup'] },
      { label: 'Engine revs but bike does not speed up', penalty: 10, issues: ['clutch_slip'] },
      { label: 'Jerks / misfires', penalty: 8, issues: ['misfire'] },
    ],
  },
  {
    id: 'fuel',
    section: 'Fuel',
    text: 'Where do you usually fill petrol?',
    options: [
      { label: 'Same trusted pump, regular petrol', penalty: 0 },
      { label: 'Premium / higher-octane petrol', penalty: 0 },
      { label: 'Any pump on the way', penalty: 3, issues: ['fuel_quality'] },
      { label: 'Suspect bad or adulterated fuel', penalty: 10, issues: ['fuel_adulterated'] },
    ],
  },
  {
    id: 'reserve',
    section: 'Fuel',
    text: 'Do you often ride on reserve / near-empty tank?',
    options: [
      { label: 'Rarely', penalty: 0 },
      { label: 'Often', penalty: 3, issues: ['reserve_riding'] },
    ],
  },
  {
    id: 'tyres',
    section: 'Tyres & chain',
    text: 'How often do you check tyre pressure?',
    options: [
      { label: 'Every week or two', penalty: 0 },
      { label: 'Once a month', penalty: 2 },
      { label: 'Only at service / rarely', penalty: 7, issues: ['tyre_pressure'] },
    ],
  },
  {
    id: 'chain',
    section: 'Tyres & chain',
    text: 'What is the drive chain like?',
    options: [
      { label: 'Clean, lubed, right tension', penalty: 0 },
      { label: 'Dry / rusty', penalty: 6, issues: ['chain_dry'] },
      { label: 'Loose or makes noise', penalty: 8, issues: ['chain_worn'] },
      { label: 'Scooter / no chain', penalty: 0 },
    ],
  },
  {
    id: 'brakes',
    section: 'Brakes & clutch',
    text: 'Push the bike in neutral. Does a wheel feel stiff or drag?',
    options: [
      { label: 'Rolls freely', penalty: 0 },
      { label: 'Feels stiff / brake rubs', penalty: 8, issues: ['brake_drag'] },
    ],
  },
  {
    id: 'brake_feel',
    section: 'Brakes & clutch',
    text: 'How do the brakes feel?',
    options: [
      { label: 'Firm and strong', penalty: 0 },
      { label: 'Spongy / lever goes far', penalty: 8, issues: ['brake_weak'] },
      { label: 'Squealing or grinding', penalty: 8, issues: ['brake_worn'] },
    ],
  },
  {
    id: 'style',
    section: 'Riding',
    text: 'How do you usually ride?',
    options: [
      { label: 'Smooth, 40–60 km/h, early gear changes', penalty: 0 },
      { label: 'Quick starts, high revs', penalty: 6, issues: ['aggressive'] },
      { label: 'Fast – mostly above 80 km/h', penalty: 4, issues: ['high_speed'] },
      { label: 'Lots of idling in traffic', penalty: 3, issues: ['idling'] },
    ],
  },
  {
    id: 'load',
    section: 'Riding',
    text: 'What load does the bike usually carry?',
    options: [
      { label: 'Just me', penalty: 0 },
      { label: 'Pillion most of the time', penalty: 2, issues: ['load'] },
      { label: 'Heavy luggage / goods', penalty: 4, issues: ['load'] },
    ],
  },
  {
    id: 'age',
    section: 'Bike',
    text: 'How old is the bike?',
    options: [
      { label: 'Under 2 years', penalty: 0 },
      { label: '2 – 5 years', penalty: 2 },
      { label: '5 – 10 years', penalty: 5, issues: ['age'] },
      { label: 'Over 10 years', penalty: 8, issues: ['age'] },
    ],
  },
];

// severity: 3 = fix now (safety or engine damage), 2 = fix soon, 1 = improve
// mileageLoss: typical mileage lost, in percent [min, max]
export const ISSUES = {
  service_due: {
    title: 'Service due soon',
    severity: 1,
    mileageLoss: [2, 5],
    causes: 'Carburettor/throttle body, valve clearance and filters drift out of spec over time.',
    replace: ['Book a general service'],
    damage: 'Gradual loss of power and mileage.',
    care: 'Service every 3,000–4,000 km or as your owner\'s manual says.',
  },
  service_overdue: {
    title: 'Service overdue',
    severity: 2,
    mileageLoss: [5, 10],
    causes: 'Dirty filters, worn spark plug, wrong valve clearance and an untuned carburettor or injector all add up.',
    replace: ['Engine oil & oil filter', 'Air filter', 'Spark plug (check)', 'Carburettor / throttle body cleaning'],
    damage: 'Faster engine wear, poor pick-up, higher fuel use.',
    care: 'Get a full service now, then keep to the schedule.',
  },
  oil_overdue: {
    title: 'Engine oil is old',
    severity: 3,
    mileageLoss: [3, 5],
    causes: 'Old oil thins out and loses its protection, raising friction inside the engine.',
    replace: ['Engine oil (grade from your manual)', 'Oil filter / strainer'],
    damage: 'Piston, cylinder and bearing wear; in the worst case the engine seizes.',
    care: 'Change oil every 2,000–3,000 km (mineral) or 4,000–5,000 km (synthetic). Check the level window weekly.',
  },
  air_filter: {
    title: 'Air filter clogged',
    severity: 2,
    mileageLoss: [5, 10],
    causes: 'A dirty filter chokes the engine, so it runs rich (too much fuel for the air).',
    replace: ['Air filter element'],
    damage: 'Carbon build-up, fouled spark plug, black smoke.',
    care: 'Clean every 3,000–5,000 km; replace paper filters every 10,000–12,000 km. More often on dusty roads.',
  },
  spark_plug: {
    title: 'Spark plug worn',
    severity: 1,
    mileageLoss: [3, 5],
    causes: 'A worn plug gives a weak spark, so fuel is not burned completely.',
    replace: ['Spark plug'],
    damage: 'Misfires, hard starting, unburnt fuel.',
    care: 'Check the gap at every service; replace every 10,000–15,000 km.',
  },
  tappet: {
    title: 'Valve (tappet) clearance off',
    severity: 2,
    mileageLoss: [2, 5],
    causes: 'Valve clearance has widened with wear and needs adjusting.',
    replace: ['Tappet adjustment', 'Valve cover gasket if leaking'],
    damage: 'Burnt valves, loss of compression and power.',
    care: 'Ask the mechanic to check tappet clearance every service.',
  },
  knocking: {
    title: 'Engine knocking',
    severity: 3,
    mileageLoss: [5, 10],
    causes: 'Low-octane or bad fuel, carbon deposits in the combustion chamber, or riding in too high a gear at low speed (lugging).',
    replace: ['Decarbonising (engine top clean)', 'Spark plug', 'Better-quality petrol'],
    damage: 'Piston crown and ring damage if it continues.',
    care: 'Shift down instead of lugging in high gear; use petrol from a trusted pump.',
  },
  cam_chain: {
    title: 'Loose cam chain / internal rattle',
    severity: 3,
    mileageLoss: [3, 8],
    causes: 'A stretched cam chain or worn tensioner lets the chain slap inside the engine.',
    replace: ['Cam chain & tensioner', 'Guide rails if worn'],
    damage: 'Wrong valve timing; a snapped chain can wreck the engine top.',
    care: 'Get it checked soon; don\'t ride hard until it is fixed.',
  },
  smoke_black: {
    title: 'Running rich (black smoke)',
    severity: 2,
    mileageLoss: [10, 20],
    causes: 'Too much fuel: clogged air filter, carburettor set rich or choke left on, or a faulty injector/O2 sensor on fuel-injected bikes.',
    replace: ['Air filter', 'Carburettor tune / injector cleaning', 'O2 sensor check (FI bikes)'],
    damage: 'Fouled plug, carbon build-up, catalytic converter damage.',
    care: 'Always switch the choke off once warm. Get the mixture set on a gas analyser.',
  },
  smoke_white: {
    title: 'White smoke when warm',
    severity: 2,
    mileageLoss: [2, 5],
    causes: 'On short trips it is just condensation. If it continues when hot: coolant leaking into the engine (liquid-cooled bikes) or water in fuel.',
    replace: ['Head gasket check (liquid-cooled)', 'Drain fuel tank if water suspected'],
    damage: 'Overheating and engine damage if coolant is leaking.',
    care: 'Check coolant level; watch whether it clears after 10 minutes of riding.',
  },
  smoke_blue: {
    title: 'Burning oil (blue smoke)',
    severity: 3,
    mileageLoss: [5, 15],
    causes: 'Worn piston rings, cylinder bore or valve stem seals let oil into the combustion chamber.',
    replace: ['Piston rings', 'Valve stem seals', 'Possibly cylinder rebore / piston kit'],
    damage: 'Oil runs low and the engine can seize; spark plug fouls.',
    care: 'Check oil level every week and top up until the engine is repaired.',
  },
  hard_start: {
    title: 'Hard starting',
    severity: 2,
    mileageLoss: [2, 5],
    causes: 'Weak spark, dirty carburettor jets / injector, clogged fuel filter or low compression.',
    replace: ['Spark plug', 'Carburettor cleaning', 'Fuel filter'],
    damage: 'Battery and starter motor wear, flooding.',
    care: 'Don\'t keep cranking more than 5 seconds at a time.',
  },
  battery: {
    title: 'Weak battery / starter',
    severity: 1,
    mileageLoss: [0, 2],
    causes: 'Battery is aging or not charging fully (check the regulator-rectifier).',
    replace: ['Battery', 'Regulator-rectifier check'],
    damage: 'Electrical issues; on FI bikes a weak battery affects the fuel pump.',
    care: 'Check battery voltage at service (12.6 V+ engine off).',
  },
  low_pickup: {
    title: 'Weaker pick-up',
    severity: 1,
    mileageLoss: [3, 8],
    causes: 'Usually a combination of clogged air filter, old plug, carbon deposits and a dry, tight chain.',
    replace: ['Air filter', 'Spark plug', 'Chain lube & adjust'],
    damage: 'You twist the throttle harder, using more fuel.',
    care: 'A full service usually brings most of it back.',
  },
  clutch_slip: {
    title: 'Clutch slipping',
    severity: 3,
    mileageLoss: [8, 15],
    causes: 'Worn clutch plates, weak springs or no free play in the clutch cable: engine power is lost as heat.',
    replace: ['Clutch plates', 'Clutch springs', 'Cable free-play adjustment'],
    damage: 'Overheated clutch and oil; you may get stranded.',
    care: 'Don\'t ride with the clutch half-pressed; keep 2–3 mm free play in the lever.',
  },
  misfire: {
    title: 'Jerking / misfiring',
    severity: 2,
    mileageLoss: [5, 10],
    causes: 'Faulty spark plug or cap, dirty carburettor/injector, water in fuel or a loose spark plug lead.',
    replace: ['Spark plug & cap', 'Carburettor / injector cleaning', 'Fuel filter'],
    damage: 'Unburnt fuel damages the catalytic converter.',
    care: 'Fill from a trusted pump; drain the carburettor bowl if the bike stood unused.',
  },
  fuel_quality: {
    title: 'Inconsistent fuel quality',
    severity: 1,
    mileageLoss: [2, 5],
    causes: 'Fuel quality and dispensed quantity vary between pumps.',
    replace: [],
    damage: 'Deposits in the carburettor or injector over time.',
    care: 'Stick to one or two trusted, busy pumps; check the meter starts at zero.',
  },
  fuel_adulterated: {
    title: 'Bad or adulterated fuel',
    severity: 3,
    mileageLoss: [5, 15],
    causes: 'Mixed or watered fuel burns poorly and leaves deposits.',
    replace: ['Drain tank & carburettor', 'Fuel filter', 'Injector cleaning (FI)'],
    damage: 'Knocking, clogged jets/injectors, fuel pump damage.',
    care: 'Change pumps. A simple paper test: a drop of good petrol evaporates without an oily stain.',
  },
  reserve_riding: {
    title: 'Riding on reserve often',
    severity: 1,
    mileageLoss: [0, 2],
    causes: 'Sediment at the tank bottom gets drawn in; on FI bikes the fuel pump runs hot.',
    replace: ['Fuel filter (check)'],
    damage: 'Clogged filter, fuel pump wear (FI).',
    care: 'Refill at about a quarter tank.',
  },
  tyre_pressure: {
    title: 'Tyre pressure not checked',
    severity: 2,
    mileageLoss: [3, 7],
    causes: 'Under-inflated tyres increase rolling resistance.',
    replace: ['Check tyres for wear and cracks'],
    damage: 'Faster tyre wear, poor handling and braking.',
    care: 'Check pressure weekly when tyres are cold (typically ~25 psi front, ~29–33 psi rear; see the sticker on your bike).',
  },
  chain_dry: {
    title: 'Dry / rusty chain',
    severity: 2,
    mileageLoss: [3, 5],
    causes: 'Friction in a dry chain wastes engine power.',
    replace: ['Chain clean & lube'],
    damage: 'Chain and sprockets wear out quickly.',
    care: 'Clean and lube every 500–700 km and after riding in rain.',
  },
  chain_worn: {
    title: 'Loose or worn chain',
    severity: 2,
    mileageLoss: [3, 6],
    causes: 'A stretched chain and hooked sprocket teeth waste power and snatch.',
    replace: ['Chain-sprocket kit (replace together)'],
    damage: 'A loose chain can jump off and lock the rear wheel.',
    care: 'Keep 20–30 mm slack; adjust every 1,000 km.',
  },
  brake_drag: {
    title: 'Brakes dragging',
    severity: 3,
    mileageLoss: [5, 10],
    causes: 'A sticking caliper, over-tight drum brake or seized wheel bearing makes the engine push against the brake.',
    replace: ['Brake shoes / pads', 'Caliper service', 'Wheel bearings', 'Brake rod/cable adjustment'],
    damage: 'Overheated brakes that fade, worn discs/drums.',
    care: 'The wheel should spin freely when lifted. Keep 20–30 mm free play on drum brake pedals.',
  },
  brake_weak: {
    title: 'Spongy brakes',
    severity: 3,
    mileageLoss: [0, 0],
    causes: 'Air or old fluid in the hydraulic line, or worn pads/shoes.',
    replace: ['Brake fluid flush (DOT 3/4)', 'Brake pads / shoes'],
    damage: 'Safety risk: longer stopping distances.',
    care: 'Change brake fluid every 2 years. Get this fixed before your next ride.',
  },
  brake_worn: {
    title: 'Brake pads / shoes worn',
    severity: 3,
    mileageLoss: [0, 0],
    causes: 'Pads or shoes are worn to the metal or glazed.',
    replace: ['Brake pads / shoes', 'Disc / drum check'],
    damage: 'Scored discs or drums; safety risk.',
    care: 'Check pad thickness at every service.',
  },
  aggressive: {
    title: 'Aggressive riding style',
    severity: 1,
    mileageLoss: [10, 20],
    causes: 'Quick starts and high revs pour in extra fuel.',
    replace: [],
    damage: 'Faster wear on clutch, chain, tyres and brakes.',
    care: 'Accelerate smoothly and shift up early; anticipate stops instead of braking hard.',
  },
  high_speed: {
    title: 'High cruising speed',
    severity: 1,
    mileageLoss: [10, 20],
    causes: 'Wind resistance rises sharply above 60–70 km/h.',
    replace: [],
    damage: 'More engine and tyre wear.',
    care: 'Most bikes give their best mileage at 45–60 km/h in top gear.',
  },
  idling: {
    title: 'Too much idling',
    severity: 1,
    mileageLoss: [3, 8],
    causes: 'An idling engine burns fuel while covering zero km.',
    replace: [],
    damage: 'Carbon deposits, engine heat in traffic.',
    care: 'Switch off at signals and waits longer than about 30 seconds.',
  },
  load: {
    title: 'Extra load',
    severity: 1,
    mileageLoss: [5, 10],
    causes: 'More weight means more fuel to accelerate and climb.',
    replace: ['Rear tyre pressure (raise for pillion)'],
    damage: 'Faster wear of suspension, tyres and chain.',
    care: 'Raise rear tyre pressure as the manual says when carrying a pillion or load.',
  },
  age: {
    title: 'Age-related wear',
    severity: 1,
    mileageLoss: [3, 10],
    causes: 'Older engines lose compression; rubber parts and seals harden.',
    replace: ['Compression test', 'Fuel lines & rubber parts', 'Carburettor rebuild kit'],
    damage: 'Gradual loss of power and efficiency.',
    care: 'Service more often (every 2,500 km) and decarbonise once a year.',
  },
  gps_idling: {
    title: 'GPS: lots of idle time',
    severity: 1,
    mileageLoss: [3, 8],
    causes: 'Your tracked rides show the bike stopped with the engine likely running for over 20% of the time.',
    replace: [],
    damage: 'Wasted fuel and heat build-up.',
    care: 'Switch off at long signals and while waiting.',
  },
  gps_hard_accel: {
    title: 'GPS: frequent hard acceleration',
    severity: 1,
    mileageLoss: [8, 15],
    causes: 'Your tracked rides show many hard take-offs.',
    replace: [],
    damage: 'Clutch, chain and tyre wear.',
    care: 'Roll on the throttle gently from stops.',
  },
  gps_high_speed: {
    title: 'GPS: lots of riding above 80 km/h',
    severity: 1,
    mileageLoss: [8, 15],
    causes: 'Over a quarter of your riding time is above 80 km/h, where wind drag dominates.',
    replace: [],
    damage: 'Higher fuel use and engine wear.',
    care: 'Cruise at 50–65 km/h on the highway for best mileage.',
  },
  gps_city_heavy: {
    title: 'GPS: mostly city riding',
    severity: 1,
    mileageLoss: [0, 0],
    causes: 'Most of your tracked km are in stop-go city traffic. The app already corrects your real mileage for this.',
    replace: [],
    damage: 'More clutch and brake wear.',
    care: 'Plan routes with fewer signals where possible; keep revs low in traffic.',
  },
  low_mileage: {
    title: 'Mileage below what a healthy bike gives',
    severity: 2,
    mileageLoss: [0, 0],
    causes: 'Even after correcting for your highway/city mix, the bike uses more fuel than a good-condition one. Look at the other items in this report for the reasons.',
    replace: ['General service'],
    damage: 'Hidden mechanical problems may be getting worse.',
    care: 'Fix the high-priority items first, then re-measure over the next two full tanks.',
  },
};

// answers: { [questionId]: optionIndex }
// mileageRating: result of rateMileage() or null
// gpsIssues: issue ids from habitIssuesFromGps()
export function scoreHealth(answers, mileageRating = null, gpsIssues = []) {
  let penalty = 0;
  const issueIds = new Set();
  let answered = 0;

  for (const q of QUESTIONS) {
    const idx = answers[q.id];
    if (idx == null) continue;
    const opt = q.options[idx];
    if (!opt) continue;
    answered += 1;
    penalty += opt.penalty;
    (opt.issues || []).forEach((i) => issueIds.add(i));
  }

  // Mileage is a strong overall signal of engine condition.
  let mileagePenalty = 0;
  if (mileageRating) {
    if (mileageRating.ratio < 0.95) {
      mileagePenalty = Math.min(20, Math.round((0.95 - mileageRating.ratio) * 80));
    }
    if (mileageRating.ratio < 0.85) issueIds.add('low_mileage');
  }
  penalty += mileagePenalty;

  // GPS habits are reported but only lightly scored (they are habits, not faults).
  gpsIssues.forEach((i) => issueIds.add(i));
  penalty += Math.min(6, gpsIssues.filter((i) => i !== 'gps_city_heavy').length * 2);

  const score = Math.max(0, Math.min(100, 100 - penalty));
  let label;
  let tone;
  if (score >= 85) [label, tone] = ['Excellent', 'good'];
  else if (score >= 70) [label, tone] = ['Good', 'good'];
  else if (score >= 50) [label, tone] = ['Fair – needs care', 'warn'];
  else [label, tone] = ['Poor – service now', 'bad'];

  const issues = [...issueIds]
    .map((id) => ({ id, ...ISSUES[id] }))
    .filter((i) => i.title)
    .sort((a, b) => b.severity - a.severity || b.mileageLoss[1] - a.mileageLoss[1]);

  // Combined mileage gain if everything is fixed. Losses compound rather than
  // add, and overlap (several items share a root cause), so use the low end of
  // each range and cap the total. When we know the real mileage, the gain
  // cannot sensibly exceed the gap to a healthy bike plus a small margin.
  const keep = issues.reduce((k, i) => k * (1 - i.mileageLoss[0] / 100), 1);
  let potentialGainPct = Math.min(35, Math.round((1 / keep - 1) * 100));
  if (mileageRating) {
    const gap = Math.max(0, Math.round((1 / mileageRating.ratio - 1) * 100));
    potentialGainPct = Math.min(potentialGainPct, gap + 5);
  }

  const parts = [...new Set(issues.flatMap((i) => i.replace))];

  return {
    score,
    label,
    tone,
    answered,
    total: QUESTIONS.length,
    mileagePenalty,
    issues,
    parts,
    potentialGainPct,
  };
}

export const GENERAL_CARE_TIPS = [
  'Check tyre pressure every week, when the tyres are cold.',
  'Clean and lube the chain every 500–700 km and after rain.',
  'Change engine oil on time and check the level window every week.',
  'Ride smoothly at 45–60 km/h in the highest comfortable gear.',
  'Switch off the engine at signals longer than 30 seconds.',
  'Fill from the same trusted pump, and fill to full for accurate mileage.',
  'Do not ride with the choke on once the engine is warm.',
  'Park in the shade; petrol evaporates faster in the sun.',
];
