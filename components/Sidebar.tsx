import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, CalendarDays, BedDouble, ShoppingCart, FileBarChart, Settings, Banknote, Package, CalendarRange, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';

const Sidebar: React.FC = () => {
  const { currentUser } = useApp();
  
  const navClass = ({ isActive }: { isActive: boolean }) => 
    `flex items-center space-x-3 p-3 rounded-lg transition-colors ${
      isActive ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
    }`;

  const isAdmin = currentUser.role === 'admin';

  return (
    <div className="w-64 bg-slate-900 h-screen flex flex-col text-slate-300 fixed left-0 top-0 overflow-y-auto z-50">
      <div className="p-6 border-b border-slate-700">
        <h1 className="text-2xl font-bold text-white flex items-center">
          <span className="bg-indigo-500 w-2 h-8 mr-2 rounded-sm block"></span>
          Aroma a Vid
        </h1>
        <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider">Complejo Turístico</p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {/* 1. Dashboard */}
        <NavLink to="/" className={navClass}>
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </NavLink>
        
        {/* 2. Reservas */}
        <NavLink to="/bookings" className={navClass}>
          <CalendarDays size={20} />
          <span>Reservas</span>
        </NavLink>

        {/* 3. Calendario */}
        <NavLink to="/calendar" className={navClass}>
          <CalendarRange size={20} />
          <span>Calendario</span>
        </NavLink>

        {/* 4. Departamentos */}
        <NavLink to="/rooms" className={navClass}>
          <BedDouble size={20} />
          <span>Departamentos</span>
        </NavLink>

        {/* 5. Clientes */}
        <NavLink to="/clients" className={navClass}>
          <Users size={20} />
          <span>Clientes</span>
        </NavLink>

        {/* 6. Tienda */}
        <NavLink to="/pos" className={navClass}>
          <ShoppingCart size={20} />
          <span>Tienda / POS</span>
        </NavLink>

        {/* Admin Only Modules */}
        {isAdmin && (
          <>
            <div className="pt-4 pb-2">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider px-3">Administración</p>
            </div>

            <NavLink to="/finances" className={navClass}>
              <Banknote size={20} />
              <span>Finanzas</span>
            </NavLink>

            <NavLink to="/stock" className={navClass}>
              <Package size={20} />
              <span>Control Stock</span>
            </NavLink>

            <NavLink to="/reports" className={navClass}>
              <FileBarChart size={20} />
              <span>Reportes</span>
            </NavLink>
          </>
        )}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <NavLink to="/settings" className={navClass}>
          <Settings size={20} />
          <span>Configuración</span>
        </NavLink>
        <div className="mt-4 flex items-center space-x-3 px-3 bg-slate-800 p-2 rounded-lg">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${isAdmin ? 'bg-indigo-500' : 'bg-emerald-500'}`}>
             {currentUser.name.charAt(0)}
          </div>
          <div>
            <p className="text-sm text-white font-medium">{currentUser.name}</p>
            <p className="text-xs text-slate-400 capitalize">{currentUser.role === 'admin' ? 'Administrador' : 'Recepcionista'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;