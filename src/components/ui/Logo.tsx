import { motion } from 'framer-motion'
import { brandConfig } from '../../config/brandConfig'

export function LogoMark({ size = 28, animate = false }: { size?: number; animate?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <motion.path
        d="M10 46 L26 16 L36 34 L42 24 L54 46"
        fill="none"
        stroke="url(#lg)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={animate ? { pathLength: 0 } : false}
        whileInView={animate ? { pathLength: 1 } : undefined}
        transition={{ duration: 1.6, ease: [0.65, 0, 0.35, 1] }}
      />
      <defs>
        <linearGradient id="lg" x1="0" x2="1">
          <stop offset="0" stopColor="#00E890" />
          <stop offset="1" stopColor="#00BFFF" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export default function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="font-display text-[15px] font-bold tracking-[0.22em]">{brandConfig.company.split(' ')[0]}</span>
    </span>
  )
}
