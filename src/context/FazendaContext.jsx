import { createContext, useContext, useState, useEffect } from 'react';

const FazendaContext = createContext();

export function FazendaProvider({ children }) {
  const [fazendaSelecionada, setFazendaSelecionada] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('fazendaSelecionada');
    if (saved) {
      setFazendaSelecionada(JSON.parse(saved));
    }
  }, []);

  const selecionarFazenda = (fazenda) => {
    setFazendaSelecionada(fazenda);
    localStorage.setItem('fazendaSelecionada', JSON.stringify(fazenda));
  };

  const limparFazenda = () => {
    setFazendaSelecionada(null);
    localStorage.removeItem('fazendaSelecionada');
  };

  return (
    <FazendaContext.Provider value={{ fazendaSelecionada, selecionarFazenda, limparFazenda }}>
      {children}
    </FazendaContext.Provider>
  );
}

export function useFazenda() {
  const context = useContext(FazendaContext);
  if (!context) {
    throw new Error('useFazenda deve ser usado dentro de FazendaProvider');
  }
  return context;
}
