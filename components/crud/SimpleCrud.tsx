'use client'

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Toaster, useToast } from '@/components/ui/toast'
import { Plus, Pencil, Trash2, Check, X, ToggleLeft, ToggleRight } from 'lucide-react'

interface CrudItem {
  id: string
  name: string
  active: boolean
  [key: string]: any
}

interface SimpleCrudProps {
  title: string
  apiPath: string
  extraFields?: { key: string; label: string; placeholder?: string; type?: string }[]
}

export function SimpleCrud({ title, apiPath, extraFields = [] }: SimpleCrudProps) {
  const [items, setItems] = useState<CrudItem[]>([])
  const [loading, setLoading] = useState(true)
  const [editId, setEditId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<Record<string, string>>({ name: '', ...Object.fromEntries(extraFields.map((f) => [f.key, ''])) })
  const [saving, setSaving] = useState(false)
  const { toasts, addToast, removeToast } = useToast()

  const fetch_ = useCallback(async () => {
    setLoading(true)
    const res = await fetch(`/api/${apiPath}`)
    const data = await res.json()
    setItems(data)
    setLoading(false)
  }, [apiPath])

  useEffect(() => { fetch_() }, [fetch_])

  const resetForm = () => {
    setForm({ name: '', ...Object.fromEntries(extraFields.map((f) => [f.key, ''])) })
    setEditId(null)
    setShowForm(false)
  }

  const handleEdit = (item: CrudItem) => {
    setForm({ name: item.name, ...Object.fromEntries(extraFields.map((f) => [f.key, item[f.key] || ''])) })
    setEditId(item.id)
    setShowForm(true)
  }

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      addToast('Nome é obrigatório', 'error')
      return
    }
    setSaving(true)
    const url = editId ? `/api/${apiPath}/${editId}` : `/api/${apiPath}`
    const method = editId ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    if (res.ok) {
      addToast(editId ? 'Atualizado com sucesso!' : 'Criado com sucesso!')
      resetForm()
      fetch_()
    } else {
      const data = await res.json()
      addToast(data.error || 'Erro ao salvar', 'error')
    }
    setSaving(false)
  }

  const handleToggle = async (item: CrudItem) => {
    const res = await fetch(`/api/${apiPath}/${item.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: !item.active }),
    })
    if (res.ok) {
      addToast(`${item.name} ${item.active ? 'desativado' : 'ativado'}`)
      fetch_()
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    const res = await fetch(`/api/${apiPath}/${deleteId}`, { method: 'DELETE' })
    if (res.ok) {
      addToast('Excluído com sucesso!')
      fetch_()
    } else {
      const data = await res.json()
      addToast(data.error || 'Erro ao excluir', 'error')
    }
    setDeleting(false)
    setDeleteId(null)
  }

  return (
    <div className="space-y-4">
      {/* Form */}
      {showForm && (
        <Card>
          <CardContent className="pt-4 pb-4">
            <p className="text-sm font-medium text-slate-700 mb-3">{editId ? 'Editar' : 'Novo'} {title}</p>
            <div className="flex flex-wrap gap-3 items-end">
              <div className="flex-1 min-w-[200px]">
                <Input
                  placeholder="Nome *"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                />
              </div>
              {extraFields.map((f) => (
                <div key={f.key} className="flex-1 min-w-[160px]">
                  <Input
                    type={f.type || 'text'}
                    placeholder={f.placeholder || f.label}
                    value={form[f.key]}
                    onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))}
                  />
                </div>
              ))}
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

      {/* Table */}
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
            <div className="flex items-center justify-center h-24 text-slate-400 text-sm">Nenhum registro encontrado</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-xs font-medium text-slate-500 uppercase tracking-wide">
                  <th className="px-4 py-3 text-left">Nome</th>
                  {extraFields.map((f) => (
                    <th key={f.key} className="px-4 py-3 text-left">{f.label}</th>
                  ))}
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-center">Ações</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-slate-800 font-medium">{item.name}</td>
                    {extraFields.map((f) => (
                      <td key={f.key} className="px-4 py-3 text-slate-600">{item[f.key] || '-'}</td>
                    ))}
                    <td className="px-4 py-3">
                      <Badge className={item.active ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-600'}>
                        {item.active ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => handleToggle(item)}
                          className="p-1.5 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"
                          title={item.active ? 'Desativar' : 'Ativar'}
                        >
                          {item.active ? <ToggleRight className="h-4 w-4 text-green-600" /> : <ToggleLeft className="h-4 w-4" />}
                        </button>
                        <button
                          onClick={() => handleEdit(item)}
                          className="p-1.5 rounded hover:bg-blue-50 text-slate-500 hover:text-blue-600 transition-colors"
                          title="Editar"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteId(item.id)}
                          className="p-1.5 rounded hover:bg-red-50 text-slate-500 hover:text-red-600 transition-colors"
                          title="Excluir"
                        >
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

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title={`Excluir ${title}?`}
        description="Esta ação não pode ser desfeita."
        onConfirm={handleDelete}
        loading={deleting}
      />

      <Toaster toasts={toasts} onRemove={removeToast} />
    </div>
  )
}
