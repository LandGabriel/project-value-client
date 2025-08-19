import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'

// Função auxiliar para limpar e converter valores monetários
const parseCurrency = (value) => {
  if (typeof value === 'number') return value
  if (typeof value !== 'string') return 0
  return parseFloat(value.replace(/[^0-9,-]+/g, '').replace(',', '.')) || 0
}

// Função auxiliar para extrair número de strings como '30 Dias'
const parseDuration = (value) => {
  if (typeof value === 'number') return value
  if (typeof value !== 'string') return 0
  const match = value.match(/\d+/)
  return match ? parseInt(match[0]) : 0
}

// Função para exportar dados para Excel
export const exportToExcel = (clients) => {
  try {
    // Preparar dados para exportação
    const exportData = clients.map(client => {
      // Calcular valores derivados
      const investimentoDiarioTotal = (client.investimentoDiarioAquisicao || 0) + (client.investimentoDiarioMensagens || 0)
      const dataCadastro = new Date(client.dataCadastro)
      const hoje = new Date()
      const diasPassados = Math.floor((hoje - dataCadastro) / (1000 * 60 * 60 * 24))
      const gastoTotal = investimentoDiarioTotal * diasPassados
      const saldoRestante = (client.saldoInicial || 0) - gastoTotal
      const investimentoMensal = investimentoDiarioTotal * 30

      return {
        'Nome do Proprietário': client.nomeProprietario || '',
        'Nome da Empresa': client.nomeEmpresa || '',
        'Local': client.local || '',
        'Data de Cadastro': client.dataCadastro || '',
        'Saldo Inicial (R$)': client.saldoInicial || 0,
        'Investimento Diário Aquisição (R$)': client.investimentoDiarioAquisicao || 0,
        'Investimento Diário Mensagens (R$)': client.investimentoDiarioMensagens || 0,
        'Investimento Diário Total (R$)': investimentoDiarioTotal,
        'Duração (Dias)': client.duracaoDias || 0,
        'Dias Passados': diasPassados,
        'Gasto Total (R$)': gastoTotal,
        'Saldo Restante (R$)': saldoRestante,
        'Investimento Mensal (R$)': investimentoMensal,
        'Observações': client.observacoes || ''
      }
    })

    // Criar workbook
    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.json_to_sheet(exportData)

    // Configurar largura das colunas
    const colWidths = [
      { wch: 20 }, // Nome do Proprietário
      { wch: 25 }, // Nome da Empresa
      { wch: 20 }, // Local
      { wch: 12 }, // Data de Cadastro
      { wch: 15 }, // Saldo Inicial
      { wch: 20 }, // Investimento Diário Aquisição
      { wch: 20 }, // Investimento Diário Mensagens
      { wch: 20 }, // Investimento Diário Total
      { wch: 12 }, // Duração
      { wch: 12 }, // Dias Passados
      { wch: 15 }, // Gasto Total
      { wch: 15 }, // Saldo Restante
      { wch: 18 }, // Investimento Mensal
      { wch: 30 }  // Observações
    ]
    ws['!cols'] = colWidths

    // Adicionar planilha ao workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Clientes')

    // Gerar arquivo e fazer download
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    
    const fileName = `controle-saldos-${new Date().toISOString().split('T')[0]}.xlsx`
    saveAs(data, fileName)

    return { success: true, message: `Arquivo ${fileName} exportado com sucesso!` }
  } catch (error) {
    console.error('Erro ao exportar para Excel:', error)
    return { success: false, message: 'Erro ao exportar arquivo Excel: ' + error.message }
  }
}

