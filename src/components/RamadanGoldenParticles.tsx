import { useEffect, useRef } from 'react';

interface RamadanGoldenParticlesProps {
  active: boolean;
  className?: string;
}

interface GoldenParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  alphaPhase: number;
  alphaSpeed: number;
  swayAmp: number;
  swayFreq: number;
  swayPhase: number;
  isStar: boolean;
  hue: string;
}

const GOLD_PALETTE = [
  '253, 230, 138', // warm champagne gold
  '251, 191, 36',  // luminous amber gold
  '245, 158, 11',  // deep saffron gold
  '254, 243, 199', // soft starlight cream
];

export default function RamadanGoldenParticles({
  active,
  className = '',
}: RamadanGoldenParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active || typeof window === 'undefined') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const count = width < 640 ? 24 : width < 1024 ? 32 : 42;
    const particles: GoldenParticle[] = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.14,
      vy: -(0.16 + Math.random() * 0.34),
      radius: 1.0 + Math.random() * 2.1,
      alpha: 0.22 + Math.random() * 0.45,
      alphaPhase: Math.random() * Math.PI * 2,
      alphaSpeed: 0.012 + Math.random() * 0.02,
      swayAmp: 0.18 + Math.random() * 0.35,
      swayFreq: 0.008 + Math.random() * 0.014,
      swayPhase: Math.random() * Math.PI * 2,
      isStar: idx % 5 === 0,
      hue: GOLD_PALETTE[idx % GOLD_PALETTE.length],
    }));

    const drawParticle = (p: GoldenParticle, timeStep: number) => {
      const shimmer = reducedMotion
        ? p.alpha * 0.7
        : p.alpha * (0.55 + 0.45 * Math.sin(p.alphaPhase + timeStep * p.alphaSpeed));

      ctx.save();
      if (p.isStar) {
        // Delicate 4-point Ramadan star sparkle
        const r = p.radius * 2.3;
        ctx.translate(p.x, p.y);
        ctx.fillStyle = `rgba(${p.hue}, ${Math.min(0.75, shimmer * 1.15).toFixed(3)})`;
        ctx.shadowColor = `rgba(251, 191, 36, ${(shimmer * 0.85).toFixed(3)})`;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.quadraticCurveTo(0, 0, r, 0);
        ctx.quadraticCurveTo(0, 0, 0, r);
        ctx.quadraticCurveTo(0, 0, -r, 0);
        ctx.quadraticCurveTo(0, 0, 0, -r);
        ctx.closePath();
        ctx.fill();
      } else {
        // Soft bokeh golden dust mote
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 3.2);
        grad.addColorStop(0, `rgba(${p.hue}, ${Math.min(0.8, shimmer * 1.2).toFixed(3)})`);
        grad.addColorStop(0.45, `rgba(${p.hue}, ${(shimmer * 0.45).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${p.hue}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    if (reducedMotion) {
      ctx.clearRect(0, 0, width, height);
      particles.forEach((p) => drawParticle(p, 0));
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }

    let rafId = 0;
    let tick = 0;
    let paused = document.hidden;

    const frame = () => {
      if (paused) return;
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx + Math.sin(tick * p.swayFreq + p.swayPhase) * p.swayAmp;
        p.y += p.vy;

        if (p.y < -16) {
          p.y = height + 16;
          p.x = Math.random() * width;
        }
        if (p.x < -16) p.x = width + 16;
        if (p.x > width + 16) p.x = -16;

        drawParticle(p, tick);
      }

      rafId = window.requestAnimationFrame(frame);
    };

    const handleVisibility = () => {
      paused = document.hidden;
      if (!paused) {
        window.cancelAnimationFrame(rafId);
        rafId = window.requestAnimationFrame(frame);
      }
    };

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', handleVisibility);
    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`fixed inset-0 pointer-events-none z-[12] select-none ${className}`}
    />
  );
}
