const tau = Math.PI * 2;
const { sin, cos } = Math;

// Sweep fine threads around a closed, undulating curve and project onto the canvas.
export function draw(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, mode: number, time: number, tilt: number, yaw: number) {
  ctx.clearRect(-400, -400, 800, 800);
  let seed = 100;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  ctx.fillStyle = "#b6baff";
  for (let i = 0; i < (ctx.canvas.width < 500 ? 450 : 1500); i++) {
    const a = random()*tau + time*.018;
    const r = 100 + random()*295;
    const size = random()**5*2.7 + .55;
    ctx.globalAlpha = random() * .8 * Math.min(1,(400-r)/90);
    ctx.fillRect(r*cos(a), r*sin(a), size, size);
  }
  ctx.globalAlpha = 1;
  const angle = .48 + .2*sin(time*.46) + tilt;
  const ca = cos(angle), sa = sin(angle);
  const compact = ctx.canvas.width < 800;
  const ry = yaw + .45*sin(time*.4);
  const cy=cos(ry), sy=sin(ry);
  const count = ctx.canvas.width < 500 ? 72 : compact ? 112 : 160;
  const threads = ctx.canvas.width < 500 ? 62 : compact ? 108 : 160;
  const step = tau / count;
  const roll = -.55 + .14*sin(time*.37);
  const ct = cos(roll), st = sin(roll);
  for (let j = 0; j < threads; j++) {
    const b = j*tau/threads + time*.08;
    const jitter = j%7===0 ? 12 : 0;
    const bright = (1+cos(7*b+time*.4))/2;
    const hue = 238 + 40*sin(b+time*.2);
    ctx.strokeStyle = 'hsla('+hue+',100%,66%,'+(.14+bright*.38)+')';
    ctx.fillStyle = 'hsla('+hue+',100%,74%,'+(.34+bright*.46)+')';
    ctx.lineWidth = compact ? 1.35 : .92;
    ctx.beginPath();
    for (let i=0; i<=count; i++) {
      const a = i*step + time*.12;
      const phase = b + 2*a + .45*sin(3*a+time*.35);
      const tube = 99 + 18*sin(3*a-time*.4) + 10*sin(5*b+a);
      let r = 175 + tube*cos(phase) + 24*cos(3*a+time*.3);
      let z = tube*sin(phase) + 87*sin(2*a+time*.45);
      let theta = a;
      if (mode===1) {
        r = 210 + 70*cos(b+3*a+time*.28);
        z = 116*sin(3*a+time*.5)+58*sin(b);
      } else if (mode===2) {
        theta = 2*a;
        r = 168 + 88*sin(3*a) + 38*cos(phase);
        z = 104*cos(3*a) + 38*sin(phase);
      }
      const depth = r*sin(theta)*sa + z*ca;
      const x = r*cos(theta)*cy - depth*sy;
      const perspective = 1030 / (1100-depth*cy-r*cos(theta)*sy);
      const y = r*sin(theta)*ca - z*sa;
      const u = (x*ct - y*st)*perspective + (random()-.5)*jitter;
      const v = (x*st + y*ct)*perspective + (random()-.5)*jitter;
      ctx.lineTo(u,v);
      const size = j%4===0 ? 2.1 : 1.2;
      if (!jitter && i%3===0) ctx.fillRect(u,v,size,size);
    }
    if (!jitter) ctx.stroke();
    else {
      ctx.setLineDash([1.5,10]);
      ctx.lineWidth=1.7;
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}
