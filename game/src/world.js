// The world: one run's state and the rules that move it — distance, score, lives,
// stages, pickups, hits, hiding, and the caught / escaped endings.
// The renderer only reads `state`; the loop only calls `step`.

import { DISTANCE_POINTS, ESCAPE_AT, FIELD, LIVES, OBSTACLE, STAGES, STEP } from './config.js';
import { createTurkey } from './player.js';
import { createFarmer } from './farmer.js';
import {
  KIND_BALE, KIND_CORN, KIND_FEATHER, KIND_FENCE, KIND_HAYSTACK, KIND_KNIFE, KIND_OVEN,
  createObstacles,
} from './obstacles.js';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1;
export const EVENT_PICKUP = 2;
export const EVENT_CAUGHT = 4;
export const EVENT_ESCAPED = 8;
export const EVENT_OVER = 16;
export const EVENT_STAGE = 32;
export const EVENT_HIDE = 64;

export function createWorld(random) {
  const turkey = createTurkey();
  const farmer = createFarmer();
  const obstacles = createObstacles(random);

  const state = {
    score: 0,
    distance: 0,
    lives: LIVES,
    stageIndex: 0,
    speed: STAGES[0].speed,
    cornEaten: 0,
    feathers: 0,
    hides: 0,
    bestCombo: 0,
    /** The run's own clock, for the end screen's time. */
    time: 0,
    /** True while the turkey is ducked inside a haystack. */
    hidingInHay: false,
    /** The haystack currently hiding the turkey, if any. */
    haystack: null,
    escaped: false,
    caught: false,
    /** Short freeze after a hit so one knife can't take two lives. */
    hitFreeze: 0,
  };

  function reset() {
    state.score = 0;
    state.distance = 0;
    state.lives = LIVES;
    state.stageIndex = 0;
    state.speed = STAGES[0].speed;
    state.cornEaten = 0;
    state.feathers = 0;
    state.hides = 0;
    state.bestCombo = 0;
    state.time = 0;
    state.hidingInHay = false;
    state.haystack = null;
    state.escaped = false;
    state.caught = false;
    state.hitFreeze = 0;
    turkey.reset();
    farmer.reset();
    obstacles.reset();
  }

  function stageFor(distance) {
    let index = 0;
    for (let i = 0; i < STAGES.length; i += 1) {
      if (distance >= STAGES[i].at) index = i;
    }
    return index;
  }

  function overlaps(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  function hideInHay() {
    if (state.hidingInHay) return false;
    const box = turkey.hitbox();
    for (const item of obstacles.activeItems()) {
      if (item.kind !== KIND_HAYSTACK) continue;
      if (box.x + box.width > item.x + 10 && box.x < item.x + item.width - 10 && turkey.turkey.onGround) {
        state.hidingInHay = true;
        state.haystack = item;
        state.hides += 1;
        turkey.turkey.hidden = true;
        return true;
      }
    }
    return false;
  }

  function leaveHay() {
    if (!state.hidingInHay) return;
    state.hidingInHay = false;
    state.haystack = null;
    turkey.turkey.hidden = false;
  }

  /**
   * One fixed step of a live run. `steer` -1/0/1, `hideHeld` Down held,
   * `hidePressed` the Down edge (duck into a haystack), `jump`/`dash` edges.
   * Returns an events bitmask the loop turns into sound and announcements.
   */
  function step(dt, steer, hideHeld, hidePressed, jump, dash) {
    let events = EVENT_NONE;
    state.time += dt;
    if (state.hitFreeze > 0) state.hitFreeze -= dt;

    // Hiding: duck in on the Down edge, pop out when the player moves or jumps.
    if (hidePressed && !state.hidingInHay) {
      if (hideInHay()) events |= EVENT_HIDE;
    }
    if (state.hidingInHay && (jump || steer !== 0 || !hideHeld)) leaveHay();

    if (jump && turkey.jump()) events |= EVENT_NONE;
    if (dash && turkey.dash()) {
      farmer.gainOnDash();
      events |= EVENT_NONE;
    }

    const stageIndex = stageFor(state.distance);
    if (stageIndex !== state.stageIndex) {
      state.stageIndex = stageIndex;
      state.speed = STAGES[stageIndex].speed;
      events |= EVENT_STAGE;
    }

    turkey.step(dt, steer, hideHeld, state.speed);
    farmer.step(dt, state.stageIndex, state.hidingInHay);
    obstacles.step(dt, state.speed, state.stageIndex, state.distance);

    // The road rolls on: distance and its points (kept fractional, shown floored).
    const metres = (state.speed * dt) / 12;
    state.distance += metres;
    state.score += metres * DISTANCE_POINTS;

    // Hidden turkeys can't be hit — the farmer walks right past the haystack.
    const box = turkey.hitbox();
    if (!state.hidingInHay && state.hitFreeze <= 0 && turkey.turkey.invulnerableLeft <= 0) {
      for (const item of obstacles.activeItems()) {
        let hit = false;
        if (item.kind === KIND_FENCE || item.kind === KIND_BALE) {
          hit = overlaps(box, item);
        } else if (item.kind === KIND_KNIFE) {
          hit = overlaps(box, { x: item.x + 6, y: item.y + 2, width: item.width - 12, height: item.height - 4 });
        } else if (item.kind === KIND_OVEN) {
          hit = obstacles.ovenIsHot(item) && overlaps(box, { x: item.x + 8, y: item.y, width: item.width - 16, height: item.height });
        }
        if (hit) {
          item.active = false;
          state.lives -= 1;
          state.hitFreeze = 0.6;
          turkey.turkey.invulnerableLeft = 1.6;
          farmer.gainOnHit();
          events |= EVENT_HIT;
          if (state.lives <= 0) {
            state.caught = true;
            events |= EVENT_CAUGHT | EVENT_OVER;
            return events;
          }
          break;
        }
      }
    }

    // Pickups: corn and the golden feather. The knife and oven never count as passed.
    for (const item of obstacles.activeItems()) {
      if (item.kind === KIND_CORN || item.kind === KIND_FEATHER) {
        if (overlaps(box, { x: item.x - 6, y: item.y - 6, width: item.width + 12, height: item.height + 12 })) {
          item.active = false;
          if (item.kind === KIND_CORN) {
            state.score += OBSTACLE.corn.points;
            state.cornEaten += 1;
            farmer.gainOnCorn();
            events |= EVENT_PICKUP;
          } else {
            state.score += OBSTACLE.feather.points;
            state.feathers += 1;
            farmer.gainOnCorn();
            farmer.gainOnCorn();
            events |= EVENT_PICKUP;
          }
        }
      }
    }

    // The farmer catches up: one life, thrown back, and the chase resumes.
    if (farmer.caught() && !state.hidingInHay) {
      state.lives -= 1;
      farmer.throwBack();
      farmer.celebrate();
      turkey.turkey.invulnerableLeft = 1.6;
      state.hitFreeze = 0.6;
      events |= EVENT_CAUGHT | EVENT_HIT;
      if (state.lives <= 0) {
        state.caught = true;
        events |= EVENT_OVER;
        return events;
      }
    }

    // The finish line: 1500 m, past the kitchen door, and the turkey is free.
    if (state.distance >= ESCAPE_AT) {
      state.escaped = true;
      events |= EVENT_ESCAPED | EVENT_OVER;
      return events;
    }

    return events;
  }

  /** A slow amble for the title screen: the turkey jogs in place, nothing hurts. */
  function stepTitle(dt) {
    state.time += dt;
    turkey.step(dt, 0, false, 0);
    farmer.step(dt, 0, false);
    farmer.farmer.gap = 300 + Math.sin(state.time * 0.8) * 40;
  }

  return {
    state, turkey: turkey.turkey, farmer: farmer.farmer, obstacles,
    reset, step, stepTitle, stageFor, hideInHay, leaveHay,
    stageName() { return STAGES[state.stageIndex].name; },
    stepSeconds: STEP,
    groundY: FIELD.groundY,
  };
}
