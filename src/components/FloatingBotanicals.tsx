import { motion, useReducedMotion } from 'motion/react';

export function FourPointSparkle({
  className = 'w-5 h-5 text-[#C5A7E6]',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 1.5C12.7 7.1 16.9 11.3 22.5 12C16.9 12.7 12.7 16.9 12 22.5C11.3 16.9 7.1 12.7 1.5 12C7.1 11.3 11.3 7.1 12 1.5Z" />
    </svg>
  );
}

export function LavenderSprig({ className = 'w-14 h-20' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 96" fill="none" className={className} aria-hidden="true">
      <path
        d="M32 88C31 66 31.5 42 33 14"
        stroke="#8B7BA8"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M32 66C24 62 19 56 17 49"
        stroke="#9BA88D"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M32 61C40 57 45 51 47 44"
        stroke="#9BA88D"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <ellipse cx="33" cy="14" rx="4.2" ry="6" fill="#B9A1DC" />
      <ellipse cx="26" cy="24" rx="4.5" ry="5.6" transform="rotate(-24 26 24)" fill="#C9B4E6" />
      <ellipse cx="39" cy="25" rx="4.5" ry="5.6" transform="rotate(24 39 25)" fill="#AE92D7" />
      <ellipse cx="25" cy="35" rx="4.8" ry="5.8" transform="rotate(-28 25 35)" fill="#D7C7EE" />
      <ellipse cx="39" cy="36" rx="4.8" ry="5.8" transform="rotate(28 39 36)" fill="#B9A1DC" />
      <ellipse cx="27" cy="46" rx="4.2" ry="5.2" transform="rotate(-20 27 46)" fill="#C9B4E6" />
      <ellipse cx="37" cy="47" rx="4.2" ry="5.2" transform="rotate(20 37 47)" fill="#D7C7EE" />
    </svg>
  );
}

export function PeachBlossom({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <g transform="translate(32 32)">
        <ellipse cx="0" cy="-14" rx="8" ry="12" fill="#F9D5C5" />
        <ellipse cx="0" cy="-14" rx="8" ry="12" transform="rotate(72)" fill="#F7C7B2" />
        <ellipse cx="0" cy="-14" rx="8" ry="12" transform="rotate(144)" fill="#FBE2D6" />
        <ellipse cx="0" cy="-14" rx="8" ry="12" transform="rotate(216)" fill="#F7C7B2" />
        <ellipse cx="0" cy="-14" rx="8" ry="12" transform="rotate(288)" fill="#F9D5C5" />
        <circle cx="0" cy="0" r="6" fill="#E8A98E" />
        <circle cx="0" cy="0" r="2.8" fill="#FFF7EE" />
      </g>
    </svg>
  );
}

interface FloatingParticle {
  id: string;
  type: 'blossom' | 'lavender' | 'sparkle' | 'petal';
  left: string;
  top: string;
  sizeClass: string;
  duration: number;
  delay: number;
  driftY: number;
  driftX: number;
  rotate: number;
  opacity: number;
}

const PARTICLES: FloatingParticle[] = [
  { id: 'p1', type: 'lavender', left: '4%', top: '10%', sizeClass: 'w-12 h-18', duration: 9, delay: 0, driftY: 16, driftX: 6, rotate: 6, opacity: 0.45 },
  { id: 'p2', type: 'sparkle', left: '14%', top: '22%', sizeClass: 'w-4 h-4 text-[#B79AD9]', duration: 5.5, delay: 0.8, driftY: 10, driftX: 4, rotate: 20, opacity: 0.55 },
  { id: 'p3', type: 'blossom', left: '88%', top: '14%', sizeClass: 'w-11 h-11', duration: 10, delay: 0.4, driftY: 18, driftX: -8, rotate: 14, opacity: 0.5 },
  { id: 'p4', type: 'sparkle', left: '80%', top: '31%', sizeClass: 'w-3.5 h-3.5 text-[#E59D80]', duration: 6.2, delay: 1.4, driftY: 12, driftX: 5, rotate: -18, opacity: 0.55 },
  { id: 'p5', type: 'petal', left: '7%', top: '48%', sizeClass: 'w-5 h-5', duration: 8.5, delay: 0.3, driftY: 14, driftX: 8, rotate: 24, opacity: 0.45 },
  { id: 'p6', type: 'lavender', left: '91%', top: '55%', sizeClass: 'w-11 h-16', duration: 11, delay: 1.1, driftY: 14, driftX: -6, rotate: -8, opacity: 0.4 },
  { id: 'p7', type: 'blossom', left: '10%', top: '78%', sizeClass: 'w-10 h-10', duration: 9.5, delay: 0.6, driftY: 15, driftX: 6, rotate: 12, opacity: 0.45 },
  { id: 'p8', type: 'sparkle', left: '86%', top: '82%', sizeClass: 'w-4 h-4 text-[#B79AD9]', duration: 6.8, delay: 0.2, driftY: 10, driftX: -4, rotate: 15, opacity: 0.5 },
];

export function FloatingBotanicals() {
  const prefersReduced = useReducedMotion();

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* Soft pastel ambient washes */}
      <div className="absolute -top-32 -left-24 w-[420px] h-[420px] rounded-full bg-[#EFE7FA]/70 blur-3xl" />
      <div className="absolute top-[28%] -right-28 w-[380px] h-[380px] rounded-full bg-[#FCEAE1]/75 blur-3xl" />
      <div className="absolute -bottom-32 left-[20%] w-[440px] h-[440px] rounded-full bg-[#EFE7FA]/55 blur-3xl" />

      {PARTICLES.map((item) => (
        <motion.div
          key={item.id}
          style={{
            left: item.left,
            top: item.top,
            opacity: item.opacity,
          }}
          className="absolute will-change-transform"
          animate={
            prefersReduced
              ? undefined
              : {
                  y: [-item.driftY / 2, item.driftY / 2, -item.driftY / 2],
                  x: [-item.driftX / 2, item.driftX / 2, -item.driftX / 2],
                  rotate: [-item.rotate / 2, item.rotate / 2, -item.rotate / 2],
                }
          }
          transition={{
            duration: item.duration,
            delay: item.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          {item.type === 'lavender' && <LavenderSprig className={item.sizeClass} />}
          {item.type === 'blossom' && <PeachBlossom className={item.sizeClass} />}
          {item.type === 'sparkle' && <FourPointSparkle className={item.sizeClass} />}
          {item.type === 'petal' && (
            <svg viewBox="0 0 24 24" className={item.sizeClass} fill="none">
              <path
                d="M12 2C16.5 5.8 18.5 11.2 15.2 17.5C13.5 20.8 10.5 20.8 8.8 17.5C5.5 11.2 7.5 5.8 12 2Z"
                fill="#F7C7B2"
              />
            </svg>
          )}
        </motion.div>
      ))}
    </div>
  );
}
