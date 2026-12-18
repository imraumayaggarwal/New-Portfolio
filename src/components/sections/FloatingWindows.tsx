"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { buttery } from "@/lib/motion";

function MiniWindow({
  title,
  children,
  defaultOpen = true,
  className = "",
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [minimized, setMinimized] = useState(false);

  if (!open) return null;

  return (
    <motion.div
      layout
      className={`mini-window ${minimized ? "mini-window-small" : ""} ${className}`}
    >
      <div className="mini-head">
        <div className="flex items-center gap-2">
          <span className="mini-dot" />
          <span>{title}</span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setMinimized((v) => !v)} aria-label="Minimize">—</button>
          <button onClick={() => setOpen(false)} aria-label="Close">×</button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {!minimized && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: buttery }}
            className="overflow-hidden"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function FloatingWindows() {
  return (
    <div className="floating-windows">
      <MiniWindow title="NOW PLAYING" defaultOpen={false} className="window-player">
        <div className="window-body">
          <span className="window-small-label">CURRENTLY</span>
          <strong>Building things</strong>
          <div className="fake-wave">
            {Array.from({ length: 14 }).map((_, i) => (
              <i key={i} style={{ animationDelay: `${i * 0.08}s` }} />
            ))}
          </div>
        </div>
      </MiniWindow>
    </div>
  );
}
