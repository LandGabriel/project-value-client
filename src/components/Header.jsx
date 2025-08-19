import { Calculator, Users } from 'lucide-react'
import ThemeToggle from './ThemeToggle'

const Header = () => {
  return (
    <header className="bg-gradient-to-r from-blue-600 to-blue-800 dark:from-gray-800 dark:to-gray-900 text-white shadow-lg">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-white/20 dark:bg-white/10 p-2 rounded-lg">
              <Calculator className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Controle de Saldos</h1>
              <p className="text-blue-100 dark:text-gray-300 text-sm">Sistema de Gestão de Clientes</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-blue-100 dark:text-gray-300">
              <Users className="h-5 w-5" />
              <span className="text-sm hidden sm:inline">Gerenciamento Financeiro</span>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
