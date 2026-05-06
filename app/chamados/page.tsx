'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Toaster, useToast } from '@/components/ui/toast'
import { formatDate, formatMonth, PRIORITY_LABELS, STATUS_LABELS, PRIORITY_COLORS, STATUS_COLORS } from '@/lib/utils'
import { Plus, Search, Eye, Pencil, Trash2, RefreshCw } from 'lucide-react'

interface Ticket {
  id: string
  mootTicketNumber: string
  referenceMonth: string
  openedAt: string
  closedAt: string | null
  billingDate: string | null
  internalRequester: string
  sector: { name: string }
  mootTechnician: { name: string } | null
  category: { name: string } | null
  priority: string
  summary: string
  estimatedHours: number
  usedHours: number
  status: string
  internalNotes: string | null
  additionalCost: number
  hourDiff: number
}

interface FilterState {
  ticketNumber: string
  referenceMonth: string
  status: string
  sectorId: string
  technicianId: string
  categoryId: string
  priority: string
  dateFrom: string
  dateTo: string
  hasAdditionalCost: string
}

const EMPTY_FILTERS: FilterState = {
  ticketNumber: '', referenceMonth: '', status: '', sectorId: '',
  technicianId: '', categoryId: '', priority: '', dateFrom: '', dateTo: '', hasAdditionalCost: '',
}

