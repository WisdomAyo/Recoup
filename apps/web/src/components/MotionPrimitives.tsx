'use client';

import { useEffect, useState } from 'react';
import { animate, motion, useMotionValue } from 'framer-motion';
import { formatNairaFromKobo } from '@/lib/format';

/** Smoothly animates Naira amounts whenever KPI figures mount or update. */
export function AnimatedNaira({
  kobo,
  compact = false,
  className = '',
}: {
  kobo: number;
  compact?: boolean;
  className?: string;
}) {
  const mv = useMotionValue(0);
  const [display, setDisplay] = useState(() => formatNairaFromKobo(kobo, compact));

  useEffect(() => {
    const controls = animate(mv, kobo, {
      duration: 0.75,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        setDisplay(formatNairaFromKobo(Math.round(latest), compact));
      },
    });
    return () => controls.stop();
  }, [kobo, compact, mv]);

  return <span className={`tabular-nums ${className}`}>{display}</span>;
}

export function PageFade({
  children,
  className = 'space-y-6',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGrid({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.055 } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerCard({
  children,
  className = '',
  hoverLift = true,
}: {
  children: React.ReactNode;
  className?: string;
  hoverLift?: boolean;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 12, scale: 0.985 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
        },
      }}
      whileHover={hoverLift ? { y: -3, transition: { duration: 0.18 } } : undefined}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedProgressBar({
  pct,
  className = 'bg-gradient-to-r from-sky-300 to-sky-500',
}: {
  pct: number;
  className?: string;
}) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, Math.max(4, pct))}%` }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className={`h-full rounded-full ${className}`}
      />
    </div>
  );
}
