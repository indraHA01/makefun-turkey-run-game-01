// Gobble Dash — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 612 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display rate. */
export const STEP = 1 / 60;

/** The turkey: a rectangle the physics moves, the renderer draws a bird over. */
export const TURKEY = {
  width: 64,
  height: 56,
  /** Home x the turkey drifts back toward when the player is not steering. */
  homeX: 300,
  minX: 120,
  maxX: 560,
  runSpeed: 300,
  jumpSpeed: 900,
  gravity: 2350,
  /** How long a hit makes the turkey untouchable, in seconds. */
  invulnerable: 1.6,
  /** Dash: burst of forward speed, paid for from stamina. */
  dashSpeed: 620,
  dashTime: 0.32,
  dashCost: 34,
  staminaMax: 100,
  staminaRegen: 16,
};

export const LIVES = 3;

/** The farmer never stops: he gains ground when the turkey stumbles, loses it on a dash or a snack. */
export const FARMER = {
  /** Gap (px behind the turkey) at the start of a run. */
  startGap: 420,
  /** Gap 0 means caught. */
  catchGap: 0,
  /** Gap gained by the farmer every time the turkey is hit. */
  gainOnHit: 130,
  /** Gap lost when the turkey dashes clean through a stretch. */
  lossOnDash: 26,
  /** Gap lost per corn cob eaten. */
  lossOnCorn: 14,
  /** Gap lost while hidden in a haystack, per second. */
  lossWhileHidden: 60,
  /** The farmer creeps closer every second, faster in later stages. */
  creepPerSecond: [4, 7, 10],
  /** After being caught the farmer is thrown back this far. */
  resetGap: 380,
};

export const OBSTACLE = {
  fence: { width: 34, height: 74, points: 5 },
  bale: { width: 86, height: 52, points: 5 },
  knife: { width: 46, height: 18, points: 8 },
  ovenJet: { width: 56, height: 130, points: 12 },
  corn: { size: 30, points: 10 },
  feather: { size: 34, points: 50 },
  haystack: { width: 120, height: 88, points: 0 },
};

/** Seconds between spawns at stage 0, shrinking as the stages climb — but never
 * below 0.8 s: two jump obstacles closer than a jump's airtime would be unfair. */
export const SPAWN = { interval: 1.05, scale: 0.9, min: 0.8 };

export const CORN = { points: 10 };
export const FEATHER = { points: 50 };

/** Distance (metres) where each stage begins; the run ends in escape at ESCAPE_AT. */
export const STAGES = [
  { name: 'FARMYARD', at: 0, speed: 250 },
  { name: 'THE BARN', at: 400, speed: 305 },
  { name: 'THE KITCHEN', at: 900, speed: 360 },
];
export const ESCAPE_AT = 1500;

/** One metre of distance is worth this many points, on top of pickups. */
export const DISTANCE_POINTS = 1;

/** How many obstacles can exist at once; the pool is allocated once, at boot. */
export const POOL_SIZE = 96;

export const PALETTE = {
  // Farmyard: amber dusk.
  skyTop: '#f7b267',
  skyBottom: '#f4845f',
  sun: '#ffd166',
  cloud: '#fff3e0',
  hillFar: '#c98a4b',
  hillNear: '#a86f3c',
  ground: '#8a5a2b',
  groundTop: '#b07a3e',
  fence: '#6b4423',
  barn: '#9c3d2e',
  barnRoof: '#6e2a20',
  pumpkin: '#e07830',
  // The Barn: darker timber and straw.
  barnSkyTop: '#e07856',
  barnSkyBottom: '#8a4b3a',
  timber: '#5d3a1e',
  straw: '#d9a441',
  // The Kitchen: warm tiles and steel.
  kitchenSkyTop: '#e8b04b',
  kitchenSkyBottom: '#b35c33',
  tile: '#e8dcc8',
  tileDark: '#cbb89a',
  oven: '#3d3d46',
  ovenDoor: '#23232b',
  flame: '#ff9f1c',
  flameCore: '#ffe066',
  // The birds and the man.
  turkeyBody: '#8a5230',
  turkeyWing: '#6b3d20',
  tail: ['#a0522d', '#d2691e', '#e8a33c', '#c96f2e', '#8f5a23'],
  turkeyHead: '#d9c7a7',
  wattle: '#e5534b',
  beak: '#f2a541',
  knifeBlade: '#d7dce3',
  knifeHandle: '#4a2f1d',
  corn: '#f2c94c',
  cornHusk: '#7fb069',
  featherGold: '#ffd166',
  farmerShirt: '#4a7c59',
  farmerOveralls: '#3a5a8c',
  farmerSkin: '#e8b88a',
  farmerHat: '#d9a441',
  hay: '#e0b34c',
  panel: '#241a12',
  panelEdge: '#f2c94c',
  text: '#fff6e5',
  muted: '#e8c9a0',
  danger: '#e5534b',
  good: '#7fb069',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobble-dash.best';