// Função para importar dados do Excel
export const importFromExcel = (file) => {
  return new Promise((resolve, reject) => {
    try {
      const reader = new FileReader()
      
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result)
          const workbook = XLSX.read(data, { type: 'array' })
          
          // Pegar a primeira planilha
          const sheetName = workbook.SheetNames[0]
          const worksheet = workbook.Sheets[sheetName]
          
          // Converter para JSON
          const jsonData = XLSX.utils.sheet_to_json(worksheet)
          
          if (jsonData.length === 0) {
            reject(new Error('O arquivo Excel está vazio ou não contém dados válidos.'))
            return
          }

          // Mapear dados para o formato esperado
          const clients = jsonData.map((row, index) => {
            try {
              // Mapear campos com os nomes do Excel fornecidos pelo usuário
              const clienteCompleto = row['Cliente'] || ''
              const [nomeProprietario, nomeEmpresa] = clienteCompleto.split(' - ').map(s => s.trim())
              
              let dataExcel = row['Data']
              // Se dataExcel for um número (formato de data do Excel), converte para string
              if (typeof dataExcel === 'number') {
                dataExcel = XLSX.SSF.format('dd/mm/yyyy', dataExcel)
              }
              // Garante que é string antes de chamar split
              dataExcel = String(dataExcel || new Date().toLocaleDateString('pt-BR'))

              const dataCadastro = new Date(dataExcel.split('/').reverse().join('-')).toISOString().split('T')[0]

              const saldoInicial = parseCurrency(row['Valor a adicionar'])
              const investimentoDiario = parseCurrency(row['Investimento diário'])
              const duracaoDias = parseDuration(row['Duração'])

              // Para simplificar, vamos dividir o investimento diário igualmente entre aquisição e mensagens
              // Ou você pode ajustar essa lógica conforme a necessidade do seu negócio
              const investimentoDiarioAquisicao = investimentoDiario / 2
              const investimentoDiarioMensagens = investimentoDiario / 2

              // Validação básica
              if (!nomeProprietario || !nomeEmpresa) {
                throw new Error(`Linha ${index + 2}: 'Cliente' (Nome do Proprietário e Nome da Empresa) são obrigatórios.`)
              }

              if (isNaN(saldoInicial) || saldoInicial < 0) {
                throw new Error(`Linha ${index + 2}: 'Valor a adicionar' deve ser um número válido e positivo.`)
              }

              return {
                id: Date.now().toString() + '-' + index,
                nomeProprietario: nomeProprietario,
                nomeEmpresa: nomeEmpresa,
                local: '', // Não há campo 'Local' no seu Excel, então deixamos vazio
                saldoInicial,
                investimentoDiarioAquisicao,
                investimentoDiarioMensagens,
                duracaoDias,
                observacoes: '', // Não há campo 'Observações' no seu Excel, então deixamos vazio
                dataCadastro: dataCadastro
              }
            } catch (error) {
              throw new Error(`Erro na linha ${index + 2}: ${error.message}`)
            }
          })

          resolve({
            success: true,
            data: clients,
            message: `${clients.length} cliente(s) importado(s) com sucesso!`
          })

        } catch (error) {
          reject(new Error('Erro ao processar arquivo Excel: ' + error.message))
        }
      }

      reader.onerror = () => {
        reject(new Error('Erro ao ler o arquivo.'))
      }

      reader.readAsArrayBuffer(file)
    } catch (error) {
      reject(new Error('Erro ao importar arquivo: ' + error.message))
    }
  })
}

