import { motion, useReducedMotion } from 'motion/react'
import { ArrowDownIcon, FilePdfIcon } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'

export function Hero() {
  const reduzir = useReducedMotion()
  const entrada = (atraso: number) =>
    reduzir
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay: atraso, ease: [0.16, 1, 0.3, 1] as const },
        }

  return (
    <section id="topo" className="overflow-x-clip">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pt-14 pb-20 md:px-8 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[5fr_7fr] lg:gap-8 lg:pt-12 lg:pb-12">
        <div>
          <motion.h1
            {...entrada(0)}
            className="text-5xl leading-[1.04] font-semibold tracking-tighter text-balance md:text-6xl xl:text-7xl"
          >
            Vendeu mais.
            <br />
            <span className="text-brand-ink">Lucrou igual.</span>
          </motion.h1>
          <motion.p
            {...entrada(0.1)}
            className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground"
          >
            Dashboard de vendas em Power BI com dados simulados de uma loja de eletrônicos, de 2024 a 2025.
          </motion.p>
          <motion.div {...entrada(0.2)} className="mt-8 flex flex-wrap items-center gap-3">
            <Button size="lg" asChild className="h-11 px-5 text-base">
              <a href="#dashboard">
                Ver o dashboard
                <ArrowDownIcon size={18} weight="bold" data-icon="inline-end" />
              </a>
            </Button>
            <Button variant="outline" size="lg" asChild className="h-11 px-5 text-base">
              <a href="/downloads/Dashboard_Vendas.pdf" download>
                <FilePdfIcon size={18} data-icon="inline-start" />
                Baixar PDF
              </a>
            </Button>
          </motion.div>
        </div>

        <motion.div {...entrada(0.15)} className="lg:w-[108%]">
          <a
            href="/assets/pagina-1.png"
            target="_blank"
            rel="noopener"
            aria-label="Abrir a página Visão Geral do dashboard em tamanho real"
            className="block overflow-hidden rounded-lg border border-border bg-card shadow-[0_40px_80px_-30px_rgba(15,27,45,0.45)] ring-1 ring-black/5 dark:shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]"
          >
            <img
              src="/assets/pagina-1.png"
              width={1874}
              height={1054}
              alt="Página Visão Geral do dashboard: indicadores de receita, crescimento, margem e ticket médio, receita por mês, receita por região, receita contra margem por categoria e margem por nível de desconto."
              className="block h-auto w-full"
              fetchPriority="high"
            />
          </a>
        </motion.div>
      </div>
    </section>
  )
}
