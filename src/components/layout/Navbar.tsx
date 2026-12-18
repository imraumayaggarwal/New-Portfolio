"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
} from "framer-motion";
import { buttery } from "@/data/portfolio";

type Theme = "light" | "dark";

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const SOFT_CLOSE_SPRING = {
  type: "spring" as const,
  stiffness: 170,
  damping: 32,
  mass: 1.15,
};

const COMPACT_SPRING = {
  type: "spring" as const,
  stiffness: 240,
  damping: 34,
  mass: 0.95,
};

const NAV_ITEMS = [
  { label: "About", href: "#about" },
  { label: "Work", isDropdown: true },
  { label: "Play", href: "#play" },
  { label: "Notes", href: "#notes" },
] as const;

const WORK_LINKS = [
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
] as const;

function GlassBevel({
  radiusClass,
  gradient,
}: {
  radiusClass: string;
  gradient: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 p-[1px] ${radiusClass}`}
      style={{
        background: gradient,
        WebkitMask:
          "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
        WebkitMaskComposite: "xor",
        maskComposite: "exclude",
      }}
    />
  );
}

export default function Navbar({
  theme,
  setTheme,
}: {
  theme: Theme;
  setTheme: (v: Theme) => void;
}) {
  const [workOpen, setWorkOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAskOpen, setIsAskOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isTabletViewport, setIsTabletViewport] = useState(false);
  const [isNarrowTablet, setIsNarrowTablet] = useState(false);
  const [isPhoneViewport, setIsPhoneViewport] = useState(false);
  const [isLogoHovered, setIsLogoHovered] = useState(false);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);
  const [isNavHovered, setIsNavHovered] = useState(false);

  const navRef = useRef<HTMLElement | null>(null);
  const askButtonRef = useRef<HTMLAnchorElement | null>(null);
  const askPanelRef = useRef<HTMLElement | null>(null);
  const mouseX = useMotionValue(50);
  const mouseY = useMotionValue(50);

  const { scrollY } = useScroll();

  useEffect(() => {
    const tabletQuery = window.matchMedia("(min-width: 581px) and (max-width: 1024px)");
    const narrowTabletQuery = window.matchMedia("(min-width: 581px) and (max-width: 900px)");
    const phoneQuery = window.matchMedia("(max-width: 580px)");
    const queries = [tabletQuery, narrowTabletQuery, phoneQuery];
    const updateViewport = () => {
      setIsTabletViewport(tabletQuery.matches);
      setIsNarrowTablet(narrowTabletQuery.matches);
      setIsPhoneViewport(phoneQuery.matches);
      if (
        !(
          phoneQuery.matches ||
          narrowTabletQuery.matches ||
          (tabletQuery.matches && isAskOpen)
        )
      ) {
        setIsMenuOpen(false);
      }
    };
    updateViewport();
    queries.forEach((query) => query.addEventListener("change", updateViewport));
    return () =>
      queries.forEach((query) => query.removeEventListener("change", updateViewport));
  }, [isAskOpen]);

  useEffect(() => {
    return scrollY.on("change", (latest) => {
      const next = latest > 50;
      setIsScrolled((prev) => (prev === next ? prev : next));
    });
  }, [scrollY]);

  useEffect(() => {
    if (!workOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setWorkOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [workOpen]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isAskOpen) return;

    const askButton = askButtonRef.current;
    document.documentElement.classList.add("ask-panel-open");
    askPanelRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsAskOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.documentElement.classList.remove("ask-panel-open");
      askButton?.focus();
    };
  }, [isAskOpen]);

  const isDark = theme === "dark";
  const isCompactWhileOpen = isAskOpen && isTabletViewport;
  const isCompact =
    isScrolled || isCompactWhileOpen || isPhoneViewport || isNarrowTablet;
  const isNavCompact = isScrolled || isCompactWhileOpen;
  const showHamburger =
    isPhoneViewport || isNarrowTablet || (isTabletViewport && isAskOpen);
  const activeSpring =
    isNavCompact || showHamburger ? COMPACT_SPRING : SOFT_CLOSE_SPRING;

  const palette = useMemo(() => {
    const accent = isDark ? "#D9825E" : "#E2825D";
    return {
      isDark,
      accent,
      pillBg: isDark ? "#0000001d" : "#000000b2",
      pillText: isDark ? "#F3F0E8" : "#F3F0E8",
      pillSparkle: isDark ? "#E2825D" : "#E2825D",
      linkBase: isDark ? "rgba(234, 227, 214, 0.66)" : "rgba(23, 23, 21, 0.62)",
      linkActive: isDark ? "#EAE3D6" : "#171715",
      navBgScrolled: isDark
        ? "rgba(18, 18, 16, 0.56)"
        : "rgba(243, 240, 232, 0.62)",
      glassShadow: isDark
        ? "0 14px 34px -12px rgba(0, 0, 0, 0.52), inset 0 1px 0 0 rgba(234, 227, 214, 0.11)"
        : "0 12px 30px -12px rgba(23, 23, 21, 0.1), inset 0 1px 0 0 rgba(255, 252, 246, 0.55)",
      navBevel: isDark
        ? "linear-gradient(145deg, rgba(234,227,214,0.18) 0%, rgba(234,227,214,0.04) 45%, rgba(234,227,214,0.09) 100%)"
        : "linear-gradient(145deg, rgba(255,252,246,0.65) 0%, rgba(226,223,215,0.22) 48%, rgba(23,23,21,0.07) 100%)",
      dropdownBevel: isDark
        ? "linear-gradient(145deg, rgba(234,227,214,0.16) 0%, rgba(234,227,214,0.03) 50%, rgba(234,227,214,0.08) 100%)"
        : "linear-gradient(145deg, rgba(255,252,246,0.7) 0%, rgba(226,223,215,0.28) 50%, rgba(23,23,21,0.08) 100%)",
      sheenColor: isDark
        ? "rgba(234,227,214,0.06)"
        : "rgba(255,252,246,0.24)",
      activePillClass: isDark
        ? "bg-[#EAE3D6]/[0.09] shadow-[inset_0_1px_0_rgba(234,227,214,0.1)]"
        : "bg-[#171715]/[0.055] shadow-[inset_0_1px_0_rgba(255,252,246,0.6)]",
      contactShadow: isDark
        ? "inset 0 1px 0 rgba(243,240,232,0.08), 0 6px 16px -8px rgba(0,0,0,0.42)"
        : "inset 0 1px 0 rgba(255,255,255,0.12), 0 4px 14px -4px rgba(23,23,21,0.28)",
    };
  }, [isDark]);

  const sheenBackground = useMotionTemplate`radial-gradient(210px circle at ${mouseX}% ${mouseY}%, ${palette.sheenColor}, transparent 72%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = navRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set(((e.clientX - rect.left) / rect.width) * 100);
    mouseY.set(((e.clientY - rect.top) / rect.height) * 100);
  };

  const colorTransition = "color 0.45s cubic-bezier(0.16, 1, 0.3, 1)";
  const askButtonStyle = {
    backgroundColor: palette.pillBg,
    color: palette.pillText,
    border: isDark
      ? "1px solid rgba(243,240,232,0.18)"
      : "1px solid rgba(255,255,255,0.1)",
    boxShadow: palette.contactShadow,
    transition:
      "background-color 0.45s cubic-bezier(0.16, 1, 0.3, 1), color 0.45s cubic-bezier(0.16, 1, 0.3, 1), filter 0.2s ease",
  };
  const renderAskButtonContent = () => (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="ask-raumay-sparkle h-[17px] w-[17px] shrink-0"
      >
        <path
          d="M8 1 9.55 6.45 15 8 9.55 9.55 8 15 6.45 9.55 1 8 6.45 6.45Z"
          fill={palette.pillSparkle}
        />
      </svg>
      <span style={{ color: palette.pillText, transition: colorTransition }}>
        Ask Raumay
      </span>
    </>
  );
  const askButtonClassName =
    "ask-raumay inline-flex items-center justify-center gap-2 h-[40px] px-3 rounded-full text-[12px] font-semibold tracking-[-0.02em] no-underline hover:brightness-[0.96] whitespace-nowrap";

  return (
    <>
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.75, delay: 0.05, ease: EASE_OUT }}
      style={{
        right: isAskOpen && !isPhoneViewport ? "var(--ask-panel-width)" : "0px",
        zIndex: isMenuOpen ? 90 : undefined,
        transition: "right 0.42s cubic-bezier(0.16, 1, 0.3, 1)",
      }}
      className="fixed top-5 md:top-6 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none select-none"
    >
      <motion.nav
        ref={navRef}
        aria-label="Primary"
        animate={{
          maxWidth: isNavCompact ? 650 : 920,
          paddingLeft: isNavCompact ? 20 : isPhoneViewport || isNarrowTablet ? 8 : 12,
          paddingRight: isNavCompact || isPhoneViewport || isNarrowTablet ? 8 : 12,
          backgroundColor: isNavCompact ? palette.navBgScrolled : "rgba(0,0,0,0)",
          boxShadow: isNavCompact ? palette.glassShadow : "0 0 0 0 rgba(0,0,0,0)",
        }}
        transition={{
          ...activeSpring,
          delay: isNavCompact ? 0 : 0.06,
          backgroundColor: {
            duration: isNavCompact ? 0.35 : 0.65,
            ease: EASE_OUT,
          },
          boxShadow: { duration: isNavCompact ? 0.35 : 0.6, ease: EASE_OUT },
        }}
        style={{
          backdropFilter: isNavCompact
            ? "blur(18px) saturate(145%)"
            : "blur(0px) saturate(100%)",
          WebkitBackdropFilter: isNavCompact
            ? "blur(18px) saturate(145%)"
            : "blur(0px) saturate(100%)",
          willChange: "max-width, background-color",
        }}
        onMouseEnter={() => setIsNavHovered(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => {
          setIsNavHovered(false);
          setHoveredLink(null);
          setWorkOpen(false);
        }}
        className="pointer-events-auto relative flex items-center justify-between w-full h-[56px] rounded-full"
      >
        {/* Glass rim & cursor sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full transition-opacity duration-500"
          style={{ opacity: isNavCompact ? 1 : 0 }}
        >
          <GlassBevel radiusClass="rounded-full" gradient={palette.navBevel} />
          <div className="absolute inset-0 rounded-full overflow-hidden">
            <motion.div
              className="absolute inset-0 transition-opacity duration-500"
              style={{
                opacity: isNavHovered ? 1 : 0,
                background: sheenBackground,
              }}
            />
          </div>
        </div>

        <motion.button
          type="button"
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isMenuOpen}
          aria-controls="responsive-navigation-menu"
          onClick={() => {
            setWorkOpen(false);
            setIsMenuOpen((open) => !open);
          }}
          whileHover={{ scale: 1.04, backgroundColor: palette.navBgScrolled }}
          whileTap={{ scale: 0.92 }}
          transition={{ type: "spring", stiffness: 520, damping: 28 }}
          style={{
            display: showHamburger ? "grid" : undefined,
            color: palette.linkBase,
            backgroundColor: isMenuOpen
              ? palette.navBgScrolled
              : isDark
                ? "rgba(234, 227, 214, 0.07)"
                : "rgba(23, 23, 21, 0.045)",
            border: isDark
              ? "1px solid rgba(234, 227, 214, 0.12)"
              : "1px solid rgba(23, 23, 21, 0.08)",
            boxShadow: isMenuOpen
              ? palette.glassShadow
              : "inset 0 1px 0 rgba(255,255,255,0.2)",
          }}
          className="nav-hamburger relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full p-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
        >
          <span className="sr-only">
            {isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          </span>
          <motion.span
            animate={{
              y: isMenuOpen ? 0 : -4,
              rotate: isMenuOpen ? 45 : 0,
            }}
            transition={{ type: "spring", stiffness: 520, damping: 30 }}
            style={{
              left: "50%",
              top: "50%",
              marginLeft: -7.5,
              marginTop: -0.75,
            }}
            className="absolute h-[1.5px] w-[15px] rounded-full bg-current"
          />
          <motion.span
            animate={{
              y: 0,
              scaleX: isMenuOpen ? 0.3 : 0.65,
              opacity: isMenuOpen ? 0 : 1,
            }}
            transition={{ duration: 0.16, ease: EASE_OUT }}
            style={{
              left: "50%",
              top: "50%",
              marginLeft: -7.5,
              marginTop: -0.75,
            }}
            className="absolute h-[1.5px] w-[15px] rounded-full bg-current"
          />
          <motion.span
            animate={{
              y: isMenuOpen ? 0 : 4,
              rotate: isMenuOpen ? -45 : 0,
            }}
            transition={{ type: "spring", stiffness: 520, damping: 30 }}
            style={{
              left: "50%",
              top: "50%",
              marginLeft: -7.5,
              marginTop: -0.75,
            }}
            className="absolute h-[1.5px] w-[15px] rounded-full bg-current"
          />
        </motion.button>

        {/* Brand morph */}
        <motion.div
          animate={{ width: isCompact ? 48 : 165 }}
          transition={{ ...activeSpring, delay: isCompact ? 0 : 0.08 }}
          className={`nav-brand-container relative z-10 flex items-center shrink-0 h-9 ${
            showHamburger
              ? "nav-brand-with-menu justify-center"
              : "justify-start"
          }`}
        >
          <a
            href="#home"
            onMouseEnter={() => setIsLogoHovered(true)}
            onMouseLeave={() => setIsLogoHovered(false)}
            style={{ color: palette.linkActive, transition: colorTransition }}
            className="relative flex items-center no-underline h-full"
          >
            <span className="flex items-center text-[15.5px] md:text-[16.5px] font-medium tracking-[-0.02em] whitespace-nowrap">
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
              <motion.span
                animate={{
                  maxWidth: isCompact ? 0 : 62,
                  opacity: isCompact ? 0 : 1,
                  x: isCompact ? -6 : 0,
                  clipPath: isCompact
                    ? "inset(0 100% 0 0)"
                    : "inset(0 0% 0 0)",
                }}
                transition={{
                  ...activeSpring,
                  delay: isCompact ? 0 : 0.12,
                  opacity: {
                    duration: isCompact ? 0.22 : 0.55,
                    delay: isCompact ? 0 : 0.14,
                    ease: EASE_OUT,
                  },
                }}
                className="nav-brand-expanded inline-block overflow-hidden"
              >
                aumay
              </motion.span>
              <motion.span
                animate={{ width: isScrolled ? 2 : 5 }}
                transition={{ ...activeSpring, delay: isCompact ? 0 : 0.1 }}
                className="inline-block"
              />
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
              <motion.span
                animate={{
                  maxWidth: isCompact ? 0 : 78,
                  opacity: isCompact ? 0 : 1,
                  x: isCompact ? -6 : 0,
                  clipPath: isCompact
                    ? "inset(0 100% 0 0)"
                    : "inset(0 0% 0 0)",
                }}
                transition={{
                  ...activeSpring,
                  delay: isCompact ? 0 : 0.18,
                  opacity: {
                    duration: isCompact ? 0.22 : 0.55,
                    delay: isCompact ? 0 : 0.2,
                    ease: EASE_OUT,
                  },
                }}
                className="nav-brand-expanded inline-block overflow-hidden"
              >
                ggarwal
              </motion.span>
            </span>
          </a>
        </motion.div>

        {/* Center links */}
        <div
          className={`nav-primary-links relative z-10 flex items-center justify-center gap-0.5 md:gap-1 text-[14px] md:text-[15px] font-normal shrink-0 ${
            showHamburger ? "hidden" : ""
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const isDropdown = "isDropdown" in item && item.isDropdown;
            const isActive =
              hoveredLink === item.label || (isDropdown && workOpen);

            const linkStyle = {
              color: isActive ? palette.linkActive : palette.linkBase,
              transition: colorTransition,
            };

            const hoverPill = isActive && (
              <motion.span
                layoutId="nav-hover-pill"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className={`absolute inset-0 -z-10 rounded-full ${palette.activePillClass}`}
              />
            );

            if ("isDropdown" in item) {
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
                    type="button"
                    aria-expanded={workOpen}
                    onClick={() => setWorkOpen((v) => !v)}
                    style={linkStyle}
                    className="relative z-10 flex items-center gap-1.5 px-3 md:px-3.5 py-1.5 rounded-full cursor-pointer bg-transparent border-none font-[inherit]"
                  >
                    <span>Work</span>
                    <motion.span
                      animate={{ rotate: workOpen ? 45 : 0 }}
                      style={isDark ? { color: palette.accent } : undefined}
                      transition={{ duration: 0.25, ease: EASE_OUT }}
                      className="text-[11px] opacity-75"
                    >
                      ↘
                    </motion.span>
                    {hoverPill}
                  </button>

                  <AnimatePresence>
                    {workOpen && (
                      <motion.div
                        initial={{
                          opacity: 0,
                          y: 8,
                          scale: 0.96,
                          clipPath: "inset(0 0 100% 0 round 18px)",
                        }}
                        animate={{
                          opacity: 1,
                          y: 0,
                          scale: 1,
                          clipPath: "inset(0 0 0% 0 round 18px)",
                        }}
                        exit={{
                          opacity: 0,
                          y: 6,
                          scale: 0.96,
                          clipPath: "inset(0 0 100% 0 round 18px)",
                        }}
                        transition={{ duration: 0.26, ease: buttery }}
                        style={{
                          backdropFilter: "blur(20px) saturate(150%)",
                          WebkitBackdropFilter: "blur(20px) saturate(150%)",
                          boxShadow: palette.glassShadow,
                        }}
                        className={`absolute top-full left-1/2 -translate-x-1/2 mt-3 min-w-[172px] p-1.5 rounded-[18px] flex flex-col gap-0.5 ${
                          isDark
                            ? "bg-[#161614]/82 text-[#EAE3D6]"
                            : "bg-[#f3f0e8]/84 text-[#171715]"
                        }`}
                      >
                        <GlassBevel
                          radiusClass="rounded-[18px]"
                          gradient={palette.dropdownBevel}
                        />
                        {WORK_LINKS.map((sub, i) => (
                          <motion.a
                            key={sub.label}
                            href={sub.href}
                            initial={{ opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              duration: 0.22,
                              delay: i * 0.045,
                              ease: EASE_OUT,
                            }}
                            onClick={() => setWorkOpen(false)}
                            className={`relative z-10 group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13.5px] transition-colors duration-200 ${
                              isDark
                                ? "text-[#EAE3D6]/80 hover:text-[#EAE3D6] hover:bg-[#EAE3D6]/[0.08]"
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
                style={linkStyle}
                onMouseEnter={() => {
                  setHoveredLink(item.label);
                  setWorkOpen(false);
                }}
                className="relative z-10 px-3 md:px-3.5 py-1.5 rounded-full no-underline"
              >
                <span>{item.label}</span>
                {hoverPill}
              </a>
            );
          })}
        </div>

        <AnimatePresence>
          {isMenuOpen && showHamburger && (
            <motion.div
              id="responsive-navigation-menu"
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -5, scale: 0.985 }}
              transition={{ type: "spring", stiffness: 440, damping: 32, mass: 0.55 }}
              style={{
                backgroundColor: isDark
                  ? "rgba(25, 26, 23, 0.96)"
                  : "rgba(248, 246, 240, 0.97)",
                borderColor: isDark
                  ? "rgba(234, 227, 214, 0.16)"
                  : "rgba(23, 23, 21, 0.12)",
                color: palette.linkActive,
                boxShadow: palette.glassShadow,
                backdropFilter: "blur(18px) saturate(145%)",
                WebkitBackdropFilter: "blur(18px) saturate(145%)",
                transformOrigin: "top left",
              }}
              className="absolute left-0 right-0 top-full z-[80] mt-2.5 flex flex-col gap-1 rounded-[22px] border p-2.5"
            >
              {NAV_ITEMS.map((item) => {
                if ("isDropdown" in item) {
                  return (
                    <div key={item.label}>
                      <button
                        type="button"
                        aria-expanded={workOpen}
                        onClick={() => setWorkOpen((open) => !open)}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-[14px] font-medium transition-colors ${
                          isDark
                            ? "hover:bg-[#EAE3D6]/[0.07]"
                            : "hover:bg-[#171715]/[0.045]"
                        }`}
                      >
                        Work
                        <motion.span
                          animate={{ rotate: workOpen ? 45 : 0 }}
                          className="text-[12px] opacity-70"
                        >
                          ↘
                        </motion.span>
                      </button>
                      <AnimatePresence initial={false}>
                        {workOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            style={{
                              borderColor: isDark
                                ? "rgba(234, 227, 214, 0.16)"
                                : "rgba(23, 23, 21, 0.12)",
                            }}
                            className="ml-3 overflow-hidden border-l pl-2"
                          >
                            {WORK_LINKS.map((link) => (
                              <a
                                key={link.label}
                                href={link.href}
                                onClick={() => {
                                  setWorkOpen(false);
                                  setIsMenuOpen(false);
                                }}
                                className={`block rounded-lg px-3 py-2.5 text-[13px] opacity-75 transition-colors hover:opacity-100 ${
                                  isDark
                                    ? "hover:bg-[#EAE3D6]/[0.07]"
                                    : "hover:bg-[#171715]/[0.045]"
                                }`}
                              >
                                {link.label}
                              </a>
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
                    onClick={() => setIsMenuOpen(false)}
                    className={`rounded-xl px-3 py-3 text-[14px] font-medium opacity-75 transition-colors hover:opacity-100 ${
                      isDark
                        ? "hover:bg-[#EAE3D6]/[0.07]"
                        : "hover:bg-[#171715]/[0.045]"
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Right wing */}
        <motion.div
          animate={{
            width: isAskOpen ? 44 : isPhoneViewport ? 148 : isScrolled ? 172 : 182,
          }}
          transition={{ ...activeSpring, delay: isScrolled ? 0 : 0.08 }}
          className={`nav-right-wing relative z-10 flex items-center justify-end gap-2 shrink-0 ${
            isAskOpen ? "nav-right-wing-open" : ""
          }`}
        >
          <button
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            aria-label="Toggle theme"
            style={{ color: palette.linkBase, transition: colorTransition }}
            className={`flex items-center justify-center w-9 h-9 rounded-full cursor-pointer bg-transparent border-none p-0 transition-colors duration-200 ${
              isDark
                ? "hover:bg-[#EAE3D6]/[0.08] hover:text-[#EAE3D6]"
                : "hover:bg-[#171715]/[0.055]"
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
                {isDark ? "☾" : "☼"}
              </motion.span>
            </AnimatePresence>
          </button>

          <a
            ref={askButtonRef}
            href="#contact"
            aria-expanded={isAskOpen}
            aria-controls="ask-raumay-panel"
            onClick={(event) => {
              event.preventDefault();
              setWorkOpen(false);
              setIsMenuOpen(false);
              setIsAskOpen(true);
            }}
            style={{
              ...askButtonStyle,
              display: isAskOpen ? "none" : "inline-flex",
            }}
            className={`${askButtonClassName} nav-contact-mobile`}
          >
            {renderAskButtonContent()}
          </a>
        </motion.div>
      </motion.nav>
    </motion.header>
    <AnimatePresence>
      {isAskOpen && (
        <motion.aside
          ref={askPanelRef}
          id="ask-raumay-panel"
          role="dialog"
          aria-label="Ask Raumay"
          tabIndex={-1}
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", stiffness: 280, damping: 32 }}
          style={{
            width: isPhoneViewport ? "100vw" : "var(--ask-panel-width)",
            top: isPhoneViewport ? "80px" : "0px",
            backgroundImage: isDark
              ? "linear-gradient(180deg, #22231F 0%, #1D1E1A 55%, #181916 100%)"
              : "linear-gradient(180deg, #FCF8F0 0%, #F8F3E9 55%, #F4EEE2 100%)",
            color: isDark ? "#F3F0E8" : "#171715",
            borderColor: isDark
              ? "rgba(234, 227, 214, 0.22)"
              : "rgba(23, 23, 21, 0.24)",
          }}
          className="ask-panel-surface fixed inset-y-0 right-0 z-[70] flex flex-col border-l"
        >
          <div
            aria-hidden="true"
            className={`ask-panel-dots ${isDark ? "ask-panel-dots-dark" : "ask-panel-dots-light"}`}
          />
          <div className="ask-panel-content flex h-[64px] shrink-0 items-center justify-between px-6">
            <div style={askButtonStyle} className={askButtonClassName}>
              {renderAskButtonContent()}
            </div>
            <button
              type="button"
              aria-label="Close Ask Raumay panel"
              onClick={() => setIsAskOpen(false)}
              className="grid h-10 w-10 place-items-center rounded-full border-0 bg-transparent text-[28px] leading-none opacity-65 transition-opacity hover:opacity-100"
            >
              ×
            </button>
          </div>
          <div className="ask-panel-content flex flex-1 flex-col items-center justify-center gap-6">
            <svg aria-hidden="true" viewBox="0 0 16 16" className="h-14 w-14">
              <path
                d="M8 1 9.55 6.45 15 8 9.55 9.55 8 15 6.45 9.55 1 8 6.45 6.45Z"
                fill={palette.pillSparkle}
              />
            </svg>
            <p className="m-0 text-[clamp(28px,3vw,40px)] font-medium tracking-[-0.04em]">
              Coming Soon
            </p>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
    </>
  );
}