// Função para exportar dados para XML
export const exportToXML = (clients) => {
  try {
    // Preparar dados para exportação
    const exportData = clients.map(client => {
      // Calcular valores derivados
      const investimentoDiarioTotal = (client.investimentoDiarioAquisicao || 0) + (client.investimentoDiarioMensagens || 0)
      const dataCadastro = new Date(client.dataCadastro)
      const hoje = new Date()
      const diasPassados = Math.floor((hoje - dataCadastro) / (1000 * 60 * 60 * 24))
      const gastoTotal = investimentoDiarioTotal * diasPassados
      const saldoRestante = (client.saldoInicial || 0) - gastoTotal
      const investimentoMensal = investimentoDiarioTotal * 30

      return {
        id: client.id,
        nomeProprietario: client.nomeProprietario || '',
        nomeEmpresa: client.nomeEmpresa || '',
        local: client.local || '',
        dataCadastro: client.dataCadastro || '',
        saldoInicial: client.saldoInicial || 0,
        investimentoDiarioAquisicao: client.investimentoDiarioAquisicao || 0,
        investimentoDiarioMensagens: client.investimentoDiarioMensagens || 0,
        investimentoDiarioTotal,
        duracaoDias: client.duracaoDias || 0,
        diasPassados,
        gastoTotal,
        saldoRestante,
        investimentoMensal,
        observacoes: client.observacoes || ''
      }
    })

    // Função auxiliar para escapar caracteres especiais XML
    const escapeXML = (str) => {
      if (typeof str !== 'string') return str
      return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
    }

    // Construir XML
    let xmlContent = '<?xml version="1.0" encoding="UTF-8"?>\n'
    xmlContent += '<clientes>\n'
    
    exportData.forEach(client => {
      xmlContent += '  <cliente>\n'
      xmlContent += `    <id>${escapeXML(client.id)}</id>\n`
      xmlContent += `    <nomeProprietario>${escapeXML(client.nomeProprietario)}</nomeProprietario>\n`
      xmlContent += `    <nomeEmpresa>${escapeXML(client.nomeEmpresa)}</nomeEmpresa>\n`
      xmlContent += `    <local>${escapeXML(client.local)}</local>\n`
      xmlContent += `    <dataCadastro>${client.dataCadastro}</dataCadastro>\n`
      xmlContent += `    <saldoInicial>${client.saldoInicial}</saldoInicial>\n`
      xmlContent += `    <investimentoDiarioAquisicao>${client.investimentoDiarioAquisicao}</investimentoDiarioAquisicao>\n`
      xmlContent += `    <investimentoDiarioMensagens>${client.investimentoDiarioMensagens}</investimentoDiarioMensagens>\n`
      xmlContent += `    <investimentoDiarioTotal>${client.investimentoDiarioTotal}</investimentoDiarioTotal>\n`
      xmlContent += `    <duracaoDias>${client.duracaoDias}</duracaoDias>\n`
      xmlContent += `    <diasPassados>${client.diasPassados}</diasPassados>\n`
      xmlContent += `    <gastoTotal>${client.gastoTotal}</gastoTotal>\n`
      xmlContent += `    <saldoRestante>${client.saldoRestante}</saldoRestante>\n`
      xmlContent += `    <investimentoMensal>${client.investimentoMensal}</investimentoMensal>\n`
      xmlContent += `    <observacoes>${escapeXML(client.observacoes)}</observacoes>\n`
      xmlContent += '  </cliente>\n'
    })
    
    xmlContent += '</clientes>'

    // Criar blob e fazer download
    const blob = new Blob([xmlContent], { type: 'application/xml;charset=utf-8' })
    const fileName = `controle-saldos-${new Date().toISOString().split('T')[0]}.xml`
    saveAs(blob, fileName)

    return { success: true, message: `Arquivo ${fileName} exportado com sucesso!` }
  } catch (error) {
    console.error('Erro ao exportar para XML:', error)
    return { success: false, message: 'Erro ao exportar arquivo XML: ' + error.message }
  }
}

// Função para validar formato do arquivo
export const validateExcelFile = (file) => {
  const validTypes = [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
    'application/vnd.ms-excel' // .xls
  ]
  
  if (!validTypes.includes(file.type)) {
    return {
      valid: false,
      message: 'Formato de arquivo inválido. Use apenas arquivos .xlsx ou .xls'
    }
  }

  // Verificar tamanho do arquivo (máximo 10MB)
  const maxSize = 10 * 1024 * 1024 // 10MB
  if (file.size > maxSize) {
    return {
      valid: false,
      message: 'Arquivo muito grande. O tamanho máximo é 10MB.'
    }
  }

  return { valid: true }
}

