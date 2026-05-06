'use client'

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Toaster, useToast } from '@/components/ui/toast'
import { Plus, Pencil, Trash2, Check, X } from 'lucide-react'

const MONTH_NAMES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']

interface HourLimit { id: string; month: number; year: number; hourLimit: number }

const now = new Date()
const EMPTY = { month: String(now.getMonth() + 1), year: String(now.getFullYear()), hourLimit: '20' }

export default function LimiteHorasPage() {
  const [items, setItems] = useState<HourLimit[]>([])
  const [loading, setLoading] = useState(true)
  const [editId, setEditId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const { toasts, addToast, removeToast } = useToast()

  const fetch_ = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/limite-horas')
    setItems(await res.json())
    setLoading(false)
  }, [])

  useEffect(() => { fetch_() }, [fetch_])

  const resetForm = () => { setForm(EMPTY); setEditId(null); setShowForm(false) }

  const handleEdit = (item: HourLimit) => {
    setForm({ month: String(item.month), year: String(item.year), hourLimit: String(item.hourLimit) })
    setEditId(item.id)
    setShowForm(true)
  }

  const handleSubmit = async () => {
    if (!form.month || !form.year || !form.hourLimit) { addToast('Todos os campos são obrigatórios', 'error'); return }
    setSaving(true)
    const url = editId ? `/api/limite-horas/${editId}` : '/api/limite-horas'
    const res = await fetch(url, { method: editId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    if (res.ok) { addToast(editId ? 'Atualizado!' : 'Limite criado!'); resetForm(); fetch_() }
    else { const d = await res.json(); addToast(d.error || 'Erro ao salvar', 'error') }
    setSaving(false)
  }

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    const res = await fetch(`/api/limite-horas/${deleteId}`, { method: 'DELETE' })
    if (res.ok) { addToast('Excluído!'); fetch_() }
    else addToast('Erro ao excluir', 'error')
    setDeleting(false); setDeleteId(null)
  }

  return (
    <div className="space-y-4">
      {showForm && (
        <Card>
          <CardContent className="pt-4 pb-4">
            <p className="text-sm font-medium text-slate-700 mb-3">{editId ? 'Editar' : 'Novo'} Limite Mensal</p>
            <div className="flex flex-wrap gap-3 items-end">
              <div className="space-y-1 w-36">
                <Label>Mês *</Label>
                <select className="flex h-9 w-full rounded-md border border-slate-300 bg-white px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.month} onChange={(e) => setForm((p) => ({ ...p, month: e.target.value }))}>
                  {MONTH_NAMES.map((n, i) => <option key={i + 1} value={i + 1}>{n}</option>)}
                </select>
              </div>
              <div className="space-y-1 w-28">
                <Label>Ano *</Label>
                <Input type="number" value={form.year} onChange={(e) => setForm((p) => ({ ...p, year: e.target.value }))} placeholder="2025" min="2020" max="2099" />
              </div>
              <div className="space-y-1 w-36">
                <Label>Limite (horas) *</Label>
                <Input type="number" step="0.5" min="0" value={form.hourLimit} onChange={(e) => setForm((p) => ({ ...p, hourLimit: e.target.value }))} placeholder="20" />
              </div>
              <Button onClick={handleSubmit} disabled={saving} size="sm">
                <Check className="h-4 w-4" /> {saving ? 'Salvando...' : 'Salvar'}
              </Button>
              <Button onClick={resetForm} variant="ghost" size="sm">
                <X className="h-4 w-4" /> Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            <p className="text-sm text-slate-500">{items.length} registro(s)</p>
            <Button size="sm" onClick={() => { resetForm(); setShowForm(true) }}>
              <Plus className="h-3.5 w-3.5" /> Adicionar
            </Button>
          </div>
          {loading ? (
            <div className="flex items-center justify-center h-24 text-slate-400 text-sm">Carregando...</div>
          ) : items.length === 0 ? (
            <div className="flex items-center justify-center h-24 text-slate-400 text-sm">Nenhum limite cadastrado</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-xs font-medium text-slate-500 uppercase tracking-wide">
                  <th className="px-4 py-3 text-left">Mês</th>
                  <th className="px-4 py-3 text-left">Ano</th>
                  <th className="px-4 py-3 text-right">Limite (h)</th>
                  <th className="px-4 py-3 text-center">Ações</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-800">{MONTH_NAMES[item.month - 1]}</td>
                    <td className="px-4 py-3 text-slate-600">{item.year}</td>
                    <td className="px-4 py-3 text-right font-semibold text-blue-600">{item.hourLimit}h</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => handleEdit(item)} className="p-1.5 rounded hover:bg-blue-50 text-slate-500 hover:text-blue-600 transition-colors">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => setDeleteId(item.id)} className="p-1.5 rounded hover:bg-red-50 text-slate-500 hover:text-red-600 transition-colors">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)} title="Excluir limite?" description="Esta ação não pode ser desfeita." onConfirm={handleDelete} loading={deleting} />
      <Toaster toasts={toasts} onRemove={removeToast} />
    </div>
  )
}
