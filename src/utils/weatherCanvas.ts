export type WeatherEffectType =
  | "sunny"
  | "partly-cloudy"
  | "overcast"
  | "fog"
  | "drizzle"
  | "rain"
  | "storm"
  | "snow";

const WEATHER_EFFECT_MAP: Record<number, WeatherEffectType> = {
  0: "sunny",
  1: "partly-cloudy",
  2: "partly-cloudy",
  3: "overcast",
  45: "fog",
  48: "fog",
  51: "drizzle",
  53: "drizzle",
  55: "drizzle",
  61: "rain",
  63: "rain",
  65: "rain",
  71: "snow",
  73: "snow",
  75: "snow",
  77: "snow",
  80: "rain",
  81: "rain",
  85: "snow",
  86: "snow",
  95: "storm",
  96: "storm",
  99: "storm",
};

export function getWeatherEffectType(weatherCode: number): WeatherEffectType {
  return WEATHER_EFFECT_MAP[weatherCode] ?? "sunny";
}

export function isNightTime(timeString?: string): boolean {
  if (!timeString) return false;
  const hour = new Date(timeString).getHours();
  if (Number.isNaN(hour)) return false;
  return hour < 6 || hour >= 18;
}

interface CloudPuff {
  x: number;
  yRatio: number;
  radiusX: number;
  radiusY: number;
  speed: number;
  alpha: number;
}

interface PrecipDrop {
  x: number;
  y: number;
  length: number;
  vx: number;
  vy: number;
  alpha: number;
  width: number;
}

interface SnowFlake {
  baseX: number;
  y: number;
  radius: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  alpha: number;
  near: boolean;
}

interface BokehOrStar {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  speed: number;
}

interface FogWave {
  yRatio: number;
  amplitude: number;
  wavelength: number;
  speed: number;
  phase: number;
  thickness: number;
  alpha: number;
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);

function createClouds(count: number, width: number, alphaRange: [number, number], speedRange: [number, number], yRange: [number, number]): CloudPuff[] {
  return Array.from({ length: count }, () => ({
    x: rand(-120, Math.max(width, 400) + 120),
    yRatio: rand(yRange[0], yRange[1]),
    radiusX: rand(90, 180),
    radiusY: rand(34, 68),
    speed: rand(speedRange[0], speedRange[1]),
    alpha: rand(alphaRange[0], alphaRange[1]),
  }));
}

function createRainDrops(
  count: number,
  width: number,
  height: number,
  opts: {
    len: [number, number];
    vy: [number, number];
    slope: number;
    alpha: [number, number];
    lineWidth: number;
  }
): PrecipDrop[] {
  const w = Math.max(width, 320);
  const h = Math.max(height, 220);
  return Array.from({ length: count }, () => {
    const vy = rand(opts.vy[0], opts.vy[1]);
    return {
      x: rand(-60, w + 60),
      y: rand(-40, h),
      length: rand(opts.len[0], opts.len[1]),
      vx: vy * opts.slope,
      vy,
      alpha: rand(opts.alpha[0], opts.alpha[1]),
      width: opts.lineWidth,
    };
  });
}

function drawSunGlow(ctx: CanvasRenderingContext2D, width: number, height: number, intensity: number) {
  const cx = width * 0.88;
  const cy = height * 0.14;
  const maxR = Math.max(width, height) * 0.72;
  const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, maxR);
  grad.addColorStop(0, `rgba(255, 214, 120, ${intensity})`);
  grad.addColorStop(0.35, `rgba(255, 166, 77, ${intensity * 0.45})`);
  grad.addColorStop(1, "rgba(255, 166, 77, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
}

