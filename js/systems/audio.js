export function createAudioSystem(state) {
  let ctx = null;
  let ambientGain = null;
  let ambientOsc = null;

  const volumeRatio = () => {
    const vol = Number(state.get()?.settings?.volume ?? 70);
    return Math.max(0, Math.min(1, vol / 100));
  };

  const ensureContext = () => {
    if (typeof window === "undefined") return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  };

  const tone = (freq, duration = 0.16, type = "sine", gainScale = 0.08, delay = 0) => {
    const audio = ensureContext();
    const vol = volumeRatio();
    if (!audio || vol <= 0) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, vol * gainScale), now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  };

  return {
    playCue(type) {
      if (volumeRatio() <= 0) return;
      if (type === "discover") {
        tone(523.25, 0.12, "triangle", 0.07, 0);
        tone(659.25, 0.22, "triangle", 0.07, 0.08);
      } else if (type === "analyze") {
        tone(440, 0.14, "sine", 0.06, 0);
        tone(554.37, 0.18, "sine", 0.06, 0.07);
      } else if (type === "connect") {
        tone(392.0, 0.15, "triangle", 0.07, 0);
        tone(493.88, 0.25, "triangle", 0.07, 0.06);
      } else if (type === "contradict") {
        tone(220, 0.18, "sawtooth", 0.04, 0);
        tone(233.08, 0.24, "sawtooth", 0.04, 0.05);
      } else if (type === "interview") {
        tone(329.63, 0.12, "sine", 0.05, 0);
      } else if (type === "location") {
        tone(196.0, 0.14, "sine", 0.05, 0);
        tone(246.94, 0.16, "sine", 0.04, 0.05);
      } else if (type === "ending-good") {
        tone(261.63, 0.45, "triangle", 0.07, 0);
        tone(329.63, 0.45, "triangle", 0.06, 0.12);
        tone(392.0, 0.65, "triangle", 0.07, 0.24);
      } else if (type === "ending-warn") {
        tone(220.0, 0.45, "sine", 0.06, 0);
        tone(261.63, 0.55, "sine", 0.05, 0.15);
      } else if (type === "ending-dark") {
        tone(146.83, 0.6, "sawtooth", 0.035, 0);
        tone(155.56, 0.7, "sine", 0.05, 0.18);
      }
    },
    syncVolume() {
      if (ambientGain && ctx) {
        ambientGain.gain.setTargetAtTime(volumeRatio() * 0.018, ctx.currentTime, 0.08);
      }
    },
    setAmbient(active) {
      const audio = ensureContext();
      if (!audio) return;
      if (!active) {
        if (ambientOsc) {
          try { ambientOsc.stop(); } catch {}
          ambientOsc = null;
          ambientGain = null;
        }
        return;
      }
      if (ambientOsc) {
        this.syncVolume();
        return;
      }
      const osc = audio.createOscillator();
      const filter = audio.createBiquadFilter();
      const gain = audio.createGain();
      osc.type = "triangle";
      osc.frequency.value = 55;
      filter.type = "lowpass";
      filter.frequency.value = 160;
      gain.gain.value = volumeRatio() * 0.018;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(audio.destination);
      osc.start();
      ambientOsc = osc;
      ambientGain = gain;
    }
  };
}
