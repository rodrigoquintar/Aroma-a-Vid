
import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, CalendarDays, BedDouble, ShoppingCart, FileBarChart, Settings, Banknote, Package, CalendarRange, Users, Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const Sidebar: React.FC = () => {
  const { currentUser } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  
  const navClass = ({ isActive }: { isActive: boolean }) => 
    `flex items-center space-x-3 p-3 rounded-lg transition-colors ${
      isActive ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
    }`;

  const isAdmin = currentUser.role === 'admin';

  // Function to close sidebar when a link is clicked (mobile UX)
  const handleNavClick = () => {
      setIsOpen(false);
  };

  return (
    <>
        {/* Mobile Toggle Button (Visible only on mobile) */}
        <button 
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden fixed top-4 left-4 z-50 p-2 bg-indigo-600 text-white rounded-lg shadow-lg"
        >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Overlay for mobile when sidebar is open */}
        {isOpen && (
            <div 
                className="fixed inset-0 bg-black/50 z-40 md:hidden"
                onClick={() => setIsOpen(false)}
            />
        )}

        {/* Sidebar Container */}
        <div className={`
            fixed top-0 left-0 h-screen bg-slate-900 text-slate-300 w-64 flex flex-col z-50 overflow-y-auto
            transition-transform duration-300 ease-in-out
            ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}>
          <div className="p-6 border-b border-slate-700 mt-10 md:mt-0">
            <h1 className="text-2xl font-bold text-white flex items-center">
              <span className="bg-indigo-500 w-2 h-8 mr-2 rounded-sm block"></span>
              Aroma a Vid
            </h1>
            <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider">Complejo Turístico</p>
          </div>

          <nav className="flex-1 p-4 space-y-2">
            {/* 1. Dashboard */}
            <NavLink to="/" className={navClass} onClick={handleNavClick}>
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </NavLink>
            
            {/* 2. Reservas */}
            <NavLink to="/bookings" className={navClass} onClick={handleNavClick}>
              <CalendarDays size={20} />
              <span>Reservas</span>
            </NavLink>

            {/* 3. Calendario */}
            <NavLink to="/calendar" className={navClass} onClick={handleNavClick}>
              <CalendarRange size={20} />
              <span>Calendario</span>
            </NavLink>

            {/* 4. Departamentos */}
            <NavLink to="/rooms" className={navClass} onClick={handleNavClick}>
              <BedDouble size={20} />
              <span>Departamentos</span>
            </NavLink>

            {/* 5. Clientes */}
            <NavLink to="/clients" className={navClass} onClick={handleNavClick}>
              <Users size={20} />
              <span>Clientes</span>
            </NavLink>

            {/* 6. Tienda */}
            <NavLink to="/pos" className={navClass} onClick={handleNavClick}>
              <ShoppingCart size={20} />
              <span>Tienda / POS</span>
            </NavLink>

            {/* Admin Only Modules */}
            {isAdmin && (
              <>
                <div className="pt-4 pb-2">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider px-3">Administración</p>
                </div>

                <NavLink to="/finances" className={navClass} onClick={handleNavClick}>
                  <Banknote size={20} />
                  <span>Finanzas</span>
                </NavLink>

                <NavLink to="/stock" className={navClass} onClick={handleNavClick}>
                  <Package size={20} />
                  <span>Control Stock</span>
                </NavLink>

                <NavLink to="/reports" className={navClass} onClick={handleNavClick}>
                  <FileBarChart size={20} />
                  <span>Reportes</span>
                </NavLink>
              </>
            )}
          </nav>

          <div className="p-4 border-t border-slate-700">
            <NavLink to="/settings" className={navClass} onClick={handleNavClick}>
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
    </>
  );
};

export default Sidebar;
