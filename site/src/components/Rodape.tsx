import { FilePdfIcon, GithubLogoIcon, MicrosoftExcelLogoIcon } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'

export function Rodape() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-14 md:flex-row md:items-center md:justify-between md:px-8">
        <div>
          <p className="text-lg font-semibold tracking-tight">Dashboard de vendas em Power BI</p>
          <p className="mt-1 text-sm text-muted-foreground">Dados simulados. Nenhum número aqui representa uma empresa real.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" size="lg" asChild>
            <a href="/downloads/Dashboard_Vendas.pdf" download>
              <FilePdfIcon size={16} data-icon="inline-start" />
              Baixar PDF
            </a>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <a href="/downloads/Dashboard_Vendas.pbix" download>
              <MicrosoftExcelLogoIcon size={16} data-icon="inline-start" />
              Baixar .pbix
            </a>
          </Button>
          <Button size="lg" asChild>
            <a href="https://github.com/ArthurBenedett/Dashboard_Vendas" target="_blank" rel="noopener">
              <GithubLogoIcon size={16} data-icon="inline-start" />
              Código no GitHub
            </a>
          </Button>
        </div>
      </div>
    </footer>
  )
}
