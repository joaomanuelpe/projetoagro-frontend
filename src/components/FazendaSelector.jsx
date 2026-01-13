import { useEffect, useState } from 'react';
import { Warehouse, CheckCircle } from 'lucide-react';
import FazendaService from '../services/FazendaService';
import { useFazenda } from '../context/FazendaContext';

const fazendaService = new FazendaService();

export default function FazendaSelector() {
  const [fazendas, setFazendas] = useState([]);
  const [loading, setLoading] = useState(true);
  const { selecionarFazenda } = useFazenda();

  useEffect(() => {
    loadFazendas();
  }, []);

  const loadFazendas = async () => {
    try {
      const data = await fazendaService.getAll();
      setFazendas(data);
    } catch (error) {
      console.error('Erro ao carregar fazendas:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (fazenda) => {
    selecionarFazenda(fazenda);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-green-50 to-emerald-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-green-50 to-emerald-50 flex items-center justify-center p-6">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="bg-green-600 p-4 rounded-full">
              <Warehouse className="h-12 w-12 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Selecione uma Fazenda</h1>
          <p className="text-gray-600 text-lg">Escolha qual fazenda você deseja gerenciar</p>
        </div>

        {fazendas.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <p className="text-gray-600 mb-6">Nenhuma fazenda cadastrada ainda.</p>
            <p className="text-sm text-gray-500">Entre em contato com o administrador para cadastrar fazendas.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {fazendas.map((fazenda) => (
              <button
                key={fazenda.fazendaId}
                onClick={() => handleSelect(fazenda)}
                className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 p-8 text-left group hover:scale-105 border-2 border-transparent hover:border-green-500"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="bg-amber-100 p-3 rounded-lg group-hover:bg-amber-200 transition-colors">
                    <Warehouse className="h-8 w-8 text-amber-600" />
                  </div>
                  <CheckCircle className="h-6 w-6 text-green-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">{fazenda.fazendaNome}</h3>
                <p className="text-sm text-gray-500">ID: {fazenda.fazendaId}</p>
                <div className="mt-4 text-green-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                  Clique para selecionar →
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
