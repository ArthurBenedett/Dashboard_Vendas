import { useEffect, useRef } from 'react'
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { easeOut } from '@/lib/motion'

// Numero que sobe ate o valor final quando entra na tela. O valor final fica escrito (invisivel)
// para reservar a largura e para leitores de tela.
export function CountUp({
  para,
  casas = 0,
  sufixo = '%',
  de = 0,
  className,
}: {
  para: number
  casas?: number
  sufixo?: string
  de?: number
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const visivel = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const reduzir = useReducedMotion()
  const valor = useMotionValue(reduzir ? para : de)
  const formatar = (v: number) =>
    v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }) + sufixo
  const texto = useTransform(valor, formatar)

  useEffect(() => {
    if (!visivel || reduzir) return
    const controle = animate(valor, para, { duration: 1.5, ease: easeOut })
    return () => controle.stop()
  }, [visivel, reduzir, valor, para])

  return (
    <span ref={ref} className={`inline-grid ${className ?? ''}`}>
      <span className="col-start-1 row-start-1 opacity-0">{formatar(para)}</span>
      <motion.span aria-hidden className="col-start-1 row-start-1">
        {texto}
      </motion.span>
    </span>
  )
}
