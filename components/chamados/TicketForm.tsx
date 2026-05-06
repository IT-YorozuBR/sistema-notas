'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Toaster, useToast } from '@/components/ui/toast'
import { PRIORITY_LABELS, STATUS_LABELS, currentReferenceMonth } from '@/lib/utils'
import { Save, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

interface TicketFormProps {
  ticketId?: string
}

const EMPTY_FORM = {
  mootTicketNumber: '',
  referenceMonth: currentReferenceMonth(),
  openedAt: new Date().toISOString().split('T')[0],
  closedAt: '',
  billingDate: '',
  internalRequester: '',
  sectorId: '',
  mootTechnicianId: '',
  categoryId: '',
  priority: 'MEDIA',
  summary: '',
  estimatedHours: '',
  usedHours: '',
  status: 'ABERTO',
  internalNotes: '',
}

export function TicketForm({ ticketId }: TicketFormProps) {
  const router = useRouter()
  const { toasts, addToast, removeToast } = useToast()
  const [form, setForm] = useState(EMPTY_FORM)
  const [sectors, setSectors] = useState<any[]>([])
  const [technicians, setTechnicians] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingData, setLoadingData] = useState(!!ticketId)

  const hourDiff = parseFloat(form.usedHours || '0') - parseFloat(form.estimatedHours || '0')

  const fetchAux = useCallback(async () => {
    const [s, t, c] = await Promise.all([
      fetch('/api/setores').then((r) => r.json()),
      fetch('/api/tecnicos').then((r) => r.json()),
      fetch('/api/categorias').then((r) => r.json()),
    ])
    setSectors(s.filter((x: any) => x.active))
    setTechnicians(t.filter((x: any) => x.active))
    setCategories(c.filter((x: any) => x.active))
  }, [])

  useEffect(() => {
    fetchAux()
    if (ticketId) {
      fetch(`/api/chamados/${ticketId}`)
        .then((r) => r.json())
        .then((data) => {
          setForm({
            mootTicketNumber: data.mootTicketNumber || '',
            referenceMonth: data.referenceMonth || '',
            openedAt: data.openedAt ? data.openedAt.split('T')[0] : '',
            closedAt: data.closedAt ? data.closedAt.split('T')[0] : '',
            billingDate: data.billingDate ? data.billingDate.split('T')[0] : '',
            internalRequester: data.internalRequester || '',
            sectorId: data.sectorId || '',
            mootTechnicianId: data.mootTechnicianId || '',
            categoryId: data.categoryId || '',
            priority: data.priority || 'MEDIA',
            summary: data.summary || '',
            estimatedHours: String(data.estimatedHours || ''),
            usedHours: String(data.usedHours || ''),
            status: data.status || 'ABERTO',
            internalNotes: data.internalNotes || '',
          })
        })
        .finally(() => setLoadingData(false))
    }
  }, [ticketId, fetchAux])

  const handleChange = (key: string, value: string) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value }
      // Auto-derive reference month from billing date or opening date
      if (key === 'billingDate' && value) {
        const [y, m] = value.split('-')
        next.referenceMonth = `${y}-${m}`
      } else if (key === 'openedAt' && !prev.billingDate && value) {
        const [y, m] = value.split('-')
        next.referenceMonth = `${y}-${m}`
      }
      return next
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.mootTicketNumber || !form.openedAt || !form.internalRequester || !form.sectorId || !form.summary) {
      addToast('Preencha todos os campos obrigatórios', 'error')
      return
    }

    setLoading(true)
    const url = ticketId ? `/api/chamados/${ticketId}` : '/api/chamados'
    const method = ticketId ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    const data = await res.json()

    if (res.ok) {
      addToast(ticketId ? 'Chamado atualizado!' : 'Chamado cadastrado!')
      setTimeout(() => router.push('/chamados'), 1000)
    } else {
      addToast(data.error || 'Erro ao salvar chamado', 'error')
    }
    setLoading(false)
  }

  if (loadingData) {
    return <div className="flex items-center justify-center h-48 text-slate-500 text-sm">Carregando...</div>
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center gap-3 mb-2">
        <Link href="/chamados">
          <Button type="button" variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" /> Voltar
          </Button>
        </Link>
      </div>

      {/* Identification */}
      <Card>
        <CardHeader>
          <CardTitle>Identificação do Chamado</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label>Nº Chamado Moot *</Label>
              <Input
                value={form.mootTicketNumber}
                onChange={(e) => handleChange('mootTicketNumber', e.target.value)}
                placeholder="Ex: 2025-001"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Mês de Referência *</Label>
              <Input
                type="month"
                value={form.referenceMonth}
                onChange={(e) => handleChange('referenceMonth', e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Status *</Label>
              <Select value={form.status} onChange={(e) => handleChange('status', e.target.value)} required>
                {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Dates */}
      <Card>
        <CardHeader>
          <CardTitle>Datas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label>Data de Abertura *</Label>
              <Input
                type="date"
                value={form.openedAt}
                onChange={(e) => handleChange('openedAt', e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Data de Fechamento</Label>
              <Input
                type="date"
                value={form.closedAt}
                onChange={(e) => handleChange('closedAt', e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Data de Cobrança</Label>
              <Input
                type="date"
                value={form.billingDate}
                onChange={(e) => handleChange('billingDate', e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Requester & Classification */}
      <Card>
        <CardHeader>
          <CardTitle>Solicitação e Classificação</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Solicitante Interno *</Label>
              <Input
                value={form.internalRequester}
                onChange={(e) => handleChange('internalRequester', e.target.value)}
                placeholder="Nome do solicitante"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Setor *</Label>
              <Select value={form.sectorId} onChange={(e) => handleChange('sectorId', e.target.value)} required>
                <option value="">Selecione o setor</option>
                {sectors.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Técnico Moot</Label>
              <Select value={form.mootTechnicianId} onChange={(e) => handleChange('mootTechnicianId', e.target.value)}>
                <option value="">Sem técnico atribuído</option>
                {technicians.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Categoria</Label>
              <Select value={form.categoryId} onChange={(e) => handleChange('categoryId', e.target.value)}>
                <option value="">Sem categoria</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Prioridade *</Label>
              <Select value={form.priority} onChange={(e) => handleChange('priority', e.target.value)} required>
                {Object.entries(PRIORITY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Hours */}
      <Card>
        <CardHeader>
          <CardTitle>Horas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label>Horas Estimadas</Label>
              <Input
                type="number"
                step="0.5"
                min="0"
                value={form.estimatedHours}
                onChange={(e) => handleChange('estimatedHours', e.target.value)}
                placeholder="0.0"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Horas Utilizadas</Label>
              <Input
                type="number"
                step="0.5"
                min="0"
                value={form.usedHours}
                onChange={(e) => handleChange('usedHours', e.target.value)}
                placeholder="0.0"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Diferença (calculada)</Label>
              <div className={`flex h-9 items-center px-3 rounded-md border text-sm font-medium ${
                hourDiff > 0 ? 'bg-red-50 border-red-200 text-red-700' :
                hourDiff < 0 ? 'bg-green-50 border-green-200 text-green-700' :
                'bg-slate-50 border-slate-200 text-slate-500'
              }`}>
                {hourDiff > 0 ? `+${hourDiff}h (excedente)` : hourDiff < 0 ? `${hourDiff}h (economia)` : '0h (exato)'}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Description */}
      <Card>
        <CardHeader>
          <CardTitle>Descrição e Observações</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Descrição Resumida *</Label>
              <Textarea
                value={form.summary}
                onChange={(e) => handleChange('summary', e.target.value)}
                placeholder="Descreva brevemente o chamado..."
                rows={3}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Observações Internas</Label>
              <Textarea
                value={form.internalNotes}
                onChange={(e) => handleChange('internalNotes', e.target.value)}
                placeholder="Notas internas, acompanhamentos, observações..."
                rows={3}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Link href="/chamados">
          <Button type="button" variant="outline">Cancelar</Button>
        </Link>
        <Button type="submit" disabled={loading}>
          <Save className="h-4 w-4" />
          {loading ? 'Salvando...' : ticketId ? 'Atualizar Chamado' : 'Cadastrar Chamado'}
        </Button>
      </div>

      <Toaster toasts={toasts} onRemove={removeToast} />
    </form>
  )
}
