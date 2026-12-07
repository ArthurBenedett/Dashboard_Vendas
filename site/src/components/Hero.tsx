import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { ArrowDownIcon, FilePdfIcon } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { easeInOut, easeOut } from '@/lib/motion'

export function Hero() {
  const reduzir = useReducedMotion()
  const { scrollY } = useScroll()
  // A imagem sobe um pouco mais devagar que a pagina: da profundidade sem mexer no layout.
  const paralaxe = useTransform(scrollY, [0, 700], [0, reduzir ? 0 : -56])

  const entrada = (atraso: number) =>
    reduzir
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay: atraso, ease: easeOut },
        }

  // Cada linha do titulo sobe de dentro de uma mascara.
  const linha = (atraso: number) =>
    reduzir
      ? {}
      : {
          initial: { y: '110%' },
          animate: { y: '0%' },
          transition: { duration: 0.9, delay: atraso, ease: easeOut },
        }

  return (
    <section id="topo" className="overflow-x-clip">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pt-14 pb-20 md:px-8 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[5fr_7fr] lg:gap-8 lg:pt-12 lg:pb-12">
        <div>
          <h1 className="text-5xl leading-[1.04] font-semibold tracking-tighter md:text-6xl xl:text-7xl">
            <span className="-mb-[0.12em] block overflow-hidden pb-[0.12em]">
              <motion.span className="block" {...linha(0.05)}>
                Vendeu mais.
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-[0.12em]">
              <motion.span className="relative isolate inline-block text-brand-ink" {...linha(0.18)}>
                Lucrou igual.
                <motion.span
                  aria-hidden
                  className="absolute inset-x-0 bottom-[0.08em] -z-10 h-[0.2em] origin-left bg-brand/25"
                  initial={reduzir ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.9, delay: 1, ease: easeInOut }}
                />
              </motion.span>
            </span>
          </h1>
          <motion.p {...entrada(0.35)} className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
            Dashboard de vendas em Power BI com dados simulados de uma loja de eletrônicos, de 2024 a 2025.
          </motion.p>
          <motion.div {...entrada(0.5)} className="mt-8 flex flex-wrap items-center gap-3">
            <Button size="lg" asChild className="h-11 px-5 text-base">
              <a href="#dashboard">
                Ver o dashboard
                <ArrowDownIcon
                  size={18}
                  weight="bold"
                  data-icon="inline-end"
                  className="transition-transform duration-200 ease-out [@media(hover:hover)]:group-hover/button:translate-y-0.5"
                />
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

        <motion.div style={{ y: paralaxe }} className="lg:w-[108%]">
          <motion.div
            initial={reduzir ? { opacity: 0 } : { opacity: 0, y: 48, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1, delay: 0.25, ease: easeOut }}
          >
            <a
              href="/assets/pagina-1.png"
              target="_blank"
              rel="noopener"
              aria-label="Abrir a página Visão Geral do dashboard em tamanho real"
              className="block overflow-hidden rounded-lg border border-border bg-card shadow-[0_40px_80px_-30px_rgba(15,27,45,0.45)] ring-1 ring-black/5 transition-transform duration-500 ease-out dark:shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)] [@media(hover:hover)]:hover:scale-[1.012]"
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
        </motion.div>
      </div>
    </section>
  )
}
