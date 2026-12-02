export const CROPS = {
  radish: { name: 'Emberroot', short: 'ROOT', days: 2, price: 3, value: 10, color: '#e97b62', leaf: '#89a86d', seed: '✦', shape: 'root' },
  marigold: { name: 'Sunpetal', short: 'PETAL', days: 3, price: 4, value: 16, color: '#f4bd63', leaf: '#7eaa73', seed: '✿', shape: 'flower' },
  duskbean: { name: 'Duskbean', short: 'BEAN', days: 4, price: 5, value: 22, color: '#a1a5d5', leaf: '#709777', seed: '❋', shape: 'vine' },
  moonmelon: { name: 'Moonmelon', short: 'MOON', days: 5, price: 7, value: 33, color: '#c2d8b0', leaf: '#688f6e', seed: '☾', shape: 'melon' },
};

export const CROP_KEYS = Object.keys(CROPS);
export const SEASON_LENGTH = 12;
export const FESTIVAL_GOAL = 110;
export const STARTING_SEEDS = { radish: 5, marigold: 4, duskbean: 3, moonmelon: 2 };

export const STARTER_BEDS = [
  { crop: 'radish', growth: 1, moisture: 1, fertility: 3 },
  { crop: 'marigold', growth: 2, moisture: 2, fertility: 3 },
  { crop: 'duskbean', growth: 1, moisture: 2, fertility: 3 },
  { crop: 'moonmelon', growth: 2, moisture: 1, fertility: 3 },
];

export const STARTER_ORDERS = [
  { crop: 'radish', need: 2, reward: 9, done: false },
  { crop: 'marigold', need: 2, reward: 13, done: false },
  { crop: 'duskbean', need: 1, reward: 12, done: false },
];

export function freshGarden() {
  return {
    mode: 'title', day: 3, coins: 35, seeds: { ...STARTING_SEEDS }, harvest: Object.fromEntries(CROP_KEYS.map((key) => [key, 0])),
    beds: STARTER_BEDS.map((bed) => ({ ...bed })), orders: STARTER_ORDERS.map((order) => ({ ...order })),
    selectedCrop: 'radish', tool: 'plant', waterLeft: 5, maxWater: 5, expanded: false, soldUnits: 0, ordersDone: 0, festivalLit: false,
    message: 'Choose a seed, then tap an open bed.', messageFrames: 220, pointerBed: -1, sound: true, pausedFrom: 'playing',
  };
}

export function ready(bed) {
  return Boolean(bed.crop && bed.growth >= CROPS[bed.crop].days);
}

export function actOnBed(state, index) {
  const bed = state.beds[index];
  if (!bed || state.mode !== 'playing') return;
  if (state.tool === 'plant') {
    if (bed.crop) return notify(state, ready(bed) ? 'That crop is ready to gather.' : 'This bed is already growing.');
    if ((state.seeds[state.selectedCrop] ?? 0) <= 0) return notify(state, 'No seeds left. Sell a harvest to buy more.');
    if (bed.fertility <= 0) return notify(state, 'This bed needs compost before it can grow again.');
    state.seeds[state.selectedCrop] -= 1;
    bed.crop = state.selectedCrop;
    bed.growth = 0;
    bed.moisture = Math.max(0, bed.moisture);
    notify(state, `${CROPS[bed.crop].name} tucked into the loam.`);
  } else if (state.tool === 'water') {
    if (!bed.crop) return notify(state, 'Plant a seed here before watering.');
    if (bed.moisture >= 3) return notify(state, 'This bed is already dewy.');
    if (state.waterLeft <= 0) return notify(state, 'Your can is empty for today. Turn the calendar to refill it.');
    bed.moisture = Math.min(3, bed.moisture + 2);
    state.waterLeft -= 1;
    notify(state, `${CROPS[bed.crop].name} drinks in the evening rain.`);
  } else if (state.tool === 'gather') {
    if (!ready(bed)) return notify(state, bed.crop ? 'Not quite ready — let it grow another day.' : 'Nothing to gather here.');
    state.harvest[bed.crop] += 1;
    state.soldUnits += 1;
    const name = CROPS[bed.crop].name;
    bed.crop = null;
    bed.growth = 0;
    bed.fertility = Math.max(0, bed.fertility - 1);
    notify(state, `${name} gathered! Visit the market to trade it.`);
  } else {
    notify(state, 'Choose a seed, the watering can, or harvest tool first.');
  }
}