function drawClouds(ctx: CanvasRenderingContext2D, clouds: CloudPuff[], width: number, height: number, dt: number, shade: string) {
  for (const c of clouds) {
    c.x += c.speed * dt;
    if (c.x - c.radiusX > width + 40) {
      c.x = -c.radiusX - 40;
    }
    const cy = c.yRatio * height;
    ctx.save();
    ctx.translate(c.x, cy);
    ctx.scale(1, c.radiusY / c.radiusX);
    const grad = ctx.createRadialGradient(0, 0, c.radiusX * 0.1, 0, 0, c.radiusX);
    grad.addColorStop(0, `rgba(${shade}, ${c.alpha})`);
    grad.addColorStop(0.6, `rgba(${shade}, ${c.alpha * 0.45})`);
    grad.addColorStop(1, `rgba(${shade}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, c.radiusX, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawRainLayer(ctx: CanvasRenderingContext2D, drops: PrecipDrop[], width: number, height: number, dt: number, color: string) {
  ctx.lineCap = "round";
  for (const d of drops) {
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    if (d.y - d.length > height || d.x < -80 || d.x > width + 80) {
      d.y = rand(-d.length - 30, -5);
      d.x = rand(-60, width + 60);
    }

    const norm = Math.hypot(d.vx, d.vy) || 1;
    const dx = (d.vx / norm) * d.length;
    const dy = (d.vy / norm) * d.length;

    ctx.strokeStyle = `rgba(${color}, ${d.alpha})`;
    ctx.lineWidth = d.width;
    ctx.beginPath();
    ctx.moveTo(d.x, d.y);
    ctx.lineTo(d.x - dx, d.y - dy);
    ctx.stroke();
  }
}

/**
 * Starts a responsive 2D canvas weather effect synced to the given WMO weather code.
 * Returns a cleanup function that stops the animation loop and ResizeObserver.
 */
export function startWeatherCanvas(
  canvas: HTMLCanvasElement,
  weatherCode: number,
  isNight: boolean
): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const effect = getWeatherEffectType(weatherCode);
  let width = canvas.clientWidth || 600;
  let height = canvas.clientHeight || 240;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = rect.width || canvas.parentElement?.clientWidth || 600;
    height = rect.height || canvas.parentElement?.clientHeight || 240;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas.parentElement ?? canvas);

  // Scene state initialized per weather type
  const bokehs: BokehOrStar[] =
    effect === "sunny"
      ? Array.from({ length: isNight ? 32 : 16 }, () => ({
          x: rand(0, width),
          y: rand(0, height),
          radius: isNight ? rand(0.9, 2.2) : rand(8, 26),
          vx: isNight ? 0 : rand(-6, 10),
          vy: isNight ? 0 : rand(-14, -5),
          alpha: isNight ? rand(0.3, 0.85) : rand(0.06, 0.17),
          phase: rand(0, Math.PI * 2),
          speed: rand(1.4, 3.2),
        }))
      : [];

  const clouds: CloudPuff[] =
    effect === "partly-cloudy"
      ? createClouds(5, width, [0.12, 0.22], [10, 22], [0.12, 0.55])
      : effect === "overcast"
      ? createClouds(10, width, [0.16, 0.3], [8, 18], [0.05, 0.85])
      : effect === "drizzle"
      ? createClouds(6, width, [0.14, 0.24], [10, 20], [0.04, 0.28])
      : [];

  const fogWaves: FogWave[] =
    effect === "fog"
      ? Array.from({ length: 5 }, (_, i) => ({
          yRatio: 0.22 + i * 0.16,
          amplitude: rand(10, 20),
          wavelength: rand(180, 300),
          speed: rand(10, 22) * (i % 2 === 0 ? 1 : -1),
          phase: rand(0, Math.PI * 2),
          thickness: rand(42, 72),
          alpha: rand(0.09, 0.16),
        }))
      : [];

  const farRain: PrecipDrop[] =
    effect === "drizzle"
      ? createRainDrops(45, width, height, {
          len: [6, 12],
          vy: [170, 250],
          slope: -0.06,
          alpha: [0.22, 0.42],
          lineWidth: 1,
        })
      : effect === "rain"
      ? createRainDrops(45, width, height, {
          len: [12, 18],
          vy: [320, 420],
          slope: -0.14,
          alpha: [0.18, 0.3],
          lineWidth: 1,
        })
      : effect === "storm"
      ? createRainDrops(55, width, height, {
          len: [16, 24],
          vy: [560, 700],
          slope: -0.3,
          alpha: [0.22, 0.36],
          lineWidth: 1.1,
        })
      : [];

  const nearRain: PrecipDrop[] =
    effect === "rain"
      ? createRainDrops(34, width, height, {
          len: [22, 32],
          vy: [540, 680],
          slope: -0.14,
          alpha: [0.4, 0.62],
          lineWidth: 1.5,
        })
      : effect === "storm"
      ? createRainDrops(45, width, height, {
          len: [24, 38],
          vy: [720, 900],
          slope: -0.32,
          alpha: [0.45, 0.68],
          lineWidth: 1.6,
        })
      : [];

  const snowflakes: SnowFlake[] =
    effect === "snow"
      ? Array.from({ length: 50 }, (_, i) => {
          const near = i % 3 === 0;
          return {
            baseX: rand(0, width),
            y: rand(0, height),
            radius: near ? rand(3.5, 6) : rand(1.3, 2.6),
            vy: near ? rand(36, 54) : rand(20, 34),
            swayAmp: near ? rand(14, 24) : rand(8, 15),
            swayFreq: rand(0.9, 1.8),
            phase: rand(0, Math.PI * 2),
            alpha: near ? rand(0.32, 0.5) : rand(0.55, 0.85),
            near,
          };
        })
      : [];

  let flashAlpha = 0;
  let nextFlashIn = rand(2.2, 5.5);
  let doubleFlashPending = false;
  let doubleFlashDelay = 0;

  let rafId = 0;
  let lastTime = performance.now();
  let elapsed = 0;

  const render = (now: number) => {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += dt;

    ctx.clearRect(0, 0, width, height);

    switch (effect) {
      case "sunny": {
        if (isNight) {
          ctx.fillStyle = "rgba(8, 14, 38, 0.35)";
          ctx.fillRect(0, 0, width, height);
          for (const s of bokehs) {
            const twinkle = 0.45 + 0.55 * Math.sin(elapsed * s.speed + s.phase);
            ctx.fillStyle = `rgba(235, 244, 255, ${s.alpha * twinkle})`;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          drawSunGlow(ctx, width, height, 0.34);
          for (const b of bokehs) {
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            if (b.y + b.radius < -10) {
              b.y = height + b.radius + 10;
              b.x = rand(0, width);
            }
            if (b.x < -b.radius) b.x = width + b.radius;
            if (b.x > width + b.radius) b.x = -b.radius;

            const pulse = 0.8 + 0.2 * Math.sin(elapsed * b.speed + b.phase);
            const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.radius);
            grad.addColorStop(0, `rgba(255, 232, 168, ${b.alpha * pulse})`);
            grad.addColorStop(1, "rgba(255, 206, 107, 0)");
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        break;
      }

      case "partly-cloudy": {
        if (!isNight) {
          drawSunGlow(ctx, width, height, 0.24);
        }
        drawClouds(ctx, clouds, width, height, dt, "226, 236, 255");
        break;
      }

      case "overcast": {
        ctx.fillStyle = "rgba(22, 30, 56, 0.38)";
        ctx.fillRect(0, 0, width, height);
        drawClouds(ctx, clouds, width, height, dt, "178, 192, 222");
        break;
      }

      case "fog": {
        ctx.fillStyle = "rgba(130, 152, 182, 0.14)";
        ctx.fillRect(0, 0, width, height);
        ctx.lineCap = "round";
        for (const w of fogWaves) {
          w.phase += (w.speed / w.wavelength) * Math.PI * 2 * dt;
          const baseY = w.yRatio * height;

          ctx.beginPath();
          for (let x = -20; x <= width + 20; x += 16) {
            const waveY =
              baseY + Math.sin((x / w.wavelength) * Math.PI * 2 + w.phase) * w.amplitude;
            if (x === -20) ctx.moveTo(x, waveY);
            else ctx.lineTo(x, waveY);
          }

          for (const scale of [1, 0.65, 0.35]) {
            ctx.lineWidth = w.thickness * scale;
            ctx.strokeStyle = `rgba(210, 224, 240, ${w.alpha * 0.45})`;
            ctx.stroke();
          }
        }
        break;
      }

      case "drizzle": {
        drawClouds(ctx, clouds, width, height, dt, "186, 200, 228");
        drawRainLayer(ctx, farRain, width, height, dt, "196, 222, 255");
        break;
      }

      case "rain": {
        ctx.fillStyle = "rgba(20, 32, 64, 0.25)";
        ctx.fillRect(0, 0, width, height);
        drawRainLayer(ctx, farRain, width, height, dt, "170, 205, 250");
        drawRainLayer(ctx, nearRain, width, height, dt, "210, 232, 255");
        break;
      }

      case "storm": {
        ctx.fillStyle = "rgba(10, 14, 34, 0.52)";
        ctx.fillRect(0, 0, width, height);

        nextFlashIn -= dt;
        if (nextFlashIn <= 0) {
          flashAlpha = 0.26;
          doubleFlashPending = Math.random() > 0.4;
          doubleFlashDelay = 0.14;
          nextFlashIn = rand(3.2, 6.8);
        } else if (doubleFlashPending) {
          doubleFlashDelay -= dt;
          if (doubleFlashDelay <= 0) {
            flashAlpha = 0.2;
            doubleFlashPending = false;
          }
        }

        if (flashAlpha > 0.005) {
          const lx = width * 0.65;
          const ly = height * 0.2;
          const grad = ctx.createRadialGradient(lx, ly, 10, lx, ly, Math.max(width, height) * 0.9);
          grad.addColorStop(0, `rgba(215, 228, 255, ${flashAlpha})`);
          grad.addColorStop(1, `rgba(180, 205, 255, ${flashAlpha * 0.25})`);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, width, height);
          flashAlpha *= Math.pow(0.02, dt);
        }

        drawRainLayer(ctx, farRain, width, height, dt, "165, 195, 240");
        drawRainLayer(ctx, nearRain, width, height, dt, "205, 225, 255");
        break;
      }

      case "snow": {
        ctx.fillStyle = "rgba(165, 195, 235, 0.1)";
        ctx.fillRect(0, 0, width, height);
        for (const f of snowflakes) {
          f.y += f.vy * dt;
          if (f.y - f.radius > height + 6) {
            f.y = -f.radius - 6;
            f.baseX = rand(0, width);
          }
          const x = f.baseX + Math.sin(elapsed * f.swayFreq + f.phase) * f.swayAmp;

          if (f.near) {
            const grad = ctx.createRadialGradient(x, f.y, 0, x, f.y, f.radius);
            grad.addColorStop(0, `rgba(255, 255, 255, ${f.alpha})`);
            grad.addColorStop(1, "rgba(255, 255, 255, 0)");
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(x, f.y, f.radius, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = `rgba(245, 250, 255, ${f.alpha})`;
            ctx.beginPath();
            ctx.arc(x, f.y, f.radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        break;
      }
    }

    rafId = requestAnimationFrame(render);
  };

  rafId = requestAnimationFrame(render);

  return () => {
    cancelAnimationFrame(rafId);
    resizeObserver.disconnect();
  };
}
