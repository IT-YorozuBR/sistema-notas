'use client'

import { useEffect, useState } from 'react'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  AlertTriangle, CheckCircle2, Clock, TrendingUp,
  TicketCheck, Timer, Zap, AlertCircle,
} from 'lucide-react'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#84cc16']

const PRIORITY_COLORS: Record<string, string> = {
  BAIXA: '#3b82f6', MEDIA: '#f59e0b', ALTA: '#f97316', CRITICA: '#ef4444',
}
const PRIORITY_LABELS: Record<string, string> = {
  BAIXA: 'Baixa', MEDIA: 'Média', ALTA: 'Alta', CRITICA: 'Crítica',
}

interface DashboardData {
  stats: {
    totalMonth: number
    open: number
    inProgress: number
    done: number
    critical: number
    usedHoursMonth: number
    balance: number
    exceeded: number
    hourLimit: number
    avgCloseDays: number
    usagePercent: number
  }
  charts: {
    monthlyTrend: { month: string; tickets: number; hours: number; estimated: number; limit: number }[]
    bySector: { name: string; value: number }[]
    byCategory: { name: string; value: number }[]
    byTechnician: { name: string; value: number }[]
    byPriority: { name: string; value: number }[]
  }
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard')
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-500 text-sm">Carregando dashboard...</div>
      </div>
    )
  }

  if (!data) return null

  const { stats, charts } = data
  const isNearLimit = stats.usagePercent >= 80

  return (
    <div className="space-y-6">
      {/* Alert */}
      {isNearLimit && (
        <div className="flex items-center gap-3 p-4 bg-orange-50 border border-orange-200 rounded-lg text-orange-800 text-sm">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span>
            <strong>Atenção:</strong> {stats.usagePercent}% do limite mensal de horas já foi consumido ({stats.usedHoursMonth}h de {stats.hourLimit}h).
          </span>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<TicketCheck className="h-5 w-5 text-blue-600" />}
          label="Total no Mês"
          value={stats.totalMonth}
          bg="bg-blue-50"
        />
        <StatCard
          icon={<AlertCircle className="h-5 w-5 text-yellow-600" />}
          label="Em Aberto"
          value={stats.open}
          bg="bg-yellow-50"
        />
        <StatCard
          icon={<TrendingUp className="h-5 w-5 text-purple-600" />}
          label="Em Andamento"
          value={stats.inProgress}
          bg="bg-purple-50"
        />
        <StatCard
          icon={<CheckCircle2 className="h-5 w-5 text-green-600" />}
          label="Concluídos"
          value={stats.done}
          bg="bg-green-50"
        />
        <StatCard
          icon={<Timer className="h-5 w-5 text-blue-600" />}
          label="Horas Usadas"
          value={`${stats.usedHoursMonth}h`}
          bg="bg-blue-50"
          sub={`Limite: ${stats.hourLimit}h`}
        />
        <StatCard
          icon={<Clock className="h-5 w-5 text-green-600" />}
          label="Saldo de Horas"
          value={`${stats.balance}h`}
          bg={stats.balance < 0 ? 'bg-red-50' : 'bg-green-50'}
          sub={stats.exceeded > 0 ? `Excedido: ${stats.exceeded}h` : 'No limite'}
        />
        <StatCard
          icon={<Zap className="h-5 w-5 text-red-600" />}
          label="Críticos"
          value={stats.critical}
          bg="bg-red-50"
        />
        <StatCard
          icon={<Clock className="h-5 w-5 text-slate-600" />}
          label="Tempo Médio"
          value={`${stats.avgCloseDays} dias`}
          bg="bg-slate-50"
          sub="Para concluir"
        />
      </div>

      {/* Hour Consumption Bar */}
      <Card>
        <CardHeader>
          <CardTitle>Consumo Mensal de Horas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-slate-600">
              <span>{stats.usedHoursMonth}h utilizadas</span>
              <span>{stats.hourLimit}h limite</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden">
              <div
                className={`h-4 rounded-full transition-all ${
                  stats.usagePercent >= 100 ? 'bg-red-500' : stats.usagePercent >= 80 ? 'bg-orange-500' : 'bg-blue-500'
                }`}
                style={{ width: `${Math.min(100, stats.usagePercent)}%` }}
              />
            </div>
            <p className="text-sm text-slate-500">{stats.usagePercent}% do limite consumido</p>
          </div>
        </CardContent>
      </Card>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Chamados por Mês</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={charts.monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="tickets" fill="#3b82f6" radius={[3, 3, 0, 0]} name="Chamados" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Horas Usadas por Mês</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={charts.monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="hours" stroke="#3b82f6" name="Horas usadas" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="estimated" stroke="#10b981" name="Horas estimadas" strokeWidth={2} strokeDasharray="4 3" dot={{ r: 3 }} />
                <Line type="monotone" dataKey="limit" stroke="#ef4444" name="Limite" strokeWidth={2} strokeDasharray="5 5" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Por Setor</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={charts.bySector} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={false} labelLine={false} fontSize={10}>
                  {charts.bySector.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Por Prioridade</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={charts.byPriority} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={60} tick={{ fontSize: 10 }} tickFormatter={(v) => PRIORITY_LABELS[v] || v} />
                <Tooltip formatter={(v, n, p) => [v, PRIORITY_LABELS[p.payload.name] || p.payload.name]} />
                <Bar dataKey="value" radius={[0, 3, 3, 0]} name="Chamados">
                  {charts.byPriority.map((entry, i) => (
                    <Cell key={i} fill={PRIORITY_COLORS[entry.name] || COLORS[i]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Por Técnico</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 pt-2">
              {charts.byTechnician.slice(0, 8).map((item, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-slate-700 truncate max-w-[60%]">{item.name}</span>
                  <div className="flex items-center gap-2">
                    <div
                      className="h-1.5 rounded-full bg-blue-500"
                      style={{ width: `${Math.max(20, (item.value / Math.max(...charts.byTechnician.map((t) => t.value))) * 80)}px` }}
                    />
                    <span className="text-slate-500 text-xs w-4 text-right">{item.value}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* By Category */}
      <Card>
        <CardHeader>
          <CardTitle>Chamados por Categoria</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={charts.byCategory}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="value" fill="#8b5cf6" radius={[3, 3, 0, 0]} name="Chamados" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({
  icon, label, value, bg, sub,
}: {
  icon: React.ReactNode
  label: string
  value: string | number
  bg: string
  sub?: string
}) {
  return (
    <Card>
      <CardContent className="pt-5 pb-4 px-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium">{label}</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">{value}</p>
            {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
          </div>
          <div className={`p-2 rounded-lg ${bg}`}>{icon}</div>
        </div>
      </CardContent>
    </Card>
  )
}
