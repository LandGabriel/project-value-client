import { useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import { TrendingUp, DollarSign, Users, AlertTriangle } from 'lucide-react'

const ClientCharts = ({ clients }) => {
  // Calcular dados para os gráficos
  const chartData = useMemo(() => {
    if (!clients || clients.length === 0) return null

    // Calcular valores derivados para cada cliente
    const clientsWithCalculations = clients.map(client => {
      const investimentoDiarioTotal = (client.investimentoDiarioAquisicao || 0) + (client.investimentoDiarioMensagens || 0)
      const dataCadastro = new Date(client.dataCadastro)
      const hoje = new Date()
      const diasPassados = Math.floor((hoje - dataCadastro) / (1000 * 60 * 60 * 24))
      const gastoTotal = investimentoDiarioTotal * diasPassados
      const saldoRestante = (client.saldoInicial || 0) - gastoTotal

      return {
        ...client,
        investimentoDiarioTotal,
        diasPassados,
        gastoTotal,
        saldoRestante
      }
    })

    // Dados para gráfico de barras - Saldo por cliente
    const saldoData = clientsWithCalculations.map(client => ({
      nome: client.nomeProprietario.split(' ')[0], // Apenas primeiro nome
      saldoInicial: client.saldoInicial,
      saldoRestante: client.saldoRestante,
      gastoTotal: client.gastoTotal
    }))

    // Dados para gráfico de pizza - Status dos saldos
    const statusCounts = clientsWithCalculations.reduce((acc, client) => {
      let status
      if (client.saldoRestante <= 0) {
        status = 'Esgotado'
      } else if (client.saldoRestante <= 500) {
        status = 'Baixo'
      } else {
        status = 'OK'
      }
      
      acc[status] = (acc[status] || 0) + 1
      return acc
    }, {})

    const statusData = Object.entries(statusCounts).map(([status, count]) => ({
      name: `Saldo ${status}`,
      value: count,
      percentage: ((count / clients.length) * 100).toFixed(1)
    }))

    // Dados para gráfico de linha - Investimento diário
    const investimentoData = clientsWithCalculations.map(client => ({
      nome: client.nomeProprietario.split(' ')[0],
      aquisicao: client.investimentoDiarioAquisicao,
      mensagens: client.investimentoDiarioMensagens,
      total: client.investimentoDiarioTotal
    }))

    // Estatísticas gerais
    const totalSaldoInicial = clientsWithCalculations.reduce((sum, client) => sum + client.saldoInicial, 0)
    const totalSaldoRestante = clientsWithCalculations.reduce((sum, client) => sum + client.saldoRestante, 0)
    const totalGastoTotal = clientsWithCalculations.reduce((sum, client) => sum + client.gastoTotal, 0)
    const mediaInvestimentoDiario = clientsWithCalculations.reduce((sum, client) => sum + client.investimentoDiarioTotal, 0) / clients.length

    return {
      saldoData,
      statusData,
      investimentoData,
      stats: {
        totalSaldoInicial,
        totalSaldoRestante,
        totalGastoTotal,
        mediaInvestimentoDiario,
        totalClientes: clients.length
      }
    }
  }, [clients])

  if (!chartData) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <TrendingUp className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Nenhum dado para exibir</h3>
          <p className="text-muted-foreground text-center">
            Cadastre alguns clientes para visualizar os gráficos e estatísticas.
          </p>
        </CardContent>
      </Card>
    )
  }

  const { saldoData, statusData, investimentoData, stats } = chartData

  // Cores para os gráficos
  const COLORS = {
    'Saldo OK': '#10b981',
    'Saldo Baixo': '#f59e0b', 
    'Saldo Esgotado': '#ef4444'
  }

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value || 0)
  }

  return (
    <div className="space-y-6">
      {/* Cards de estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Users className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total de Clientes</p>
                <p className="text-2xl font-bold">{stats.totalClientes}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Saldo Total Restante</p>
                <p className="text-2xl font-bold">{formatCurrency(stats.totalSaldoRestante)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-8 w-8 text-orange-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Investido</p>
                <p className="text-2xl font-bold">{formatCurrency(stats.totalGastoTotal)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-8 w-8 text-purple-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Média Investimento/Dia</p>
                <p className="text-2xl font-bold">{formatCurrency(stats.mediaInvestimentoDiario)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de barras - Saldos por cliente */}
        <Card>
          <CardHeader>
            <CardTitle>Saldos por Cliente</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={saldoData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="nome" />
                <YAxis tickFormatter={(value) => `R$ ${(value / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Bar dataKey="saldoInicial" fill="#3b82f6" name="Saldo Inicial" />
                <Bar dataKey="saldoRestante" fill="#10b981" name="Saldo Restante" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Gráfico de pizza - Status dos saldos */}
        <Card>
          <CardHeader>
            <CardTitle>Status dos Saldos</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percentage }) => `${name}: ${percentage}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Gráfico de linha - Investimento diário */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Investimento Diário por Cliente</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={investimentoData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="nome" />
                <YAxis tickFormatter={(value) => `R$ ${value}`} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Line type="monotone" dataKey="aquisicao" stroke="#3b82f6" name="Aquisição" strokeWidth={2} />
                <Line type="monotone" dataKey="mensagens" stroke="#f59e0b" name="Mensagens" strokeWidth={2} />
                <Line type="monotone" dataKey="total" stroke="#10b981" name="Total" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default ClientCharts
