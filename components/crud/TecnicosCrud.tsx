'use client'

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Toaster, useToast } from '@/components/ui/toast'
import { Plus, Pencil, Trash2, Check, X, ToggleLeft, ToggleRight } from 'lucide-react'

interface Tech {
  id: string; name: string; email: string | null; phone: string | null; specialty: string | null; active: boolean
}

const EMPTY = { name: '', email: '', phone: '', specialty: '' }

export function TecnicosCrud() {
  const [items, setItems] = useState<Tech[]>([])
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
    const res = await fetch('/api/tecnicos')
    setItems(await res.json())
    setLoading(false)
  }, [])

  useEffect(() => { fetch_() }, [fetch_])

  const resetForm = () => { setForm(EMPTY); setEditId(null); setShowForm(false) }

  const handleEdit = (item: Tech) => {
    setForm({ name: item.name, email: item.email || '', phone: item.phone || '', specialty: item.specialty || '' })
    setEditId(item.id)
    setShowForm(true)
  }

  const handleSubmit = async () => {
    if (!form.name.trim()) { addToast('Nome é obrigatório', 'error'); return }
    setSaving(true)
    const url = editId ? `/api/tecnicos/${editId}` : '/api/tecnicos'
    const res = await fetch(url, { method: editId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    if (res.ok) { addToast(editId ? 'Atualizado!' : 'Criado!'); resetForm(); fetch_() }
    else { const d = await res.json(); addToast(d.error || 'Erro ao salvar', 'error') }
    setSaving(false)
  }

  const handleToggle = async (item: Tech) => {
    await fetch(`/api/tecnicos/${item.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ active: !item.active }) })
    addToast(`${item.name} ${item.active ? 'desativado' : 'ativado'}`)
    fetch_()
  }

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    const res = await fetch(`/api/tecnicos/${deleteId}`, { method: 'DELETE' })
    if (res.ok) { addToast('Excluído!'); fetch_() }
    else { const d = await res.json(); addToast(d.error || 'Erro ao excluir', 'error') }
    setDeleting(false); setDeleteId(null)
  }

  return (
    <div className="space-y-4">
      {showForm && (
        <Card>
          <CardContent className="pt-4 pb-4">
            <p className="text-sm font-medium text-slate-700 mb-3">{editId ? 'Editar' : 'Novo'} Técnico</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="space-y-1">
                <Label>Nome *</Label>
                <Input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="Nome completo" />
              </div>
              <div className="space-y-1">
                <Label>E-mail</Label>
                <Input type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} placeholder="email@moot.com.br" />
              </div>
              <div className="space-y-1">
                <Label>Telefone</Label>
                <Input value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} placeholder="(11) 99999-9999" />
              </div>
              <div className="space-y-1">
                <Label>Especialidade</Label>
                <Input value={form.specialty} onChange={(e) => setForm((p) => ({ ...p, specialty: e.target.value }))} placeholder="Área de atuação" />
              </div>
            </div>
            <div className="flex gap-2 mt-3">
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
            <p className="text-sm text-slate-500">{items.length} técnico(s)</p>
            <Button size="sm" onClick={() => { resetForm(); setShowForm(true) }}>
              <Plus className="h-3.5 w-3.5" /> Adicionar
            </Button>
          </div>
          {loading ? (
            <div className="flex items-center justify-center h-24 text-slate-400 text-sm">Carregando...</div>
          ) : items.length === 0 ? (
            <div className="flex items-center justify-center h-24 text-slate-400 text-sm">Nenhum técnico cadastrado</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-xs font-medium text-slate-500 uppercase tracking-wide">
                  <th className="px-4 py-3 text-left">Nome</th>
                  <th className="px-4 py-3 text-left">E-mail</th>
                  <th className="px-4 py-3 text-left">Telefone</th>
                  <th className="px-4 py-3 text-left">Especialidade</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-center">Ações</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-800">{item.name}</td>
                    <td className="px-4 py-3 text-slate-600">{item.email || '-'}</td>
                    <td className="px-4 py-3 text-slate-600">{item.phone || '-'}</td>
                    <td className="px-4 py-3 text-slate-600">{item.specialty || '-'}</td>
                    <td className="px-4 py-3">
                      <Badge className={item.active ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-600'}>
                        {item.active ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => handleToggle(item)} className="p-1.5 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors" title={item.active ? 'Desativar' : 'Ativar'}>
                          {item.active ? <ToggleRight className="h-4 w-4 text-green-600" /> : <ToggleLeft className="h-4 w-4" />}
                        </button>
                        <button onClick={() => handleEdit(item)} className="p-1.5 rounded hover:bg-blue-50 text-slate-500 hover:text-blue-600 transition-colors" title="Editar">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => setDeleteId(item.id)} className="p-1.5 rounded hover:bg-red-50 text-slate-500 hover:text-red-600 transition-colors" title="Excluir">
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

      <ConfirmDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)} title="Excluir técnico?" description="Esta ação não pode ser desfeita." onConfirm={handleDelete} loading={deleting} />
      <Toaster toasts={toasts} onRemove={removeToast} />
    </div>
  )
}
