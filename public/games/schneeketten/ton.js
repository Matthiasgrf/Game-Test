/* GLS-Schneeketten-Chaos – Klänge mit Web Audio, ohne Dateien: Motor, Fahrtwind, Ketten-Rasseln,
   Folgetonhorn (Polizei/Notarzt), Telefon, Aufprall, Kamera, „Aua“ … Die Ton-Einstellung kommt vom Kit
   (startKit({ sound: ton }) ruft setMuted auf). */
export function createTon() {
  let ctx = null, master = null, muted = false, noise = null;
  let motor = null, wind = null, kette = null, sirene = null;

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(ctx.destination);
    const len = ctx.sampleRate * 2;
    noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }
  const unlock = () => { const c = ensure(); if (c && c.state === 'suspended') c.resume().catch(() => {}); };
  addEventListener('pointerdown', unlock, { passive: true });
  addEventListener('keydown', unlock);
  const ok = () => ctx && ctx.state === 'running' && !muted;

  function rauschQuelle() {
    const src = ctx.createBufferSource();
    src.buffer = noise; src.loop = true;
    return src;
  }
  function startMotor() {
    if (motor || !ensure()) return;
    const o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
    o1.type = 'sawtooth'; o2.type = 'square';
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 400; f.Q.value = 2;
    const g = ctx.createGain(); g.gain.value = 0;
    o1.connect(f); o2.connect(f); f.connect(g); g.connect(master);
    o1.start(); o2.start();
    const w = rauschQuelle();
    const wf = ctx.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 900; wf.Q.value = 0.6;
    const wg = ctx.createGain(); wg.gain.value = 0;
    w.connect(wf); wf.connect(wg); wg.connect(master); w.start();
    const k = rauschQuelle();
    const kf = ctx.createBiquadFilter(); kf.type = 'highpass'; kf.frequency.value = 3000;
    const kg = ctx.createGain(); kg.gain.value = 0;
    k.connect(kf); kf.connect(kg); kg.connect(master); k.start();
    motor = { o1, o2, f, g }; wind = { wf, wg }; kette = { kg, t: 0 };
  }
  function stopMotor() {
    if (!motor) return;
    const t = ctx.currentTime;
    motor.g.gain.setTargetAtTime(0, t, 0.1); wind.wg.gain.setTargetAtTime(0, t, 0.1); kette.kg.gain.setTargetAtTime(0, t, 0.05);
  }

  function beep(freq, dur = 0.12, type = 'sine', vol = 0.2, delay = 0, slide = 0) {
    if (!ok()) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function rausch(dur, { vol = 0.3, typ = 'lowpass', freq = 800, q = 0.7, delay = 0, bis = 0 } = {}) {
    if (!ok()) return;
    const t = ctx.currentTime + delay;
    const src = rauschQuelle();
    const f = ctx.createBiquadFilter(); f.type = typ; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (bis) f.frequency.exponentialRampToValueAtTime(bis, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(master); src.start(t); src.stop(t + dur + 0.05);
  }

  const api = {
    get muted() { return muted; },
    setMuted(m) { muted = !!m; if (master) master.gain.value = muted ? 0 : 0.9; },
    suspend() { if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); },
    resume() { if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); },
    startMotor, stopMotor,
    /* jedes Bild: Tempo (m/s), Gas 0…1, Schlupf 0…1, Ketten an/aus */
    fahrt(dt, speed, gas, schlupf, ketten) {
      if (!motor || !ctx) return;
      const t = ctx.currentTime;
      const gang = Math.min(5, Math.floor(Math.abs(speed) / 6));
      const rpm = 0.25 + ((Math.abs(speed) - gang * 6) / 6) * 0.5 + gas * 0.25 + schlupf * 0.6;
      const f = 38 + rpm * 70;
      motor.o1.frequency.setTargetAtTime(f, t, 0.05);
      motor.o2.frequency.setTargetAtTime(f * 0.5, t, 0.05);
      motor.f.frequency.setTargetAtTime(250 + gas * 500 + schlupf * 400, t, 0.08);
      motor.g.gain.setTargetAtTime(0.06 + gas * 0.06, t, 0.1);
      wind.wg.gain.setTargetAtTime(Math.min(0.12, Math.abs(speed) * 0.006) + schlupf * 0.08, t, 0.1);
      wind.wf.frequency.setTargetAtTime(600 + Math.abs(speed) * 30 + schlupf * 1500, t, 0.1);
      /* Ketten rasseln im Takt der Räder */
      if (ketten && Math.abs(speed) > 0.3) {
        kette.t += dt * Math.abs(speed) / (2.6 / 6);
        const puls = (kette.t % 1) < 0.35 ? 0.09 : 0.02;
        kette.kg.gain.setTargetAtTime(puls * Math.min(1, Math.abs(speed) / 5), t, 0.01);
      } else kette.kg.gain.setTargetAtTime(0, t, 0.05);
    },
    sirene(an) {
      if (!ensure()) return;
      if (an && !sirene) {
        const o = ctx.createOscillator(); o.type = 'triangle';
        const g = ctx.createGain(); g.gain.value = 0.05;
        o.connect(g).connect(master); o.start();
        let hoch = false;
        const iv = setInterval(() => { hoch = !hoch; o.frequency.setValueAtTime(hoch ? 587 : 440, ctx.currentTime); }, 600);
        sirene = { o, g, iv };
      } else if (!an && sirene) {
        clearInterval(sirene.iv); sirene.g.gain.setTargetAtTime(0, ctx.currentTime, 0.1); sirene.o.stop(ctx.currentTime + 0.4); sirene = null;
      }
    },
    sireneLautstaerke(v) { if (sirene && ctx) sirene.g.gain.setTargetAtTime(v * 0.08, ctx.currentTime, 0.1); },
    rumms() { beep(90, 0.25, 'sine', 0.4, 0, 0.5); rausch(0.3, { vol: 0.25, freq: 500 }); },
    klirren() { for (let i = 0; i < 5; i++) beep(2200 + Math.random() * 1800, 0.05, 'square', 0.04, i * 0.05); },
    ratsch() { rausch(0.25, { vol: 0.2, typ: 'bandpass', freq: 2500, q: 2 }); beep(1400, 0.06, 'square', 0.05, 0.05); },
    klick() { beep(900, 0.04, 'square', 0.08); },
    aua() { beep(620, 0.45, 'sawtooth', 0.12, 0, 0.45); beep(520, 0.4, 'square', 0.05, 0.08, 0.5); },
    foto() { rausch(0.08, { vol: 0.3, typ: 'highpass', freq: 2000 }); beep(1800, 0.04, 'square', 0.06, 0.09); rausch(0.12, { vol: 0.2, typ: 'highpass', freq: 3000, delay: 0.1 }); },
    blitz() { beep(1600, 0.06, 'square', 0.1); beep(1600, 0.06, 'square', 0.1, 0.12); rausch(0.15, { vol: 0.2, typ: 'highpass', freq: 3000 }); },
    pinkeln(dauer = 3) { rausch(dauer, { vol: 0.07, typ: 'bandpass', freq: 2400, q: 1.5, bis: 1800 }); },
    klingeln() { for (let i = 0; i < 6; i++) { beep(1320, 0.06, 'square', 0.06, i * 0.09); beep(1050, 0.06, 'square', 0.06, i * 0.09 + 0.045); } },
    rutschen() { rausch(0.6, { vol: 0.15, typ: 'bandpass', freq: 1800, q: 3, bis: 900 }); },
    jubel() { [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.18, 'triangle', 0.16, i * 0.11)); },
    falsch() { beep(330, 0.14, 'sine', 0.15); beep(247, 0.22, 'sine', 0.15, 0.12); },
    gut() { beep(660, 0.09, 'triangle', 0.15); beep(880, 0.14, 'triangle', 0.15, 0.08); },
    hupe() { beep(370, 0.35, 'square', 0.08); beep(466, 0.35, 'square', 0.06); },
    tuer() { rausch(0.12, { vol: 0.3, freq: 300 }); beep(120, 0.1, 'sine', 0.2); },
  };
  return api;
}
