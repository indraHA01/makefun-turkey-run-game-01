// The screenshot scenes behind ?shot=start|play|kitchen|end. Each one plays the real
// rules forward from a fresh world for a fixed time, steered by a simple autopilot
// (jump the fence or the knife, slide under the branch, dash when the farmer closes
// in, chase the corn), so the frame is what a real game looks like and the same
// seed always gives the same frame.

import { FIELD, STEP, TURKEY } from './config.js';
import { EVENT_OVER } from './world.js';
import { KIND_BALE, KIND_FENCE, KIND_KNIFE, KIND_OVEN } from './obstacles.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 4;
const PLAY_SECONDS = 18;
const KITCHEN_SECONDS = 24;
const END_LIMIT_SECONDS = 600;
const SIM_STEP = 1 / 30;
const SIM_HORIZON = 1.2;

/** Feet height above the ground `t` seconds after a jump started now. */
function feetAt(t) {
  const airTime = (2 * TURKEY.jumpSpeed) / TURKEY.gravity;
  if (t < 0 || t >= airTime) return 0;
  return TURKEY.jumpSpeed * t - 0.5 * TURKEY.gravity * t * t;
}

/**
 * Would the turkey survive the next stretch if it jumps now (`jump` true),
 * slides (`slide` true) or just keeps running? Samples the jump arc against
 * every obstacle's path, in ground-relative heights. A jump is only checked
 * until it lands — what arrives after that is the next jump's problem, and
 * 0.4 s on the ground is enough to start it.
 */
function moveIsSafe(world, jump, slide) {
  const { state } = world;
  const turkey = world.turkey;
  const speed = state.speed;
  const airTime = (2 * TURKEY.jumpSpeed) / TURKEY.gravity;
  const horizon = jump ? airTime + 0.02 : SIM_HORIZON;
  for (let t = SIM_STEP; t <= horizon; t += SIM_STEP) {
    const feet = jump ? feetAt(t) : 0;
    const boxBottom = feet + 4;
    const boxTop = feet + (slide ? 26 : 52);
    for (const item of world.obstacles.activeItems()) {
      if (item.kind !== KIND_FENCE && item.kind !== KIND_BALE && item.kind !== KIND_KNIFE && item.kind !== KIND_OVEN) continue;
      const extra = item.kind === KIND_KNIFE ? item.speed : 0;
      const ox = item.x - (speed + extra) * t;
      if (ox + item.width < turkey.x || ox > turkey.x + turkey.width) continue;
      if (item.kind === KIND_OVEN) {
        const timer = item.timer - t;
        if (timer > 0 || timer <= -0.9) continue;
      }
      const obsBottom = FIELD.groundY - (item.y + item.height);
      const obsTop = FIELD.groundY - item.y;
      if (boxTop > obsBottom && boxBottom < obsTop) return false;
    }
  }
  return true;
}

export function autopilot(world) {
  const { state } = world;
  const turkey = world.turkey;
  let jump = false;
  let dash = false;
  let steer = 0;
  let hide = false;

  // The nearest thing that must be jumped or slid under: fences, low knives
  // and oven jets are jumped; the branch is slid under.
  let danger = null;
  let dangerX = Infinity;
  for (const item of world.obstacles.activeItems()) {
    if (item.kind !== KIND_FENCE && item.kind !== KIND_BALE && item.kind !== KIND_KNIFE && item.kind !== KIND_OVEN) continue;
    if (item.x < turkey.x || item.x > turkey.x + 460) continue;
    if (item.x < dangerX) { dangerX = item.x; danger = item; }
  }
  if (danger && turkey.onGround) {
    const gap = dangerX - (turkey.x + turkey.width);
    // Knives fly at the turkey on top of the scroll, so they arrive sooner.
    const effSpeed = state.speed + (danger.kind === KIND_KNIFE ? danger.speed : 0);
    const timeTo = gap / effSpeed;
    if (danger.kind === KIND_BALE && timeTo < 0.6) {
      // Slide under the branch — but only if sliding is safe past everything near.
      if (moveIsSafe(world, false, true)) hide = true;
    } else if ((danger.kind === KIND_FENCE || danger.kind === KIND_KNIFE || danger.kind === KIND_OVEN) && timeTo < 0.5) {
      // Jump, but only if the whole arc clears every obstacle in the way —
      // a branch in the flight path vetoes it.
      if (moveIsSafe(world, true, false)) jump = true;
      else if (moveIsSafe(world, false, true)) hide = true;
    }
  }

  // Chase the lowest corn by steering toward it — never while danger is near:
  // steering shifts the turkey's x and breaks the jump timing.
  let corn = null;
  if (!danger) {
    for (const item of world.obstacles.activeItems()) {
      if (item.kind !== 'corn' && item.kind !== 'feather') continue;
      if (corn === null || item.y > corn.y) corn = item;
    }
  }
  if (corn) {
    const centre = turkey.x + turkey.width / 2;
    const target = corn.x + corn.width / 2;
    steer = target > centre + 10 ? 1 : target < centre - 10 ? -1 : 0;
  }

  // Dash when the farmer is breathing down the turkey's neck — never into danger.
  if (world.farmer.gap < 140 && turkey.stamina > 40 && !danger) dash = true;

  return { steer, jump, dash, hide, hidePressed: false };
}

/** Run the world forward `seconds`, steering with the autopilot. */
function playForward(world, seconds) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const move = autopilot(world);
    const events = world.step(STEP, move.steer, move.hide, move.hidePressed, move.jump, move.dash);
    if (events & EVENT_OVER) return true;
  }
  return false;
}

/**
 * Set `world` to the named scene and return the screen to draw over it and the
 * best score to show. start: title over an idling farm. play: mid-run in the
 * farmyard. kitchen: mid-run in the kitchen, oven roaring. end: caught, game over.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'kitchen' && name !== 'end') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) world.stepTitle(STEP);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'kitchen') {
    // Fast-forward the distance into the kitchen, then play a real stretch there.
    world.state.distance = 900;
    world.state.score = 900;
    world.state.stageIndex = 2;
    world.state.speed = 360;
    playForward(world, KITCHEN_SECONDS);
    return { screen: SCREEN_PLAY, best: Math.floor(world.state.score) };
  }
  if (name === 'end') {
    // A hurried player: never jump, never hide — the farmer catches up.
    const steps = Math.floor(END_LIMIT_SECONDS / STEP);
    for (let i = 0; i < steps; i += 1) {
      const events = world.step(STEP, 0, false, false, false, false);
      if (events & EVENT_OVER) break;
    }
    return { screen: SCREEN_OVER, best: Math.floor(world.state.score) };
  }
  playForward(world, PLAY_SECONDS);
  return { screen: SCREEN_PLAY, best: Math.floor(world.state.score) };
}
