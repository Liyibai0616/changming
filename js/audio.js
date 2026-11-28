/* 长明自习室 · 音频引擎
   全部由 WebAudio 实时合成，无任何音频文件。 */
(function () {
  'use strict';

  let ctx = null, master = null, drone = null, droneGain = null;
  let unlocked = false;
  let muted = false;

  function init() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
    return ctx;
  }

  function unlock() {
    if (unlocked) return;
    if (!init()) return;
    if (ctx.state === 'suspended') ctx.resume();
    unlocked = true;
  }

  /* ---------- 基础构件 ---------- */
  function env(node, t0, a, d, peak) {
    const g = node.gain;
    g.cancelScheduledValues(t0);
    g.setValueAtTime(0.0001, t0);
    g.exponentialRampToValueAtTime(peak, t0 + a);
    g.exponentialRampToValueAtTime(0.0001, t0 + a + d);
  }

  function tone({ freq = 440, type = 'sine', dur = 0.3, peak = 0.2, at = 0, attack = 0.005, dest = null, detune = 0 }) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + at;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    o.detune.value = detune;
    env(g, t0, attack, dur, peak);
    o.connect(g).connect(dest || master);
    o.start(t0);
    o.stop(t0 + attack + dur + 0.05);
    return o;
  }

  function noiseBuffer(sec) {
    const n = Math.floor(ctx.sampleRate * sec);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  function noise({ dur = 0.2, peak = 0.15, at = 0, filter = 'lowpass', freq = 1200, q = 1, sweep = null }) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + at;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(dur + 0.1);
    const bq = ctx.createBiquadFilter();
    bq.type = filter;
    bq.frequency.setValueAtTime(freq, t0);
    bq.Q.value = q;
    if (sweep) bq.frequency.exponentialRampToValueAtTime(sweep, t0 + dur);
    const g = ctx.createGain();
    env(g, t0, 0.004, dur, peak);
    src.connect(bq).connect(g).connect(master);
    src.start(t0);
    src.stop(t0 + dur + 0.1);
  }

  /* ---------- 音效 ---------- */
  const SFX = {
    /* 界面点击 */
    tap() {
      tone({ freq: 880, type: 'triangle', dur: 0.06, peak: 0.07 });
      tone({ freq: 1320, type: 'sine', dur: 0.04, peak: 0.03, at: 0.01 });
    },
    /* 正常提示音 */
    ding() {
      tone({ freq: 1046.5, type: 'sine', dur: 0.5, peak: 0.16 });
      tone({ freq: 1568, type: 'sine', dur: 0.4, peak: 0.06, at: 0.03 });
    },
    /* 错误 / 拒绝 */
    deny() {
      tone({ freq: 180, type: 'square', dur: 0.12, peak: 0.09 });
      tone({ freq: 140, type: 'square', dur: 0.18, peak: 0.08, at: 0.1 });
    },
    /* 开灯：电流声 */
    lampOn() {
      noise({ dur: 0.06, peak: 0.12, filter: 'highpass', freq: 2400 });
      tone({ freq: 120, type: 'sawtooth', dur: 0.25, peak: 0.05, at: 0.02 });
      tone({ freq: 2400, type: 'sine', dur: 0.12, peak: 0.02, at: 0.05 });
    },
    /* 关灯 */
    lampOff() {
      noise({ dur: 0.05, peak: 0.09, filter: 'highpass', freq: 3000 });
      tone({ freq: 90, type: 'sawtooth', dur: 0.15, peak: 0.04 });
    },
    /* 门禁刷卡 */
    card() {
      tone({ freq: 1800, type: 'square', dur: 0.05, peak: 0.06 });
      tone({ freq: 1200, type: 'square', dur: 0.08, peak: 0.05, at: 0.09 });
    },
    /* 门锁 */
    lock() {
      noise({ dur: 0.04, peak: 0.2, filter: 'bandpass', freq: 900, q: 4 });
      tone({ freq: 70, type: 'square', dur: 0.1, peak: 0.1, at: 0.02 });
    },
    /* 敲门 */
    knock(n) {
      n = n || 2;
      for (let i = 0; i < n; i++) {
        const at = i * 0.26;
        noise({ dur: 0.07, peak: 0.28, filter: 'lowpass', freq: 420, at });
        tone({ freq: 62, type: 'sine', dur: 0.14, peak: 0.14, at });
      }
    },
    /* 脚步 */
    step() {
      noise({ dur: 0.08, peak: 0.16, filter: 'lowpass', freq: 300 });
      tone({ freq: 55, type: 'sine', dur: 0.1, peak: 0.07 });
    },
    /* 笔尖划纸 */
    scratch() {
      for (let i = 0; i < 4; i++) noise({ dur: 0.05, peak: 0.05, filter: 'bandpass', freq: 3400, q: 2, at: i * 0.07 });
    },
    /* 低频嗡鸣 */
    droneOn() {
      if (!ctx || muted || drone) return;
      drone = ctx.createOscillator();
      droneGain = ctx.createGain();
      drone.type = 'sawtooth';
      drone.frequency.value = 46;
      droneGain.gain.value = 0;
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 180;
      drone.connect(f).connect(droneGain).connect(master);
      drone.start();
      droneGain.gain.linearRampToValueAtTime(0.055, ctx.currentTime + 4);
    },
    droneOff() {
      if (!drone) return;
      const d = drone, g = droneGain;
      g.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 1.5);
      setTimeout(() => { try { d.stop(); } catch (e) {} }, 1700);
      drone = null; droneGain = null;
    },
    /* 心跳 */
    heartbeat(times) {
      times = times || 3;
      for (let i = 0; i < times; i++) {
        const at = i * 1.05;
        tone({ freq: 58, type: 'sine', dur: 0.16, peak: 0.3, at });
        tone({ freq: 50, type: 'sine', dur: 0.2, peak: 0.2, at: at + 0.19 });
      }
    },
    /* 耳语 */
    whisper() {
      noise({ dur: 0.9, peak: 0.07, filter: 'bandpass', freq: 1400, q: 0.8, sweep: 700 });
      noise({ dur: 0.7, peak: 0.045, filter: 'bandpass', freq: 2100, q: 1.2, at: 0.15, sweep: 900 });
    },
    whispers() {
      SFX.whisper();
      setTimeout(SFX.whisper, 420);
      setTimeout(SFX.whisper, 890);
    },
    /* 走调八音盒（原创短句） */
    musicBox() {
      const notes = [659.3, 587.3, 523.3, 587.3, 659.3, 659.3, 659.3, 0, 587.3, 587.3, 587.3, 0, 659.3, 783.99, 783.99];
      notes.forEach((f, i) => {
        if (!f) return;
        tone({ freq: f * (1 + (Math.random() - 0.5) * 0.02), type: 'sine', dur: 0.42, peak: 0.05, at: i * 0.34 });
        tone({ freq: f * 2, type: 'sine', dur: 0.2, peak: 0.012, at: i * 0.34 });
      });
    },
    /* 电流噪声爆 */
    staticBurst(dur) {
      noise({ dur: dur || 1.4, peak: 0.14, filter: 'highpass', freq: 900 });
      tone({ freq: 100, type: 'sawtooth', dur: dur || 1.4, peak: 0.03 });
    },
    /* 跳吓 */
    scream() {
      if (!ctx) return;
      const t0 = ctx.currentTime;
      [880, 1174, 1568].forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain(), bq = ctx.createBiquadFilter();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(f * 1.6, t0);
        o.frequency.exponentialRampToValueAtTime(f * 0.55, t0 + 1.5);
        o.detune.value = (i - 1) * 30;
        bq.type = 'bandpass'; bq.frequency.value = 1800; bq.Q.value = 1.4;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.6);
        o.connect(bq).connect(g).connect(master);
        o.start(t0); o.stop(t0 + 1.7);
      });
      noise({ dur: 1.6, peak: 0.22, filter: 'highpass', freq: 600, sweep: 2600 });
      tone({ freq: 42, type: 'sine', dur: 2.2, peak: 0.25 });
    },
    /* 低音慢速中文朗读 */
    speak(text, opts) {
      if (muted) return;
      try {
        if (!('speechSynthesis' in window)) return;
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'zh-CN';
        u.pitch = (opts && opts.pitch) || 0.15;
        u.rate = (opts && opts.rate) || 0.62;
        u.volume = (opts && opts.volume) || 0.95;
        speechSynthesis.cancel();
        speechSynthesis.speak(u);
      } catch (e) {}
    },
    mute(v) {
      muted = !!v;
      if (master) master.gain.value = muted ? 0 : 0.9;
    },
    isMuted() { return muted; }
  };

  window.SFX = SFX;
  window.audioUnlock = unlock;

  /* 首次交互解锁 */
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev =>
    window.addEventListener(ev, function once() {
      unlock();
      window.removeEventListener(ev, once);
    }, { passive: true })
  );
})();
