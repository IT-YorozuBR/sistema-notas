'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  List,
  Plus,
  FileBarChart,
  Users,
  Building2,
  Tag,
  Clock,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/chamados', label: 'Chamados Moot', icon: List },
  { href: '/chamados/novo', label: 'Novo Chamado', icon: Plus },
  { href: '/relatorios', label: 'Relatórios', icon: FileBarChart },
  { href: '/tecnicos', label: 'Técnicos Moot', icon: Users },
  { href: '/setores', label: 'Setores', icon: Building2 },
  { href: '/categorias', label: 'Categorias', icon: Tag },
  { href: '/limite-horas', label: 'Limite de Horas', icon: Clock },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-slate-900 text-slate-300 flex flex-col z-40 shadow-xl">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-slate-700/50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">M</span>
          </div>
          <div>
            <p className="text-white font-semibold text-sm leading-none">Moot TI</p>
            <p className="text-slate-500 text-xs mt-0.5">Controle Interno</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <ul className="space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive =
              item.href === '/chamados'
                ? pathname === '/chamados' || (pathname.startsWith('/chamados') && pathname !== '/chamados/novo')
                : pathname === item.href

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group',
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  {isActive && <ChevronRight className="h-3 w-3 opacity-70" />}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-slate-700/50">
        <p className="text-slate-600 text-xs">v1.0.0 · Moot Consulting</p>
      </div>
    </aside>
  )
}
