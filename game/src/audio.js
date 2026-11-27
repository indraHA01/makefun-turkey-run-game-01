// All sound is synthesised with WebAudio — no audio files, no network.
// A gobble, a jump blip, a corn ding, a hit thud and two little jingles, plus a
// quiet bass-and-hat loop that starts on the first user gesture.

export function createAudio() {
  let context = null;
  let master = null;
  let musicTimer = null;
  let muted = false;
  let musicOn = false;

  function ensure() {
    if (context) return true;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0.5;
      master.connect(context.destination);
      return true;
    } catch {
      return false;
    }
  }

  /** Resume the context from a user gesture; browsers block sound before one. */
  function unlock() {
    if (!ensure()) return;
    if (context.state === 'suspended') context.resume().catch(() => {});
  }

  function tone({ type = 'sine', from = 440, to = null, at = 0, dur = 0.15, vol = 0.3 }) {
    if (!context || muted) return;
    const t0 = context.currentTime + at;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t0);
    if (to !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise({ at = 0, dur = 0.2, vol = 0.3, low = 400 }) {
    if (!context || muted) return;
    const t0 = context.currentTime + at;
    const length = Math.max(1, Math.floor(context.sampleRate * dur));
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = low;
    const gain = context.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(t0);
  }

  /** The turkey's own voice: three fast descending clucks. */
  function gobble() {
    tone({ type: 'square', from: 520, to: 300, dur: 0.09, vol: 0.16 });
    tone({ type: 'square', from: 460, to: 260, at: 0.1, dur: 0.09, vol: 0.16 });
    tone({ type: 'square', from: 580, to: 320, at: 0.2, dur: 0.12, vol: 0.18 });
  }

  function jump() {
    tone({ type: 'sine', from: 280, to: 620, dur: 0.16, vol: 0.22 });
  }

  function dash() {
    noise({ dur: 0.18, vol: 0.18, low: 2400 });
  }

  function pickup() {
    tone({ type: 'sine', from: 880, to: 880, dur: 0.08, vol: 0.22 });
    tone({ type: 'sine', from: 1318, to: 1318, at: 0.07, dur: 0.12, vol: 0.22 });
  }

  function feather() {
    [523, 659, 784, 1046].forEach((f, i) => tone({ type: 'triangle', from: f, at: i * 0.07, dur: 0.14, vol: 0.2 }));
  }

  function hit() {
    noise({ dur: 0.25, vol: 0.4, low: 500 });
    tone({ type: 'sawtooth', from: 160, to: 60, dur: 0.3, vol: 0.25 });
  }

  function caught() {
    [392, 330, 262, 196].forEach((f, i) => tone({ type: 'sawtooth', from: f, at: i * 0.16, dur: 0.2, vol: 0.2 }));
  }

  function escaped() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone({ type: 'triangle', from: f, at: i * 0.09, dur: 0.18, vol: 0.22 }));
  }

  function click() {
    tone({ type: 'sine', from: 700, to: 500, dur: 0.06, vol: 0.15 });
  }

  /** A lazy two-bar bass line with a hat tick; quiet enough to sit under the game. */
  function startMusic() {
    if (!ensure() || musicOn || muted) return;
    musicOn = true;
    const bassNotes = [110, 110, 131, 98, 110, 110, 147, 131];
    let step = 0;
    musicTimer = window.setInterval(() => {
      if (muted || !context) return;
      const note = bassNotes[step % bassNotes.length];
      tone({ type: 'triangle', from: note, dur: 0.22, vol: 0.12 });
      if (step % 2 === 0) noise({ dur: 0.03, vol: 0.05, low: 6000 });
      step += 1;
    }, 240);
  }

  function stopMusic() {
    if (musicTimer !== null) window.clearInterval(musicTimer);
    musicTimer = null;
    musicOn = false;
  }

  function toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.5;
    return muted;
  }

  return {
    unlock, gobble, jump, dash, pickup, feather, hit, caught, escaped, click,
    startMusic, stopMusic, toggleMute,
    isMuted() { return muted; },
  };
}
