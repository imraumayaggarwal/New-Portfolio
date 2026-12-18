"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll } from "framer-motion";
import { buttery } from "@/data/portfolio";

const easeOut = [0.16, 1, 0.3, 1] as const;

// Soft-close kitchen drawer spring: smooth start, zero bounce, long graceful settle
const softCloseSpring = {
  type: "spring" as const,
  stiffness: 170,
  damping: 32,
  mass: 1.15,
};

// Slightly snappier spring when compacting down on scroll
const compactSpring = {
  type: "spring" as const,
  stiffness: 240,
  damping: 34,
  mass: 0.95,
};

export default function Navbar({
  theme,
  setTheme,
}: {
  theme: "light" | "dark";
  setTheme: (v: "light" | "dark") => void;
}) {
  const [workOpen, setWorkOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLogoHovered, setIsLogoHovered] = useState(false);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);
  const { scrollY } = useScroll();

  useEffect(() => {
    const unsubscribe = scrollY.on("change", (latest) => {
      setIsScrolled(latest > 50);
    });
    return () => unsubscribe();
  }, [scrollY]);

  const isDark = theme === "dark";
  const activeSpring = isScrolled ? compactSpring : softCloseSpring;

  const centerItems = [
    { label: "About", href: "#about" },
    { label: "Work", isDropdown: true },
    { label: "Play", href: "#play" },
    { label: "Notes", href: "#notes" },
  ];

  // Light theme uses Builder's coral accent (#E2825D); dark theme keeps warm ivory (#EAE3D6)
  const pillBg = isDark ? "#EAE3D6" : "#E2825D";
  const pillText = isDark ? "#121210" : "#FBF8F3";

  const linkBaseColor = isDark
    ? "rgba(234, 227, 214, 0.65)"
    : "rgba(23, 23, 21, 0.60)";
  const linkActiveColor = isDark ? "#EAE3D6" : "#171715";
  const accentColor = isDark ? "#D9825E" : "#E2825D";
  const themeColorTransition = "color 0.45s cubic-bezier(0.16, 1, 0.3, 1)";

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.75, delay: 0.05, ease: easeOut }}
      className="fixed top-5 md:top-6 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none select-none"
    >
      <motion.nav
        animate={{
          maxWidth: isScrolled ? 650 : 920,
          paddingLeft: isScrolled ? 20 : 12,
          paddingRight: isScrolled ? 8 : 12,
          backgroundColor: isScrolled
            ? isDark
              ? "rgba(18, 18, 16, 0.78)"
              : "rgba(243, 240, 232, 0.82)"
            : "rgba(0, 0, 0, 0)",
          borderColor: isScrolled
            ? isDark
              ? "rgba(234, 227, 214, 0.12)"
              : "rgba(226, 223, 215, 1)"
            : "rgba(0, 0, 0, 0)",
          boxShadow: isScrolled
            ? isDark
              ? "0 12px 40px -10px rgba(0,0,0,0.5)"
              : "0 12px 36px -12px rgba(23,23,21,0.12)"
            : "0 0px 0px 0px rgba(0,0,0,0)",
        }}
        transition={{
          ...activeSpring,
          delay: isScrolled ? 0 : 0.06,
          backgroundColor: {
            duration: isScrolled ? 0.35 : 0.65,
            ease: easeOut,
          },
          borderColor: {
            duration: isScrolled ? 0.35 : 0.6,
            ease: easeOut,
          },
          boxShadow: {
            duration: isScrolled ? 0.35 : 0.6,
            ease: easeOut,
          },
        }}
        onMouseLeave={() => {
          setHoveredLink(null);
          setWorkOpen(false);
        }}
        className={`pointer-events-auto relative flex items-center justify-between w-full h-[56px] rounded-full border transition-[backdrop-filter] duration-700 ${
          isScrolled ? "backdrop-blur-sm" : "backdrop-blur-0"
        }`}
      >
        {/* ================= LEFT WING: BRAND MORPH ================= */}
        <motion.div
          animate={{ width: isScrolled ? 48 : 165 }}
          transition={{
            ...activeSpring,
            delay: isScrolled ? 0 : 0.08,
          }}
          className="relative flex items-center justify-start shrink-0 h-9"
        >
          <a
            href="#home"
            onMouseEnter={() => setIsLogoHovered(true)}
            onMouseLeave={() => setIsLogoHovered(false)}
            style={{
              color: linkActiveColor,
              transition: themeColorTransition,
            }}
            className="relative flex items-center cursor-pointer no-underline h-full"
          >
            <div className="flex items-center text-[15.5px] md:text-[16.5px] font-medium tracking-[-0.02em] whitespace-nowrap">
              {/* R */}
              <motion.span
                animate={
                  isScrolled && isLogoHovered ? { y: [0, -3.5, 0] } : { y: 0 }
                }
                transition={{
                  duration: 0.55,
                  ease: [0.22, 1, 0.36, 1],
                  repeat: isScrolled && isLogoHovered ? Infinity : 0,
                  repeatDelay: 0.18,
                }}
                className="inline-block"
              >
                R
              </motion.span>

              {/* aumay */}
              <motion.span
                animate={{
                  maxWidth: isScrolled ? 0 : 62,
                  opacity: isScrolled ? 0 : 1,
                  x: isScrolled ? -6 : 0,
                  clipPath: isScrolled
                    ? "inset(0 100% 0 0)"
                    : "inset(0 0% 0 0)",
                }}
                transition={{
                  ...activeSpring,
                  delay: isScrolled ? 0 : 0.12,
                  opacity: {
                    duration: isScrolled ? 0.25 : 0.55,
                    delay: isScrolled ? 0 : 0.14,
                    ease: easeOut,
                  },
                }}
                className="inline-block overflow-hidden"
              >
                aumay
              </motion.span>

              {/* spacer */}
              <motion.span
                animate={{ width: isScrolled ? 2 : 5 }}
                transition={{
                  ...activeSpring,
                  delay: isScrolled ? 0 : 0.1,
                }}
                className="inline-block"
              />

              {/* A */}
              <motion.span
                animate={
                  isScrolled && isLogoHovered ? { y: [0, -3.5, 0] } : { y: 0 }
                }
                transition={{
                  duration: 0.55,
                  delay: isScrolled && isLogoHovered ? 0.09 : 0,
                  ease: [0.22, 1, 0.36, 1],
                  repeat: isScrolled && isLogoHovered ? Infinity : 0,
                  repeatDelay: 0.18,
                }}
                className="inline-block"
              >
                A
              </motion.span>

              {/* ggarwal */}
              <motion.span
                animate={{
                  maxWidth: isScrolled ? 0 : 78,
                  opacity: isScrolled ? 0 : 1,
                  x: isScrolled ? -6 : 0,
                  clipPath: isScrolled
                    ? "inset(0 100% 0 0)"
                    : "inset(0 0% 0 0)",
                }}
                transition={{
                  ...activeSpring,
                  delay: isScrolled ? 0 : 0.18,
                  opacity: {
                    duration: isScrolled ? 0.25 : 0.55,
                    delay: isScrolled ? 0 : 0.2,
                    ease: easeOut,
                  },
                }}
                className="inline-block overflow-hidden"
              >
                ggarwal
              </motion.span>
            </div>
          </a>
        </motion.div>

        {/* ================= CENTER: DEAD-CENTER GLIDING PILL LINKS ================= */}
        <div className="flex items-center justify-center gap-0.5 md:gap-1 text-[14px] md:text-[15px] font-normal shrink-0">
          {centerItems.map((item) => {
            const isActive =
              hoveredLink === item.label || (item.isDropdown && workOpen);

            const sharedStyle = {
              color: isActive ? linkActiveColor : linkBaseColor,
              transition: themeColorTransition,
            };

            if (item.isDropdown) {
              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => {
                    setHoveredLink(item.label);
                    setWorkOpen(true);
                  }}
                  onMouseLeave={() => setWorkOpen(false)}
                >
                  <button
                    onClick={() => setWorkOpen((v) => !v)}
                    style={sharedStyle}
                    className="relative z-10 flex items-center gap-1.5 px-3 md:px-3.5 py-1.5 rounded-full cursor-pointer bg-transparent border-none font-inherit"
                  >
                    <span>Work</span>
                    <motion.span
                      animate={{ rotate: workOpen ? 45 : 0 }}
                      style={isDark ? { color: accentColor } : undefined}
                      transition={{ duration: 0.25, ease: easeOut }}
                      className="text-[11px] opacity-75"
                    >
                      ↘
                    </motion.span>

                    {isActive && (
                      <motion.span
                        layoutId="nav-hover-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className={`absolute inset-0 -z-10 rounded-full ${
                          isDark
                            ? "bg-[#EAE3D6]/[0.08]"
                            : "bg-[var(--ink)]/[0.06]"
                        }`}
                      />
                    )}
                  </button>

                  <AnimatePresence>
                    {workOpen && (
                      <motion.div
                        initial={{
                          opacity: 0,
                          y: 8,
                          scale: 0.96,
                          clipPath: "inset(0 0 100% 0 round 16px)",
                        }}
                        animate={{
                          opacity: 1,
                          y: 0,
                          scale: 1,
                          clipPath: "inset(0 0 0% 0 round 16px)",
                        }}
                        exit={{
                          opacity: 0,
                          y: 6,
                          scale: 0.96,
                          clipPath: "inset(0 0 100% 0 round 16px)",
                        }}
                        transition={{ duration: 0.26, ease: buttery }}
                        className={`absolute top-full left-1/2 -translate-x-1/2 mt-3 min-w-[168px] p-1.5 rounded-2xl flex flex-col gap-0.5 border shadow-xl ${
                          isDark
                            ? "bg-[#161614]/94 border-[#EAE3D6]/12 text-[#EAE3D6]"
                            : "bg-[var(--bg,#f3f0e8)]/92 border-[var(--line,#e2dfd7)] text-[#171715]"
                        } backdrop-blur-xl`}
                      >
                        {[
                          { label: "Projects", href: "#projects" },
                          { label: "Experience", href: "#experience" },
                        ].map((sub, i) => (
                          <motion.a
                            key={sub.label}
                            href={sub.href}
                            initial={{ opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              duration: 0.22,
                              delay: i * 0.045,
                              ease: easeOut,
                            }}
                            onClick={() => setWorkOpen(false)}
                            className={`group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13.5px] transition-colors duration-200 ${
                              isDark
                                ? "text-[#EAE3D6]/80 hover:text-[#EAE3D6] hover:bg-[#EAE3D6]/[0.07]"
                                : "text-[#171715]/80 hover:text-[#171715] hover:bg-[#171715]/[0.05]"
                            }`}
                          >
                            <span>{sub.label}</span>
                            <span className="text-[12px] opacity-0 -translate-x-1 group-hover:opacity-75 group-hover:translate-x-0 transition-all duration-200">
                              →
                            </span>
                          </motion.a>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            return (
              <a
                key={item.label}
                href={item.href}
                style={sharedStyle}
                onMouseEnter={() => {
                  setHoveredLink(item.label);
                  setWorkOpen(false);
                }}
                className="relative z-10 px-3 md:px-3.5 py-1.5 rounded-full no-underline"
              >
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="nav-hover-pill"
                    transition={{
                      type: "spring",
                      stiffness: 420,
                      damping: 32,
                    }}
                    className={`absolute inset-0 -z-10 rounded-full ${
                      isDark
                        ? "bg-[#EAE3D6]/[0.08]"
                        : "bg-[var(--ink)]/[0.06]"
                    }`}
                  />
                )}
              </a>
            );
          })}
        </div>

        {/* ================= RIGHT WING: THEME TOGGLE + CONCENTRIC CONTACT PILL ================= */}
        <motion.div
          animate={{ width: isScrolled ? 148 : 165 }}
          transition={{
            ...activeSpring,
            delay: isScrolled ? 0 : 0.08,
          }}
          className="flex items-center justify-end gap-2 shrink-0"
        >
          <button
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            aria-label="Toggle theme"
            style={{
              color: linkBaseColor,
              transition: themeColorTransition,
            }}
            className={`flex items-center justify-center w-9 h-9 rounded-full cursor-pointer bg-transparent border-none p-0 ${
              isDark
                ? "hover:bg-[#EAE3D6]/[0.08] hover:text-[#EAE3D6]"
                : "hover:bg-[var(--ink)]/[0.06]"
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ opacity: 0, scale: 0.6, rotate: -20 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.6, rotate: 20 }}
                transition={{ duration: 0.2 }}
                className="text-[15px]"
              >
                {theme === "light" ? "☼" : "☾"}
              </motion.span>
            </AnimatePresence>
          </button>

          <a
            href="#contact"
            style={{
              backgroundColor: pillBg,
              color: pillText,
              transition:
                "background-color 0.45s cubic-bezier(0.16, 1, 0.3, 1), color 0.45s cubic-bezier(0.16, 1, 0.3, 1), transform 0.2s ease",
            }}
            className="group inline-flex items-center justify-center gap-1.5 h-[40px] px-4 rounded-full text-[11px] font-mono tracking-[0.04em] uppercase font-medium no-underline hover:scale-[1.03] active:scale-[0.97] whitespace-nowrap"
          >
            <span style={{ color: pillText, transition: themeColorTransition }}>
              Contact
            </span>
            <span
              style={{
                color: isDark ? accentColor : pillText,
                transition: themeColorTransition,
              }}
              className="text-[12px] leading-none transition-transform duration-200 group-hover:translate-x-0.5"
            >
              →
            </span>
          </a>
        </motion.div>
      </motion.nav>
    </motion.header>
  );
}