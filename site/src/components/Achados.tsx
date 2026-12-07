import { useRef } from 'react'
import { useInView, useReducedMotion } from 'motion/react'
import { Bar, BarChart, CartesianGrid, LabelList, XAxis } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { Reveal, Stagger, StaggerItem } from '@/components/Reveal'
import { CountUp } from '@/components/CountUp'

// Margem % por nivel de desconto, 2025 (mesmos numeros do dashboard).
const margemPorDesconto = [
  { desconto: 'Sem desconto', margem: 24.8, fill: 'var(--chart-1)' },
  { desconto: '5%', margem: 21.0, fill: 'var(--chart-1)' },
  { desconto: '10%', margem: 17.4, fill: 'var(--chart-1)' },
  { desconto: '15%', margem: 11.3, fill: 'var(--chart-2)' },
]

const configGrafico = {
  margem: { label: 'Margem' },
} satisfies ChartConfig

// Sobe 4px no hover (so onde existe mouse de verdade).
const lift = 'transition-transform duration-200 ease-out [@media(hover:hover)]:hover:-translate-y-1'

const pct = (v: number) => `${v.toFixed(1).replace('.', ',')}%`

export default function Achados() {
  const refGrafico = useRef<HTMLDivElement>(null)
  // O grafico so e desenhado quando aparece na tela, para as barras crescerem na frente de quem le.
  const graficoVisivel = useInView(refGrafico, { once: true, amount: 0.4 })
  const reduzir = useReducedMotion()
  return (
    <section id="achados" className="border-y border-border bg-muted/50">
      <div className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
        <Reveal tipo="desfoque">
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance md:text-5xl">
            A receita subiu 25,3%, de R$ 4,89 milhões para R$ 6,13 milhões.
          </h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Receita não é lucro. Montei o dashboard para ver se o lucro acompanhou. Estes foram os achados.
          </p>
        </Reveal>

        <Stagger className="mt-14 grid gap-4 lg:grid-cols-12" intervalo={0.09}>
          {/* Desconto, com grafico */}
          <StaggerItem className="lg:col-span-7 lg:row-span-2">
            <article className={`flex h-full flex-col rounded-lg border border-border bg-card p-6 md:p-8 ${lift}`}>
              <h3 className="text-xl font-semibold tracking-tight">Desconto pesa muito na margem</h3>
              <p className="mt-3 max-w-lg leading-relaxed text-muted-foreground">
                Sem desconto, a margem é de 24,8%. Com 15%, cai para 11,3%. Quase metade dos pedidos (45%) sai com algum
                desconto.
              </p>
              <div ref={refGrafico} className="mt-8 flex min-h-64 flex-1 flex-col">
                {graficoVisivel && (
              <ChartContainer config={configGrafico} className="aspect-auto min-h-64 w-full flex-1">
                <BarChart data={margemPorDesconto} margin={{ top: 28, left: 0, right: 0 }}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="desconto" tickLine={false} axisLine={false} tickMargin={10} />
                  <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel formatter={(v) => pct(Number(v))} />} />
                  <Bar dataKey="margem" radius={6} maxBarSize={88} isAnimationActive={!reduzir} animationDuration={1000} animationEasing="ease-out">
                    <LabelList
                      dataKey="margem"
                      position="top"
                      offset={8}
                      className="fill-foreground num text-sm"
                      formatter={(v: unknown) => pct(Number(v))}
                    />
                  </Bar>
                </BarChart>
              </ChartContainer>
                )}
              </div>
              <p className="mt-4 text-sm text-muted-foreground">Margem por nível de desconto, 2025.</p>
            </article>
          </StaggerItem>

          {/* Margem parada */}
          <StaggerItem className="lg:col-span-5">
            <article className={`flex h-full flex-col justify-between rounded-lg bg-[#0f1b2d] p-6 text-[#f6f7f9] md:p-8 dark:border dark:border-border dark:bg-[#14263f] ${lift}`}>
              <h3 className="text-xl font-semibold tracking-tight">A margem ficou parada</h3>
              <div className="num my-8 flex items-baseline gap-3 text-5xl font-medium md:text-6xl">
                <CountUp para={21.6} de={18} casas={1} className="opacity-60" />
                <CountUp para={21.8} de={18} casas={1} className="text-brand" />
              </div>
              <p className="leading-relaxed opacity-80">
                De 2024 para 2025. A loja vendeu mais, mas ganhou o mesmo por real vendido.
              </p>
            </article>
          </StaggerItem>

          {/* Notebooks */}
          <StaggerItem className="lg:col-span-5">
            <article className={`flex h-full flex-col rounded-lg border border-border bg-card p-6 md:p-8 ${lift}`}>
              <h3 className="text-xl font-semibold tracking-tight">Notebooks vendem muito e rendem pouco</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">
                São 30% da receita e 24% do lucro, com margem de 17,6%. Acessórios e áudio juntos são 19% da receita e
                28,5% do lucro.
              </p>
            </article>
          </StaggerItem>

          {/* Metas */}
          <StaggerItem className="lg:col-span-6">
            <article className={`h-full rounded-lg border border-brand/30 bg-brand/10 p-6 md:p-8 ${lift}`}>
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-xl font-semibold tracking-tight">As metas estavam baixas</h3>
                <CountUp para={130} de={100} className="num text-4xl font-medium text-brand-ink md:text-5xl" />
              </div>
              <p className="mt-3 max-w-md leading-relaxed text-muted-foreground">
                A meta anual somada, R$ 4,70 milhões, é menor do que a loja já tinha vendido em 2024. Por isso todos os
                vendedores passaram de 100%.
              </p>
            </article>
          </StaggerItem>

          {/* Sazonalidade */}
          <StaggerItem className="lg:col-span-6">
            <article className={`h-full rounded-lg border border-border bg-card p-6 md:p-8 ${lift}`}>
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-xl font-semibold tracking-tight">Novembro e dezembro</h3>
                <CountUp para={26} className="num text-4xl font-medium md:text-5xl" />
              </div>
              <p className="mt-3 max-w-md leading-relaxed text-muted-foreground">
                Os dois meses respondem por 26% da receita do ano.
              </p>
            </article>
          </StaggerItem>
        </Stagger>
      </div>
    </section>
  )
}
