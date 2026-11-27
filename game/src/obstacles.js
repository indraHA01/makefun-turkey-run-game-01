// Everything the turkey meets on the road: fences to jump, hay bales to slide
// under, the farmer's thrown carving knives, the oven's flame jets, corn to eat,
// a rare golden feather, and haystacks to hide in. One fixed pool, recycled.

import { FIELD, OBSTACLE, POOL_SIZE, SPAWN } from './config.js';

export const KIND_FENCE = 'fence';
export const KIND_BALE = 'bale';
export const KIND_KNIFE = 'knife';
export const KIND_OVEN = 'oven';
export const KIND_CORN = 'corn';
export const KIND_FEATHER = 'feather';
export const KIND_HAYSTACK = 'haystack';

export function createObstacles(random) {
  const pool = [];
  for (let i = 0; i < POOL_SIZE; i += 1) {
    pool.push({ active: false, kind: KIND_CORN, x: 0, y: 0, width: 0, height: 0, speed: 0, timer: 0, phase: 0, passed: false });
  }
  let spawnIn = 1.2;

  function free() {
    for (const item of pool) if (!item.active) return item;
    return null;
  }

  function spawn(kind, x, y, width, height, speed) {
    const item = free();
    if (!item) return null;
    item.active = true;
    item.kind = kind;
    item.x = x;
    item.y = y;
    item.width = width;
    item.height = height;
    item.speed = speed;
    item.timer = 0;
    item.phase = random.next() * Math.PI * 2;
    item.passed = false;
    return item;
  }

  function spawnFence(x) {
    spawn(KIND_FENCE, x, FIELD.groundY - OBSTACLE.fence.height, OBSTACLE.fence.width, OBSTACLE.fence.height, 0);
  }

  function spawnBale(x) {
    // A low branch on a post: slide under it, or jump clean over.
    spawn(KIND_BALE, x, FIELD.groundY - OBSTACLE.bale.height - 46, OBSTACLE.bale.width, OBSTACLE.bale.height, 0);
  }

  function spawnKnife(x, turkeyY) {
    // Thrown low, at the turkey's legs — jump it. (A high knife would punish
    // jumping, and this game already asks enough of one button.)
    spawn(KIND_KNIFE, x, turkeyY + random.range(-15, 15), OBSTACLE.knife.width, OBSTACLE.knife.height, random.range(60, 140));
  }

  function spawnOven(x) {
    // A stove-top jet: it sleeps, then roars flame for a beat. Time the pass.
    const item = spawn(KIND_OVEN, x, FIELD.groundY - OBSTACLE.ovenJet.height, OBSTACLE.ovenJet.width, OBSTACLE.ovenJet.height, 0);
    if (item) item.timer = random.range(0.4, 1.4);
  }

  function spawnCorn(x) {
    spawn(KIND_CORN, x, FIELD.groundY - 150 - random.range(0, 90), OBSTACLE.corn.size, OBSTACLE.corn.size, 0);
  }

  function spawnFeather(x) {
    spawn(KIND_FEATHER, x, FIELD.groundY - 190, OBSTACLE.feather.size, OBSTACLE.feather.size, 0);
  }

  function spawnHaystack(x) {
    spawn(KIND_HAYSTACK, x, FIELD.groundY - OBSTACLE.haystack.height, OBSTACLE.haystack.width, OBSTACLE.haystack.height, 0);
  }

  /** The last kind spawned: a branch and a fence never follow each other, so the
   * turkey is never asked to jump and slide at the same instant. */
  let lastKind = null;

  /**
   * Pick the next thing to appear. Stage 0 is fences and corn; the barn adds
   * bales and knives; the kitchen adds oven jets and throws knives faster.
   */
  function spawnNext(stageIndex, distance) {
    const x = FIELD.width + 60;
    const roll = random.next();
    let kind;
    if (stageIndex === 0) {
      if (roll < 0.34) kind = KIND_FENCE;
      else if (roll < 0.52) kind = KIND_CORN;
      else if (roll < 0.66) kind = KIND_CORN;
      else if (roll < 0.8) kind = KIND_BALE;
      else if (roll < 0.9) kind = KIND_HAYSTACK;
      else kind = KIND_FEATHER;
    } else if (stageIndex === 1) {
      if (roll < 0.26) kind = KIND_FENCE;
      else if (roll < 0.44) kind = KIND_KNIFE;
      else if (roll < 0.6) kind = KIND_BALE;
      else if (roll < 0.76) kind = KIND_CORN;
      else if (roll < 0.88) kind = KIND_HAYSTACK;
      else kind = KIND_FEATHER;
    } else {
      if (roll < 0.3) kind = KIND_OVEN;
      else if (roll < 0.52) kind = KIND_KNIFE;
      else if (roll < 0.68) kind = KIND_FENCE;
      else if (roll < 0.82) kind = KIND_CORN;
      else if (roll < 0.92) kind = KIND_HAYSTACK;
      else kind = KIND_FEATHER;
    }
    // A branch right after a fence (or the reverse) asks for two moves at once:
    // swap the second one for corn.
    const jumpKind = kind === KIND_FENCE || kind === KIND_OVEN;
    const lastJumpKind = lastKind === KIND_FENCE || lastKind === KIND_OVEN;
    if ((kind === KIND_BALE && lastJumpKind) || (jumpKind && lastKind === KIND_BALE)) kind = KIND_CORN;
    lastKind = kind;
    if (kind === KIND_FENCE) spawnFence(x);
    else if (kind === KIND_BALE) spawnBale(x);
    else if (kind === KIND_KNIFE) spawnKnife(x, FIELD.groundY - 45);
    else if (kind === KIND_OVEN) spawnOven(x);
    else if (kind === KIND_CORN) spawnCorn(x);
    else if (kind === KIND_FEATHER) spawnFeather(x);
    else if (kind === KIND_HAYSTACK) spawnHaystack(x);
    void distance;
  }

  function reset() {
    for (const item of pool) item.active = false;
    spawnIn = 1.2;
    lastKind = null;
  }

  /**
   * Scroll everything left at `worldSpeed`; knives also fly left on their own.
   * Oven jets tick their on/off timer. Returns the obstacles still on screen.
   */
  function step(dt, worldSpeed, stageIndex, distance) {
    spawnIn -= dt;
    if (spawnIn <= 0) {
      spawnNext(stageIndex, distance);
      const interval = Math.max(SPAWN.min, SPAWN.interval * Math.pow(SPAWN.scale, stageIndex));
      spawnIn = interval * random.range(0.8, 1.25);
    }
    for (const item of pool) {
      if (!item.active) continue;
      item.x -= worldSpeed * dt;
      if (item.kind === KIND_KNIFE) item.x -= item.speed * dt;
      if (item.kind === KIND_OVEN) {
        item.timer -= dt;
        // Cycle: 1.1 s off, 0.9 s roaring. Only the roar hurts.
        if (item.timer <= -0.9) item.timer = 1.1;
      }
      if (item.x + item.width < -80) item.active = false;
    }
  }

  /** The oven jet only bites while its flame is up. */
  function ovenIsHot(item) {
    return item.kind === KIND_OVEN && item.timer <= 0;
  }

  function activeItems() {
    return pool.filter((item) => item.active);
  }

  return { reset, step, spawnNext, activeItems, ovenIsHot, pool };
}
