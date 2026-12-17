"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const TEXT = "Raumay Aggarwal";
const LETTERS = Array.from(TEXT);

export default function PreLoader({
  theme = "light",
  onComplete,
}: {
  theme?: "light" | "dark";
  onComplete?: () => void;
}) {
  const [phase, setPhase] = useState<"in" | "out" | "done">("in");

  useEffect(() => {
    const tOut = setTimeout(() => setPhase("out"), 1350);
    const tDone = setTimeout(() => {
      setPhase("done");
      onComplete?.();
    }, 2100);

    return () => {
      clearTimeout(tOut);
      clearTimeout(tDone);
    };
  }, [onComplete]);

  const isDark = theme === "dark";

  return (
    <AnimatePresence>
      {phase !== "done" && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
          }}
          className={`fixed inset-0 z-[100] flex items-center justify-center select-none pointer-events-none ${
            isDark
              ? "bg-[var(--bg,#141413)] text-[var(--ink,#f2f2f0)]"
              : "bg-[var(--bg,#f5f3ee)] text-[var(--ink,#1a1a18)]"
          }`}
        >
          <span
            aria-label={TEXT}
            className="inline-flex items-center text-[18px] md:text-[21px] font-normal tracking-[0.14em]"
          >
            {LETTERS.map((char, i) => (
              <motion.span
                key={`${char}-${i}`}
                initial={{
                  y: 18,
                  opacity: 0,
                  filter: "blur(5px)",
                }}
                animate={
                  phase === "in"
                    ? {
                        y: 0,
                        opacity: 1,
                        filter: "blur(0px)",
                      }
                    : {
                        y: 18,
                        opacity: 0,
                        filter: "blur(5px)",
                      }
                }
                transition={{
                  duration: phase === "in" ? 0.62 : 0.52,
                  delay:
                    phase === "in"
                      ? i * 0.04
                      : i * 0.028,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="inline-block will-change-transform"
              >
                {char === " " ? "\u00A0" : char}
              </motion.span>
            ))}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}