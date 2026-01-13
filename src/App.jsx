import { Routes, Route } from 'react-router-dom';
import { FazendaProvider, useFazenda } from './context/FazendaContext';
import Layout from './components/Layout';
import FazendaSelector from './components/FazendaSelector';
import Dashboard from './pages/Dashboard';
import Fazendas from './pages/Fazendas';
import Gados from './pages/Gados';
import Invernadas from './pages/Invernadas';
import Impressao from './pages/Impressao';

function AppRoutes() {
  const { fazendaSelecionada } = useFazenda();

  if (!fazendaSelecionada) {
    return <FazendaSelector />;
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/fazendas" element={<Fazendas />} />
        <Route path="/gados" element={<Gados />} />
        <Route path="/invernadas" element={<Invernadas />} />
        <Route path="/impressao" element={<Impressao />} />
      </Routes>
    </Layout>
  );
}

function App() {
  return (
    <FazendaProvider>
      <AppRoutes />
    </FazendaProvider>
  );
}

export default App;
