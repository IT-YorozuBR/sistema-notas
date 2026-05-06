'use client'

import { usePathname } from 'next/navigation'

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/chamados': 'Chamados Moot',
  '/chamados/novo': 'Novo Chamado',
  '/relatorios': 'Relatórios',
  '/tecnicos': 'Técnicos Moot',
  '/setores': 'Setores',
  '/categorias': 'Categorias',
  '/limite-horas': 'Limite de Horas',
}

export function Header() {
  const pathname = usePathname()

  const title =
    pageTitles[pathname] ||
    (pathname.startsWith('/chamados/') && pathname.endsWith('/editar')
      ? 'Editar Chamado'
      : 'Sistema Moot')

  const now = new Date()
  const dateStr = now.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-sm">
      <div className="px-6 h-14 flex items-center justify-between">
        <h1 className="text-base font-semibold text-slate-800">{title}</h1>
        <p className="text-xs text-slate-500 capitalize">{dateStr}</p>
      </div>
    </header>
  )
}
