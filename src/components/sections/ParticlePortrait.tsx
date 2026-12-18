"use client";

import { useEffect, useRef } from "react";
import type { MouseEvent } from "react";
import type { Theme } from "@/types/theme";

function ParticlePortrait({ theme }: { theme: Theme }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef<[number, number]>([-2000, -2000]);
  const hoverRef = useRef(false);
  const particleOriginsRef = useRef<Float32Array | null>(null);
  const targetBoundsRef = useRef<{
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  }>({
    minX: 110,
    maxX: 450,
    minY: 220,
    maxY: 420,
  });

  const targetThemeRef = useRef(theme === "dark" ? 1.0 : 0.0);

  // Warm ivory (#EAE3D6) for dark mode, original charcoal for light mode
  const targetColorRef = useRef<[number, number, number]>(
    theme === "dark"
      ? [234 / 255, 227 / 255, 214 / 255]
      : [23 / 255, 23 / 255, 21 / 255]
  );

  useEffect(() => {
    targetThemeRef.current = theme === "dark" ? 1.0 : 0.0;
    targetColorRef.current =
      theme === "dark"
        ? [234 / 255, 227 / 255, 214 / 255]
        : [23 / 255, 23 / 255, 21 / 255];
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
    });

    if (!gl) return;

    const width = 560;
    const height = 640;

    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);

    const vsSource = `
      attribute vec2 a_origin;
      attribute vec2 a_target;
      attribute float a_density;
      attribute float a_light_density;
      attribute float a_phase;
      attribute float a_twinkle_speed;
      attribute float a_base_radius;
      attribute float a_dist_norm;
      attribute float a_keep;

      uniform vec2 u_res;
      uniform vec2 u_mouse;
      uniform float u_time;
      uniform float u_reveal;
      uniform float u_hover;
      uniform float u_dark;

      varying float v_alpha;
      varying float v_hover;

      void main() {
        vec2 center = u_res * vec2(0.5, 0.48);
        vec2 fromCenter = a_origin - center;

        float rawProgress = (u_reveal - a_dist_norm * 0.45) / 0.38;
        float t = clamp(rawProgress, 0.0, 1.0);

        float settled = 1.0 - pow(1.0 - t, 3.0);

        float zSpread = mix(1.22, 1.0, settled);
        float zSize = mix(1.4, 1.0, settled);

        vec2 portraitPos = center + fromCenter * zSpread;
        vec2 pos = mix(portraitPos, a_target, u_hover);

        float driftX = sin(u_time * 1.45 + a_phase * 1.7) * 1.15 + cos(u_time * 0.9 + a_target.y * 0.05) * 0.65;
        float driftY = cos(u_time * 1.25 + a_phase * 1.3) * 1.15 + sin(u_time * 0.8 + a_target.x * 0.05) * 0.65;
        pos += vec2(driftX, driftY) * u_hover;

        float fadeIn = smoothstep(0.0, 0.45, t);
        float currentPhase = a_phase + a_twinkle_speed * (u_time / 0.026);

        // ================= PORTRAIT WAVE & ALPHA =================
        float portraitWaveOffset = (a_origin.x + a_origin.y) * 0.018;
        float portraitWave = sin(portraitWaveOffset - u_time * 1.2);
        float portraitCombined = sin(currentPhase) * 0.32 + portraitWave * 0.36;

        // Light mode skips bright pixels (a_density == 0.0); dark mode renders smooth highlights
        float portraitAlpha = mix(
          a_density > 0.0 ? clamp(a_density * 0.95 + portraitCombined * 0.44, 0.09, 1.0) : 0.0,
          clamp(a_light_density * 0.9 + portraitCombined * 0.25, 0.05, 0.95),
          u_dark
        );

        // ================= TEXT WAVE & ALPHA =====================
        float textWaveOffset = (pos.x + pos.y) * 0.018;
        float textWave = sin(textWaveOffset - u_time * 1.3);
        float textCombined = sin(currentPhase) * 0.36 + textWave * 0.42;
        float textAlpha = a_keep > 0.5
          ? clamp(0.92 + textCombined * 0.28, 0.62, 1.0)
          : 0.0;

        v_alpha = mix(portraitAlpha, textAlpha, u_hover) * fadeIn;
        v_hover = u_hover;

        float baseR = mix(a_base_radius, max(0.55, a_light_density * 1.45), u_dark);
        float portraitRadius = max(0.38, baseR + portraitWave * 0.26) * zSize;
        float textRadius = a_keep > 0.5
          ? clamp(0.68 + textWave * 0.16 + sin(currentPhase) * 0.08, 0.48, 0.92)
          : 0.25;
        float radius = mix(portraitRadius, textRadius, u_hover);

        vec2 diff = pos - u_mouse;
        float dist = length(diff);

        if (dist < 90.0 && dist > 0.0) {
          float force = (1.0 - dist / 90.0) * 12.0 * settled;
          pos += normalize(diff) * force;
        }

        vec2 clipSpace = (pos / u_res) * 2.0 - 1.0;

        gl_Position = vec4(clipSpace * vec2(1.0, -1.0), 0.0, 1.0);
        gl_PointSize = radius * mix(2.8, 2.25, u_hover);
      }
    `;

    const fsSource = `
      precision mediump float;

      uniform vec3 u_color;
      varying float v_alpha;
      varying float v_hover;

      void main() {
        vec2 coord = gl_PointCoord - vec2(0.5);
        float dist = length(coord);

        if (dist > 0.5) discard;

        float edge = smoothstep(0.5, mix(0.35, 0.38, v_hover), dist);

        gl_FragColor = vec4(u_color, v_alpha * edge);
      }
    `;

    const createShader = (type: number, src: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;

      gl.shaderSource(shader, src);
      gl.compileShader(shader);

      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }

      return shader;
    };

    const vs = createShader(gl.VERTEX_SHADER, vsSource);
    const fs = createShader(gl.FRAGMENT_SHADER, fsSource);
    const program = gl.createProgram();

    if (!vs || !fs || !program) return;

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      return;
    }

    gl.useProgram(program);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    let raf: number | null = null;
    let isDisposed = false;
    let renderFrame: FrameRequestCallback | null = null;
    let isVisible = typeof IntersectionObserver === "undefined";

    const scheduleRender = () => {
      if (!isDisposed && isVisible && raf === null && renderFrame) {
        raf = requestAnimationFrame(renderFrame);
      }
    };

    const observer =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            isVisible = entry.isIntersecting;
            if (isVisible) {
              scheduleRender();
            } else {
              if (raf !== null) cancelAnimationFrame(raf);
              raf = null;
            }
          });

    observer?.observe(canvas);

    const buffers: WebGLBuffer[] = [];

    let smoothMouseX = -2000;
    let smoothMouseY = -2000;
    let currentHover = 0;
    let currentDark = targetThemeRef.current;

    let curR = targetColorRef.current[0];
    let curG = targetColorRef.current[1];
    let curB = targetColorRef.current[2];

    const image = new window.Image();
    image.crossOrigin = "anonymous";
    image.src = "/imgimg.png";

    image.onload = () => {
      if (isDisposed) return;

      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;

      const octx = off.getContext("2d");
      if (!octx) return;

      const aspect = image.width / image.height;
      const w = width * 0.92;
      const h = w / aspect;

      octx.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);

      const data = octx.getImageData(0, 0, width, height).data;

      const origins: number[] = [];
      const densities: number[] = [];
      const lightDensities: number[] = [];
      const phases: number[] = [];
      const speeds: number[] = [];
      const radii: number[] = [];
      const rawDists: number[] = [];

      const cx = width * 0.5;
      const cy = height * 0.48;

      let maxDist = 1;

      for (let y = 0; y < height; y += 3) {
        for (let x = 0; x < width; x += 3) {
          const i = (y * width + x) * 4;

          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];

          if (a <= 40) continue;

          const brightness = (r + g + b) / 3;

          // Light mode: exact same look as before (bright areas = 0 / transparent)
          const density = brightness >= 230 ? 0.0 : 1.0 - brightness / 255.0;

          // Dark mode: smooth highlights so your face/cheeks/glasses stay filled in
          const lightDensity = Math.min(1.0, Math.pow(brightness / 255.0, 0.75));

          const d = Math.hypot(x - cx, y - cy);
          if (d > maxDist) maxDist = d;

          origins.push(x, y);
          densities.push(density);
          lightDensities.push(lightDensity);
          radii.push(Math.max(0.7, density * 1.5));
          speeds.push(0.06 + Math.random() * 0.08);
          phases.push(Math.random() * Math.PI * 2);
          rawDists.push(d);
        }
      }

      particleOriginsRef.current = new Float32Array(origins);

      const textCanvas = document.createElement("canvas");
      textCanvas.width = width;
      textCanvas.height = height;

      const textCtx = textCanvas.getContext("2d");
      if (!textCtx) return;

      textCtx.clearRect(0, 0, width, height);
      textCtx.fillStyle = "#ffffff";
      textCtx.textAlign = "center";
      textCtx.textBaseline = "middle";

      // textCtx.font = "700 60px Arial, sans-serif";
      // textCtx.fillText("Any questions?", width / 2, 276);

      // textCtx.font = "700 84px Arial, sans-serif";
      // textCtx.fillText("Ask me", width / 2, 368);

      textCtx.font = "700 84px Arial, sans-serif";
      textCtx.fillText("Coming", width / 2, 276);

      textCtx.font = "700 70px Arial, sans-serif";
      textCtx.fillText("Soon", width / 2, 368);

      const textData = textCtx.getImageData(0, 0, width, height).data;

      const textPoints: [number, number][] = [];

      for (let y = 0; y < height; y += 2) {
        for (let x = 0; x < width; x += 2) {
          const i = (y * width + x) * 4;
          const alpha = textData[i + 3];
          if (alpha > 100) {
            const isEdge = alpha < 230;
            const jitter = isEdge ? 2.2 : 0.6;
            textPoints.push([
              x + (Math.random() - 0.5) * jitter,
              y + (Math.random() - 0.5) * jitter,
            ]);
          }
        }
      }

      for (let i = textPoints.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = textPoints[i];
        textPoints[i] = textPoints[j];
        textPoints[j] = tmp;
      }

      const targets: number[] = [];
      const keep: number[] = [];
      const particleCount = origins.length / 2;

      let tMinX = Infinity;
      let tMaxX = -Infinity;
      let tMinY = Infinity;
      let tMaxY = -Infinity;

      for (let i = 0; i < particleCount; i++) {
        if (i < textPoints.length) {
          const tx = textPoints[i][0];
          const ty = textPoints[i][1];
          targets.push(tx, ty);
          keep.push(1.0);
          if (tx < tMinX) tMinX = tx;
          if (tx > tMaxX) tMaxX = tx;
          if (ty < tMinY) tMinY = ty;
          if (ty > tMaxY) tMaxY = ty;
        } else {
          const angle = Math.random() * Math.PI * 2;
          const dist = 120 + Math.random() * 140;
          targets.push(cx + Math.cos(angle) * dist, cy + Math.sin(angle) * dist);
          keep.push(0.0);
        }
      }

      if (Number.isFinite(tMinX)) {
        targetBoundsRef.current = {
          minX: tMinX - 28,
          maxX: tMaxX + 28,
          minY: tMinY - 28,
          maxY: tMaxY + 28,
        };
      }

      const distsNorm = rawDists.map((d) => d / maxDist);

      const bindBuffer = (
        dataArr: Float32Array,
        name: string,
        size: number
      ) => {
        const buf = gl.createBuffer();
        if (!buf) return;

        buffers.push(buf);

        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, dataArr, gl.STATIC_DRAW);

        const loc = gl.getAttribLocation(program, name);

        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
      };

      bindBuffer(new Float32Array(origins), "a_origin", 2);
      bindBuffer(new Float32Array(targets), "a_target", 2);
      bindBuffer(new Float32Array(densities), "a_density", 1);
      bindBuffer(new Float32Array(lightDensities), "a_light_density", 1);
      bindBuffer(new Float32Array(radii), "a_base_radius", 1);
      bindBuffer(new Float32Array(speeds), "a_twinkle_speed", 1);
      bindBuffer(new Float32Array(phases), "a_phase", 1);
      bindBuffer(new Float32Array(distsNorm), "a_dist_norm", 1);
      bindBuffer(new Float32Array(keep), "a_keep", 1);

      const uRes = gl.getUniformLocation(program, "u_res");
      const uMouse = gl.getUniformLocation(program, "u_mouse");
      const uTime = gl.getUniformLocation(program, "u_time");
      const uColor = gl.getUniformLocation(program, "u_color");
      const uReveal = gl.getUniformLocation(program, "u_reveal");
      const uHover = gl.getUniformLocation(program, "u_hover");
      const uDark = gl.getUniformLocation(program, "u_dark");

      gl.uniform2f(uRes, width, height);

      const count = origins.length / 2;

      const revealStart = performance.now();
      const revealDuration = 1400;

      const render = (now: number) => {
        raf = null;
        if (isDisposed) return;
        if (!isVisible) return;

        const elapsed = (now - revealStart) * 0.001;
        const t = Math.min(1, (now - revealStart) / revealDuration);
        const easedReveal = t * 1.05;

        const [tx, ty] = mouseRef.current;

        smoothMouseX += (tx - smoothMouseX) * 0.16;
        smoothMouseY += (ty - smoothMouseY) * 0.16;

        const targetHover = hoverRef.current ? 1 : 0;
        const hoverSpeed = hoverRef.current ? 0.05 : 0.075;
        currentHover += (targetHover - currentHover) * hoverSpeed;

        currentDark += (targetThemeRef.current - currentDark) * 0.1;

        const [tr, tg, tb] = targetColorRef.current;

        curR += (tr - curR) * 0.08;
        curG += (tg - curG) * 0.08;
        curB += (tb - curB) * 0.08;

        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.uniform1f(uTime, elapsed);
        gl.uniform1f(uReveal, easedReveal);
        gl.uniform1f(uHover, currentHover);
        gl.uniform1f(uDark, currentDark);
        gl.uniform2f(uMouse, smoothMouseX, smoothMouseY);
        gl.uniform3f(uColor, curR, curG, curB);

        gl.drawArrays(gl.POINTS, 0, count);

        scheduleRender();
      };

      renderFrame = render;
      scheduleRender();
    };

    return () => {
      isDisposed = true;

      if (raf !== null) cancelAnimationFrame(raf);
      observer?.disconnect();
      buffers.forEach((b) => gl.deleteBuffer(b));

      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
    };
  }, []);

  const HIT_RADIUS_SQ = 36 * 36;

  const isOverParticle = (px: number, py: number) => {
    const pts = particleOriginsRef.current;
    if (!pts) return false;

    for (let i = 0; i < pts.length; i += 2) {
      const dx = pts[i] - px;
      const dy = pts[i + 1] - py;
      if (dx * dx + dy * dy <= HIT_RADIUS_SQ) {
        return true;
      }
    }
    return false;
  };

  const isInsideTextEnvelope = (px: number, py: number) => {
    const { minX, maxX, minY, maxY } = targetBoundsRef.current;
    return px >= minX && px <= maxX && py >= minY && py <= maxY;
  };

  const move = (e: MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const mx = ((e.clientX - r.left) / r.width) * 560;
    const my = ((e.clientY - r.top) / r.height) * 640;

    mouseRef.current = [mx, my];

    if (hoverRef.current) {
      // Stay active while over particles or inside the morphed text envelope so it doesn't flicker
      hoverRef.current = isOverParticle(mx, my) || isInsideTextEnvelope(mx, my);
    } else {
      hoverRef.current = isOverParticle(mx, my);
    }
  };

  return (
    <canvas
      ref={canvasRef}
      onMouseLeave={() => {
        hoverRef.current = false;
        mouseRef.current = [-2000, -2000];
      }}
      onMouseMove={move}
      className="block w-full max-w-[380px] sm:max-w-[440px] lg:max-w-[500px] xl:max-w-[520px] h-auto mx-auto cursor-default select-none [mask-image:linear-gradient(to_bottom,black_86%,transparent_100%)]"
    />
  );
}

export default ParticlePortrait;
