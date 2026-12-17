"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import { MdEmail } from "react-icons/md";

function ParticlePortrait({ theme }: { theme: "light" | "dark" }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef<[number, number]>([-2000, -2000]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Direct hardware context
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
    if (!gl) return;

    const width = 560;
    const height = 640;
    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);

    // Exact vertex shader duplicating your CPU physics & wave formulas on the GPU
    const vsSource = `
      attribute vec2 a_origin;
      attribute float a_density;
      attribute float a_phase;
      attribute float a_twinkle_speed;
      attribute float a_base_radius;

      uniform vec2 u_res;
      uniform vec2 u_mouse;
      uniform float u_time;

      varying float v_alpha;

      void main() {
        vec2 pos = a_origin;
        float waveOffset = (a_origin.x + a_origin.y) * 0.018;
        float wave = sin(waveOffset - u_time * 1.2);
        float currentPhase = a_phase + a_twinkle_speed * (u_time / 0.026);
        float combined = sin(currentPhase) * 0.32 + wave * 0.36;

        // Exact original alpha & radius curves
        float rawAlpha = a_density * 0.95 + combined * 0.44;
        v_alpha = clamp(rawAlpha, 0.09, 1.0);
        float radius = max(0.38, a_base_radius + wave * 0.26);

        // Mouse Elasticity
        vec2 diff = pos - u_mouse;
        float dist = length(diff);
        if (dist < 90.0 && dist > 0.0) {
          float force = (1.0 - dist / 90.0) * 12.0;
          pos += normalize(diff) * force;
        }

        vec2 clipSpace = (pos / u_res) * 2.0 - 1.0;
        gl_Position = vec4(clipSpace * vec2(1.0, -1.0), 0.0, 1.0);
        gl_PointSize = radius * 2.8;
      }
    `;

    // Exact fragment shader delivering the organic sub-pixel anti-aliased circular dots
    const fsSource = `
      precision mediump float;
      uniform vec3 u_color;
      varying float v_alpha;

      void main() {
        vec2 coord = gl_PointCoord - vec2(0.5);
        float dist = length(coord);
        if (dist > 0.5) discard;
        // Soft feathering replicates natural 2D canvas sub-pixel anti-aliasing
        float edge = smoothstep(0.5, 0.35, dist);
        gl_FragColor = vec4(u_color, v_alpha * edge);
      }
    `;

    const createShader = (type: number, src: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      return shader;
    };

    const program = gl.createProgram()!;
    gl.attachShader(program, createShader(gl.VERTEX_SHADER, vsSource));
    gl.attachShader(program, createShader(gl.FRAGMENT_SHADER, fsSource));
    gl.linkProgram(program);
    gl.useProgram(program);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    let raf: number;
    const startTime = performance.now();

    const image = new window.Image();
    image.crossOrigin = "anonymous";
    image.src = "/imgimg.png";

    image.onload = () => {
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
      const phases: number[] = [];
      const speeds: number[] = [];
      const radii: number[] = [];

      // Identical density scan (gap: 3)
      for (let y = 0; y < height; y += 3) {
        for (let x = 0; x < width; x += 3) {
          const i = (y * width + x) * 4;
          const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
          const brightness = (r + g + b) / 3;
          if (a <= 40 || brightness >= 230) continue;

          const density = 1.0 - brightness / 255.0;
          origins.push(x, y);
          densities.push(density);
          radii.push(Math.max(0.7, density * 1.5));
          speeds.push(0.06 + Math.random() * 0.08);
          phases.push(Math.random() * Math.PI * 2);
        }
      }

      const bindBuffer = (dataArr: Float32Array, name: string, size: number) => {
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, dataArr, gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(program, name);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
      };

      bindBuffer(new Float32Array(origins), "a_origin", 2);
      bindBuffer(new Float32Array(densities), "a_density", 1);
      bindBuffer(new Float32Array(radii), "a_base_radius", 1);
      bindBuffer(new Float32Array(speeds), "a_twinkle_speed", 1);
      bindBuffer(new Float32Array(phases), "a_phase", 1);

      const uRes = gl.getUniformLocation(program, "u_res");
      const uMouse = gl.getUniformLocation(program, "u_mouse");
      const uTime = gl.getUniformLocation(program, "u_time");
      const uColor = gl.getUniformLocation(program, "u_color");

      gl.uniform2f(uRes, width, height);

      const dark = theme === "dark";
      const rgb = dark ? [238 / 255, 236 / 255, 229 / 255] : [23 / 255, 23 / 255, 21 / 255];
      gl.uniform3f(uColor, rgb[0], rgb[1], rgb[2]);

      const count = origins.length / 2;

      const render = (now: number) => {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.uniform1f(uTime, (now - startTime) * 0.001);
        gl.uniform2f(uMouse, mouseRef.current[0], mouseRef.current[1]);

        // Hardware executes the entire array in 1 single GPU draw call
        gl.drawArrays(gl.POINTS, 0, count);

        raf = requestAnimationFrame(render);
      };

      raf = requestAnimationFrame(render);
    };

    return () => cancelAnimationFrame(raf);
  }, [theme]);

  const move = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mouseRef.current = [
      ((e.clientX - r.left) / r.width) * 560,
      ((e.clientY - r.top) / r.height) * 640,
    ];
  };

  return (
    <canvas
      ref={canvasRef}
      onMouseMove={move}
      onMouseLeave={() => (mouseRef.current = [-2000, -2000])}
      className="w-full max-w-[480px] lg:max-w-[540px] h-auto cursor-default select-none [mask-image:linear-gradient(to_bottom,black_86%,transparent_100%)]"
    />
  );
}

