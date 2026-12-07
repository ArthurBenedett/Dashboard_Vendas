import { lazy, Suspense } from 'react'
import { Nav } from '@/components/Nav'
import { Hero } from '@/components/Hero'
import { Dashboard } from '@/components/Dashboard'
import { Recomendacoes } from '@/components/Recomendacoes'
import { Limites } from '@/components/Limites'
import { ComoFoi } from '@/components/ComoFoi'
import { Rodape } from '@/components/Rodape'

// O grafico (recharts) pesa bastante: carrega depois do primeiro desenho da pagina.
const Achados = lazy(() => import('@/components/Achados'))

export default function App() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Suspense fallback={<section id="achados" className="min-h-[60rem]" />}>
          <Achados />
        </Suspense>
        <Dashboard />
        <Recomendacoes />
        <Limites />
        <ComoFoi />
      </main>
      <Rodape />
    </>
  )
}
