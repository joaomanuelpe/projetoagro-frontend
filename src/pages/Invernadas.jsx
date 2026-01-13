import { useEffect, useState } from 'react';
import { Sprout, Plus, Edit2, Trash2, X, AlertCircle, Map } from 'lucide-react';
import InvernadaService from '../services/InvernadaService';
import GadoService from '../services/GadoService';
import { useFazenda } from '../context/FazendaContext';
import DrawFazenda from '../components/DrawFazenda';

const invernadaAPI = new InvernadaService();
const gadoAPI = new GadoService();

export default function Invernadas() {
  const { fazendaSelecionada } = useFazenda();
  const [invernadas, setInvernadas] = useState([]);
  const [gados, setGados] = useState([]);
  const [gadosDisponiveis, setGadosDisponiveis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingInvernada, setEditingInvernada] = useState(null);
  const [formData, setFormData] = useState({
    invernadaNome: '',
    invernadaTotal: 0,
    gadoNome: '',
  });
  const [error, setError] = useState('');

  const [showDrawer, setShowDrawer] = useState(false);
  const [selectedInvernada, setSelectedInvernada] = useState(null);

  useEffect(() => {
    loadData();
  }, [fazendaSelecionada]);

  useEffect(() => {
    calcularGadosDisponiveis();
  }, [gados, invernadas]);

  const loadData = async () => {
    try {
      const [invernadasData, gadosData] = await Promise.all([
        invernadaAPI.getAll(),
        gadoAPI.getAll(),
      ]);

      const invernadasFiltradas = fazendaSelecionada
        ? invernadasData.filter((inv) => inv.fazenda?.fazendaId === fazendaSelecionada.fazendaId)
        : invernadasData;

      setInvernadas(invernadasFiltradas);
      setGados(gadosData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const calcularGadosDisponiveis = () => {
    const gadosAlocados = invernadas
      .filter(inv => inv.gado && inv.gado.gadoNome)
      .map(inv => inv.gado.gadoNome);

    const disponiveis = gados.filter(
      gado => !gadosAlocados.includes(gado.gadoNome)
    );

    if (editingInvernada && editingInvernada.gado) {
      const gadoAtual = gados.find(g => g.gadoNome === editingInvernada.gado.gadoNome);
      if (gadoAtual && !disponiveis.find(g => g.gadoNome === gadoAtual.gadoNome)) {
        disponiveis.unshift(gadoAtual);
      }
    }

    setGadosDisponiveis(disponiveis);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.invernadaNome.trim()) {
      setError('Nome da invernada é obrigatório');
      return;
    }

    if (!fazendaSelecionada) {
      setError('Nenhuma fazenda selecionada');
      return;
    }

    if (formData.invernadaTotal < 0) {
      setError('A capacidade não pode ser negativa');
      return;
    }

    const invernadaData = {
      invernadaNome: formData.invernadaNome,
      invernadaTotal: formData.invernadaTotal,
      fazenda: {
        fazendaId: fazendaSelecionada.fazendaId,
      },
    };

    if (formData.gadoNome && formData.gadoNome !== '') {
      invernadaData.gado = {
        gadoNome: formData.gadoNome,
      };
    }

    try {
      let response;

      if (editingInvernada) {
        response = await invernadaAPI.update({
          ...invernadaData,
          invernadaId: editingInvernada.invernadaId,
        });
      } else {
        response = await invernadaAPI.insert(invernadaData);
      }

      if (response.status >= 400) {
        setError(response.message);
        return;
      }

      setShowModal(false);
      setEditingInvernada(null);
      setFormData({
        invernadaNome: '',
        invernadaTotal: 0,
        gadoNome: '',
      });

      loadData();
    } catch {
      setError('Erro ao salvar invernada');
    }
  };

  const handleEdit = (invernada) => {
    setEditingInvernada(invernada);
    setFormData({
      invernadaNome: invernada.invernadaNome,
      invernadaTotal: invernada.invernadaTotal,
      gadoNome: invernada.gado?.gadoNome || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Deseja realmente excluir esta invernada?')) return;

    try {
      const response = await invernadaAPI.delete(id);

      if (response.status >= 400) {
        alert(response.message);
        return;
      }

      loadData();
    } catch {
      alert('Erro ao excluir invernada');
    }
  };

  const openNewModal = () => {
    setEditingInvernada(null);
    setFormData({
      invernadaNome: '',
      invernadaTotal: 0,
      gadoNome: '',
    });
    setError('');
    setShowModal(true);
  };

  const openDrawFazenda = (invernada) => {
    setSelectedInvernada(invernada);
    setShowDrawer(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (!fazendaSelecionada) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-8 text-center max-w-md">
          <AlertCircle className="h-12 w-12 text-yellow-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">Nenhuma fazenda selecionada</h3>
          <p className="text-gray-600">Selecione uma fazenda para gerenciar as invernadas.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 flex items-center">
            <Sprout className="h-8 w-8 mr-3 text-emerald-600" />
            Invernadas
          </h2>
          <p className="text-gray-600 mt-1">
            Gerencie os pastos da fazenda <span className="font-semibold">{fazendaSelecionada.fazendaNome}</span>
          </p>
        </div>

        <button
          onClick={openNewModal}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 shadow-md transition-colors"
        >
          <Plus className="h-5 w-5" />
          <span>Nova Invernada</span>
        </button>
      </div>

      {invernadas.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <Sprout className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Nenhuma invernada cadastrada nesta fazenda</p>
          <p className="text-gray-500 text-sm mt-2">Clique em "Nova Invernada" para começar</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {invernadas.map((inv) => (
            <div key={inv.invernadaId} className="bg-white rounded-xl shadow-md border hover:shadow-lg transition-shadow">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="bg-emerald-100 p-3 rounded-lg">
                    <Sprout className="h-6 w-6 text-emerald-600" />
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => openDrawFazenda(inv)}
                      className="text-purple-600 hover:bg-purple-50 p-2 rounded-lg transition-colors"
                      title="Mapa"
                    >
                      <Map className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleEdit(inv)}
                      className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg transition-colors"
                      title="Editar"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(inv.invernadaId)}
                      className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"
                      title="Excluir"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <h3 className="text-xl font-bold text-gray-800 mb-2">{inv.invernadaNome}</h3>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Capacidade:</span>
                    <span className="font-semibold text-emerald-700">{inv.invernadaTotal}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-600">Gado:</span>
                    <span className="font-semibold text-gray-800">
                      {inv.gado?.gadoNome || <span className="text-gray-400 italic">Sem gado</span>}
                    </span>
                  </div>

                  {inv.gado && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tipo:</span>
                      <span className="text-gray-700">{inv.gado.gadoTipo}</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="h-2 bg-emerald-500"></div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full shadow-2xl">
            <div className="p-6 border-b flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-800">
                {editingInvernada ? 'Editar Invernada' : 'Nova Invernada'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome da Invernada *
                </label>
                <input
                  type="text"
                  value={formData.invernadaNome}
                  onChange={(e) =>
                    setFormData({ ...formData, invernadaNome: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Ex: Pasto Sul"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Capacidade Total *
                </label>
                <input
                  type="number"
                  value={formData.invernadaTotal}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      invernadaTotal: parseInt(e.target.value) || 0,
                    })
                  }
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Ex: 100"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de Gado (Opcional)
                </label>
                {gadosDisponiveis.length > 0 ? (
                  <select
                    value={formData.gadoNome}
                    onChange={(e) =>
                      setFormData({ ...formData, gadoNome: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="">Sem gado</option>
                    {gadosDisponiveis.map((gado) => (
                      <option key={gado.gadoNome} value={gado.gadoNome}>
                        {gado.gadoNome} - {gado.gadoTipo} ({gado.gadoQtd} un.)
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-500">
                    Nenhum gado disponível
                  </div>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  Apenas gados não alocados aparecem aqui
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 border border-gray-300 text-gray-700 rounded-lg px-4 py-2 hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg px-4 py-2 transition-colors font-medium"
                >
                  {editingInvernada ? 'Atualizar' : 'Cadastrar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDrawer && selectedInvernada && (
        <DrawFazenda
          invernada={selectedInvernada}
          onClose={() => setShowDrawer(false)}
          onSave={() => loadData()}
        />
      )}
    </div>
  );
}