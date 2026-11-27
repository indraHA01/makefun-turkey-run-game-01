// Keyboard + mouse, read as one input: held direction, and edge-triggered actions
// the game loop consumes once (jump, dash, hide, confirm, pause, mute).
// Arrow keys / WASD steer, Space / Up / W jump, Down / S slide or hide, Shift dash,
// Enter / Space confirm, P pause, M mute. Clicking the canvas confirms too.

export const ACTION_JUMP = 1;
export const ACTION_DASH = 2;
export const ACTION_HIDE = 4;
export const ACTION_CONFIRM = 8;
export const ACTION_PAUSE = 16;
export const ACTION_MUTE = 32;

const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);
const HIDE_KEYS = new Set(['ArrowDown', 'KeyS']);
const DASH_KEYS = new Set(['ShiftLeft', 'ShiftRight']);
const CONFIRM_KEYS = new Set(['Enter', 'NumpadEnter']);
const LEFT_KEYS = new Set(['ArrowLeft', 'KeyA']);
const RIGHT_KEYS = new Set(['ArrowRight', 'KeyD']);

export function createInput(canvas) {
  const held = new Set();
  let actions = 0;
  let hideHeld = false;
  let mouse = { x: 0, y: 0, clicked: false };

  function press(code) {
    if (JUMP_KEYS.has(code)) actions |= ACTION_JUMP;
    if (DASH_KEYS.has(code)) actions |= ACTION_DASH;
    if (CONFIRM_KEYS.has(code) || JUMP_KEYS.has(code)) actions |= ACTION_CONFIRM;
    if (code === 'KeyP' || code === 'Escape') actions |= ACTION_PAUSE;
    if (code === 'KeyM') actions |= ACTION_MUTE;
    held.add(code);
  }

  function onKeyDown(event) {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
      event.preventDefault();
    }
    if (!event.repeat) press(event.code);
  }

  function onKeyUp(event) {
    held.delete(event.code);
  }

  function onMouseDown(event) {
    const rect = canvas.getBoundingClientRect();
    mouse = { x: event.clientX - rect.left, y: event.clientY - rect.top, clicked: true };
    actions |= ACTION_CONFIRM;
  }

  function onMouseMove(event) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = event.clientX - rect.left;
    mouse.y = event.clientY - rect.top;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousedown', onMouseDown);
  canvas.addEventListener('mousemove', onMouseMove);

  return {
    /** -1 left, 0 still, 1 right — from held keys. */
    direction() {
      const left = [...LEFT_KEYS].some((k) => held.has(k));
      const right = [...RIGHT_KEYS].some((k) => held.has(k));
      return (right ? 1 : 0) - (left ? 1 : 0);
    },
    /** True while Down / S is held (slide, or duck into a haystack). */
    hiding() {
      return [...HIDE_KEYS].some((k) => held.has(k));
    },
    /** Actions since the last call, then cleared. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** Mouse position in canvas CSS pixels, plus whether it just clicked. */
    takeMouse() {
      const taken = mouse;
      mouse = { x: taken.x, y: taken.y, clicked: false };
      return taken;
    },
    /** The hide key edge: true once per press, for ducking into a haystack. */
    takeHidePress() {
      const pressed = [...HIDE_KEYS].some((k) => held.has(k)) && !hideHeld;
      hideHeld = [...HIDE_KEYS].some((k) => held.has(k));
      return pressed;
    },
  };
}