export default function ChamadosPage() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS)
  const [sectors, setSectors] = useState<any[]>([])
  const [technicians, setTechnicians] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [viewTicket, setViewTicket] = useState<Ticket | null>(null)
  const { toasts, addToast, removeToast } = useToast()

  const fetchAux = useCallback(async () => {
    const [s, t, c] = await Promise.all([
      fetch('/api/setores').then((r) => r.json()),
      fetch('/api/tecnicos').then((r) => r.json()),
      fetch('/api/categorias').then((r) => r.json()),
    ])
    setSectors(s)
    setTechnicians(t)
    setCategories(c)
  }, [])

  const fetchTickets = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v) })
    const res = await fetch(`/api/chamados?${params}`)
    const data = await res.json()
    setTickets(data)
    setLoading(false)
  }, [filters])

  useEffect(() => { fetchAux() }, [fetchAux])
  useEffect(() => { fetchTickets() }, [fetchTickets])

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    const res = await fetch(`/api/chamados/${deleteId}`, { method: 'DELETE' })
    if (res.ok) {
      addToast('Chamado excluído com sucesso')
      fetchTickets()
    } else {
      addToast('Erro ao excluir chamado', 'error')
    }
    setDeleting(false)
    setDeleteId(null)
  }

  const handleFilterChange = (key: keyof FilterState, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <Card>
        <CardContent className="pt-4 pb-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <Input
              placeholder="Nº do chamado"
              value={filters.ticketNumber}
              onChange={(e) => handleFilterChange('ticketNumber', e.target.value)}
            />
            <Input
              type="month"
              value={filters.referenceMonth}
              onChange={(e) => handleFilterChange('referenceMonth', e.target.value)}
              placeholder="Mês referência"
            />
            <Select value={filters.status} onChange={(e) => handleFilterChange('status', e.target.value)}>
              <option value="">Todos os status</option>
              {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
            <Select value={filters.sectorId} onChange={(e) => handleFilterChange('sectorId', e.target.value)}>
              <option value="">Todos os setores</option>
              {sectors.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
            <Select value={filters.technicianId} onChange={(e) => handleFilterChange('technicianId', e.target.value)}>
              <option value="">Todos os técnicos</option>
              {technicians.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
            <Select value={filters.categoryId} onChange={(e) => handleFilterChange('categoryId', e.target.value)}>
              <option value="">Todas as categorias</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
            <Select value={filters.priority} onChange={(e) => handleFilterChange('priority', e.target.value)}>
              <option value="">Todas as prioridades</option>
              {Object.entries(PRIORITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </Select>
            <Input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
              placeholder="Data inicial"
            />
            <Input
              type="date"
              value={filters.dateTo}
              onChange={(e) => handleFilterChange('dateTo', e.target.value)}
              placeholder="Data final"
            />
            <Select value={filters.hasAdditionalCost} onChange={(e) => handleFilterChange('hasAdditionalCost', e.target.value)}>
              <option value="">Custo adicional</option>
              <option value="true">Com custo adicional</option>
              <option value="false">Sem custo adicional</option>
            </Select>
          </div>
          <div className="flex gap-2 mt-3">
            <Button variant="outline" size="sm" onClick={() => setFilters(EMPTY_FILTERS)}>
              <RefreshCw className="h-3.5 w-3.5" /> Limpar filtros
            </Button>
            <Button size="sm" onClick={fetchTickets}>
              <Search className="h-3.5 w-3.5" /> Buscar
            </Button>
            <Link href="/chamados/novo" className="ml-auto">
              <Button size="sm">
                <Plus className="h-3.5 w-3.5" /> Novo Chamado
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            <p className="text-sm text-slate-500">{tickets.length} chamado(s) encontrado(s)</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-xs font-medium text-slate-500 uppercase tracking-wide">
                  <th className="px-4 py-3 text-left">Nº Chamado</th>
                  <th className="px-4 py-3 text-left">Mês Ref.</th>
                  <th className="px-4 py-3 text-left">Abertura</th>
                  <th className="px-4 py-3 text-left">Solicitante</th>
                  <th className="px-4 py-3 text-left">Setor</th>
                  <th className="px-4 py-3 text-left">Técnico</th>
                  <th className="px-4 py-3 text-left">Categoria</th>
                  <th className="px-4 py-3 text-left">Prioridade</th>
                  <th className="px-4 py-3 text-right">H.Est.</th>
                  <th className="px-4 py-3 text-right">H.Usadas</th>
                  <th className="px-4 py-3 text-right">Diferença</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-right">Custo Adic.</th>
                  <th className="px-4 py-3 text-center">Ações</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={14} className="px-4 py-12 text-center text-slate-400">Carregando...</td>
                  </tr>
                ) : tickets.length === 0 ? (
                  <tr>
                    <td colSpan={14} className="px-4 py-12 text-center text-slate-400">Nenhum chamado encontrado</td>
                  </tr>
                ) : (
                  tickets.map((t) => (
                    <tr key={t.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 font-mono font-medium text-blue-600">{t.mootTicketNumber}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-slate-600">{t.referenceMonth}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-slate-600">{formatDate(t.openedAt)}</td>
                      <td className="px-4 py-3 text-slate-800 max-w-[120px] truncate">{t.internalRequester}</td>
                      <td className="px-4 py-3 text-slate-600">{t.sector.name}</td>
                      <td className="px-4 py-3 text-slate-600">{t.mootTechnician?.name || '-'}</td>
                      <td className="px-4 py-3 text-slate-600">{t.category?.name || '-'}</td>
                      <td className="px-4 py-3">
                        <Badge className={PRIORITY_COLORS[t.priority]}>{PRIORITY_LABELS[t.priority]}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right text-slate-600">{t.estimatedHours}h</td>
                      <td className="px-4 py-3 text-right text-slate-800 font-medium">{t.usedHours}h</td>
                      <td className="px-4 py-3 text-right">
                        <span className={t.hourDiff > 0 ? 'text-red-600' : t.hourDiff < 0 ? 'text-green-600' : 'text-slate-500'}>
                          {t.hourDiff > 0 ? '+' : ''}{t.hourDiff}h
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge className={STATUS_COLORS[t.status]}>{STATUS_LABELS[t.status]}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {t.additionalCost > 0 ? (
                          <span className="text-red-600 font-medium">{t.additionalCost}h</span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => setViewTicket(t)}
                            className="p-1.5 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"
                            title="Visualizar"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <Link href={`/chamados/${t.id}/editar`}>
                            <button
                              className="p-1.5 rounded hover:bg-blue-50 text-slate-500 hover:text-blue-600 transition-colors"
                              title="Editar"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                          </Link>
                          <button
                            onClick={() => setDeleteId(t.id)}
                            className="p-1.5 rounded hover:bg-red-50 text-slate-500 hover:text-red-600 transition-colors"
                            title="Excluir"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* View Modal */}
      {viewTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setViewTicket(null)} />
          <div className="relative z-10 bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto mx-4 p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-800">Chamado #{viewTicket.mootTicketNumber}</h2>
                <p className="text-sm text-slate-500 mt-0.5">{viewTicket.summary}</p>
              </div>
              <button onClick={() => setViewTicket(null)} className="text-slate-400 hover:text-slate-600 text-xl ml-4">✕</button>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {[
                ['Mês Referência', viewTicket.referenceMonth],
                ['Abertura', formatDate(viewTicket.openedAt)],
                ['Fechamento', formatDate(viewTicket.closedAt)],
                ['Cobrança', formatDate(viewTicket.billingDate)],
                ['Solicitante', viewTicket.internalRequester],
                ['Setor', viewTicket.sector.name],
                ['Técnico', viewTicket.mootTechnician?.name || '-'],
                ['Categoria', viewTicket.category?.name || '-'],
                ['Prioridade', PRIORITY_LABELS[viewTicket.priority]],
                ['Status', STATUS_LABELS[viewTicket.status]],
                ['H. Estimadas', `${viewTicket.estimatedHours}h`],
                ['H. Utilizadas', `${viewTicket.usedHours}h`],
                ['Diferença', `${viewTicket.hourDiff > 0 ? '+' : ''}${viewTicket.hourDiff}h`],
                ['Custo Adicional', viewTicket.additionalCost > 0 ? `${viewTicket.additionalCost}h excedentes` : 'Nenhum'],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-slate-500 text-xs font-medium">{label}</p>
                  <p className="text-slate-800 mt-0.5">{value}</p>
                </div>
              ))}
            </div>
            {viewTicket.internalNotes && (
              <div className="mt-4 p-3 bg-slate-50 rounded-lg">
                <p className="text-xs font-medium text-slate-500 mb-1">Observações internas</p>
                <p className="text-sm text-slate-700">{viewTicket.internalNotes}</p>
              </div>
            )}
            <div className="flex justify-end mt-5 gap-2">
              <Button variant="outline" onClick={() => setViewTicket(null)}>Fechar</Button>
              <Link href={`/chamados/${viewTicket.id}/editar`}>
                <Button onClick={() => setViewTicket(null)}>Editar</Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Excluir chamado?"
        description="Esta ação não pode ser desfeita. O chamado será removido permanentemente."
        onConfirm={handleDelete}
        loading={deleting}
      />

      <Toaster toasts={toasts} onRemove={removeToast} />
    </div>
  )
}
