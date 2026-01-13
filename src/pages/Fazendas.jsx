import { useEffect, useState } from 'react';
import { Warehouse, Plus, Edit2, Trash2, X } from 'lucide-react';
import FazendaService from '../services/FazendaService';

const fazendaService = new FazendaService();

export default function Fazendas() {
  const [fazendas, setFazendas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingFazenda, setEditingFazenda] = useState(null);
  const [formData, setFormData] = useState({ fazendaNome: '' });
  const [error, setError] = useState('');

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.fazendaNome.trim()) {
      setError('Nome da fazenda é obrigatório');
      return;
    }

    try {
      if (editingFazenda) {
        await fazendaService.update({
          fazendaId: editingFazenda.fazendaId,
          fazendaNome: formData.fazendaNome
        });
      } else {
        await fazendaService.insert(formData);
      }

      setShowModal(false);
      setFormData({ fazendaNome: '' });
      setEditingFazenda(null);
      loadFazendas();
    } catch (error) {
      setError('Erro ao salvar fazenda');
    }
  };

  const handleEdit = (fazenda) => {
    setEditingFazenda(fazenda);
    setFormData({ fazendaNome: fazenda.fazendaNome });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Deseja realmente excluir esta fazenda?')) {
      try {
        await fazendaService.delete(id);
        loadFazendas();
      } catch (error) {
        alert('Erro ao excluir fazenda');
      }
    }
  };

  const openNewModal = () => {
    setEditingFazenda(null);
    setFormData({ fazendaNome: '' });
    setError('');
    setShowModal(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 flex items-center">
            <Warehouse className="h-8 w-8 mr-3 text-amber-600" />
            Fazendas
          </h2>
          <p className="text-gray-600 mt-1">Gerencie suas propriedades rurais</p>
        </div>
        <button
          onClick={openNewModal}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 shadow-md"
        >
          <Plus className="h-5 w-5" />
          <span>Nova Fazenda</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {fazendas.map((fazenda) => (
          <div
            key={fazenda.fazendaId}
            className="bg-white rounded-xl shadow-md border"
          >
            <div className="p-6">
              <div className="flex justify-between mb-4">
                <Warehouse className="h-8 w-8 text-amber-600" />
                <div className="flex space-x-2">
                  <button onClick={() => handleEdit(fazenda)}>
                    <Edit2 className="h-4 w-4 text-blue-600" />
                  </button>
                  <button onClick={() => handleDelete(fazenda.fazendaId)}>
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </button>
                </div>
              </div>
              <h3 className="font-bold">{fazenda.fazendaNome}</h3>
              <p className="text-sm text-gray-600">ID: {fazenda.fazendaId}</p>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6 border-b flex justify-between">
              <h3 className="text-xl font-bold">
                {editingFazenda ? 'Editar Fazenda' : 'Nova Fazenda'}
              </h3>
              <button onClick={() => setShowModal(false)}>
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && <div className="text-red-600">{error}</div>}

              <input
                type="text"
                value={formData.fazendaNome}
                onChange={(e) =>
                  setFormData({ fazendaNome: e.target.value })
                }
                className="w-full border px-4 py-2 rounded"
                placeholder="Nome da fazenda"
              />

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 border rounded px-4 py-2"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-amber-600 text-white rounded px-4 py-2"
                >
                  {editingFazenda ? 'Atualizar' : 'Cadastrar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
