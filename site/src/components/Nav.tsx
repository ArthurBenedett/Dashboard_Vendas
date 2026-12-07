import { useEffect, useState } from 'react'
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { ChartLineUpIcon, GithubLogoIcon, MoonIcon, SunIcon } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'

const links = [
  { href: '#achados', texto: 'Achados' },
  { href: '#dashboard', texto: 'O dashboard' },
  { href: '#como-foi-feito', texto: 'Como foi feito' },
]

function useTema() {
  const [escuro, setEscuro] = useState(() => document.documentElement.classList.contains('dark'))
  useEffect(() => {
    document.documentElement.classList.toggle('dark', escuro)
    try {
      localStorage.setItem('tema', escuro ? 'escuro' : 'claro')
    } catch {
      /* sem armazenamento, segue com o tema da sessao */
    }
  }, [escuro])
  return { escuro, alternar: () => setEscuro((v) => !v) }
}

export function Nav() {
  const { escuro, alternar } = useTema()
  const reduzir = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const suave = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 })
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      {/* Progresso de leitura da pagina */}
      <motion.div
        aria-hidden
        style={{ scaleX: reduzir ? scrollYProgress : suave }}
        className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-brand"
      />
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
        <a href="#topo" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <ChartLineUpIcon size={18} weight="bold" />
          </span>
          <span className="whitespace-nowrap">Dashboard de Vendas</span>
        </a>

        <nav aria-label="Seções" className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground"
            >
              {l.texto}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="icon"
            onClick={alternar}
            aria-label={escuro ? 'Usar tema claro' : 'Usar tema escuro'}
          >
            {escuro ? <SunIcon size={18} /> : <MoonIcon size={18} />}
          </Button>
          <Button variant="ghost" size="icon" asChild>
            <a
              href="https://github.com/ArthurBenedett/Dashboard_Vendas"
              target="_blank"
              rel="noopener"
              aria-label="Código no GitHub"
            >
              <GithubLogoIcon size={18} />
            </a>
          </Button>
          <Button variant="outline" size="lg" asChild className="hidden sm:inline-flex">
            <a href="/downloads/Dashboard_Vendas.pdf" download>
              Baixar PDF
            </a>
          </Button>
        </div>
      </div>
    </header>
  )
}
