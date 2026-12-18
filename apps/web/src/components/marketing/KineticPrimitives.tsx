'use client';

import { useRef } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';

/**
 * 3D Perspective Tilt + Cursor-Following Soft-Sky Spotlight Glass Card
 */
export function KineticCard({
  children,
  className = '',
  tiltMax = 5,
}: {
  children: React.ReactNode;
  className?: string;
  tiltMax?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const spotX = useMotionValue(180);
  const spotY = useMotionValue(120);

  const springX = useSpring(mouseX, { stiffness: 220, damping: 24 });
  const springY = useSpring(mouseY, { stiffness: 220, damping: 24 });

  const rotateX = useTransform(springY, [0, 1], [tiltMax, -tiltMax]);
  const rotateY = useTransform(springX, [0, 1], [-tiltMax, tiltMax]);
  const spotlight = useMotionTemplate`radial-gradient(320px circle at ${spotX}px ${spotY}px, rgba(56, 189, 248, 0.16), transparent 72%)`;

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    spotX.set(x);
    spotY.set(y);
    mouseX.set(x / rect.width);
    mouseY.set(y / rect.height);
  }

  function handleMouseLeave() {
    mouseX.set(0.5);
    mouseY.set(0.5);
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 950,
        transformStyle: 'preserve-3d',
      }}
      className={`group relative overflow-hidden ${className}`}
    >
      <motion.div
        style={{ background: spotlight }}
        className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

/**
 * Magnetic Cursor-Attracted Interactive Wrapper for Primary CTAs
 */
export function MagneticButton({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 18 });
  const springY = useSpring(y, { stiffness: 260, damping: 18 });

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * 0.16);
    y.set(dy * 0.22);
  }

  function handleLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: springX, y: springY }}
      whileTap={{ scale: 0.96 }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Apple / Stripe-Style Masked Word-by-Word Kinetic Reveal
 */
export function MaskedWordReveal({
  text,
  accentText,
  className = '',
}: {
  text: string;
  accentText?: string;
  className?: string;
}) {
  const words = text.split(' ');
  const accentWords = accentText ? accentText.split(' ') : [];

  return (
    <h1 className={className}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="mr-[0.26em] inline-block overflow-hidden pb-1">
          <motion.span
            initial={{ y: '110%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: 0.55,
              delay: idx * 0.045,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="inline-block"
          >
            {word}
          </motion.span>
        </span>
      ))}
      {accentWords.map((word, idx) => (
        <span key={`accent-${word}-${idx}`} className="mr-[0.26em] inline-block overflow-hidden pb-1">
          <motion.span
            initial={{ y: '110%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: 0.58,
              delay: (words.length + idx) * 0.048,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="inline-block bg-gradient-to-r from-sky-400 via-sky-500 to-blue-500 bg-clip-text text-transparent"
          >
            {word}
          </motion.span>
        </span>
      ))}
    </h1>
  );
}

const MARQUEE_ITEMS = [
  { label: 'Hygeia HMO PA Rebuttal', amount: '+₦650,000', tone: 'sky' },
  { label: 'Fake OPay Alert Blocked', amount: '₦1,950,000 Saved', tone: 'rose' },
  { label: 'MSC Apapa Container Deposit', amount: '+₦2,400,000', tone: 'sky' },
  { label: 'Lekki 500kVA Quote Audit', amount: '₦435,000 Cut', tone: 'blue' },
  { label: 'Lagos–Kano Diesel Padding', amount: '₦423,000 Saved', tone: 'rose' },
  { label: 'FCCPC Compliant NPL Plan', amount: '+₦1,090,000', tone: 'sky' },
  { label: 'ICU Silent Omission Recovered', amount: '+₦820,000', tone: 'blue' },
] as const;

/**
 * Infinite Silky Marquee Ticker (Pauses smoothly on hover)
 */
export function LiveProofMarquee() {
  const doubled = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div className="relative overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      <div className="flex w-max animate-[marquee_30s_linear_infinite] gap-3 hover:[animation-play-state:paused]">
        {doubled.map((item, idx) => (
          <div
            key={`${item.label}-${idx}`}
            className="inline-flex items-center gap-2.5 rounded-full border border-slate-200/80 bg-white/85 px-4 py-2 text-xs shadow-sm backdrop-blur-md"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                item.tone === 'rose'
                  ? 'bg-rose-400'
                  : item.tone === 'blue'
                    ? 'bg-blue-400'
                    : 'bg-sky-400'
              }`}
            />
            <span className="font-medium text-slate-600">{item.label}</span>
            <span className="tabular-nums font-bold text-slate-900">{item.amount}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
