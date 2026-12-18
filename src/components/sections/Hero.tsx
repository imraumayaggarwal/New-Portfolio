"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import ParticlePortrait from "./ParticlePortrait";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import type { Theme } from "@/types/theme";
import { ease } from "@/lib/motion";

const easeOut = ease;

function LiveUnderline({
  children,
  color,
  delay = 0,
  sweepOffset = 0,
  isDark = false,
}: {
  children: ReactNode;
  color: string;
  delay?: number;
  sweepOffset?: number;
  isDark?: boolean;
}) {
  return (
    <span
      className={`relative inline-block font-medium group cursor-default ${
        isDark ? "text-[#EAE3D6]" : "text-[var(--ink)]"
      }`}
    >
      <span className="relative z-10">{children}</span>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-0 right-0 -bottom-[2px] h-[2px] overflow-hidden rounded-full"
      >
        <motion.span
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: isDark ? 0.45 : 0.38 }}
          transition={{ duration: 0.7, delay, ease: easeOut }}
          style={{ backgroundColor: color, transformOrigin: "left" }}
          className="absolute inset-0 block transition-opacity duration-200 group-hover:opacity-100"
        />

        <motion.span
          aria-hidden="true"
          initial={{ x: "-100%", opacity: 0 }}
          animate={{ x: "200%", opacity: [0, 1, 1, 0] }}
          transition={{
            duration: 1.05,
            delay: 1.2 + sweepOffset,
            repeat: Infinity,
            repeatDelay: 3.15,
            ease: "easeInOut",
          }}
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${color} 50%, transparent 100%)`,
          }}
          className="absolute inset-y-0 w-[65%] block"
        />
      </span>
    </span>
  );
}

export default function Hero({ theme }: { theme: Theme }) {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();

  const titleY = useTransform(scrollYProgress, [0, 0.2], [0, -80]);
  const titleScale = useTransform(scrollYProgress, [0, 0.2], [1, reduce ? 1 : 0.94]);
  const opacity = useTransform(scrollYProgress, [0.08, 0.24], [1, 0.15]);
  const mediaY = useTransform(scrollYProgress, [0, 0.22], [0, -90]);
  const mediaScale = useTransform(scrollYProgress, [0, 0.22], [1, reduce ? 1 : 0.96]);

  const isDark = theme === "dark";

  // Same coral / sage / sky palette as light theme, tuned for dark mode
  const words = [
    {
      text: "Builder.",
      cls: "hover-coral",
      darkColor: "!text-[#D9825E] hover:!text-[#E99A78]",
    },
    {
      text: "Learner.",
      cls: "hover-sage",
      darkColor: "!text-[#86AD88] hover:!text-[#9EC4A0]",
    },
    {
      text: "Solver.",
      cls: "hover-sky",
      darkColor: "!text-[#78A4CE] hover:!text-[#95BBE0]",
    },
  ];

  const socials = [
    {
      href: "https://www.linkedin.com/in/raumayaggarwal",
      label: "LinkedIn",
      className: "social-icon social-icon-linkedin",
      icon: <FaLinkedinIn aria-hidden="true" />,
      external: true,
    },
    {
      href: "https://github.com/imraumayaggarwal",
      label: "GitHub",
      className: "social-icon social-icon-github",
      icon: <FaGithub aria-hidden="true" />,
      external: true,
    },
    {
      href: "mailto:aggarwalraumay@gmail.com",
      label: "Email",
      className: "social-icon social-icon-email",
      icon: <MdEmail aria-hidden="true" />,
      external: false,
    },
  ];

  return (
    <motion.section
      id="home"
      style={{ opacity }}
      className="hero-section relative h-[100svh] w-full overflow-hidden flex items-center justify-center select-none"
    >
      {/* Background orbs & grid */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9, ease: easeOut }}
        className="pointer-events-none"
      >
        <div className="hero-orb hero-coral" />
        <div className="hero-orb hero-gold" />
        <div className="hero-orb hero-sage" />
        <div className="hero-orb hero-sky" />
        <div className="hero-grid" />
      </motion.div>

      <div className="hero-shell shell relative z-10 h-full grid grid-cols-1 lg:grid-cols-[max-content_520px] items-center gap-6 lg:gap-x-[6vw] lg:gap-y-10 lg:justify-center py-14 lg:py-8">
        {/* ================= LEFT ================= */}
        <div className="hero-copy flex flex-col justify-center pt-4 md:pt-8">
          <motion.div
            style={{ y: titleY, scale: titleScale }}
            className="hero-title-group"
          >
            {/* I AM a eyebrow */}
            <div className="overflow-hidden mb-2 md:mb-2.5">
              <motion.p
                initial={{ y: 18, opacity: 0 }}
                animate={{ y: 0, opacity: isDark ? 0.78 : 0.65 }}
                transition={{ duration: 0.65, delay: 0.05, ease: easeOut }}
                className={`m-0 pl-[3px] md:pl-[4px] text-[12px] md:text-[13px] font-mono tracking-[0.25em] uppercase ${
                  isDark ? "text-[#B8AFA0]" : "text-[var(--muted)]"
                }`}
              >
                I am a
              </motion.p>
            </div>

            {/* Builder. Learner. Solver. — same coral/sage/sky family in dark mode */}
            {words.map(({ text, cls, darkColor }, i) => (
              <div className="hero-word-wrap overflow-hidden" key={text}>
                <motion.h1
                  initial={{ y: "105%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{
                    duration: 0.85,
                    delay: 0.1 + i * 0.1,
                    ease: easeOut,
                  }}
                  className={`hero-word text-[clamp(2.3rem,4.2vw,3.65rem)] leading-[1.02] will-change-transform transition-colors duration-150 ${
                    isDark ? darkColor : cls
                  }`}
                >
                  {text}
                </motion.h1>
              </div>
            ))}
          </motion.div>

          {/* Description — warm ivory + matching coral/sage/sky underlines */}
          <motion.p
            initial={{ y: 18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.42, ease: easeOut }}
            className={`hero-description text-[15px] md:text-[16.5px] font-normal max-w-md mt-6 leading-relaxed ${
              isDark ? "text-[#D8D0C2]" : "text-[var(--muted)]"
            }`}
          >
            working at the intersection of{" "}
            <LiveUnderline
              color={isDark ? "#D9825E" : "#E2825D"}
              delay={0.5}
              sweepOffset={0}
              isDark={isDark}
            >
              AI
            </LiveUnderline>
            ,{" "}
            <LiveUnderline
              color={isDark ? "#86AD88" : "#78A07A"}
              delay={0.62}
              sweepOffset={0.48}
              isDark={isDark}
            >
              product
            </LiveUnderline>
            , &{" "}
            <LiveUnderline
              color={isDark ? "#78A4CE" : "#6C9BC8"}
              delay={0.74}
              sweepOffset={1.0}
              isDark={isDark}
            >
              user experience
            </LiveUnderline>
            .
          </motion.p>

          {/* Social links retain brand colors; GitHub switches to warm ivory in dark mode */}
          <div className="social-row flex gap-4 mt-5">
            {socials.map((item, i) => (
              <motion.a
                key={item.label}
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noreferrer" : undefined}
                aria-label={item.label}
                title={item.label}
                initial={{ y: 22, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{
                  duration: 0.6,
                  delay: 0.5 + i * 0.08,
                  ease: easeOut,
                }}
                className={item.className}
              >
                <svg
                  aria-hidden="true"
                  className="social-icon-ring"
                  viewBox="0 0 38 38"
                >
                  <circle
                    cx="19"
                    cy="19"
                    r="18.25"
                    pathLength="100"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeDasharray="100"
                    strokeDashoffset="100"
                    strokeLinecap="round"
                    transform="rotate(-90 19 19)"
                  />
                </svg>
                {item.icon}
              </motion.a>
            ))}
          </div>
        </div>

        {/* ================= RIGHT ================= */}
        <motion.div
          style={{ y: mediaY, scale: mediaScale }}
          className="hero-media relative flex flex-col items-center justify-center w-full h-full min-h-0 xl:w-[calc(100%+32px)] xl:shrink-0 xl:pl-8"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.0, delay: 0.2, ease: easeOut }}
            className={`absolute inset-0 blur-[95px] -z-10 rounded-full ${
              isDark
                ? "bg-gradient-to-tr from-[#F2C879]/10 via-[#E2825D]/8 to-[#6C9BC8]/10"
                : "bg-gradient-to-tr from-[#F2C879]/20 via-[#E2825D]/15 to-[#6c9bc8]/15"
            }`}
          />

          {/* Dotted Particle Portrait */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, ease: easeOut }}
            className="relative flex items-center justify-center w-full will-change-transform"
          >
            <ParticlePortrait theme={theme} />
          </motion.div>

        </motion.div>
      </div>
    </motion.section>
  );
}