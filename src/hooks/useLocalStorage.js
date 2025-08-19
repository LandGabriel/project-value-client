import { useState, useEffect } from 'react'

const useLocalStorage = (key, initialValue) => {
  // Função para obter o valor inicial do localStorage
  const getStoredValue = () => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch (error) {
      console.error(`Erro ao ler localStorage para a chave "${key}":`, error)
      return initialValue
    }
  }

  // Estado para armazenar o valor
  const [storedValue, setStoredValue] = useState(getStoredValue)

  // Função para atualizar o valor
  const setValue = (value) => {
    try {
      // Permitir que value seja uma função para casos como setCount(c => c + 1)
      const valueToStore = value instanceof Function ? value(storedValue) : value
      
      // Salvar no estado
      setStoredValue(valueToStore)
      
      // Salvar no localStorage
      window.localStorage.setItem(key, JSON.stringify(valueToStore))
    } catch (error) {
      console.error(`Erro ao salvar no localStorage para a chave "${key}":`, error)
    }
  }

  // Sincronizar com mudanças no localStorage de outras abas
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === key && e.newValue !== null) {
        try {
          setStoredValue(JSON.parse(e.newValue))
        } catch (error) {
          console.error(`Erro ao sincronizar localStorage para a chave "${key}":`, error)
        }
      }
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [key])

  return [storedValue, setValue]
}

export default useLocalStorage

