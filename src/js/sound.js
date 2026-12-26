// Tiny dry ticks, one for each group of bugs that lands.
let ctx,
  noise,
  on = true,
  last = 0;
export const soundOn = () => on;
export function toggleSound() {
  on = !on;
  return on;
}
export function unlock() {
  if (ctx || !window.AudioContext) return ctx?.resume();
  ctx = new AudioContext();
  noise = ctx.createBuffer(1, ctx.sampleRate * 0.03, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 4;
}
export function tick() {
  if (!on || !ctx || ctx.currentTime - last < 0.018) return;
  last = ctx.currentTime;
  const s = ctx.createBufferSource(),
    f = ctx.createBiquadFilter(),
    g = ctx.createGain();
  s.buffer = noise;
  s.playbackRate.value = 0.8 + Math.random() * 0.7;
  f.type = 'bandpass';
  f.frequency.value = 2200 + Math.random() * 3200;
  f.Q.value = 2.5;
  g.gain.value = 0.25 + Math.random() * 0.25;
  s.connect(f).connect(g).connect(ctx.destination);
  s.start();
}
