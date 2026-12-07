import { createElement, type ElementType, type ReactNode } from 'react'
import { motion, useReducedMotion, type Variants } from 'motion/react'
import { easeOut, mola } from '@/lib/motion'

type Variante = 'subir' | 'desfoque' | 'pop'

// Com "reduzir movimento" ligado a pessoa continua vendo o conteudo aparecer (opacidade), sem deslocamento.
function variantes(tipo: Variante, reduzir: boolean | null, delay = 0): Variants {
  if (reduzir) return { oculto: { opacity: 0 }, visivel: { opacity: 1, transition: { duration: 0.3, delay } } }
  if (tipo === 'desfoque')
    return {
      oculto: { opacity: 0, y: 24, filter: 'blur(6px)' },
      visivel: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease: easeOut, delay } },
    }
  if (tipo === 'pop')
    return {
      oculto: { opacity: 0, scale: 0.88 },
      visivel: { opacity: 1, scale: 1, transition: { ...mola, delay } },
    }
  return {
    oculto: { opacity: 0, y: 28 },
    visivel: { opacity: 1, y: 0, transition: { duration: 0.75, ease: easeOut, delay } },
  }
}

const viewport = { once: true, amount: 0.2 } as const

// Entrada por rolagem: mostra o conteudo na ordem em que a pessoa le a pagina.
export function Reveal({
  children,
  delay = 0,
  className,
  tipo = 'subir',
}: {
  children: ReactNode
  delay?: number
  className?: string
  tipo?: Variante
}) {
  const reduzir = useReducedMotion()
  const v = variantes(tipo, reduzir, delay)
  return (
    <motion.div
      className={className}
      variants={v}
      initial="oculto"
      whileInView="visivel"
      viewport={viewport}
    >
      {children}
    </motion.div>
  )
}

// Grupo: os filhos entram em sequencia (intervalo curto, para nao atrasar a leitura).
export function Stagger({
  children,
  className,
  as = 'div',
  intervalo = 0.08,
}: {
  children: ReactNode
  className?: string
  as?: 'div' | 'ul'
  intervalo?: number
}) {
  const Tag = (as === 'ul' ? motion.ul : motion.div) as ElementType
  return createElement(
    Tag,
    {
      className,
      initial: 'oculto',
      whileInView: 'visivel',
      viewport: { once: true, amount: 0.15 },
      variants: { oculto: {}, visivel: { transition: { staggerChildren: intervalo } } },
    },
    children,
  )
}

export function StaggerItem({
  children,
  className,
  as = 'div',
  tipo = 'subir',
}: {
  children: ReactNode
  className?: string
  as?: 'div' | 'li'
  tipo?: Variante
}) {
  const reduzir = useReducedMotion()
  const Tag = (as === 'li' ? motion.li : motion.div) as ElementType
  return createElement(Tag, { className, variants: variantes(tipo, reduzir) }, children)
}
