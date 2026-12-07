import { CalendarBlankIcon, HeadphonesIcon, PercentIcon, TargetIcon } from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'
import { Reveal } from '@/components/Reveal'

const itens: { icone: Icon; titulo: string; texto: string }[] = [
  {
    icone: PercentIcon,
    titulo: 'Limitar o desconto',
    texto: 'Acima de 10% em notebooks e monitores, onde a margem já é a menor.',
  },
  {
    icone: HeadphonesIcon,
    titulo: 'Vender acessórios e áudio junto',
    texto: 'Eles têm margem maior. Oferecer com notebooks e smartphones.',
  },
  {
    icone: CalendarBlankIcon,
    titulo: 'Preparar novembro e dezembro',
    texto: 'Estoque e campanha antes do pico, que concentra 26% da receita.',
  },
  {
    icone: TargetIcon,
    titulo: 'Refazer as metas',
    texto: 'Partir do que foi vendido no ano anterior.',
  },
]

export function Recomendacoes() {
  return (
    <section className="border-t border-border">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 md:px-8 md:py-28 lg:grid-cols-[4fr_8fr] lg:gap-16">
        <Reveal>
          <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">O que eu faria</h2>
        </Reveal>

        <ul className="divide-y divide-border">
          {itens.map(({ icone: Icone, titulo, texto }, i) => (
            <li key={titulo} className="py-6 first:pt-0 last:pb-0">
              <Reveal delay={i * 0.05}>
                <div className="flex gap-5 md:gap-6">
                  <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-brand/12 text-brand-ink">
                    <Icone size={22} weight="duotone" />
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight">{titulo}</h3>
                    <p className="mt-1.5 max-w-lg leading-relaxed text-muted-foreground">{texto}</p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
