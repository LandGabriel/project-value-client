import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button.jsx'
import { useTheme } from '../contexts/ThemeContext'

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme()

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={toggleTheme}
      className="flex items-center space-x-2"
    >
      {theme === 'light' ? (
        <>
          <Moon className="h-4 w-4 text-black" />
          <span className="hidden sm:inline text-black">Escuro</span>
        </>
      ) : (
        <>
          <Sun className="h-4 w-4" />
          <span className="hidden sm:inline">Claro</span>
        </>
      )}
    </Button>
  )
}

export default ThemeToggle
