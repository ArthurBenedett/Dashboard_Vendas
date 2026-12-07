import { Fragment } from 'react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { Reveal, Stagger, StaggerItem } from '@/components/Reveal'

const medidas = [
  {
    id: 'receita',
    nome: 'Receita',
    nota: 'Usa SUMX porque o desconto muda de uma venda para outra. O cálculo é feito linha a linha antes de somar.',
    codigo: `Receita =
SUMX(
    fVendas,
    fVendas[Quantidade] * fVendas[PrecoUnitario] * (1 - fVendas[Desconto])
)`,
  },
  {
    id: 'lucro',
    nome: 'Lucro',
    nota: 'Receita menos o custo total das unidades vendidas.',
    codigo: `Lucro = [Receita] - [Custo Total]`,
  },
  {
    id: 'margem',
    nome: 'Margem %',
    nota: 'DIVIDE evita erro quando a receita do filtro atual é zero.',
    codigo: `Margem % = DIVIDE([Lucro], [Receita])`,
  },
  {
    id: 'ano-anterior',
    nome: 'Receita Ano Anterior',
    nota: 'Base da comparação de 2025 contra 2024 no gráfico de linhas.',
    codigo: `Receita Ano Anterior =
CALCULATE([Receita], SAMEPERIODLASTYEAR(dCalendario[Data]))`,
  },
]

// Colorizacao simples de DAX: funcoes, referencias a colunas/medidas e o resto.
const FUNCOES = /^(SUMX|CALCULATE|SAMEPERIODLASTYEAR|DIVIDE)$/
function colorir(codigo: string) {
  const partes = codigo.split(/(\w+\[[^\]]+\]|\[[^\]]+\]|\w+(?=\())/g)
  return partes.map((t, i) => {
    if (FUNCOES.test(t)) return <span key={i} className="text-[#f2a65a]">{t}</span>
    if (/\[[^\]]+\]/.test(t)) return <span key={i} className="text-[#8fb4e3]">{t}</span>
    return <Fragment key={i}>{t}</Fragment>
  })
}

export function ComoFoi() {
  return (
    <section id="como-foi-feito" className="border-t border-border bg-muted/50">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 md:px-8 md:py-28 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <Reveal tipo="desfoque">
          <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">Como foi feito</h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
            A base saiu de um script em Python: 5.280 vendas, 16 produtos, 200 clientes e 10 vendedores. No Power BI, o
            modelo é em estrela, com uma tabela de vendas, três de cadastro (produtos, clientes e vendedores) e um
            calendário.
          </p>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">
            São 13 medidas em DAX. Estas são as principais.
          </p>
          <Stagger className="mt-6 flex flex-wrap gap-2" intervalo={0.07}>
            {['Python', 'Excel', 'Power BI', 'DAX', 'Modelo em estrela'].map((t) => (
              <StaggerItem key={t} tipo="pop">
                <Badge variant="outline" className="h-7 px-3 text-sm font-normal">
                  {t}
                </Badge>
              </StaggerItem>
            ))}
          </Stagger>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="overflow-hidden rounded-lg border border-border bg-[#0b1320] text-[#dbe4ef]">
            <Accordion type="single" collapsible defaultValue="receita" className="divide-y divide-white/10">
              {medidas.map((m) => (
                <AccordionItem key={m.id} value={m.id} className="border-0 px-5">
                  <AccordionTrigger className="py-4 text-base font-medium text-[#e9eef5] hover:no-underline">
                    {m.nome}
                  </AccordionTrigger>
                  <AccordionContent className="pb-5">
                    <pre className="overflow-x-auto rounded-lg bg-black/30 p-4 font-mono text-[13px] leading-relaxed">
                      <code>{colorir(m.codigo)}</code>
                    </pre>
                    <p className="mt-3 text-sm leading-relaxed text-[#9fb0c4]">{m.nota}</p>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
