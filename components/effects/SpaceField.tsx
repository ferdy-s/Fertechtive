
"use client";

import { useEffect, useRef } from "react";

type SpaceFieldProps = {
  density?: number;
  speed?: number;
};

type Star = {
  x: number;
  y: number;
  z: number;
  r: number;
  vy: number;
};

export default function SpaceField({
  density = 0.18,
  speed = 0.3,
}: SpaceFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });

    if (!ctx) return;

    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    let gradient: CanvasGradient | null = null;

    let animationFrame = 0;
    let lastFrameTime = 0;
    let isIntersecting = false;

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);

    const random = (min: number, max: number) =>
      Math.random() * (max - min) + min;

    // Generate stars based on canvas dimensions and density.
    const buildStars = () => {
      const area = width * height;

      const count = Math.max(
        40,
        Math.min(
          160,
          Math.floor((area / 1800) * Math.max(0, density)),
        ),
      );

      stars = Array.from({ length: count }, () => {
        const z = random(0.4, 1.2);

        return {
          x: random(0, width),
          y: random(0, height),
          z,
          r: 0.5 + (1.2 - z),
          vy: (random(0.1, 0.3) + speed) * z,
        };
      });
    };

    // Resize canvas while keeping drawing coordinates in CSS pixels.
    const resize = () => {
      const rect = canvas.getBoundingClientRect();

      width = rect.width;
      height = rect.height;

      if (!width || !height) return;

      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);

      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      gradient = ctx.createRadialGradient(
        width * 0.5,
        height * 0.25,
        0,
        width * 0.5,
        height * 0.25,
        Math.max(width, height),
      );

      gradient.addColorStop(0, "rgba(56, 189, 248, 0.05)");
      gradient.addColorStop(1, "rgba(0, 0, 0, 0)");

      buildStars();
    };

    // Draw all stars in one canvas path.
    const drawStars = () => {
      ctx.beginPath();

      for (const star of stars) {
        star.y += star.vy;

        if (star.y > height + 5) {
          star.y = -5;
          star.x = random(0, width);
        }

        ctx.moveTo(star.x + star.r, star.y);
        ctx.arc(
          star.x,
          star.y,
          star.r,
          0,
          Math.PI * 2,
        );
      }

      ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
      ctx.fill();
    };

    // Animation loop with approximately 30 FPS.
    const tick = (time: number) => {
      animationFrame = 0;

      if (!isIntersecting || document.hidden) return;

      if (time - lastFrameTime >= 33) {
        lastFrameTime = time;

        ctx.clearRect(0, 0, width, height);

        if (gradient) {
          ctx.fillStyle = gradient;
          ctx.fillRect(0, 0, width, height);
        }

        drawStars();
      }

      animationFrame = window.requestAnimationFrame(tick);
    };

    const startAnimation = () => {
      if (
        animationFrame ||
        !isIntersecting ||
        document.hidden
      ) {
        return;
      }

      lastFrameTime = 0;
      animationFrame = window.requestAnimationFrame(tick);
    };

    const stopAnimation = () => {
      if (!animationFrame) return;

      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    };

    // Detect whether the canvas is visible in the viewport.
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isIntersecting = entry.isIntersecting;

        if (isIntersecting) {
          startAnimation();
        } else {
          stopAnimation();
        }
      },
      {
        threshold: 0,
      },
    );

    // Pause animation when the browser tab is inactive.
    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopAnimation();
      } else {
        startAnimation();
      }
    };

    const resizeObserver = new ResizeObserver(resize);

    resize();

    resizeObserver.observe(canvas);
    intersectionObserver.observe(canvas);

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange,
    );

    return () => {
      stopAnimation();

      resizeObserver.disconnect();
      intersectionObserver.disconnect();

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange,
      );
    };
  }, [density, speed]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ display: "block" }}
    />
  );
}
