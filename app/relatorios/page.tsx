'use client'

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PRIORITY_LABELS, STATUS_LABELS, PRIORITY_COLORS, STATUS_COLORS, formatDate } from '@/lib/utils'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { Download, RefreshCw } from 'lucide-react'

const REPORT_TYPES = [
  { value: 'monthly', label: 'Chamados por Mês' },
  { value: 'sector', label: 'Chamados por Setor' },
  { value: 'category', label: 'Chamados por Categoria' },
  { value: 'technician', label: 'Chamados por Técnico' },
  { value: 'priority', label: 'Chamados por Prioridade' },
  { value: 'tickets', label: 'Listagem Completa' },
]

const PRIORITY_LABELS_FULL: Record<string, string> = { BAIXA: 'Baixa', MEDIA: 'Média', ALTA: 'Alta', CRITICA: 'Crítica' }

export default function RelatoriosPage() {
  const [reportType, setReportType] = useState('monthly')
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const fetchReport = useCallback(async () => {
    setLoading(true)
    const res = await fetch(`/api/relatorios?type=${reportType}`)
    setData(await res.json())
    setLoading(false)
  }, [reportType])

  useEffect(() => { fetchReport() }, [fetchReport])

  const exportCSV = () => {
    if (data.length === 0) return
    const keys = Object.keys(data[0])
    const csv = [
      keys.join(','),
      ...data.map((row) => keys.map((k) => {
        const v = row[k]
        return typeof v === 'string' && v.includes(',') ? `"${v}"` : String(v ?? '')
      }).join(',')),
    ].join('\n')

    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `relatorio-${reportType}-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportExcel = async () => {
    if (data.length === 0) return
    const XLSX = await import('xlsx')
    const ws = XLSX.utils.json_to_sheet(data)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Relatório')
    XLSX.writeFile(wb, `relatorio-${reportType}-${new Date().toISOString().split('T')[0]}.xlsx`)
  }

  const isTicketsList = reportType === 'tickets'
  const isSummary = !isTicketsList

  const chartData = isSummary ? data.map((d: any) => ({
    ...d,
    name: reportType === 'monthly' ? d.month : (PRIORITY_LABELS_FULL[d.name] || d.name),
  })) : []

  return (
    <div className="space-y-4">
      {/* Controls */}
      <Card>
        <CardContent className="pt-4 pb-4">
          <div className="flex flex-wrap gap-3 items-center">
            <Select value={reportType} onChange={(e) => setReportType(e.target.value)} className="w-64">
              {REPORT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </Select>
            <Button variant="outline" size="sm" onClick={fetchReport} disabled={loading}>
              <RefreshCw className="h-3.5 w-3.5" /> Atualizar
            </Button>
            <div className="ml-auto flex gap-2">
              <Button variant="outline" size="sm" onClick={exportCSV}>
                <Download className="h-3.5 w-3.5" /> CSV
              </Button>
              <Button variant="outline" size="sm" onClick={exportExcel}>
                <Download className="h-3.5 w-3.5" /> Excel
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center h-48 text-slate-400 text-sm">Carregando...</div>
      ) : (
        <>
          {/* Chart (summary reports) */}
          {isSummary && chartData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>{REPORT_TYPES.find((t) => t.value === reportType)?.label}</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="tickets" fill="#3b82f6" radius={[3, 3, 0, 0]} name="Chamados" />
                    <Bar dataKey="hours" fill="#10b981" radius={[3, 3, 0, 0]} name="Horas" />
                    {reportType === 'monthly' && (
                      <Bar dataKey="limit" fill="#ef4444" radius={[3, 3, 0, 0]} name="Limite" opacity={0.5} />
                    )}
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {/* Table */}
          <Card>
            <CardContent className="p-0">
              <div className="flex items-center px-4 py-3 border-b border-slate-100">
                <p className="text-sm text-slate-500">{data.length} registro(s)</p>
              </div>
              <div className="overflow-x-auto">
                {isSummary ? (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50 text-xs font-medium text-slate-500 uppercase tracking-wide">
                        <th className="px-4 py-3 text-left">
                          {reportType === 'monthly' ? 'Mês' : 'Nome'}
                        </th>
                        <th className="px-4 py-3 text-right">Chamados</th>
                        <th className="px-4 py-3 text-right">Horas Usadas</th>
                        {reportType === 'monthly' && <th className="px-4 py-3 text-right">Limite</th>}
                        {reportType === 'monthly' && <th className="px-4 py-3 text-right">Saldo</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {data.map((row: any, i: number) => (
                        <tr key={i} className="border-b border-slate-50 hover:bg-slate-50">
                          <td className="px-4 py-3 font-medium text-slate-800">
                            {reportType === 'priority' ? (PRIORITY_LABELS_FULL[row.name] || row.name) : (row.month || row.name)}
                          </td>
                          <td className="px-4 py-3 text-right text-slate-700">{row.tickets}</td>
                          <td className="px-4 py-3 text-right text-slate-700">{parseFloat(row.hours || 0).toFixed(1)}h</td>
                          {reportType === 'monthly' && <td className="px-4 py-3 text-right text-slate-700">{row.limit}h</td>}
                          {reportType === 'monthly' && (
                            <td className="px-4 py-3 text-right">
                              <span className={row.hours > row.limit ? 'text-red-600 font-medium' : 'text-green-600'}>
                                {(row.limit - row.hours).toFixed(1)}h
                              </span>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50 text-xs font-medium text-slate-500 uppercase tracking-wide">
                        <th className="px-4 py-3 text-left">Nº</th>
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
                      </tr>
                    </thead>
                    <tbody>
                      {data.map((t: any) => (
                        <tr key={t.id} className="border-b border-slate-50 hover:bg-slate-50">
                          <td className="px-4 py-3 font-mono text-blue-600 font-medium">{t.mootTicketNumber}</td>
                          <td className="px-4 py-3 text-slate-600">{t.referenceMonth}</td>
                          <td className="px-4 py-3 whitespace-nowrap text-slate-600">{formatDate(t.openedAt)}</td>
                          <td className="px-4 py-3 text-slate-800 max-w-[100px] truncate">{t.internalRequester}</td>
                          <td className="px-4 py-3 text-slate-600">{t.sectorName}</td>
                          <td className="px-4 py-3 text-slate-600">{t.technicianName}</td>
                          <td className="px-4 py-3 text-slate-600">{t.categoryName}</td>
                          <td className="px-4 py-3">
                            <Badge className={PRIORITY_COLORS[t.priority]}>{PRIORITY_LABELS[t.priority]}</Badge>
                          </td>
                          <td className="px-4 py-3 text-right text-slate-600">{t.estimatedHours}h</td>
                          <td className="px-4 py-3 text-right font-medium text-slate-800">{t.usedHours}h</td>
                          <td className="px-4 py-3 text-right">
                            <span className={t.hourDiff > 0 ? 'text-red-600' : t.hourDiff < 0 ? 'text-green-600' : 'text-slate-500'}>
                              {t.hourDiff > 0 ? '+' : ''}{t.hourDiff?.toFixed(1)}h
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <Badge className={STATUS_COLORS[t.status]}>{STATUS_LABELS[t.status]}</Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
