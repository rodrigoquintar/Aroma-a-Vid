
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Rooms from './pages/Rooms';
import Bookings from './pages/Bookings';
import Clients from './pages/Clients';
import POS from './pages/POS';
import Finances from './pages/Finances';
import Calendar from './pages/Calendar';
import Stock from './pages/Stock';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import { AppProvider } from './context/AppContext';

const App: React.FC = () => {
  return (
    <AppProvider>
      <HashRouter>
        <div className="flex min-h-screen bg-slate-100 font-sans">
          <Sidebar />
          
          <main className="flex-1 transition-all duration-300 ml-0 md:ml-64 p-4 md:p-8 overflow-y-auto">
            <div className="mt-12 md:mt-0">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/rooms" element={<Rooms />} />
                  <Route path="/bookings" element={<Bookings />} />
                  <Route path="/clients" element={<Clients />} />
                  <Route path="/pos" element={<POS />} />
                  <Route path="/finances" element={<Finances />} />
                  <Route path="/calendar" element={<Calendar />} />
                  <Route path="/stock" element={<Stock />} />
                  <Route path="/reports" element={<Reports />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </div>
          </main>
        </div>
      </HashRouter>
    </AppProvider>
  );
};

export default App;
