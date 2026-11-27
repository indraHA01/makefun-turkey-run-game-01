// The turkey: position, velocity, and the moves — run, jump, slide, dash, hide.
// Physics lives here; the world decides what the moves mean, the renderer draws them.

import { FIELD, TURKEY } from './config.js';

export function createTurkey() {
  const turkey = {
    x: TURKEY.homeX,
    y: FIELD.groundY - TURKEY.height,
    vx: 0,
    vy: 0,
    width: TURKEY.width,
    height: TURKEY.height,
    onGround: true,
    sliding: false,
    hidden: false,
    dashing: false,
    dashLeft: 0,
    stamina: TURKEY.staminaMax,
    invulnerableLeft: 0,
    /** Animation clock: legs, bob and wing flap all read this. */
    runTime: 0,
    /** -1 while facing the farmer (never), 1 while running right. */
    facing: 1,
  };

  function reset() {
    turkey.x = TURKEY.homeX;
    turkey.y = FIELD.groundY - TURKEY.height;
    turkey.vx = 0;
    turkey.vy = 0;
    turkey.onGround = true;
    turkey.sliding = false;
    turkey.hidden = false;
    turkey.dashing = false;
    turkey.dashLeft = 0;
    turkey.stamina = TURKEY.staminaMax;
    turkey.invulnerableLeft = 0;
    turkey.runTime = 0;
  }

  function jump() {
    if (!turkey.onGround || turkey.hidden) return false;
    turkey.vy = -TURKEY.jumpSpeed;
    turkey.onGround = false;
    turkey.sliding = false;
    return true;
  }

  function dash() {
    if (turkey.dashing || turkey.stamina < TURKEY.dashCost || turkey.hidden) return false;
    turkey.dashing = true;
    turkey.dashLeft = TURKEY.dashTime;
    turkey.stamina -= TURKEY.dashCost;
    return true;
  }

  /**
   * One fixed step. `steer` is -1/0/1 from the keys, `hide` is Down held,
   * `worldSpeed` is how fast the ground scrolls under the turkey.
   */
  function step(dt, steer, hide, worldSpeed) {
    turkey.runTime += dt;
    turkey.stamina = Math.min(TURKEY.staminaMax, turkey.stamina + TURKEY.staminaRegen * dt);
    if (turkey.invulnerableLeft > 0) turkey.invulnerableLeft -= dt;

    // Steering: drift toward home, faster when the player pushes.
    const targetX = TURKEY.homeX + steer * 170;
    turkey.x += (targetX - turkey.x) * Math.min(1, dt * 6);
    turkey.x = Math.max(TURKEY.minX, Math.min(TURKEY.maxX, turkey.x));

    turkey.sliding = hide && turkey.onGround && !turkey.hidden;
    if (turkey.dashing) {
      turkey.dashLeft -= dt;
      turkey.x += TURKEY.dashSpeed * dt;
      if (turkey.dashLeft <= 0) turkey.dashing = false;
    }

    // Gravity and the ground.
    turkey.vy += TURKEY.gravity * dt;
    turkey.y += turkey.vy * dt;
    const floor = FIELD.groundY - turkey.height;
    if (turkey.y >= floor) {
      turkey.y = floor;
      turkey.vy = 0;
      turkey.onGround = true;
    } else {
      turkey.onGround = false;
    }
    void worldSpeed;
  }

  /** The hitbox shrinks while sliding, so low branches pass overhead. */
  function hitbox() {
    if (turkey.sliding) return { x: turkey.x + 6, y: turkey.y + turkey.height - 26, width: turkey.width - 12, height: 26 };
    return { x: turkey.x + 8, y: turkey.y + 4, width: turkey.width - 16, height: turkey.height - 4 };
  }

  return { turkey, reset, jump, dash, step, hitbox };
}
