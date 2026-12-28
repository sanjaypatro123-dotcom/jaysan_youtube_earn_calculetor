import { useEffect, useRef } from 'react';

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  aspect: number;
  rotation: number;
  rotationSpeed: number;
  tilt: number;
  tiltSpeed: number;
  color: string;
  opacity: number;
  shape: 'ribbon' | 'rect' | 'circle';
  gravity: number;
  drag: number;
  life: number;
  maxLife: number;
}

const CONFETTI_COLORS = [
  '#EEA40C', // JaySan Golden Yellow
  '#FFC947', // bright gold
  '#FFE399', // pale foil gold
  '#FFFFFF', // crisp white
  '#3B74D4', // royal blue highlight
  '#8BB8FF', // sky accent
  '#F5B52B', // warm amber gold
];

interface ConfettiCanvasProps {
  burstKey: number;
}

export function ConfettiCanvas({ burstKey }: ConfettiCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = canvas.clientWidth;
    let height = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(canvas);

    const particles: ConfettiParticle[] = [];
    const totalCount = width < 520 ? 78 : 110;

    const spawnParticle = (originX: number, originY: number, angleDeg: number, spreadDeg: number, speedMin: number, speedMax: number): ConfettiParticle => {
      const angle = ((angleDeg + (Math.random() - 0.5) * spreadDeg) * Math.PI) / 180;
      const speed = speedMin + Math.random() * (speedMax - speedMin);
      const roll = Math.random();
      const shape: ConfettiParticle['shape'] =
        roll < 0.55 ? 'ribbon' : roll < 0.85 ? 'rect' : 'circle';

      return {
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 5 + Math.random() * 5.5,
        aspect: shape === 'ribbon' ? 2.1 + Math.random() * 0.9 : 1.15,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.14,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: 0.06 + Math.random() * 0.08,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        opacity: 0.92,
        shape,
        gravity: 0.14 + Math.random() * 0.08,
        drag: 0.985,
        life: 0,
        maxLife: 190 + Math.random() * 110,
      };
    };

    // Left stage burst
    const sideCount = Math.floor(totalCount * 0.32);
    for (let i = 0; i < sideCount; i++) {
      particles.push(spawnParticle(width * 0.08, height * 0.22, -32, 68, 3.8, 10.5));
    }
    // Right stage burst
    for (let i = 0; i < sideCount; i++) {
      particles.push(spawnParticle(width * 0.92, height * 0.22, -148, 68, 3.8, 10.5));
    }
    // Top center celebratory shower
    const showerCount = totalCount - sideCount * 2;
    for (let i = 0; i < showerCount; i++) {
      particles.push(
        spawnParticle(
          width * (0.12 + Math.random() * 0.76),
          -12 - Math.random() * 38,
          90,
          55,
          1.4,
          4.8
        )
      );
    }

    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(2, (now - lastTime) / 16.667);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      let alive = 0;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife || p.y > height + 28) continue;

        alive++;
        p.vx *= Math.pow(p.drag, dt);
        p.vy = p.vy * Math.pow(p.drag, dt) + p.gravity * dt;
        // Gentle lateral flutter
        p.x += (p.vx + Math.sin(p.tilt) * 0.65) * dt;
        p.y += p.vy * dt;
        p.rotation += p.rotationSpeed * dt;
        p.tilt += p.tiltSpeed * dt;

        const lifeRatio = p.life / p.maxLife;
        const alpha = lifeRatio > 0.62 ? Math.max(0, 1 - (lifeRatio - 0.62) / 0.38) : 1;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        const scaleY = Math.max(0.22, Math.abs(Math.cos(p.tilt)));
        ctx.scale(1, scaleY);
        ctx.globalAlpha = p.opacity * alpha;
        ctx.fillStyle = p.color;

        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const w = p.size;
          const h = p.size / p.aspect;
          ctx.fillRect(-w / 2, -h / 2, w, h);
        }

        ctx.restore();
      }

      if (alive > 0) {
        rafId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, [burstKey]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full z-20"
    />
  );
}
