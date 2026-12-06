// Sound with no files: short WebAudio oscillator notes, created on first use (browsers only
// allow audio after a gesture). Every call is safe before that — it simply does nothing.

const NOTES = {
  valid: [523.25, 659.25, 783.99],
  miss: [196.0],
  hint: [440.0, 554.37],
  round: [392.0, 523.25, 659.25, 783.99],
  over: [523.25, 392.0, 329.63, 261.63],
  click: [660.0],
};

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context !== null) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      return null;
    }
    return context;
  }

  function tone(frequency, start, length, gain) {
    const ctx = ensure();
    if (ctx === null || muted) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const oscillator = ctx.createOscillator();
    const envelope = ctx.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    envelope.gain.setValueAtTime(0.0001, ctx.currentTime + start);
    envelope.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + start + 0.02);
    envelope.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + length);
    oscillator.connect(envelope);
    envelope.connect(ctx.destination);
    oscillator.start(ctx.currentTime + start);
    oscillator.stop(ctx.currentTime + start + length + 0.05);
  }

  return {
    /** Unlock audio from a user gesture (a key press or a click). */
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    /** Play one of the named phrases. */
    play(name) {
      const phrase = NOTES[name];
      if (!phrase) return;
      for (let i = 0; i < phrase.length; i += 1) tone(phrase[i], i * 0.07, 0.16, 0.12);
    },
  };
}
