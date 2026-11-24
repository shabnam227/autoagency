import { motion } from 'framer-motion'

interface Props {
  lines: string[]
  accent?: number[]
  className?: string
  as?: 'h1' | 'h2' | 'h3'
  delay?: number
}

/** Masked line-by-line headline reveal; replays when re-entering the viewport. */
export default function Headline({ lines, accent = [], className = '', as = 'h2', delay = 0 }: Props) {
  const Tag = motion[as]
  return (
    <Tag className={`display ${className}`} initial="hidden" whileInView="show" viewport={{ amount: 0.4 }}>
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden pb-[0.06em]">
          <motion.span
            className={`block ${accent.includes(i) ? 'text-gradient' : ''}`}
            variants={{ hidden: { y: '110%' }, show: { y: '0%' } }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: delay + i * 0.09 }}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}

export function FadeIn({ children, delay = 0, className = '', y = 24 }: { children: React.ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ amount: 0.3 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay }}
    >
      {children}
    </motion.div>
  )
}
