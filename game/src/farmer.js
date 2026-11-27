// The farmer: he runs in from the left, waving his pitchfork, and never gives up.
// His gap behind the turkey is the run's real health bar — hit an obstacle and he
// gains, dash or snack and he falls behind. At gap 0 he grabs the turkey.

import { FARMER, FIELD } from './config.js';

export function createFarmer() {
  const farmer = {
    /** Pixels behind the turkey's left edge; 0 is caught. */
    gap: FARMER.startGap,
    /** Animation clock for the run cycle and the angry arm-wave. */
    runTime: 0,
    /** How worked up he looks: 0 calm-ish, 1 right on the turkey's tail. */
    rage: 0,
    /** True in the half-second after a catch, while he hauls the turkey off. */
    celebrating: false,
  };

  function reset() {
    farmer.gap = FARMER.startGap;
    farmer.runTime = 0;
    farmer.rage = 0;
    farmer.celebrating = false;
  }

  /** Screen x of the farmer's feet, from the turkey's x and the gap. */
  function screenX(turkeyX) {
    return turkeyX - farmer.gap - 70;
  }

  function step(dt, stageIndex, turkeyHidden) {
    farmer.runTime += dt;
    // He creeps closer on his own; hiding in hay makes him lose the scent.
    if (turkeyHidden) farmer.gap += FARMER.lossWhileHidden * dt;
    else farmer.gap -= FARMER.creepPerSecond[stageIndex] * dt;
    farmer.gap = Math.max(0, farmer.gap);
    farmer.rage = Math.max(0, Math.min(1, 1 - farmer.gap / FARMER.startGap));
  }

  function gainOnHit() {
    farmer.gap = Math.max(0, farmer.gap - FARMER.gainOnHit);
  }

  function gainOnDash() {
    farmer.gap += FARMER.lossOnDash;
  }

  function gainOnCorn() {
    farmer.gap += FARMER.lossOnCorn;
  }

  function caught() {
    return farmer.gap <= FARMER.catchGap;
  }

  function throwBack() {
    farmer.gap = FARMER.resetGap;
    farmer.celebrating = false;
  }

  function celebrate() {
    farmer.celebrating = true;
  }

  return {
    farmer, reset, screenX, step, gainOnHit, gainOnDash, gainOnCorn,
    caught, throwBack, celebrate,
    groundY: FIELD.groundY,
  };
}
