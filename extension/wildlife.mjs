// Each animal is sampled in its own moving coordinate system. The glyphs
// stay upright in screen space, just like the koi.
const { abs, atan2, cos, hypot, max, min, PI, round, sin, sqrt } = Math;

export function drawWildlife(scene) {
  const {type, layer, ctx, grid, glyph, noise, submerge, width, height, unit, portrait, sample, density} = scene;
  const {primary, pearl, ink, gleam, shade, leaf} = layer.palette;
  const count = sample ? 1 : layer.count;

  function sprite(cx, cy, scale, angle, rx, ry, draw) {
    const c = cos(angle), s = sin(angle);
    const step = max(sample ? 1.72 : 2.55, scale / 51) * density;
    const boundX = scale * (abs(c)*rx + abs(s)*ry);
    const boundY = scale * (abs(s)*rx + abs(c)*ry);
    ctx.font = (step * 1.78) + 'px Consolas, monospace';
    grid(cx, cy, boundX, boundY, (x, y, u, v) => {
      const a = (u*c + v*s) / scale, b = (v*c - u*s) / scale;
      if (abs(a) > rx || abs(b) > ry) return;
      draw(a, b, (symbol, color, alpha) => glyph(x, y, symbol, color, alpha));
    }, step, step * 1.48);
  }

  function turtle(time, index) {
    // Glide between strokes, alternating the front and opposite rear feet.
    const stroke = time * 2.1 + index * 1.83;
    const a = -.72 + 2*PI*index/count + .046 * time - .003 * sin(2 * stroke);
    const length = unit * .62;
    const rx = sample ? 0 : min(width*.411, width/2-length*.415);
    const ry = sample ? 0 : min(height*.39, height/2-length*.415);
    const cx = width/2 + rx*cos(a), cy = height/2 + ry*sin(a);
    const facing = (sample ? -.18 : atan2(ry*cos(a), -rx*sin(a))) + .055*sin(stroke);
    submerge(cx, cy, facing, length*.67, length*.52);
    sprite(cx, cy, length, facing, .6, .52, (x, y, dot) => {
      const b = abs(y), side = y < 0 ? -1 : 1;
      const grain = noise(round(x * 48), round(y * 48));
      const angle = atan2(y, x);
      const r = hypot((x + .056)/.357, y/.28) + .013 * cos(angle * 22);
      if (r < 1) {
        // Marginal plates around an oval shell, with a chain of vertebral
        // scutes and paired fan-shaped costal plates either side.
        const gleamSide = .76 - .21*y - .19*x;
        if (r > .94) return dot('o', pearl, gleamSide * .82);
        if (r > .83) return dot(abs(sin(11 * angle)) < .36 ? '+' : '=', shade, .76);
        const row = (x + .05) / .138;
        const middle = .112 - .052 * abs(row - round(row)) - .04 * r*r;
        const lateral = row + .50 + b * x * 6;
        const across = b < middle ? row : lateral;
        const seam = abs(b-middle) < .014 || abs(across - round(across)) > .405;
        if (seam) return dot('+', pearl, .49 * gleamSide);
        const d = hypot((across-round(across)) * 2, (b < middle ? y : b-.165) * 11);
        if (r > .77 || d > .75) return dot('o', leaf, gleamSide * .74);
        return dot(grain > .44 ? '%' : 'O', d < .36 ? gleam : primary, gleamSide * (.64 + grain*.34));
      }

      const head = hypot((x-.421-.012*cos(stroke))/.126, b/.097);
      if (head <= 1) {
        if (hypot(x-.453, b-.069) < .021) return dot('@', ink, 1);
        if (head > .75) return dot('o', pearl, .78);
        return dot(grain < .5 ? 'O' : '%', b > .032 ? gleam : shade, .86);
      }
      if (x > .22 && x < .41 && b < .067) return dot('=', shade, .65);
      if (x < -.35 && x > -.54 && b < (x+.54)*.22) return dot('-', shade, .62);

      const front = x > 0;
      const sweep = (front ? 1 : -1) * side * sin(stroke);
      const swing = (front ? .30 : -.79) + .43 * sweep;
      const u = x - (front ? .157 : -.265), v = b - (front ? .16 : .13);
      const along = (u*sin(swing) + v*cos(swing)) / (front ? .321 : .258);
      if (along < 0 || along > 1) return;
      const cross = u*cos(swing) - v*sin(swing) - .023*sin(along*PI);
      const edge = abs(cross) / (.043 + .036*sin(along*PI));
      if (edge > 1) return;
      if (along > .86) {
        if (abs(cos(81 * cross)) > .54) dot('/', pearl, .8);
      } else dot(edge > .77 ? 'o' : '+', edge > .77 ? pearl : shade, .46 + .32*grain);
    });
  }

  function dragonfly(time, index) {
    const clock = .55*time + .38*sin(time*1.12);
    const angle = (portrait ? 2.32 : 1.98) + index*2*PI/count + (scene.hasDragon && count===2 ? .64 : 0);
    const px = index === 0 ? (portrait ? .23 : .35) : .5 + .376*cos(angle);
    const py = index === 0 ? (portrait ? .865 : .807) : .5 + .355*sin(angle);
    const dx = count === 1 ? .092 : .045;
    const cx = sample ? width/2 : width * (px + dx * sin(clock));
    const cy = sample ? height/2 : height * (py + .038 * sin(1.7*clock+.33)) + 3*sin(4*time);
    const yaw = -.67 + index*2.4 + .36*sin(clock*1.34) + .08*cos(2.9*time);
    const flutter = sin(time * 18);
    const length = unit * (portrait ? .49 : .55);
    submerge(cx, cy, yaw, length*.62, length*.65);
    sprite(cx, cy, length, yaw, .53, .57, (x, y, dot) => {
      const b = abs(y);
      // Paired eyes, thorax and a slender banded abdomen.
      const eye = hypot(x-.292, b-.049);
      if (eye < .057) return dot(eye < .028 ? '@' : 'o', eye < .028 ? pearl : gleam, .92);
      if (hypot((x-.162)/.109, y/.07) <= 1) return dot('#', b > .041 ? pearl : primary, .94);
      const tail = (.096 - x)/.585;
      if (tail >= 0 && tail <= 1 && abs(y-.018*tail*sin(clock*2)) < .035-.017*tail) {
        const band = sin(tail*PI*10);
        return dot(abs(band) < .41 ? 'o' : '#', abs(band) < .41 || tail > .94 ? pearl : primary, .93);
      }

      for (const fore of [true,false]) {
        const f = b / ((fore ? .507 : .477) * (.93 + .065*flutter));
        if (f < .08 || f > 1) continue;
        const center = fore ? .20 + .102*f : .127 - .222*f;
        const radius = (fore ? .082 : .109) * sqrt(4*f*(1-f)) * (.63+.53*f);
        const across = (x - center) / radius;
        if (abs(across) > 1) continue;
        const tip = f > .79 && f < .93 && across > .16;
        const rim = abs(across) > .74 || f > .94;
        const vein = abs(sin((across+1)*4.8 + sin(f*8))) < .32 || abs(sin(f*21)) < .22;
        if (tip) return dot('#', primary, .9);
        const slash = (y > 0) === fore ? '/' : '\\';
        return dot(rim ? 'o' : vein ? slash : '.', rim ? pearl : gleam,
          (rim ? .64 : vein ? .55 : .32) + flutter * .09);
      }
    });
  }

  function jellyfish(t, index) {
    const pulse = sin(2.25*t);
    const angle = 3.89 + index*2*PI/count;
    const px = index === 0 ? (portrait ? .35 : .12) : .5 + .38*cos(angle);
    const py = index === 0 ? (portrait ? .17 : .236) : .46 + .33*sin(angle);
    const size = sample ? .79 : portrait ? .61 : .78;
    const length = unit * size;
    const cx = sample ? width/2 : max(length*.38, min(width-length*.38,width*(px + .028*sin(t*.38))));
    const drift = height*(py + .042*cos(.32*t)) - unit*.036*pulse;
    const cy = sample ? height/2 - length*.21 : max(length*.35,min(height-length*.77,drift));
    const radius = .35 + .028 * pulse;
    const rise = .298 - .035 * pulse;
    const tilt = .17 * cos(t*.59);
    submerge(cx, cy, tilt, unit*size*.49, unit*size*.56);
    sprite(cx, cy, unit*size, tilt, .5, .81, (x, y, dot) => {
      // The bell flexes first. A delayed wave travels down each tentacle.
      const v = abs(x) / radius;
      const lip = .017*cos(v * 7*PI) + .036*v*v;
      if (v <= 1 && y <= lip) {
        const d = hypot(v, y/rise);
        if (d > 1.01) return;
        if (d > .93 || lip-y < .028) return dot(d > .93 ? 'o' : 'O', pearl, .83);
        const rib = abs(sin(8 * atan2(x, rise+y) + pulse*.13));
        const light = .32 + .29*d + .14*abs(x);
        if (rib < .24) return dot('+', pearl, light);
        return dot(d < .52 ? '@' : rib < .57 ? '%' : ':', d < .52 ? primary : gleam, light + .13);
      }
      if (y < 0 || y > .78) return;
      for (let i=-4; i<=4; i++) {
        const end = .48 + .28*cos(i*2.5+t*.37);
        if (y > end) continue;
        const line = i * radius * (.213 - .078*y) + .086*y*sin(t*2-y*10+i*.35)
          + .037*sin(t*1.7-y*13+i*2) + .056*y;
        const ribbon = abs(i) === 1;
        const distance = abs(x-line);
        if (distance > (ribbon ? .035 : .014)*(1-y*.57)) continue;
        const char = ribbon ? (distance < .014 ? 'O' : 'o') : sin(y*11+i-t*2) > 0 ? '/' : '\\';
        return dot(char, ribbon ? gleam : pearl, (ribbon ? .82 : .57) * (1-y/end*.86));
      }
    });
  }

  ctx.save();
  for (let i=0; i<count; i++) {
    if (type === 'turtle') turtle(layer.time,i);
    if (type === 'dragonfly') dragonfly(layer.time+i*3.7,i);
    if (type === 'jellyfish') jellyfish(layer.time+i*4.2,i);
  }
  ctx.restore();
}
