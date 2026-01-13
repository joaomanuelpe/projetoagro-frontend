import { useEffect, useState } from 'react';
import { Beef, Plus, Edit2, Trash2, X } from 'lucide-react';
import GadoService from '../services/GadoService';

const gadoAPI = new GadoService();

export default function Gados() {
  const [gados, setGados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingGado, setEditingGado] = useState(null);
  const [formData, setFormData] = useState({
    gadoNome: '',
    gadoQtd: 0,
    gadoTipo: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    loadGados();
  }, []);

  const loadGados = async () => {
    try {
      const data = await gadoAPI.getAll();
      setGados(data);
    } catch (error) {
      console.error('Erro ao carregar gados:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.gadoNome.trim() || !formData.gadoTipo.trim()) {
      setError('Todos os campos são obrigatórios');
      return;
    }

    if (formData.gadoQtd < 0) {
      setError('A quantidade não pode ser negativa');
      return;
    }

    try {
      let response;

      if (editingGado) {
        response = await gadoAPI.update(formData);
      } else {
        response = await gadoAPI.insert(formData);
      }

      if (response.status >= 400) {
        setError(response.message);
        return;
      }

      setShowModal(false);
      setFormData({ gadoNome: '', gadoQtd: 0, gadoTipo: '' });
      setEditingGado(null);
      loadGados();
    } catch {
      setError('Erro ao salvar gado');
    }
  };

  const handleEdit = (gado) => {
    setEditingGado(gado);
    setFormData({
      gadoNome: gado.gadoNome,
      gadoQtd: gado.gadoQtd,
      gadoTipo: gado.gadoTipo,
    });
    setShowModal(true);
  };

  const handleDelete = async (nome) => {
    if (!confirm('Deseja realmente excluir este gado?')) return;

    try {
      const response = await gadoAPI.delete(nome);

      if (response.status >= 400) {
        alert(response.message);
        return;
      }

      loadGados();
    } catch {
      alert('Erro ao excluir gado');
    }
  };

  const openNewModal = () => {
    setEditingGado(null);
    setFormData({ gadoNome: '', gadoQtd: 0, gadoTipo: '' });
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
          <h2 className="text-3xl font-bold flex items-center">
            <Beef className="h-8 w-8 mr-3 text-green-600" />
            Gados
          </h2>
          <p className="text-gray-600 mt-1">Gerencie os tipos de gado do seu rebanho</p>
        </div>

        <button
          onClick={openNewModal}
          className="bg-green-600 text-white px-6 py-3 rounded-lg flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          Novo Gado
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {gados.map((gado) => (
          <div
            key={gado.gadoNome}
            className="bg-white rounded-xl shadow-md p-6"
          >
            <h3 className="text-xl font-bold mb-2">{gado.gadoNome}</h3>

            <p className="text-sm">
              <strong>Tipo:</strong> {gado.gadoTipo}
            </p>
            <p className="text-sm">
              <strong>Quantidade:</strong>{' '}
              <span className="text-green-600 font-bold">{gado.gadoQtd}</span>
            </p>

            <div className="flex justify-end space-x-2 mt-4">
              <button onClick={() => handleEdit(gado)}>
                <Edit2 className="text-blue-600" />
              </button>
              <button onClick={() => handleDelete(gado.gadoNome)}>
                <Trash2 className="text-red-600" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg w-96">
            <h3 className="text-xl font-bold mb-4">
              {editingGado ? 'Editar Gado' : 'Novo Gado'}
            </h3>

            {error && <p className="text-red-600 mb-2">{error}</p>}

            <input
              className="w-full border p-2 mb-3"
              placeholder="Nome do Gado"
              value={formData.gadoNome}
              disabled={!!editingGado}
              onChange={(e) =>
                setFormData({ ...formData, gadoNome: e.target.value })
              }
            />

            <input
              className="w-full border p-2 mb-3"
              placeholder="Tipo do Gado"
              value={formData.gadoTipo}
              onChange={(e) =>
                setFormData({ ...formData, gadoTipo: e.target.value })
              }
            />

            <input
              type="number"
              className="w-full border p-2 mb-4"
              value={formData.gadoQtd}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  gadoQtd: parseInt(e.target.value) || 0,
                })
              }
            />

            <div className="flex justify-end space-x-2">
              <button type="button" onClick={() => setShowModal(false)}>
                Cancelar
              </button>
              <button type="submit" className="bg-green-600 text-white px-4 py-2">
                Salvar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
