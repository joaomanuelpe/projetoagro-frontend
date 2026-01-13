import { useEffect, useRef, useState } from 'react';
import { Save, Trash2, Grid3X3, Info } from 'lucide-react';
import PastoService from '../services/PastoService';

const pastoService = new PastoService();

export default function DrawFazenda({ invernada, onClose, onSave }) {
  const canvasRef = useRef(null);
  const [pastos, setPastos] = useState([]);
  const [drawing, setDrawing] = useState(false);
  const [points, setPoints] = useState([]);
  const [currentPasto, setCurrentPasto] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadPastos();
    initializeCanvas();
  }, [invernada]);

  const loadPastos = async () => {
    try {
      const data = await pastoService.getByInvernada(invernada.invernadaId);
      setPastos(data);
    } catch (err) {
      console.error(err);
    }
  };

  const initializeCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const container = canvas.parentElement;
    if (!container) return;

    canvas.width = container.clientWidth - 40;
    canvas.height = 500;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#f0fdf4';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#d4d4d8';
    ctx.lineWidth = 1;

    for (let i = 0; i <= canvas.width; i += 50) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, canvas.height);
      ctx.stroke();
    }
    for (let i = 0; i <= canvas.height; i += 50) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(canvas.width, i);
      ctx.stroke();
    }

    drawPastos();
  };

  const drawPastos = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    pastos.forEach((pasto) => {
      if (!pasto.coordenadas) return;

      try {
        const coords = JSON.parse(pasto.coordenadas);
        if (!Array.isArray(coords) || coords.length < 2) return;

        ctx.fillStyle = pasto.pastoStatus === 'livre' ? '#dcfce7' : '#fee2e2';
        ctx.strokeStyle = pasto.pastoStatus === 'livre' ? '#22c55e' : '#ef4444';
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.moveTo(coords[0].x, coords[0].y);
        coords.forEach((point) => {
          ctx.lineTo(point.x, point.y);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        const centroid = {
          x: coords.reduce((sum, p) => sum + p.x, 0) / coords.length,
          y: coords.reduce((sum, p) => sum + p.y, 0) / coords.length
        };

        ctx.fillStyle = '#1f2937';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(pasto.pastoNome, centroid.x, centroid.y);
      } catch (e) {
        console.error('Erro ao desenhar pasto:', e);
      }
    });
  };

  const handleCanvasClick = (e) => {
    if (!drawing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newPoints = [...points, { x, y }];
    setPoints(newPoints);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();

    if (newPoints.length > 1) {
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(newPoints[newPoints.length - 2].x, newPoints[newPoints.length - 2].y);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  };

  const startDrawing = () => {
    setError('');
    if (!currentPasto.trim()) {
      setError('Digite o nome do pasto');
      return;
    }
    setDrawing(true);
    setPoints([]);
  };

  const finishDrawing = async () => {
    if (points.length < 3) {
      setError('O pasto precisa de pelo menos 3 pontos');
      return;
    }

    try {
      const novoPasto = {
        pastoNome: currentPasto,
        invernada: { invernadaId: invernada.invernadaId },
        coordenadas: JSON.stringify(points),
        pastoStatus: 'livre'
      };

      const response = await pastoService.insert(novoPasto);
      if (response.status >= 400) {
        setError(response.message);
        return;
      }

      setCurrentPasto('');
      setPoints([]);
      setDrawing(false);
      loadPastos();
      initializeCanvas();
    } catch (err) {
      setError('Erro ao salvar pasto');
    }
  };

  const cancelDrawing = () => {
    setDrawing(false);
    setPoints([]);
    setCurrentPasto('');
    initializeCanvas();
  };

  const handleDeletePasto = async (pastoId) => {
    if (!confirm('Deseja excluir este pasto?')) return;

    try {
      const response = await pastoService.delete(pastoId);
      if (response.status >= 400) {
        setError(response.message);
        return;
      }
      loadPastos();
      initializeCanvas();
    } catch (err) {
      setError('Erro ao excluir pasto');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-4xl max-h-screen overflow-y-auto shadow-2xl">
        <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white">
          <div>
            <h3 className="text-2xl font-bold text-gray-800">Mapa da Fazenda</h3>
            <p className="text-sm text-gray-600">{invernada.invernadaNome}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <span className="text-2xl">×</span>
          </button>
        </div>

        <div className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
              <Info className="h-5 w-5" />
              {error}
            </div>
          )}

          {!drawing ? (
            <div className="flex gap-3 flex-wrap">
              <input
                type="text"
                placeholder="Nome do pasto (ex: Pasto Norte)"
                value={currentPasto}
                onChange={(e) => setCurrentPasto(e.target.value)}
                className="flex-1 min-w-[200px] border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500"
              />
              <button
                onClick={startDrawing}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg flex items-center gap-2 font-medium"
              >
                <Grid3X3 className="h-5 w-5" />
                Desenhar Pasto
              </button>
            </div>
          ) : (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-blue-700 text-sm flex justify-between items-center">
              <span>Clique no canvas para marcar os pontos do pasto. Mínimo 3 pontos.</span>
              <div className="flex gap-2">
                <button
                  onClick={finishDrawing}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-1 rounded text-sm font-medium"
                >
                  Concluir
                </button>
                <button
                  onClick={cancelDrawing}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-1 rounded text-sm font-medium"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}

          <div className="border-2 border-gray-200 rounded-lg overflow-hidden bg-green-50">
            <canvas
              ref={canvasRef}
              onClick={handleCanvasClick}
              className={`w-full border-none ${drawing ? 'cursor-crosshair' : 'cursor-default'}`}
              style={{ display: 'block' }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pastos.map((pasto) => (
              <div key={pasto.pastoId} className="bg-white border-2 rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-bold text-gray-800">{pasto.pastoNome}</h4>
                    <p className={`text-sm font-medium ${
                      pasto.pastoStatus === 'livre' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      Status: {pasto.pastoStatus === 'livre' ? 'Livre' : 'Ocupado'}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeletePasto(pasto.pastoId)}
                    className="text-red-600 hover:bg-red-50 p-2 rounded transition-colors"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 border-t bg-gray-50 flex gap-3 sticky bottom-0">
          <button
            onClick={onClose}
            className="flex-1 border border-gray-300 text-gray-700 rounded-lg px-4 py-2 font-medium hover:bg-gray-100 transition-colors"
          >
            Fechar
          </button>
          <button
            onClick={() => {
              onSave();
              onClose();
            }}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white rounded-lg px-4 py-2 font-medium flex items-center justify-center gap-2"
          >
            <Save className="h-5 w-5" />
            Salvar e Fechar
          </button>
        </div>
      </div>
    </div>
  );
}