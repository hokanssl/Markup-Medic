import { useEffect, useRef } from 'react';
import { isReducedMotionPreferred } from '@/lib/a11y';

interface ConfettiProps {
  show: boolean;
  onComplete?: () => void;
}

export function Confetti({ show, onComplete }: ConfettiProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    if (!show || isReducedMotionPreferred()) {
      onComplete?.();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Confetti particle class
    class ConfettiParticle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      gravity: number;
      rotation: number;
      rotationSpeed: number;
      size: number;
      color: string;
      alpha: number;
      decay: number;

      constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 10;
        this.vy = Math.random() * -15 - 5;
        this.gravity = 0.3;
        this.rotation = Math.random() * 360;
        this.rotationSpeed = (Math.random() - 0.5) * 10;
        this.size = Math.random() * 6 + 4;
        this.color = `hsl(${Math.random() * 360}, 70%, 60%)`;
        this.alpha = 1;
        this.decay = Math.random() * 0.02 + 0.005;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity;
        this.rotation += this.rotationSpeed;
        this.alpha -= this.decay;

        // Remove when alpha reaches 0 or falls off screen
        return this.alpha > 0 && this.y < canvas!.height + 100;
      }

      draw(ctx: CanvasRenderingContext2D) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation * Math.PI / 180);
        
        // Draw confetti as a rectangle
        ctx.fillRect(-this.size / 2, -this.size / 4, this.size, this.size / 2);
        
        ctx.restore();
      }
    }

    const particles: ConfettiParticle[] = [];
    let animationComplete = false;

    // Create initial burst of confetti
    for (let i = 0; i < 100; i++) {
      particles.push(new ConfettiParticle(
        canvas.width / 2 + (Math.random() - 0.5) * 200,
        canvas.height / 2
      ));
    }

    function animate() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Update and draw particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i];
        if (particle.update()) {
          particle.draw(ctx!);
        } else {
          particles.splice(i, 1);
        }
      }

      // Continue animation while particles exist
      if (particles.length > 0) {
        animationRef.current = requestAnimationFrame(animate);
      } else if (!animationComplete) {
        animationComplete = true;
        onComplete?.();
      }
    }

    animate();

    // Cleanup function
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [show, onComplete]);

  if (isReducedMotionPreferred() || !show) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-50"
      aria-hidden="true"
    />
  );
}
