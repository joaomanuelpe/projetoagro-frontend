import { Link, useLocation } from 'react-router-dom';
import { Home, Warehouse, Beef, Sprout, LogOut } from 'lucide-react';
import { useFazenda } from '../context/FazendaContext';

export default function Layout({ children }) {
  const location = useLocation();
  const { fazendaSelecionada, limparFazenda } = useFazenda();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: Home },
    { path: '/fazendas', label: 'Fazendas', icon: Warehouse },
    { path: '/gados', label: 'Gados', icon: Beef },
    { path: '/invernadas', label: 'Invernadas', icon: Sprout },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-green-50 to-emerald-50">
      <header className="bg-gradient-to-r from-green-700 to-emerald-600 text-white shadow-lg">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Sprout className="h-8 w-8" />
              <div>
                <h1 className="text-2xl font-bold">AgroControl</h1>
                <p className="text-sm text-green-100">Sistema de Gestão de Rebanho</p>
              </div>
            </div>
            
            {fazendaSelecionada && (
              <div className="flex items-center space-x-4 bg-white/10 backdrop-blur-sm px-6 py-3 rounded-lg">
                <div className="text-right">
                  <p className="text-xs text-green-100">Fazenda Selecionada</p>
                  <p className="font-bold text-white">{fazendaSelecionada.fazendaNome}</p>
                </div>
                <button
                  onClick={limparFazenda}
                  className="bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors"
                  title="Trocar fazenda"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
      
      <nav className="bg-white border-b border-green-200 shadow-sm">
        <div className="container mx-auto px-6">
          <div className="flex space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.path;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-2 px-6 py-4 transition-all duration-200 border-b-2 ${
                    active
                      ? 'border-green-600 text-green-700 bg-green-50'
                      : 'border-transparent text-gray-600 hover:text-green-600 hover:bg-green-50'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
      
      <main className="container mx-auto px-6 py-8">{children}</main>
      
      <footer className="bg-white border-t border-green-200 mt-12">
        <div className="container mx-auto px-6 py-4 text-center text-gray-600 text-sm">
          <p>AgroControl - Sistema de Gestão de Rebanho © 2025</p>
        </div>
      </footer>
    </div>
  );
}
