// The renderer: everything the eye sees, drawn on one canvas — the autumn farm,
// the barn, the kitchen, the turkey, the farmer, the knives and the oven, the HUD
// and the title / pause / end screens. All art is drawn in code; no image files.

import { ESCAPE_AT, FIELD, PALETTE, FONT } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.width = Math.floor(FIELD.width * scale * window.devicePixelRatio);
    canvas.height = Math.floor(FIELD.height * scale * window.devicePixelRatio);
    canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
    canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
  }

  function begin() {
    ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
  }

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function ellipse(x, y, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  }

  function text(str, x, y, size, color, align = 'center', weight = '700') {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function panel(x, y, w, h) {
    ctx.fillStyle = 'rgba(36,26,18,0.88)';
    rr(x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // ---- scenery: three stages, one road ----

  function drawSky(stageIndex, time) {
    const top = stageIndex === 2 ? PALETTE.kitchenSkyTop : stageIndex === 1 ? PALETTE.barnSkyTop : PALETTE.skyTop;
    const bottom = stageIndex === 2 ? PALETTE.kitchenSkyBottom : stageIndex === 1 ? PALETTE.barnSkyBottom : PALETTE.skyBottom;
    const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    grad.addColorStop(0, top);
    grad.addColorStop(0.62, bottom);
    grad.addColorStop(0.62, bottom);
    grad.addColorStop(1, PALETTE.ground);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    // Low autumn sun, and clouds drifting with the clock.
    ctx.fillStyle = PALETTE.sun;
    ellipse(1050, 120, 54, 54);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,209,102,0.25)';
    ellipse(1050, 120, 78, 78);
    ctx.fill();
    ctx.fillStyle = PALETTE.cloud;
    for (let i = 0; i < 4; i += 1) {
      const cx = ((i * 340 + time * 12) % 1500) - 110;
      const cy = 70 + i * 36;
      ellipse(cx, cy, 62, 20);
      ctx.fill();
      ellipse(cx + 34, cy + 8, 44, 16);
      ctx.fill();
    }
  }

  function drawFarmyard(distance) {
    // Distant barn and silo, parallax slow.
    const off = (distance * 4) % 1280;
    ctx.fillStyle = PALETTE.barn;
    ctx.fillRect(180 - off, 380, 220, 180);
    ctx.fillStyle = PALETTE.barnRoof;
    ctx.beginPath();
    ctx.moveTo(160 - off, 382);
    ctx.lineTo(290 - off, 300);
    ctx.lineTo(420 - off, 382);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8dcc8';
    ctx.fillRect(276 - off, 470, 28, 90);
    ctx.fillStyle = '#c9ced6';
    ellipse(480 - off, 420, 34, 90);
    ctx.fill();
    ctx.fillStyle = '#8a93a3';
    ctx.fillRect(446 - off, 340, 68, 26);
    ctx.fill();

    // Near hills and a fence line, parallax fast.
    ctx.fillStyle = PALETTE.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, 560);
    ctx.quadraticCurveTo(320, 470, 640, 545);
    ctx.quadraticCurveTo(960, 610, 1280, 540);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();

    // Pumpkins by the road.
    const pumpOff = (distance * 12) % 420;
    for (let i = -1; i < 4; i += 1) {
      const px = i * 420 + 300 - pumpOff;
      ctx.fillStyle = PALETTE.pumpkin;
      ellipse(px, 600, 26, 20);
      ctx.fill();
      ctx.fillStyle = '#5d3a1e';
      ctx.fillRect(px - 3, 574, 6, 10);
    }
  }

  function drawBarn(distance) {
    // Timber walls and hanging lanterns; straw bales stacked at the back.
    ctx.fillStyle = PALETTE.timber;
    ctx.fillRect(0, 120, FIELD.width, 440);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let x = 0; x < FIELD.width; x += 90) ctx.fillRect(x, 120, 10, 440);
    const off = (distance * 6) % 360;
    for (let i = -1; i < 5; i += 1) {
      const bx = i * 360 + 120 - off;
      ctx.fillStyle = PALETTE.straw;
      rr(bx, 470, 150, 70, 12);
      ctx.fill();
      ctx.fillStyle = '#b98a2e';
      ctx.fillRect(bx + 10, 500, 130, 6);
      ctx.fillRect(bx + 10, 520, 130, 6);
    }
    // Lanterns swaying gently.
    for (let i = 0; i < 4; i += 1) {
      const lx = 200 + i * 300;
      const sway = Math.sin(distance * 0.02 + i) * 6;
      ctx.strokeStyle = '#2a1a0e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lx, 120);
      ctx.lineTo(lx + sway, 168);
      ctx.stroke();
      ctx.fillStyle = '#ffca3a';
      ellipse(lx + sway, 186, 16, 20);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,202,58,0.25)';
      ellipse(lx + sway, 186, 34, 40);
      ctx.fill();
    }
  }

  function drawKitchen(distance) {
    // Checkerboard tiles, a dresser, and the big oven at the back.
    const tile = 64;
    for (let y = 0; y < 10; y += 1) {
      for (let x = 0; x < 20; x += 1) {
        ctx.fillStyle = (x + y) % 2 === 0 ? PALETTE.tile : PALETTE.tileDark;
        ctx.fillRect(x * tile, y * tile, tile, tile);
      }
    }
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(0, 0, FIELD.width, 640);
    // Hanging pots, swaying as the turkey thunders past.
    const off = (distance * 3) % 1280;
    for (let i = -1; i < 3; i += 1) {
      const px = i * 420 + 200 - off;
      ctx.strokeStyle = '#23232b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, 90);
      ctx.stroke();
      ctx.fillStyle = '#4a4a55';
      ellipse(px, 130, 46, 30);
      ctx.fill();
      ctx.fillStyle = '#2c2c34';
      ellipse(px, 112, 46, 12);
      ctx.fill();
    }
    // The oven, waiting, at the far end of the kitchen.
    ctx.fillStyle = PALETTE.oven;
    ctx.fillRect(1010, 300, 220, 312);
    ctx.fillStyle = PALETTE.ovenDoor;
    rr(1030, 340, 180, 190, 10);
    ctx.fill();
    ctx.fillStyle = '#ff9f1c';
    ctx.fillRect(1050, 380, 140, 8);
    ctx.fillStyle = '#e8dcc8';
    text('OVEN', 1120, 470, 26, '#e8dcc8');
  }

  function drawGround(stageIndex, distance) {
    ctx.fillStyle = stageIndex === 2 ? '#5d3a1e' : PALETTE.ground;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = stageIndex === 2 ? '#7a4a26' : PALETTE.groundTop;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 10);
    // Road dashes rushing past.
    const off = (distance * 12) % 90;
    ctx.fillStyle = 'rgba(255,246,229,0.35)';
    for (let x = -off; x < FIELD.width; x += 90) ctx.fillRect(x, FIELD.groundY + 52, 44, 6);
  }

  // ---- the cast ----

  function drawTurkey(turkey, time) {
    const { x, y, width, height } = turkey;
    const bob = turkey.onGround ? Math.abs(Math.sin(turkey.runTime * 14)) * 4 : 0;
    const cx = x + width / 2;
    const cy = y + height / 2 - bob;
    const blink = turkey.invulnerableLeft > 0 && Math.floor(time * 12) % 2 === 0;
    if (blink) ctx.globalAlpha = 0.35;

    if (turkey.hidden) {
      // Ducked in the hay: just a tail feather poking out, and a "shhh".
      ctx.fillStyle = PALETTE.tail[1];
      ctx.beginPath();
      ctx.moveTo(cx - 6, y + 8);
      ctx.lineTo(cx + 22, y - 26);
      ctx.lineTo(cx + 30, y + 8);
      ctx.closePath();
      ctx.fill();
      text('shhh…', cx + 40, y - 30, 20, PALETTE.text);
      ctx.globalAlpha = 1;
      return;
    }

    // Tail fan: five feathers fanning behind.
    for (let i = 0; i < 5; i += 1) {
      const angle = -0.5 + i * 0.25;
      const spread = 46;
      ctx.save();
      ctx.translate(cx - 16, cy + 2);
      ctx.rotate(angle - Math.PI / 2);
      ctx.fillStyle = PALETTE.tail[i];
      ellipse(0, -spread / 2, 11, spread / 2);
      ctx.fill();
      ctx.restore();
    }
    // Body and wing.
    ctx.fillStyle = PALETTE.turkeyBody;
    ellipse(cx, cy + 4, 30, 24);
    ctx.fill();
    const flap = turkey.onGround ? Math.sin(turkey.runTime * 14) * 6 : -14;
    ctx.fillStyle = PALETTE.turkeyWing;
    ctx.save();
    ctx.translate(cx - 4, cy + 2);
    ctx.rotate(flap * 0.02);
    ellipse(-6, 0, 18, 11);
    ctx.fill();
    ctx.restore();
    // Legs: two scrabbling feet.
    const legSwing = turkey.onGround ? Math.sin(turkey.runTime * 14) * 10 : 6;
    ctx.strokeStyle = PALETTE.beak;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy + 24);
    ctx.lineTo(cx - 8 + legSwing, FIELD.groundY);
    ctx.moveTo(cx + 10, cy + 24);
    ctx.lineTo(cx + 10 - legSwing, FIELD.groundY);
    ctx.stroke();
    // Neck, head, beak, wattle, eye.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.fillRect(cx + 18, cy - 26, 12, 30);
    ctx.fillStyle = PALETTE.turkeyHead;
    ellipse(cx + 26, cy - 30, 13, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.beak;
    ctx.beginPath();
    ctx.moveTo(cx + 36, cy - 32);
    ctx.lineTo(cx + 50, cy - 28);
    ctx.lineTo(cx + 36, cy - 24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.wattle;
    ellipse(cx + 30, cy - 18, 5, 8);
    ctx.fill();
    ctx.fillStyle = '#1c1c1c';
    ellipse(cx + 30, cy - 33, 2.5, 3.5);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawFarmer(farmer, turkeyX, time) {
    const fx = turkeyX - farmer.gap - 70;
    if (fx < -140) return;
    const gy = FIELD.groundY;
    const run = Math.sin(farmer.runTime * 16) * 8;
    const rage = farmer.rage;
    // Legs pumping.
    ctx.strokeStyle = '#2c2c34';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(fx, gy - 52);
    ctx.lineTo(fx - 12 + run, gy);
    ctx.moveTo(fx + 8, gy - 52);
    ctx.lineTo(fx + 20 - run, gy);
    ctx.stroke();
    // Overalls and shirt.
    ctx.fillStyle = PALETTE.farmerOveralls;
    rr(fx - 22, gy - 108, 52, 60, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.fillRect(fx - 22, gy - 108, 52, 26);
    // Pitchfork arm, waving.
    const wave = Math.sin(time * 6) * 10;
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(fx + 24, gy - 96);
    ctx.lineTo(fx + 52, gy - 150 + wave);
    ctx.stroke();
    ctx.strokeStyle = '#c9ced6';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(fx + 52 + i * 6, gy - 150 + wave);
      ctx.lineTo(fx + 52 + i * 6, gy - 172 + wave);
      ctx.stroke();
    }
    // Head, hat, and a moustache that bristles with rage.
    ctx.fillStyle = PALETTE.farmerSkin;
    ellipse(fx + 4, gy - 128, 17, 18);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerHat;
    ellipse(fx + 4, gy - 142, 24, 8);
    ctx.fill();
    ctx.fillRect(fx - 10, gy - 166, 28, 22);
    ctx.fillStyle = '#5d3a1e';
    ctx.fillRect(fx - 4, gy - 122, 18, 6);
    // Eyes: wider the closer he gets.
    ctx.fillStyle = '#1c1c1c';
    const eyeW = 2 + rage * 2;
    ellipse(fx + 0, gy - 132, eyeW, 3);
    ctx.fill();
    ellipse(fx + 10, gy - 132, eyeW, 3);
    ctx.fill();
    if (farmer.celebrating) text('GOTCHA!', fx + 10, gy - 200, 26, PALETTE.danger);
  }

  function drawObstacle(item, time) {
    const { x, y, width, height } = item;
    if (item.kind === 'fence') {
      ctx.fillStyle = PALETTE.fence;
      ctx.fillRect(x, y, 6, height);
      ctx.fillRect(x + width - 6, y, 6, height);
      ctx.fillRect(x - 6, y + 12, width + 12, 8);
      ctx.fillRect(x - 6, y + 34, width + 12, 8);
    } else if (item.kind === 'bale') {
      // A low branch on two posts: the log fills the hitbox, leaves crown it.
      ctx.fillStyle = '#5d3a1e';
      ctx.fillRect(x + 6, y + height - 2, 8, FIELD.groundY - (y + height) + 2);
      ctx.fillRect(x + width - 14, y + height - 2, 8, FIELD.groundY - (y + height) + 2);
      ctx.fillStyle = '#7a4a26';
      rr(x, y, width, height, 10);
      ctx.fill();
      ctx.fillStyle = '#7fb069';
      for (let i = 0; i < 5; i += 1) ellipse(x + 12 + i * 16, y + 4, 12, 9);
      ctx.fill();
    } else if (item.kind === 'knife') {
      ctx.save();
      ctx.translate(x + width / 2, y + height / 2);
      ctx.rotate(Math.sin(time * 10 + item.phase) * 0.5 - 0.4);
      ctx.fillStyle = PALETTE.knifeBlade;
      ctx.beginPath();
      ctx.moveTo(-22, -6);
      ctx.lineTo(8, -8);
      ctx.lineTo(22, 0);
      ctx.lineTo(8, 8);
      ctx.lineTo(-22, 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.knifeHandle;
      rr(-24, -5, 12, 10, 3);
      ctx.fill();
      ctx.restore();
    } else if (item.kind === 'oven') {
      const hot = item.timer <= 0;
      ctx.fillStyle = PALETTE.oven;
      rr(x - 6, FIELD.groundY - 60, width + 12, 60, 8);
      ctx.fill();
      ctx.fillStyle = '#23232b';
      ctx.fillRect(x + 8, FIELD.groundY - 48, width - 16, 10);
      if (hot) {
        const flick = Math.sin(time * 22 + item.phase) * 8;
        ctx.fillStyle = PALETTE.flame;
        ctx.beginPath();
        ctx.moveTo(x, y + height);
        ctx.quadraticCurveTo(x + width / 2 + flick, y - 40, x + width, y + height);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = PALETTE.flameCore;
        ctx.beginPath();
        ctx.moveTo(x + 12, y + height);
        ctx.quadraticCurveTo(x + width / 2 - flick, y + 40, x + width - 12, y + height);
        ctx.closePath();
        ctx.fill();
      } else {
        text('…', x + width / 2, y - 14, 22, PALETTE.text);
      }
    } else if (item.kind === 'corn') {
      const bobY = Math.sin(time * 4 + item.phase) * 5;
      ctx.fillStyle = PALETTE.corn;
      rr(x, y + bobY, 16, 26, 8);
      ctx.fill();
      ctx.fillStyle = '#d9a441';
      for (let i = 0; i < 3; i += 1) ctx.fillRect(x + 3, y + 4 + bobY + i * 8, 10, 2);
      ctx.fillStyle = PALETTE.cornHusk;
      ctx.beginPath();
      ctx.moveTo(x + 2, y + 18 + bobY);
      ctx.lineTo(x - 6, y + 34 + bobY);
      ctx.lineTo(x + 8, y + 26 + bobY);
      ctx.closePath();
      ctx.fill();
    } else if (item.kind === 'feather') {
      const bobY = Math.sin(time * 5 + item.phase) * 6;
      ctx.save();
      ctx.translate(x + width / 2, y + height / 2 + bobY);
      ctx.rotate(0.5);
      ctx.fillStyle = PALETTE.featherGold;
      ellipse(0, 0, 8, 18);
      ctx.fill();
      ctx.fillStyle = '#fff3e0';
      ellipse(0, -4, 3, 12);
      ctx.fill();
      ctx.restore();
    } else if (item.kind === 'haystack') {
      ctx.fillStyle = PALETTE.hay;
      ctx.beginPath();
      ctx.moveTo(x, y + height);
      ctx.quadraticCurveTo(x + width / 2, y - 26, x + width, y + height);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#b98a2e';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.moveTo(x + 14 + i * 26, y + height - 8);
        ctx.quadraticCurveTo(x + 20 + i * 26, y + 26, x + 30 + i * 26, y + height - 8);
        ctx.stroke();
      }
      text('HIDE ↓', x + width / 2, y - 18, 16, PALETTE.text);
    }
  }

  // ---- HUD and screens ----

  function drawHud(world, best) {
    const { state } = world;
    panel(16, 14, 330, 64);
    text(`SCORE ${Math.floor(state.score)}`, 34, 34, 22, PALETTE.text, 'left');
    text(`BEST ${Math.floor(Math.max(best, state.score))}`, 34, 60, 15, PALETTE.muted, 'left');
    panel(362, 14, 250, 64);
    text(`${Math.floor(state.distance)} m  ·  ${world.stageName()}`, 382, 34, 20, PALETTE.text, 'left');
    text(state.distance >= ESCAPE_AT - 200 ? 'THE DOOR IS NEAR — RUN!' : 'ESCAPE AT 1500 m', 382, 60, 14, PALETTE.muted, 'left');

    // Lives as hearts, top right.
    for (let i = 0; i < 3; i += 1) {
      const hx = FIELD.width - 40 - i * 44;
      ctx.fillStyle = i < state.lives ? PALETTE.wattle : 'rgba(255,246,229,0.25)';
      ctx.beginPath();
      ctx.moveTo(hx, 52);
      ctx.bezierCurveTo(hx - 16, 34, hx - 26, 48, hx, 62);
      ctx.bezierCurveTo(hx + 26, 48, hx + 16, 34, hx, 52);
      ctx.fill();
    }
    // The farmer meter: how close he is, and the dash stamina under it.
    const gapFrac = Math.max(0, Math.min(1, world.farmer.gap / 420));
    panel(FIELD.width - 300, 86, 284, 54);
    text('FARMER', FIELD.width - 284, 102, 13, PALETTE.muted, 'left');
    ctx.fillStyle = 'rgba(255,246,229,0.2)';
    rr(FIELD.width - 284, 112, 200, 10, 5);
    ctx.fill();
    ctx.fillStyle = gapFrac > 0.5 ? PALETTE.good : gapFrac > 0.25 ? PALETTE.flame : PALETTE.danger;
    rr(FIELD.width - 284, 112, 200 * gapFrac, 10, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,246,229,0.2)';
    rr(FIELD.width - 284, 126, 200, 6, 3);
    ctx.fill();
    ctx.fillStyle = '#7fb069';
    rr(FIELD.width - 284, 126, 200 * (world.turkey.stamina / 100), 6, 3);
    ctx.fill();
    text('DASH', FIELD.width - 76, 129, 11, PALETTE.muted, 'left');
    // Corn and feather tally, on its own chip so clouds never wash it out.
    panel(FIELD.width - 260, 148, 244, 30);
    text(`CORN ${state.cornEaten}   FEATHER ${state.feathers}`, FIELD.width - 28, 164, 17, PALETTE.text, 'right');
  }

  function drawTitle(world, best) {
    ctx.fillStyle = 'rgba(20,12,6,0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text('GOBBLE DASH', FIELD.width / 2, 150, 92, PALETTE.text);
    text('THE GREAT THANKSGIVING ESCAPE', FIELD.width / 2, 214, 28, PALETTE.panelEdge);
    text('Thanksgiving morning. The farmer is coming with the carving knife.', FIELD.width / 2, 262, 22, PALETTE.text);
    text('Outrun him 1500 m — farmyard, barn, kitchen — and live to gobble another day.', FIELD.width / 2, 292, 22, PALETTE.text);
    panel(FIELD.width / 2 - 330, 330, 660, 150);
    text('← → / A D  steer      SPACE / ↑  jump      ↓  slide & hide in hay', FIELD.width / 2, 362, 20, PALETTE.text);
    text('SHIFT  dash      P  pause      M  sound      CLICK  works too', FIELD.width / 2, 396, 20, PALETTE.text);
    text('Corn feeds you. The golden feather is worth 50. The oven bites.', FIELD.width / 2, 430, 20, PALETTE.muted);
    text('PRESS SPACE OR CLICK TO RUN', FIELD.width / 2, 520, 30, PALETTE.panelEdge);
    if (best > 0) text(`BEST SCORE ${best}`, FIELD.width / 2, 566, 20, PALETTE.muted);
    text('An original game — no bird was harmed, one farmer was outrun.', FIELD.width / 2, 668, 15, PALETTE.muted);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(20,12,6,0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text('PAUSED', FIELD.width / 2, 320, 64, PALETTE.text);
    text('Press P or Space to keep running', FIELD.width / 2, 380, 22, PALETTE.muted);
  }

  function drawOver(world, best) {
    const { state } = world;
    ctx.fillStyle = 'rgba(20,12,6,0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    panel(FIELD.width / 2 - 360, 150, 720, 380);
    if (state.escaped) {
      text('ESCAPED!', FIELD.width / 2, 220, 64, PALETTE.good);
      text('Past the oven, out the kitchen door — the turkey lives!', FIELD.width / 2, 282, 22, PALETTE.text);
      text('The farmer is still looking under haystacks.', FIELD.width / 2, 312, 20, PALETTE.muted);
    } else {
      text('CAUGHT!', FIELD.width / 2, 220, 64, PALETTE.danger);
      text('The farmer got you… dinner is served. Gobble no more.', FIELD.width / 2, 282, 22, PALETTE.text);
      text('Tip: dash through open ground, hide in hay when he closes in.', FIELD.width / 2, 312, 20, PALETTE.muted);
    }
    text(`SCORE ${Math.floor(state.score)}    DISTANCE ${Math.floor(state.distance)} m`, FIELD.width / 2, 372, 26, PALETTE.text);
    text(`CORN ${state.cornEaten}    FEATHERS ${state.feathers}    HIDES ${state.hides}`, FIELD.width / 2, 410, 20, PALETTE.muted);
    text(`TIME ${state.time.toFixed(1)} s    BEST ${Math.max(best, Math.floor(state.score))}`, FIELD.width / 2, 442, 20, PALETTE.muted);
    text('PRESS SPACE OR CLICK TO RUN AGAIN', FIELD.width / 2, 496, 26, PALETTE.panelEdge);
  }

  // ---- the one draw call ----

  function draw(world, screen, best) {
    const { state } = world;
    fit();
    begin();
    drawSky(state.stageIndex, state.time);
    if (state.stageIndex === 0) drawFarmyard(state.distance);
    else if (state.stageIndex === 1) drawBarn(state.distance);
    else drawKitchen(state.distance);
    drawGround(state.stageIndex, state.distance);

    for (const item of world.obstacles.activeItems()) drawObstacle(item, state.time);
    drawFarmer(world.farmer, world.turkey.x, state.time);
    drawTurkey(world.turkey, state.time);

    if (screen === SCREEN_PLAY) drawHud(world, best);
    else if (screen === SCREEN_TITLE) drawTitle(world, best);
    else if (screen === SCREEN_PAUSED) { drawHud(world, best); drawPaused(); }
    else if (screen === SCREEN_OVER) drawOver(world, best);
  }

  return { draw, fit, SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_OVER };
}
