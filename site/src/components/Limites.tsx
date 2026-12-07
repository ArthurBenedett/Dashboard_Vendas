import { InfoIcon } from '@phosphor-icons/react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Reveal } from '@/components/Reveal'

export function Limites() {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-20 md:px-8 md:pb-28">
      <Reveal>
        <Alert className="max-w-3xl p-6 md:p-8">
          <InfoIcon size={20} />
          <AlertTitle className="text-lg font-semibold tracking-tight">O que os dados não mostram</AlertTitle>
          <AlertDescription className="mt-2 space-y-3 text-base leading-relaxed">
            <p>Os dados são simulados, então as conclusões valem para este conjunto e não para o mercado.</p>
            <p>
              Um cuidado com o desconto: a margem cai porque o custo do produto não muda e só o preço de venda diminui. O que
              esses dados não dizem é se o desconto traz vendas suficientes para compensar. Com dados reais, esse seria o
              primeiro teste que eu faria.
            </p>
          </AlertDescription>
        </Alert>
      </Reveal>
    </section>
  )
}
