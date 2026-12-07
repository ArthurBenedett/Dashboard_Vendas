import { useState } from 'react'
import { motion } from 'motion/react'
import { ArrowsOutSimpleIcon } from '@phosphor-icons/react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Reveal } from '@/components/Reveal'
import { mola } from '@/lib/motion'

const paginas = [
  {
    id: 'visao-geral',
    rotulo: 'Visão geral',
    img: '/assets/pagina-1.png',
    alt: 'Página Visão Geral: indicadores de receita, crescimento, margem e ticket médio, receita por mês, receita por região, receita contra margem por categoria e margem por nível de desconto.',
    legenda: 'O gráfico de baixo, à direita, mostra a margem caindo conforme o desconto aumenta.',
  },
  {
    id: 'vendedores',
    rotulo: 'Vendedores e metas',
    img: '/assets/pagina-2.png',
    alt: 'Página Vendedores e Metas: receita, meta e atingimento, barras com receita e meta de cada vendedor e tabela de ranking de 1 a 10.',
    legenda: 'Receita contra meta por vendedor, com o ranking ao lado.',
  },
  {
    id: 'lucro',
    rotulo: 'Análise de lucro',
    img: '/assets/pagina-3.png',
    alt: 'Página Análise de Lucro: dispersão de receita contra margem por produto, margem por categoria, tabela de detalhe e lucro por produto.',
    legenda: 'Quanto mais um produto vende, menor tende a ser a margem. Notebooks aparecem em laranja.',
  },
]

export function Dashboard() {
  const [aba, setAba] = useState('visao-geral')
  return (
    <section id="dashboard" className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
      <Reveal tipo="desfoque">
        <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">O dashboard</h2>
        <p className="mt-4 text-lg text-muted-foreground">Três páginas de análise. Clique na imagem para ver em tamanho real.</p>
      </Reveal>

      <Reveal className="mt-10" delay={0.05}>
        <Tabs value={aba} onValueChange={setAba}>
          <TabsList className="h-auto flex-wrap justify-start">
            {paginas.map((p) => (
              <TabsTrigger
                key={p.id}
                value={p.id}
                className="isolate px-4 py-2 text-sm data-active:bg-transparent data-active:shadow-none dark:data-active:border-transparent dark:data-active:bg-transparent group-data-[variant=default]/tabs-list:data-active:shadow-none"
              >
                {aba === p.id && (
                  <motion.span
                    layoutId="aba-ativa"
                    transition={mola}
                    className="absolute inset-0 -z-10 rounded-md bg-background shadow-sm dark:bg-input/60"
                  />
                )}
                {p.rotulo}
              </TabsTrigger>
            ))}
          </TabsList>

          {paginas.map((p) => (
            <TabsContent
              key={p.id}
              value={p.id}
              className="mt-5 data-[state=active]:animate-in data-[state=active]:fade-in-0 data-[state=active]:slide-in-from-bottom-3 data-[state=active]:duration-500 data-[state=active]:ease-out motion-reduce:animate-none"
            >
              <a
                href={p.img}
                target="_blank"
                rel="noopener"
                className="group relative block overflow-hidden rounded-lg border border-border bg-card shadow-[0_30px_60px_-30px_rgba(15,27,45,0.35)] dark:shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)]"
              >
                <img src={p.img} width={1874} height={1054} alt={p.alt} loading="lazy" className="block h-auto w-full" />
                <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground opacity-0 transition-[opacity,transform] duration-200 ease-out translate-y-1 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                  <ArrowsOutSimpleIcon size={14} weight="bold" />
                  Ampliar
                </span>
              </a>
              <p className="mt-4 max-w-2xl text-muted-foreground">
                <strong className="font-medium text-foreground">{p.rotulo}.</strong> {p.legenda}
              </p>
            </TabsContent>
          ))}
        </Tabs>
      </Reveal>
    </section>
  )
}
