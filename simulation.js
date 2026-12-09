/* Phone Lab — real hardware names with a fictional deterministic gameplay model. */
(function (root, factory) {
  const api = factory(typeof module === 'object' && module.exports ? require('./hardware.js') : root.PhoneHardware);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PhoneLab = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Hardware) {
  'use strict';
  const parts = Hardware.parts;
  const keys = Hardware.keys;
  const defaults = Hardware.defaults;
  const clamp = Hardware.clamp;
  const validConfig = Hardware.validConfig;
  const model = Hardware.model;
  function initialState() {
    return { time: 0, temp: 28, charge: 100, fps: 0, power: 0, throttle: 1, scene: 'Розігрів', shutdown: false };
  }
  function step(m, previous, dt = .5) {
    const time = Math.min(300, previous.time + dt);
    dt = time - previous.time;
    const wave = 1 + .11 * Math.sin(time * .12) + .055 * Math.sin(time * .83);
    const density = time < 90 ? 1 : time < 210 ? 1.15 : 1.28;
    const pressure = Math.max(0, 1 - m.p.ram.gb / 6);
    const swap = 1 - pressure * (.18 + .55 * Math.pow(Math.max(0, Math.sin(time * .31)), 12));
    const throttle = clamp(1 - Math.max(0, previous.temp - 68) * .022, .28, 1);
    const ioStall = 1 - Math.max(0, 1 - m.io) * (.05 + .32 * Math.pow(Math.max(0, Math.sin(time * .47)), 16)) * (time >= 90 ? 1 : .35);
    const availableFPS = m.rawFPS * throttle * swap * ioStall / (wave * density);
    const fps = previous.shutdown ? 0 : Math.min(m.p.screen.hz, availableFPS);
    const utilization = clamp(m.p.screen.hz / Math.max(1, availableFPS), .18, 1);
    const cpuWatts = m.p.cpu.watts * m.powerFactor * (.22 + .78 * utilization) * (.32 + .68 * throttle);
    const demand = cpuWatts + m.p.screen.watts + m.p.ram.watts + m.p.cooling.watts + .45 + m.extrasPower;
    const power = previous.shutdown ? .35 : Math.min(m.p.battery.maxWatts, demand);
    const heat = cpuWatts + m.p.ram.watts * .65 + m.p.screen.watts * .28 + m.p.cooling.watts * .15;
    const temp = Math.max(24, previous.temp + ((previous.shutdown ? .1 : heat) - m.conductance * (previous.temp - 24)) / m.mass * dt);
    const charge = Math.max(0, previous.charge - power * dt / 3600 / m.wh * 100);
    const shutdown = previous.shutdown || temp >= 96 || charge <= 0;
    return { time, temp, charge, fps: shutdown ? 0 : fps, power, throttle, shutdown, scene: time < 90 ? '01 / Узбережжя' : time < 210 ? '02 / Місто' : '03 / Година пік' };
  }
  function summarize(samples, m) {
    if (!samples.length) return null;
    const values = samples.map(s => s.fps).sort((a, b) => a - b);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const lowCount = Math.max(1, Math.ceil(values.length * .01));
    const low = values.slice(0, lowCount).reduce((a, b) => a + b, 0) / lowCount;
    const p95 = values[Math.min(values.length - 1, Math.floor(values.length * .95))];
    const stability = p95 > 0 ? clamp(low / p95 * 100, 0, 100) : 0;
    const avgPower = samples.reduce((a, s) => a + s.power, 0) / samples.length;
    const maxTemp = Math.max(...samples.map(s => s.temp));
    const complete = samples[samples.length - 1].time >= 300 && !samples.some(s => s.shutdown);
    return {
      avgFPS: mean, lowFPS: low, maxTemp, stability, avgPower,
      hours: m.wh / Math.max(.1, avgPower), chargeUsed: 100 - samples[samples.length - 1].charge,
      minThrottle: Math.min(...samples.map(s => s.throttle)), complete,
      challenge: complete && m.price <= 10000 && mean >= 59 && low >= 58 && stability >= 95
    };
  }
  function simulate(config) {
    const m = model(config), samples = [];
    let state = initialState();
    while (state.time < 300 && !state.shutdown) { state = step(m, state); samples.push(state); }
    return { model: m, samples, result: summarize(samples, m) };
  }
  const fingerprint = Hardware.fingerprint;
  return { ...Hardware, parts, keys, defaults, model, step, simulate, initialState, summarize, validConfig, fingerprint, clamp };
});
