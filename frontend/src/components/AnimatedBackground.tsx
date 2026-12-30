import { motion } from 'framer-motion';

const FLOATING_SYMBOLS = [
  { text: '{ }', top: '12%', left: '7%', delay: 0, duration: 9 },
  { text: '</>', top: '22%', right: '8%', delay: 1.2, duration: 11 },
  { text: 'fn()', top: '58%', left: '4%', delay: 2, duration: 10 },
  { text: '=>', top: '70%', right: '10%', delay: 0.7, duration: 8.5 },
  { text: '[]', top: '40%', left: '14%', delay: 1.8, duration: 12 },
  { text: 'λ', top: '45%', right: '16%', delay: 0.4, duration: 9.5 },
  { text: '!=', top: '82%', left: '22%', delay: 2.5, duration: 10.5 },
  { text: 'SELECT *', top: '14%', left: '44%', delay: 1.5, duration: 13 },
];

export function AnimatedBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[var(--bg-primary)]"
    >
      {/* Subtle architectural grid */}
      <div className="absolute inset-0 bg-grid-pattern opacity-70 dark:opacity-100" />

      {/* Animated gradient orbs */}
      <motion.div
        animate={{
          x: [0, 45, -25, 0],
          y: [0, -35, 25, 0],
          scale: [1, 1.12, 0.96, 1],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-40 -left-32 w-[520px] h-[520px] rounded-full bg-[#3B82F6]/20 dark:bg-[#3B82F6]/18 blur-[110px]"
      />
      <motion.div
        animate={{
          x: [0, -50, 30, 0],
          y: [0, 40, -30, 0],
          scale: [1, 0.92, 1.1, 1],
        }}
        transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-1/4 -right-40 w-[560px] h-[560px] rounded-full bg-[#8B5CF6]/20 dark:bg-[#8B5CF6]/18 blur-[120px]"
      />
      <motion.div
        animate={{
          x: [0, 35, -35, 0],
          y: [0, -25, 30, 0],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-48 left-1/3 w-[480px] h-[480px] rounded-full bg-[#22C55E]/10 dark:bg-[#3B82F6]/10 blur-[120px]"
      />

      {/* Floating decorative programming symbols */}
      <div className="hidden md:block">
        {FLOATING_SYMBOLS.map((sym) => (
          <motion.span
            key={sym.text}
            initial={{ opacity: 0 }}
            animate={{
              opacity: [0.08, 0.2, 0.08],
              y: [0, -18, 0],
              rotate: [-2, 3, -2],
            }}
            transition={{
              duration: sym.duration,
              delay: sym.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{ top: sym.top, left: sym.left, right: sym.right }}
            className="absolute font-mono text-sm font-semibold tracking-wider text-blue-500/70 dark:text-blue-400/60 select-none"
          >
            {sym.text}
          </motion.span>
        ))}
      </div>
    </div>
  );
}
