import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Warehouse, Beef, Sprout, TrendingUp, Printer } from 'lucide-react';
import FazendaService from '../services/FazendaService';
import GadoService from '../services/GadoService';
import InvernadaService from '../services/InvernadaService';

export default function Dashboard() {
  const navigate = useNavigate();
  const [fazendas, setFazendas] = useState([]);
  const [gados, setGados] = useState([]);
  const [invernadas, setInvernadas] = useState([]);
  const [loading, setLoading] = useState(true);

  const fazendaService = new FazendaService();
  const gadoService = new GadoService();
  const invernadaService = new InvernadaService();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [fazendasData, gadosData, invernadasData] = await Promise.all([
        fazendaService.getAll(),
        gadoService.getAll(),
        invernadaService.getAll(),
      ]);
      setFazendas(fazendasData);
      setGados(gadosData);
      setInvernadas(invernadasData);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalAnimais = gados.reduce((sum, gado) => sum + gado.gadoQtd, 0);
  const totalInvernadas = invernadas.reduce((sum, inv) => sum + inv.invernadaTotal, 0);

  const stats = [
    {
      title: 'Fazendas',
      value: fazendas.length,
      icon: Warehouse,
      color: 'bg-amber-500',
      bgLight: 'bg-amber-50',
      textColor: 'text-amber-700',
    },
    {
      title: 'Tipos de Gado',
      value: gados.length,
      icon: Beef,
      color: 'bg-green-600',
      bgLight: 'bg-green-50',
      textColor: 'text-green-700',
    },
    {
      title: 'Invernadas',
      value: invernadas.length,
      icon: Sprout,
      color: 'bg-emerald-500',
      bgLight: 'bg-emerald-50',
      textColor: 'text-emerald-700',
    },
    {
      title: 'Total de Animais',
      value: totalAnimais,
      icon: TrendingUp,
      color: 'bg-lime-600',
      bgLight: 'bg-lime-50',
      textColor: 'text-lime-700',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Dashboard</h2>
          <p className="text-gray-600">Visão geral do seu sistema de gestão de rebanho</p>
        </div>
        <button
          onClick={() => navigate('/impressao')}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-semibold transition-colors duration-200 shadow-md hover:shadow-lg"
        >
          <Printer className="h-5 w-5" />
          Impressão
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-200 overflow-hidden"
            >
              <div className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
                    <p className="text-3xl font-bold text-gray-800">{stat.value}</p>
                  </div>
                  <div className={`${stat.bgLight} p-3 rounded-lg`}>
                    <Icon className={`h-8 w-8 ${stat.textColor}`} />
                  </div>
                </div>
              </div>
              <div className={`h-2 ${stat.color}`}></div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
            <Beef className="h-6 w-6 mr-2 text-green-600" />
            Tipos de Gado
          </h3>
          <div className="space-y-3">
            {gados.length > 0 ? (
              gados.map((gado) => (
                <div
                  key={gado.gadoNome}
                  className="flex items-center justify-between p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors duration-150"
                >
                  <div>
                    <p className="font-semibold text-gray-800">{gado.gadoNome}</p>
                    <p className="text-sm text-gray-600">{gado.gadoTipo}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-700">{gado.gadoQtd}</p>
                    <p className="text-xs text-gray-600">animais</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">Nenhum gado cadastrado</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
            <Sprout className="h-6 w-6 mr-2 text-emerald-600" />
            Invernadas
          </h3>
          <div className="space-y-3">
            {invernadas.length > 0 ? (
              invernadas.slice(0, 5).map((invernada) => (
                <div
                  key={invernada.invernadaId}
                  className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors duration-150"
                >
                  <div>
                    <p className="font-semibold text-gray-800">{invernada.invernadaNome}</p>
                    <p className="text-sm text-gray-600">
                      {invernada.fazenda?.fazendaNome || 'Sem fazenda'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-emerald-700">{invernada.invernadaTotal}</p>
                    <p className="text-xs text-gray-600">capacidade</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">Nenhuma invernada cadastrada</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}