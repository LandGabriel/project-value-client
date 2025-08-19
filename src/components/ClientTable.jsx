import { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Edit, Trash2, Users, AlertTriangle, CheckCircle, ChevronLeft, ChevronRight, Search, Filter } from 'lucide-react'

const ClientTable = ({ clients, onEdit, onDelete }) => {
  const [sortField, setSortField] = useState('nomeProprietario')
  const [sortDirection, setSortDirection] = useState('asc')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')

  // Função para calcular valores derivados
  const calculateClientData = (client) => {
    const investimentoDiarioTotal = (client.investimentoDiarioAquisicao || 0) + (client.investimentoDiarioMensagens || 0)
    
    // Calcular dias passados desde o cadastro
    const dataCadastro = new Date(client.dataCadastro)
    const hoje = new Date()
    const diasPassados = Math.floor((hoje - dataCadastro) / (1000 * 60 * 60 * 24))
    
    // Calcular saldo restante
    const gastoTotal = investimentoDiarioTotal * diasPassados
    const saldoRestante = (client.saldoInicial || 0) - gastoTotal
    
    // Calcular investimento mensal (considerando 30 dias)
    const investimentoMensal = investimentoDiarioTotal * 30
    
    return {
      ...client,
      investimentoDiarioTotal,
      diasPassados,
      saldoRestante,
      investimentoMensal,
      gastoTotal
    }
  }

  const getSaldoStatus = (saldoRestante) => {
    if (saldoRestante <= 0) {
      return { status: 'critical', label: 'Saldo Esgotado', color: 'destructive' }
    } else if (saldoRestante <= 500) {
      return { status: 'warning', label: 'Saldo Baixo', color: 'secondary' }
    } else {
      return { status: 'good', label: 'Saldo OK', color: 'default' }
    }
  }

  // Filtrar clientes por busca e status
  const filteredClients = clients.filter(client => {
    const clientData = calculateClientData(client)
    const saldoStatus = getSaldoStatus(clientData.saldoRestante)
    
    // Filtro de busca
    const matchesSearch = searchTerm === '' || 
      client.nomeProprietario.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.nomeEmpresa.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (client.local && client.local.toLowerCase().includes(searchTerm.toLowerCase()))
    
    // Filtro de status
    const matchesStatus = statusFilter === 'all' || saldoStatus.status === statusFilter
    
    return matchesSearch && matchesStatus
  })

  // Ordenar clientes filtrados
  const sortedClients = [...filteredClients].sort((a, b) => {
    const aData = calculateClientData(a)
    const bData = calculateClientData(b)
    
    let aValue = aData[sortField]
    let bValue = bData[sortField]
    
    if (typeof aValue === 'string') {
      aValue = aValue.toLowerCase()
      bValue = bValue.toLowerCase()
    }
    
    if (sortDirection === 'asc') {
      return aValue > bValue ? 1 : -1
    } else {
      return aValue < bValue ? 1 : -1
    }
  })

  // Calcular paginação
  const totalPages = Math.ceil(sortedClients.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedClients = sortedClients.slice(startIndex, endIndex)

  // Resetar página quando filtros mudam
  const handleFilterChange = (newFilter) => {
    setStatusFilter(newFilter)
    setCurrentPage(1)
  }

  const handleSearchChange = (newSearch) => {
    setSearchTerm(newSearch)
    setCurrentPage(1)
  }

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value || 0)
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  if (clients.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Users className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Nenhum cliente cadastrado</h3>
          <p className="text-muted-foreground text-center">
            Comece cadastrando seu primeiro cliente usando o formulário acima.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Users className="h-5 w-5" />
          <span>Lista de Clientes ({sortedClients.length})</span>
        </CardTitle>
        
        {/* Filtros e busca */}
        <div className="flex flex-col sm:flex-row gap-4 mt-4">
          <div className="flex-1">
            <Label htmlFor="search">Buscar clientes</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="search"
                placeholder="Nome, empresa ou local..."
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          
          <div className="sm:w-48">
            <Label htmlFor="status-filter">Filtrar por status</Label>
            <Select value={statusFilter} onValueChange={handleFilterChange}>
              <SelectTrigger>
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Status do saldo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os status</SelectItem>
                <SelectItem value="good">Saldo OK</SelectItem>
                <SelectItem value="warning">Saldo Baixo</SelectItem>
                <SelectItem value="critical">Saldo Esgotado</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="sm:w-32">
            <Label htmlFor="items-per-page">Itens por página</Label>
            <Select value={itemsPerPage.toString()} onValueChange={(value) => {
              setItemsPerPage(parseInt(value))
              setCurrentPage(1)
            }}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b">
                <th 
                  className="text-left p-3 cursor-pointer hover:bg-muted/50"
                  onClick={() => handleSort('nomeProprietario')}
                >
                  Cliente {sortField === 'nomeProprietario' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="text-left p-3 cursor-pointer hover:bg-muted/50"
                  onClick={() => handleSort('dataCadastro')}
                >
                  Data {sortField === 'dataCadastro' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="text-left p-3 cursor-pointer hover:bg-muted/50"
                  onClick={() => handleSort('saldoInicial')}
                >
                  Saldo Inicial {sortField === 'saldoInicial' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="text-left p-3 cursor-pointer hover:bg-muted/50"
                  onClick={() => handleSort('investimentoDiarioTotal')}
                >
                  Investimento Diário {sortField === 'investimentoDiarioTotal' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="text-left p-3 cursor-pointer hover:bg-muted/50"
                  onClick={() => handleSort('saldoRestante')}
                >
                  Saldo Restante {sortField === 'saldoRestante' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="text-left p-3 cursor-pointer hover:bg-muted/50"
                  onClick={() => handleSort('duracaoDias')}
                >
                  Duração {sortField === 'duracaoDias' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th className="text-left p-3">Status</th>
                <th className="text-left p-3">Ações</th>
              </tr>
            </thead>
            <tbody>
              {paginatedClients.map((client) => {
                const clientData = calculateClientData(client)
                const saldoStatus = getSaldoStatus(clientData.saldoRestante)
                
                return (
                  <tr key={client.id} className="border-b hover:bg-muted/30">
                    <td className="p-3">
                      <div>
                        <div className="font-medium">{client.nomeProprietario}</div>
                        <div className="text-sm text-muted-foreground">{client.nomeEmpresa}</div>
                        {client.local && (
                          <div className="text-xs text-muted-foreground">{client.local}</div>
                        )}
                      </div>
                    </td>
                    <td className="p-3 text-sm">
                      {formatDate(client.dataCadastro)}
                    </td>
                    <td className="p-3 font-medium">
                      {formatCurrency(client.saldoInicial)}
                    </td>
                    <td className="p-3">
                      <div className="text-sm">
                        <div>{formatCurrency(clientData.investimentoDiarioTotal)}</div>
                        <div className="text-xs text-muted-foreground">
                          Aquisição: {formatCurrency(client.investimentoDiarioAquisicao)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Mensagens: {formatCurrency(client.investimentoDiarioMensagens)}
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="font-medium">
                        {formatCurrency(clientData.saldoRestante)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Gasto: {formatCurrency(clientData.gastoTotal)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {clientData.diasPassados} dias
                      </div>
                    </td>
                    <td className="p-3 text-sm">
                      {client.duracaoDias} dias
                    </td>
                    <td className="p-3">
                      <Badge variant={saldoStatus.color} className="flex items-center space-x-1">
                        {saldoStatus.status === 'critical' && <AlertTriangle className="h-3 w-3" />}
                        {saldoStatus.status === 'warning' && <AlertTriangle className="h-3 w-3" />}
                        {saldoStatus.status === 'good' && <CheckCircle className="h-3 w-3" />}
                        <span>{saldoStatus.label}</span>
                      </Badge>
                    </td>
                    <td className="p-3">
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onEdit(client)}
                          className="flex items-center space-x-1"
                        >
                          <Edit className="h-3 w-3" />
                          <span>Editar</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => onDelete(client.id)}
                          className="flex items-center space-x-1"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Excluir</span>
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        
        {/* Paginação */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-6">
            <div className="text-sm text-muted-foreground">
              Mostrando {startIndex + 1} a {Math.min(endIndex, sortedClients.length)} de {sortedClients.length} clientes
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
                Anterior
              </Button>
              
              <div className="flex items-center space-x-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(page => {
                    // Mostrar apenas algumas páginas ao redor da atual
                    return page === 1 || page === totalPages || 
                           (page >= currentPage - 1 && page <= currentPage + 1)
                  })
                  .map((page, index, array) => {
                    // Adicionar "..." se houver gap
                    const showEllipsis = index > 0 && array[index - 1] < page - 1
                    
                    return (
                      <div key={page} className="flex items-center">
                        {showEllipsis && <span className="px-2 text-muted-foreground">...</span>}
                        <Button
                          variant={currentPage === page ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCurrentPage(page)}
                          className="w-8 h-8 p-0"
                        >
                          {page}
                        </Button>
                      </div>
                    )
                  })}
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                Próxima
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default ClientTable

