import { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { UserPlus, Save, X } from 'lucide-react'

const ClientForm = ({ onSubmit, onCancel, editingClient = null }) => {
  const [formData, setFormData] = useState({
    nomeProprietario: editingClient?.nomeProprietario || '',
    nomeEmpresa: editingClient?.nomeEmpresa || '',
    local: editingClient?.local || '',
    saldoInicial: editingClient?.saldoInicial || '',
    investimentoDiarioAquisicao: editingClient?.investimentoDiarioAquisicao || '',
    investimentoDiarioMensagens: editingClient?.investimentoDiarioMensagens || '',
    duracaoDias: editingClient?.duracaoDias || '',
    observacoes: editingClient?.observacoes || ''
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    // Validação básica
    if (!formData.nomeProprietario || !formData.nomeEmpresa || !formData.saldoInicial) {
      alert('Por favor, preencha os campos obrigatórios: Nome do Proprietário, Nome da Empresa e Saldo Inicial.')
      return
    }

    // Converter valores numéricos
    const clientData = {
      ...formData,
      id: editingClient?.id || Date.now().toString(),
      saldoInicial: parseFloat(formData.saldoInicial) || 0,
      investimentoDiarioAquisicao: parseFloat(formData.investimentoDiarioAquisicao) || 0,
      investimentoDiarioMensagens: parseFloat(formData.investimentoDiarioMensagens) || 0,
      duracaoDias: parseInt(formData.duracaoDias) || 0,
      dataCadastro: editingClient?.dataCadastro || new Date().toISOString().split('T')[0]
    }

    onSubmit(clientData)
    
    // Limpar formulário se não estiver editando
    if (!editingClient) {
      setFormData({
        nomeProprietario: '',
        nomeEmpresa: '',
        local: '',
        saldoInicial: '',
        investimentoDiarioAquisicao: '',
        investimentoDiarioMensagens: '',
        duracaoDias: '',
        observacoes: ''
      })
    }
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <UserPlus className="h-5 w-5" />
          <span>{editingClient ? 'Editar Cliente' : 'Cadastrar Novo Cliente'}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="nomeProprietario">Nome do Proprietário *</Label>
              <Input
                id="nomeProprietario"
                name="nomeProprietario"
                value={formData.nomeProprietario}
                onChange={handleChange}
                placeholder="Ex: João Silva"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="nomeEmpresa">Nome da Empresa *</Label>
              <Input
                id="nomeEmpresa"
                name="nomeEmpresa"
                value={formData.nomeEmpresa}
                onChange={handleChange}
                placeholder="Ex: Empresa ABC Ltda"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="local">Local</Label>
              <Input
                id="local"
                name="local"
                value={formData.local}
                onChange={handleChange}
                placeholder="Ex: São Paulo - SP"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="saldoInicial">Saldo Inicial (R$) *</Label>
              <Input
                id="saldoInicial"
                name="saldoInicial"
                type="number"
                step="0.01"
                value={formData.saldoInicial}
                onChange={handleChange}
                placeholder="Ex: 5000.00"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="investimentoDiarioAquisicao">Investimento Diário - Aquisição (R$)</Label>
              <Input
                id="investimentoDiarioAquisicao"
                name="investimentoDiarioAquisicao"
                type="number"
                step="0.01"
                value={formData.investimentoDiarioAquisicao}
                onChange={handleChange}
                placeholder="Ex: 100.00"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="investimentoDiarioMensagens">Investimento Diário - Mensagens (R$)</Label>
              <Input
                id="investimentoDiarioMensagens"
                name="investimentoDiarioMensagens"
                type="number"
                step="0.01"
                value={formData.investimentoDiarioMensagens}
                onChange={handleChange}
                placeholder="Ex: 50.00"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="duracaoDias">Duração (Dias)</Label>
              <Input
                id="duracaoDias"
                name="duracaoDias"
                type="number"
                value={formData.duracaoDias}
                onChange={handleChange}
                placeholder="Ex: 30"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="observacoes">Observações</Label>
            <Textarea
              id="observacoes"
              name="observacoes"
              value={formData.observacoes}
              onChange={handleChange}
              placeholder="Informações adicionais sobre o cliente..."
              rows={3}
            />
          </div>
          
          <div className="flex space-x-4">
            <Button type="submit" className="flex items-center space-x-2">
              <Save className="h-4 w-4" />
              <span>{editingClient ? 'Atualizar' : 'Cadastrar'}</span>
            </Button>
            
            {editingClient && (
              <Button type="button" variant="outline" onClick={onCancel} className="flex items-center space-x-2">
                <X className="h-4 w-4" />
                <span>Cancelar</span>
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

export default ClientForm