export function sellHarvest(state) {
  let sold = 0;
  let earnings = 0;
  for (const crop of CROP_KEYS) {
    let amount = state.harvest[crop];
    while (amount > 0) {
      amount -= 1;
      state.harvest[crop] -= 1;
      sold += 1;
      earnings += CROPS[crop].value;
      const order = state.orders.find((item) => item.crop === crop && !item.done && item.need > 0);
      if (order) {
        order.need -= 1;
        if (order.need === 0) {
          order.done = true;
          earnings += order.reward;
          state.ordersDone += 1;
          notify(state, `Festival order filled! +${order.reward} lantern coins.`);
        }
      }
    }
  }
  if (sold === 0) return notify(state, 'Your harvest basket is empty.');
  state.coins += earnings;
  notify(state, `${sold} harvest${sold === 1 ? '' : 's'} traded for ${earnings} lantern coins.`);
  return { sold, earnings };
}

export function buySeed(state, crop) {
  const cost = CROPS[crop].price;
  if (state.coins < cost) return notify(state, 'Not enough coins for those seeds.');
  state.coins -= cost;
  state.seeds[crop] += 2;
  state.selectedCrop = crop;
  state.tool = 'plant';
  notify(state, `Two ${CROPS[crop].name} seeds added to your satchel.`);
}

export function endDay(state) {
  if (state.mode !== 'playing') return;
  if (state.day >= SEASON_LENGTH) {
    state.festivalLit = state.coins >= FESTIVAL_GOAL && state.ordersDone >= 2;
    state.mode = state.festivalLit ? 'won' : 'season-end';
    notify(state, state.festivalLit ? 'The Lantern Festival is glowing!' : 'The season rests. Try a new planting plan.');
    return;
  }
  let grew = 0;
  let wilted = 0;
  for (const bed of state.beds) {
    if (!bed.crop) continue;
    if (bed.moisture > 0) {
      if (bed.growth < CROPS[bed.crop].days) bed.growth += 1;
      grew += 1;
      bed.moisture = Math.max(0, bed.moisture - 1);
    } else {
      wilted += 1;
      bed.fertility = Math.max(0, bed.fertility - 1);
    }
  }
  state.day += 1;
  state.waterLeft = state.maxWater;
  notify(state, wilted ? `Day ${state.day}: ${grew} beds grew; ${wilted} need water.` : `Day ${state.day}: your garden grew beneath the lanterns.`);
}

export function compostBed(state, index) {
  const bed = state.beds[index];
  if (!bed || bed.crop) return notify(state, 'Compost an empty bed after gathering its crop.');
  if (state.harvest.radish < 1) return notify(state, 'Trade one Emberroot at the market to earn compost.');
  state.harvest.radish -= 1;
  bed.fertility = Math.min(3, bed.fertility + 1);
  bed.moisture = Math.max(1, bed.moisture);
  notify(state, 'Emberroot peel compost restored this bed.');
}

export function notify(state, message) {
  state.message = message;
  state.messageFrames = 210;
}

export function buyUpgrade(state, kind) {
  if (kind === 'water') {
    if (state.maxWater >= 7) return notify(state, 'Your watering can is already the large moonlit size.');
    if (state.coins < 26) return notify(state, 'You need 26 coins for a larger watering can.');
    state.coins -= 26;
    state.maxWater = 7;
    state.waterLeft = 7;
    return notify(state, 'Moonlit can upgraded: seven pours each day.');
  }
  if (kind === 'plot') {
    if (state.expanded) return notify(state, 'The whole garden is open now.');
    if (state.coins < 30) return notify(state, 'You need 30 coins to open the east beds.');
    state.coins -= 30;
    state.beds.push({ crop: null, growth: 0, moisture: 2, fertility: 3 }, { crop: null, growth: 0, moisture: 2, fertility: 3 });
    state.expanded = true;
    return notify(state, 'Two east beds opened beneath the lantern string.');
  }
  return notify(state, 'That market stall is closed for the evening.');
}

export function restartGarden() {
  const state = freshGarden();
  state.mode = 'playing';
  return state;
}
