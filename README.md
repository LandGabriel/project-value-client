# Sistema de Controle de Saldos

Um sistema completo para gerenciamento de saldos e investimentos de clientes, desenvolvido em React com funcionalidades de importação e exportação Excel.

## 🚀 Funcionalidades

### ✅ Gestão de Clientes
- **Cadastro completo** com validação de dados obrigatórios
- **Edição** de informações existentes
- **Exclusão** com confirmação de segurança
- **Armazenamento local** persistente (localStorage)

### 📊 Cálculos Automáticos
- **Investimento diário total** = Aquisição + Mensagens
- **Saldo restante** = Saldo inicial - (Investimento diário × dias passados)
- **Investimento mensal** = Investimento diário × 30 dias
- **Dias passados** desde o cadastro
- **Status visual** do saldo (OK, Baixo, Esgotado)

### 📈 Controle Visual
- **Tabela interativa** com ordenação por colunas
- **Status colorido** para identificação rápida
- **Badges visuais** para diferentes estados
- **Interface responsiva** para desktop e mobile

### 📋 Importação/Exportação Excel
- **Exportação completa** com todos os dados calculados
- **Importação flexível** com validação de dados
- **Tratamento de erros** para arquivos inválidos
- **Formatos suportados**: .xlsx e .xls

## 🏗️ Estrutura do Projeto

```
controle-saldos/
├── src/
│   ├── components/
│   │   ├── Header.jsx              # Cabeçalho da aplicação
│   │   ├── ClientForm.jsx          # Formulário de cadastro/edição
│   │   ├── ClientTable.jsx         # Tabela de listagem
│   │   └── ImportExportButtons.jsx # Botões de Excel
│   ├── hooks/
│   │   └── useLocalStorage.js      # Hook para persistência
│   ├── utils/
│   │   └── excelUtils.js           # Utilitários para Excel
│   ├── App.jsx                     # Componente principal
│   └── main.jsx                    # Ponto de entrada
├── package.json
└── README.md
```

## 📋 Campos do Cliente

### Obrigatórios
- **Nome do Proprietário**: Nome completo do responsável
- **Nome da Empresa**: Razão social da empresa
- **Saldo Inicial**: Valor inicial em reais

### Opcionais
- **Local**: Localização da empresa
- **Investimento Diário - Aquisição**: Valor para campanhas de aquisição
- **Investimento Diário - Mensagens**: Valor para campanhas de mensagens
- **Duração (Dias)**: Período do contrato
- **Observações**: Informações adicionais

## 🔧 Tecnologias Utilizadas

- **React 19** - Framework principal
- **Tailwind CSS** - Estilização
- **shadcn/ui** - Componentes de interface
- **Lucide React** - Ícones
- **XLSX** - Manipulação de arquivos Excel
- **File-saver** - Download de arquivos
- **Vite** - Build tool

## 🚀 Como Usar

### Instalação
```bash
cd controle-saldos
pnpm install
```

### Desenvolvimento
```bash
pnpm run dev
```

### Build para Produção
```bash
pnpm run build
```

## 📊 Formato Excel para Importação

O arquivo Excel deve conter as seguintes colunas:

| Coluna | Descrição | Obrigatório |
|--------|-----------|-------------|
| Nome do Proprietário | Nome completo | ✅ |
| Nome da Empresa | Razão social | ✅ |
| Local | Localização | ❌ |
| Saldo Inicial (R$) | Valor inicial | ✅ |
| Investimento Diário Aquisição (R$) | Valor para aquisição | ❌ |
| Investimento Diário Mensagens (R$) | Valor para mensagens | ❌ |
| Duração (Dias) | Período em dias | ❌ |
| Observações | Informações extras | ❌ |

### Exemplo de Arquivo Excel
```
Nome do Proprietário | Nome da Empresa | Local | Saldo Inicial (R$) | ...
João Silva | Empresa ABC | SP | 5000.00 | ...
Maria Santos | Tech Solutions | RJ | 3000.00 | ...
```

## 🎯 Status do Saldo

- **🟢 Saldo OK**: Saldo restante > R$ 500,00
- **🟡 Saldo Baixo**: Saldo restante ≤ R$ 500,00
- **🔴 Saldo Esgotado**: Saldo restante ≤ R$ 0,00

## 🔄 Funcionalidades Avançadas

### Ordenação
- Clique nos cabeçalhos da tabela para ordenar
- Suporte a ordenação crescente e decrescente
- Indicadores visuais de direção da ordenação

### Validações
- Campos obrigatórios destacados
- Validação de tipos de dados
- Mensagens de erro claras
- Prevenção de dados inválidos

### Persistência
- Dados salvos automaticamente no navegador
- Sincronização entre abas
- Recuperação automática ao recarregar

## 🎨 Interface

- **Design moderno** com gradientes e sombras
- **Cores intuitivas** para diferentes estados
- **Responsividade completa** para todos os dispositivos
- **Feedback visual** para todas as ações
- **Acessibilidade** com labels e contraste adequado

## 📱 Compatibilidade

- ✅ Chrome/Edge (Chromium)
- ✅ Firefox
- ✅ Safari
- ✅ Mobile (iOS/Android)
- ✅ Tablets

## 🔒 Segurança

- Dados armazenados localmente (não enviados para servidores)
- Validação de tipos de arquivo
- Sanitização de dados de entrada
- Confirmação para ações destrutivas

---

**Desenvolvido com ❤️ usando React e tecnologias modernas**