export default function Hero({ theme }: { theme: "light" | "dark" }) {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();

  const titleY = useTransform(scrollYProgress, [0, 0.2], [0, -80]);
  const titleScale = useTransform(scrollYProgress, [0, 0.2], [1, reduce ? 1 : 0.94]);
  const opacity = useTransform(scrollYProgress, [0.08, 0.24], [1, 0.15]);
  const blur = useTransform(scrollYProgress, [0.08, 0.24], [0, reduce ? 0 : 12]);
  const mediaY = useTransform(scrollYProgress, [0, 0.22], [0, -90]);
  const mediaScale = useTransform(scrollYProgress, [0, 0.22], [1, reduce ? 1 : 0.96]);

  return (
    <motion.section
      id="home"
      style={{
        opacity,
        filter: useTransform(blur, v => `blur(${v}px)`),
      }}
      className="hero-section relative h-[100svh] overflow-hidden flex items-center justify-center select-none px-6 md:px-12 lg:px-16"
    >
      <div className="hero-orb hero-coral" />
      <div className="hero-orb hero-gold" />
      <div className="hero-orb hero-sage" />
      <div className="hero-orb hero-sky" />
      <div className="hero-grid" />

      <div
        className="relative z-10 w-full h-full max-w-[1380px] mx-auto grid grid-cols-1 lg:grid-cols-2 items-center gap-6 lg:gap-14 py-14 lg:py-8"
      >

        {/* LEFT */}
        <div className="hero-copy flex flex-col justify-center">
          <motion.div style={{ y: titleY, scale: titleScale }}>
            <div className="overflow-hidden mb-2 md:mb-3">
              <motion.p
                initial={{ y: 0, opacity: 0.65 }}
                animate={{ y: 0, opacity: 0.65 }}
                className="m-0 pl-[3px] md:pl-[4px] text-[13px] md:text-[15px] font-mono tracking-[0.25em] uppercase text-[var(--muted)]"
              >
                I am
              </motion.p>
            </div>

            {["Builder.", "Learner.", "Solver."].map((word, i) => (
              <div className="hero-word-wrap" key={word}>
                <motion.h1
                  initial={{ y: 0 }}
                  animate={{ y: 0 }}
                  className={`hero-word ${i === 0 ? "hover-coral" : i === 1 ? "hover-sage" : "hover-sky"}`}
                >
                  {word}
                </motion.h1>
              </div>
            ))}
          </motion.div>

          <motion.p
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: 1, y: 0 }}
            className="hero-description text-sm md:text-base text-[var(--muted)] max-w-md mt-7 leading-relaxed"
          >
            I build intelligent products where engineering meets thoughtful design.
          </motion.p>

          <motion.div
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            className="social-row flex gap-4 mt-5"
          >
            <a
              href="https://www.linkedin.com/in/raumay-aggarwal"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              title="LinkedIn"
              className="social-icon social-icon-linkedin"
            >
              <FaLinkedinIn aria-hidden="true" />
            </a>
            <a
              href="https://github.com/imraumayaggarwal"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              title="GitHub"
              className="social-icon social-icon-github"
            >
              <FaGithub aria-hidden="true" />
            </a>
            <a
              href="mailto:raumay.aggarwal@gmail.com"
              aria-label="Email"
              title="Email"
              className="social-icon social-icon-email"
            >
              <MdEmail aria-hidden="true" />
            </a>
          </motion.div>
        </div>

        {/* RIGHT */}
        <motion.div
          style={{ y: mediaY, scale: mediaScale }}
          initial={{ opacity: 1, scale: 1, y: 0 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="relative flex flex-col items-center justify-center w-full h-full min-h-0"
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-[#F2C879]/20 via-[#E2825D]/15 to-[#6c9bc8]/15 blur-[90px] -z-10 rounded-full" />

          <div className="relative flex items-center justify-center w-full">
            <ParticlePortrait theme={theme} />
          </div>

          <motion.button
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.96 }}
            className="relative -mt-5 z-20 flex items-center gap-3 px-5 py-2.5 rounded-full bg-[var(--ink)] text-[var(--bg)] shadow-lg border border-[var(--line)] cursor-pointer text-[10px] font-mono tracking-[0.2em] font-semibold uppercase hover:opacity-90 transition-all backdrop-blur-md"
          >
            <span className="text-[#9fd7ff] text-xs">✦</span>
            <span>ASK MY AI TWIN</span>
            <span className="opacity-40">↗</span>
          </motion.button>
        </motion.div>
      </div>

      <div className="hero-bottom absolute bottom-7 inset-x-8 md:inset-x-12 flex justify-between items-end text-[9px] font-mono tracking-[0.2em] uppercase text-[var(--muted)]">
        <span>01 — 06</span>
        <span>Scroll to explore</span>
        <motion.span animate={{ y: [0, 6, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>↓</motion.span>
      </div>

      <div className="theme-label absolute right-12 bottom-16 text-[9px] font-mono tracking-widest text-[var(--muted)]">
        {theme === "light" ? "DAY MODE" : "NIGHT MODE"}
      </div>
    </motion.section>
  );
}