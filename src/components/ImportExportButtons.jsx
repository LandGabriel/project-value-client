import { useRef } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Upload, Download, FileSpreadsheet, FileX, Trash2, AlertTriangle } from 'lucide-react'

const ImportExportButtons = ({ onImport, onExport, onExportXML, onDeleteAll, clientCount }) => {
  const fileInputRef = useRef(null)

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (event) => {
    const file = event.target.files[0]
    if (file) {
      onImport(file)
      // Limpar o input para permitir reimportar o mesmo arquivo
      event.target.value = ''
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <FileSpreadsheet className="h-5 w-5" />
          <span>Importar/Exportar Dados</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Importar Excel */}
          <div className="space-y-2">
            <Button
              onClick={handleImportClick}
              variant="outline"
              className="w-full flex items-center space-x-2"
            >
              <Upload className="h-4 w-4" />
              <span>Importar Excel</span>
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileChange}
              className="hidden"
            />
            <p className="text-xs text-muted-foreground">
              Formatos: .xlsx, .xls
            </p>
          </div>
          
          {/* Exportar Excel */}
          <div className="space-y-2">
            <Button
              onClick={onExport}
              disabled={clientCount === 0}
              className="w-full flex items-center space-x-2 bg-green-600 hover:bg-green-700"
            >
              <Download className="h-4 w-4" />
              <span>Exportar Excel</span>
            </Button>
            <p className="text-xs text-muted-foreground">
              {clientCount === 0 
                ? 'Nenhum cliente' 
                : `${clientCount} cliente(s)`
              }
            </p>
          </div>

          {/* Exportar XML */}
          <div className="space-y-2">
            <Button
              onClick={onExportXML}
              disabled={clientCount === 0}
              variant="outline"
              className="w-full flex items-center space-x-2 border-orange-200 text-orange-700 hover:bg-orange-50"
            >
              <FileX className="h-4 w-4" />
              <span>Exportar XML</span>
            </Button>
            <p className="text-xs text-muted-foreground">
              Formato estruturado
            </p>
          </div>

          {/* Excluir Todos */}
          <div className="space-y-2">
            <Button
              onClick={onDeleteAll}
              disabled={clientCount === 0}
              variant="destructive"
              className="w-full flex items-center space-x-2"
            >
              <Trash2 className="h-4 w-4" />
              <span>Excluir Todos</span>
            </Button>
            <p className="text-xs text-muted-foreground">
              {clientCount === 0 
                ? 'Nenhum cliente' 
                : 'Ação irreversível'
              }
            </p>
          </div>
        </div>
        
        {/* Aviso sobre exclusão em massa */}
        {clientCount > 0 && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-2">
            <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-red-700">
              <strong>Atenção:</strong> A exclusão em massa remove todos os clientes permanentemente. 
              Recomendamos fazer uma exportação antes de excluir.
            </div>
          </div>
        )}
        
        <div className="mt-4 p-4 bg-muted/50 rounded-lg">
          <h4 className="font-medium mb-2">Formato do Excel para Importação:</h4>
          <div className="text-sm text-muted-foreground space-y-1">
            <p>• <strong>Nome do Proprietário:</strong> Nome completo do proprietário</p>
            <p>• <strong>Nome da Empresa:</strong> Razão social da empresa</p>
            <p>• <strong>Local:</strong> Localização da empresa</p>
            <p>• <strong>Saldo Inicial:</strong> Valor inicial em reais (ex: 5000.00)</p>
            <p>• <strong>Investimento Diário Aquisição:</strong> Valor diário para aquisição</p>
            <p>• <strong>Investimento Diário Mensagens:</strong> Valor diário para mensagens</p>
            <p>• <strong>Duração (Dias):</strong> Número de dias do contrato</p>
            <p>• <strong>Observações:</strong> Informações adicionais</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default ImportExportButtons
