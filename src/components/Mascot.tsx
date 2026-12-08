import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useId, useState } from 'react'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { useI18n } from '../i18n/I18nContext'

const between = (min: number, max: number) => min + Math.random() * (max - min)

function useBlink(enabled: boolean) {
  const [closed, setClosed] = useState(false)
  useEffect(() => {
    if (!enabled) return
    let timer: ReturnType<typeof setTimeout>
    const loop = () => {
      timer = setTimeout(() => {
        setClosed(true)
        timer = setTimeout(() => {
          setClosed(false)
          loop()
        }, 140)
      }, between(3000, 5000))
    }
    loop()
    return () => clearTimeout(timer)
  }, [enabled])
  return closed
}

function useDots(enabled: boolean) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!enabled) return
    let timer: ReturnType<typeof setTimeout>
    const loop = () => {
      timer = setTimeout(() => {
        setVisible(true)
        timer = setTimeout(() => {
          setVisible(false)
          loop()
        }, 1800)
      }, between(5000, 9000))
    }
    loop()
    return () => clearTimeout(timer)
  }, [enabled])
  return visible
}

interface MascotProps {
  mood?: 'idle' | 'happy'
  size?: number
  glasses?: boolean
}

export function Mascot({ mood = 'idle', size = 96, glasses = false }: MascotProps) {
  const { t } = useI18n()
  const reduced = usePrefersReducedMotion()
  const blinking = useBlink(!reduced && mood === 'idle')
  const dots = useDots(!reduced && mood === 'idle')
  const gradientId = useId()

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <AnimatePresence>
        {dots && (
          <motion.span
            aria-hidden="true"
            className="absolute -top-2 right-0 font-heading text-lg text-lavender-strong"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: -6 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          >
            …
          </motion.span>
        )}
      </AnimatePresence>
      <motion.svg
        role="img"
        aria-label={t('mascotLabel')}
        viewBox="0 0 120 120"
        width={size}
        height={size}
        style={{ originX: 0.5, originY: 0.9 }}
        animate={reduced ? undefined : mood === 'happy' ? { y: [0, -8, 0] } : { y: [0, -3, 0], rotate: [0, -4, 0, 3, 0] }}
        transition={reduced ? undefined : { duration: mood === 'happy' ? 1.2 : 4.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#D9CCFA" />
            <stop offset="55%" stopColor="#E9DDF7" />
            <stop offset="100%" stopColor="#FFCFBA" />
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="110" rx="30" ry="5" fill="#F0ECF5" />
        <path
          d="M60 14 C86 14 104 34 105 60 C106 88 88 106 60 106 C32 106 14 89 15 61 C16 34 34 14 60 14 Z"
          fill={`url(#${gradientId})`}
        />
        <ellipse cx="42" cy="34" rx="10" ry="6" fill="#FFFFFF" opacity="0.55" transform="rotate(-25 42 34)" />
        {mood === 'happy' ? (
          <g stroke="#4A4453" strokeWidth="3.5" strokeLinecap="round" fill="none">
            <path d="M40 60 Q46 53 52 60" />
            <path d="M68 60 Q74 53 80 60" />
          </g>
        ) : (
          <motion.g
            fill="#4A4453"
            style={{ originX: 0.5, originY: 0.5 }}
            animate={{ scaleY: blinking ? 0.12 : 1 }}
            transition={{ duration: 0.08 }}
          >
            <circle cx="46" cy="58" r="4.5" />
            <circle cx="74" cy="58" r="4.5" />
          </motion.g>
        )}
        {glasses && (
          <g data-testid="mascot-glasses" stroke="#4A4453" strokeWidth="3" strokeLinecap="round" fill="none">
            <circle cx="46" cy="58" r="11" fill="#FFFFFF" fillOpacity="0.3" />
            <circle cx="74" cy="58" r="11" fill="#FFFFFF" fillOpacity="0.3" />
            <path d="M57 57 Q60 54 63 57" />
            <path d="M35 56 L22 51" />
            <path d="M85 56 L98 51" />
          </g>
        )}
        <ellipse cx="36" cy="71" rx="7.5" ry="4.5" fill="#F7A98B" opacity="0.45" />
        <ellipse cx="84" cy="71" rx="7.5" ry="4.5" fill="#F7A98B" opacity="0.45" />
        <path
          d={mood === 'happy' ? 'M52 70 Q60 80 68 70' : 'M55 70 Q60 75 65 70'}
          stroke="#4A4453"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      </motion.svg>
    </div>
  )
}
