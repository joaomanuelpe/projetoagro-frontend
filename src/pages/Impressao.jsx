import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Printer, Sprout, ArrowLeft } from 'lucide-react';
import InvernadaService from '../services/InvernadaService';

export default function Impressao() {
  const navigate = useNavigate();
  const [invernadas, setInvernadas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dataAtual, setDataAtual] = useState('');

  const invernadaService = new InvernadaService();

  useEffect(() => {
    loadData();
    const hoje = new Date().toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
    setDataAtual(hoje);
  }, []);

  const loadData = async () => {
    try {
      const data = await invernadaService.getAll();
      setInvernadas(data);
    } catch (error) {
      console.error('Erro ao carregar invernadas:', error);
    } finally {
      setLoading(false);
    }
  };

  const agruparPorFazenda = () => {
    const grupos = {};

    invernadas.forEach(inv => {
      const fazendaNome = inv.fazenda?.fazendaNome || 'Sem Fazenda';
      if (!grupos[fazendaNome]) {
        grupos[fazendaNome] = [];
      }
      grupos[fazendaNome].push(inv);
    });

    return grupos;
  };

  const handlePrint = () => {
    window.print();
  };

  const calcularTotaisFazenda = (invernadasFazenda) => {
    const totalCapacidade = invernadasFazenda.reduce((sum, inv) => sum + inv.invernadaTotal, 0);
    const totalAnimais = invernadasFazenda.reduce((sum, inv) => sum + (inv.gado?.gadoQtd || 0), 0);
    return { totalCapacidade, totalAnimais };
  };

  const calcularTotaisGerais = () => {
    const totalCapacidade = invernadas.reduce((sum, inv) => sum + inv.invernadaTotal, 0);
    const totalAnimais = invernadas.reduce((sum, inv) => sum + (inv.gado?.gadoQtd || 0), 0);
    return { totalCapacidade, totalAnimais };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  const fazendasAgrupadas = agruparPorFazenda();
  const totaisGerais = calcularTotaisGerais();

  return (
    <div className="space-y-6">
      <div className="no-print flex items-center justify-between bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-semibold transition-colors duration-200"
          >
            <ArrowLeft className="h-5 w-5" />
            Voltar
          </button>
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Relatório de Invernadas</h2>
            <p className="text-gray-600">Visualize e imprima o relatório completo das invernadas</p>
          </div>
        </div>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200 shadow-md hover:shadow-lg"
        >
          <Printer className="h-5 w-5" />
          Imprimir
        </button>
      </div>

      <div className="print-content bg-white rounded-xl shadow-md p-8">
        <div className="print-header text-center mb-8 pb-6 border-b-2 border-green-600">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Sprout className="h-10 w-10 text-green-600" />
            <h1 className="text-4xl font-bold text-gray-800">AgroControl</h1>
          </div>
          <h2 className="text-2xl font-semibold text-gray-700 mb-2">
            Relatório de Invernadas
          </h2>
          <p className="text-gray-600">Data de Emissão: {dataAtual}</p>
        </div>

        {Object.entries(fazendasAgrupadas).map(([fazendaNome, invernadasFazenda], idx) => {
          const { totalCapacidade, totalAnimais } = calcularTotaisFazenda(invernadasFazenda);

          return (
            <div key={idx} className="mb-10 fazenda-section">
              <div className="bg-green-600 text-white px-6 py-4 rounded-t-lg">
                <h3 className="text-2xl font-bold">{fazendaNome}</h3>
                <div className="flex gap-6 mt-2 text-sm">
                  <span>Total de Invernadas: {invernadasFazenda.length}</span>
                  <span>Capacidade Total: {totalCapacidade} animais</span>
                  <span>Animais Alocados: {totalAnimais}</span>
                </div>
              </div>

              <div className="border-2 border-green-600 rounded-b-lg overflow-hidden">
                <table className="w-full table-print">
                  <thead className="bg-green-50">
                    <tr>
                      <th className="px-6 py-4 text-left font-semibold text-gray-700">Invernada</th>
                      <th className="px-6 py-4 text-left font-semibold text-gray-700">Tipo de Gado</th>
                      <th className="px-6 py-4 text-left font-semibold text-gray-700">Categoria</th>
                      <th className="px-6 py-4 text-center font-semibold text-gray-700">Qtd. Animais</th>
                      <th className="px-6 py-4 text-center font-semibold text-gray-700">Capacidade</th>
                      <th className="px-6 py-4 text-center font-semibold text-gray-700">Ocupação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invernadasFazenda.map((inv, index) => {
                      const ocupacao = inv.gado ? ((inv.gado.gadoQtd / inv.invernadaTotal) * 100).toFixed(1) : 0;

                      return (
                        <tr
                          key={inv.invernadaId}
                          className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                        >
                          <td className="px-6 py-4 font-medium text-gray-800">
                            {inv.invernadaNome}
                          </td>
                          <td className="px-6 py-4 text-gray-700">
                            {inv.gado?.gadoNome || '-'}
                          </td>
                          <td className="px-6 py-4 text-gray-700">
                            {inv.gado?.gadoTipo || '-'}
                          </td>
                          <td className="px-6 py-4 text-center font-semibold text-green-700">
                            {inv.gado?.gadoQtd || 0}
                          </td>
                          <td className="px-6 py-4 text-center text-gray-700">
                            {inv.invernadaTotal}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className={`font-semibold ${ocupacao > 80 ? 'text-red-600' : ocupacao > 50 ? 'text-yellow-600' : 'text-green-600'}`}>
                              {ocupacao}%
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}

        <div className="mt-10 pt-6 border-t-2 border-gray-300">
          <div className="bg-gray-800 text-white px-6 py-4 rounded-lg">
            <h3 className="text-xl font-bold mb-3">Resumo Geral</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-gray-300 text-sm">Total de Fazendas</p>
                <p className="text-2xl font-bold">{Object.keys(fazendasAgrupadas).length}</p>
              </div>
              <div>
                <p className="text-gray-300 text-sm">Total de Invernadas</p>
                <p className="text-2xl font-bold">{invernadas.length}</p>
              </div>
              <div>
                <p className="text-gray-300 text-sm">Capacidade Total</p>
                <p className="text-2xl font-bold">{totaisGerais.totalCapacidade}</p>
              </div>
              <div>
                <p className="text-gray-300 text-sm">Animais Alocados</p>
                <p className="text-2xl font-bold">{totaisGerais.totalAnimais}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="print-footer mt-8 pt-4 border-t border-gray-300 text-center text-sm text-gray-600">
          <p>AgroControl - Sistema de Gestão de Rebanho</p>
          <p>Relatório gerado em {dataAtual}</p>
        </div>
      </div>

      <style>{`
        @media print {
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          body * {
            visibility: hidden;
          }

          .print-content,
          .print-content * {
            visibility: visible;
          }

          .print-content {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            box-shadow: none !important;
            border-radius: 0 !important;
            padding: 10px !important;
            margin: 0 !important;
          }

          .no-print {
            display: none !important;
          }

          body {
            background: white;
            margin: 0;
            padding: 0;
          }

          .print-header {
            margin-bottom: 15px !important;
            padding-bottom: 10px !important;
          }

          .print-header h1 {
            font-size: 24px !important;
            margin-bottom: 5px !important;
          }

          .print-header h2 {
            font-size: 18px !important;
            margin-bottom: 5px !important;
          }

          .print-header p {
            font-size: 12px !important;
          }

          .fazenda-section {
            margin-bottom: 20px !important;
            page-break-inside: avoid;
          }

          .fazenda-section > div:first-child {
            padding: 8px 12px !important;
          }

          .fazenda-section h3 {
            font-size: 16px !important;
            margin: 0 !important;
          }

          .fazenda-section > div:first-child .flex {
            margin-top: 5px !important;
            font-size: 10px !important;
          }

          .table-print {
            font-size: 10px !important;
            page-break-inside: auto;
          }

          .table-print thead {
            display: table-header-group;
          }

          .table-print tbody {
            display: table-row-group;
          }

          .table-print tr {
            page-break-inside: avoid;
            page-break-after: auto;
          }

          .table-print th,
          .table-print td {
            padding: 6px 8px !important;
            font-size: 10px !important;
          }

          .table-print th {
            font-weight: 600 !important;
          }

          .mt-10 {
            margin-top: 20px !important;
          }

          .pt-6 {
            padding-top: 10px !important;
          }

          .bg-gray-800 {
            padding: 10px 12px !important;
          }

          .bg-gray-800 h3 {
            font-size: 14px !important;
            margin-bottom: 8px !important;
          }

          .bg-gray-800 .grid {
            gap: 10px !important;
            font-size: 10px !important;
          }

          .bg-gray-800 p.text-2xl {
            font-size: 16px !important;
          }

          .print-footer {
            margin-top: 15px !important;
            padding-top: 8px !important;
            font-size: 9px !important;
          }

          .print-footer p {
            margin: 2px 0 !important;
          }

          @page {
            margin: 1cm;
            size: A4;
          }
        }

        @media screen {
          .table-print {
            font-size: inherit;
          }
        }
      `}</style>
    </div>
  );
}
