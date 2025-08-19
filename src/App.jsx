import { useState } from 'react'
import { Toaster, toast } from 'sonner'
import { ThemeProvider } from './contexts/ThemeContext'
import Header from './components/Header'
import ClientForm from './components/ClientForm'
import ClientTable from './components/ClientTable'
import ClientCharts from './components/ClientCharts'
import ImportExportButtons from './components/ImportExportButtons'
import useLocalStorage from './hooks/useLocalStorage'
import { exportToExcel, exportToXML, importFromExcel, validateExcelFile } from './utils/excelUtils'
import './App.css'

function App() {
  const [clients, setClients] = useLocalStorage('controle-saldos-clients', [])
  const [editingClient, setEditingClient] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const handleAddClient = (clientData) => {
    if (editingClient) {
      // Atualizar cliente existente
      setClients(prev => prev.map(client => 
        client.id === editingClient.id ? clientData : client
      ))
      setEditingClient(null)
      toast.success('Cliente atualizado com sucesso!')
    } else {
      // Adicionar novo cliente
      setClients(prev => [...prev, clientData])
      toast.success('Cliente cadastrado com sucesso!')
    }
    setShowForm(false)
  }

  const handleEditClient = (client) => {
    setEditingClient(client)
    setShowForm(true)
  }

  const handleDeleteClient = (clientId) => {
    if (window.confirm('Tem certeza que deseja excluir este cliente?')) {
      setClients(prev => prev.filter(client => client.id !== clientId))
      toast.success('Cliente excluído com sucesso!')
    }
  }

  const handleCancelEdit = () => {
    setEditingClient(null)
    setShowForm(false)
    toast.info('Edição cancelada')
  }

  const handleImport = async (file) => {
    try {
      // Validar arquivo
      const validation = validateExcelFile(file)
      if (!validation.valid) {
        toast.error(validation.message)
        return
      }

      // Mostrar toast de carregamento
      const loadingToast = toast.loading('Importando dados do Excel...')

      // Importar dados
      const result = await importFromExcel(file)
      
      // Remover toast de carregamento
      toast.dismiss(loadingToast)
      
      if (result.success) {
        // Adicionar clientes importados aos existentes
        setClients(prev => [...prev, ...result.data])
        toast.success(result.message)
      } else {
        toast.error('Erro na importação: ' + result.message)
      }
    } catch (error) {
      console.error('Erro na importação:', error)
      toast.error('Erro na importação: ' + error.message)
    }
  }

  const handleExport = () => {
    try {
      if (clients.length === 0) {
        toast.warning('Não há clientes para exportar.')
        return
      }

      // Mostrar toast de carregamento
      const loadingToast = toast.loading('Gerando arquivo Excel...')

      const result = exportToExcel(clients)
      
      // Remover toast de carregamento
      toast.dismiss(loadingToast)
      
      if (result.success) {
        toast.success(result.message)
      } else {
        toast.error('Erro na exportação: ' + result.message)
      }
    } catch (error) {
      console.error('Erro na exportação:', error)
      toast.error('Erro na exportação: ' + error.message)
    }
  }

  const handleExportXML = () => {
    try {
      if (clients.length === 0) {
        toast.warning('Não há clientes para exportar.')
        return
      }

      // Mostrar toast de carregamento
      const loadingToast = toast.loading('Gerando arquivo XML...')

      const result = exportToXML(clients)
      
      // Remover toast de carregamento
      toast.dismiss(loadingToast)
      
      if (result.success) {
        toast.success(result.message)
      } else {
        toast.error('Erro na exportação XML: ' + result.message)
      }
    } catch (error) {
      console.error('Erro na exportação XML:', error)
      toast.error('Erro na exportação XML: ' + error.message)
    }
  }

  const handleDeleteAllClients = () => {
    if (clients.length === 0) {
      toast.warning('Não há clientes para excluir.')
      return
    }

    const confirmMessage = `Tem certeza que deseja excluir TODOS os ${clients.length} clientes? Esta ação não pode ser desfeita.`
    
    if (window.confirm(confirmMessage)) {
      setClients([])
      toast.success(`Todos os ${clients.length} clientes foram excluídos com sucesso!`)
    }
  }

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
        <Header />
        
        <main className="container mx-auto px-4 py-8 space-y-8">
          {/* Botões de ação */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Gerenciamento de Clientes
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Controle os saldos e investimentos dos seus clientes
              </p>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => setShowForm(!showForm)}
                className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800 text-white px-4 py-2 rounded-lg transition-colors"
              >
                {showForm ? 'Ocultar Formulário' : 'Novo Cliente'}
              </button>
            </div>
          </div>

          {/* Formulário de cadastro/edição */}
          {showForm && (
            <ClientForm
              onSubmit={handleAddClient}
              onCancel={handleCancelEdit}
              editingClient={editingClient}
            />
          )}

          {/* Gráficos e estatísticas */}
          <ClientCharts clients={clients} />

          {/* Botões de importação/exportação */}
          <ImportExportButtons
            onImport={handleImport}
            onExport={handleExport}
            onExportXML={handleExportXML}
            onDeleteAll={handleDeleteAllClients}
            clientCount={clients.length}
          />

          {/* Tabela de clientes */}
          <ClientTable
            clients={clients}
            onEdit={handleEditClient}
            onDelete={handleDeleteClient}
          />
        </main>
        
        {/* Sistema de notificações */}
        <Toaster 
          position="top-right"
          richColors
          closeButton
          duration={4000}
        />
      </div>
    </ThemeProvider>
  )
}

export default App
