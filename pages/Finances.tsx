import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DollarSign, ShoppingBag, Home, TrendingUp, Calendar } from 'lucide-react';

const Finances: React.FC = () => {
  const { reservations, sales } = useApp();
  const [timeFilter, setTimeFilter] = useState<'day' | 'week' | 'month' | 'year'>('month');

  // Helper to filter by date
  const isWithinTimeframe = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    
    // Normalize to start of day for accurate comparison
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const n = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (timeFilter === 'day') {
        return d.getTime() === n.getTime();
    }
    if (timeFilter === 'week') {
        const oneWeekAgo = new Date(n);
        oneWeekAgo.setDate(n.getDate() - 7);
        return d >= oneWeekAgo && d <= n;
    }
    if (timeFilter === 'month') {
        return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear();
    }
    if (timeFilter === 'year') {
        return d.getFullYear() === n.getFullYear();
    }
    return true;
  };

  // Calculate Reservation Revenue based on Check-In date for simplicity in this demo
  const filteredReservations = reservations.filter(r => isWithinTimeframe(r.checkIn));
  const roomRevenue = filteredReservations.reduce((acc, curr) => acc + curr.totalAmount, 0);

  // Calculate POS Revenue
  const filteredSales = sales.filter(s => isWithinTimeframe(s.date));
  const shopRevenue = filteredSales.reduce((acc, curr) => acc + curr.total, 0);

  // Total
  const totalRevenue = roomRevenue + shopRevenue;

  const getFilterLabel = () => {
      switch(timeFilter) {
          case 'day': return 'Hoy';
          case 'week': return 'Últimos 7 días';
          case 'month': return 'Este Mes';
          case 'year': return 'Este Año';
      }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-slate-800">Finanzas</h2>
        
        <div className="flex bg-white rounded-lg border border-slate-200 p-1">
            <button onClick={() => setTimeFilter('day')} className={`px-4 py-1 rounded text-sm font-medium ${timeFilter === 'day' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}>Diario</button>
            <button onClick={() => setTimeFilter('week')} className={`px-4 py-1 rounded text-sm font-medium ${timeFilter === 'week' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}>Semanal</button>
            <button onClick={() => setTimeFilter('month')} className={`px-4 py-1 rounded text-sm font-medium ${timeFilter === 'month' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}>Mensual</button>
            <button onClick={() => setTimeFilter('year')} className={`px-4 py-1 rounded text-sm font-medium ${timeFilter === 'year' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}>Anual</button>
        </div>
      </div>

      <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg flex items-center text-slate-600 mb-6">
          <Calendar size={20} className="mr-2" />
          <span>Mostrando datos para: <strong>{getFilterLabel()}</strong></span>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-indigo-100 text-indigo-600 rounded-lg">
              <Home size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Ingresos Deptos</p>
              <h3 className="text-2xl font-bold text-slate-800">${roomRevenue.toFixed(2)}</h3>
            </div>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div className="bg-indigo-500 h-full" style={{ width: totalRevenue > 0 ? `${(roomRevenue / totalRevenue) * 100}%` : '0%' }}></div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-emerald-100 text-emerald-600 rounded-lg">
              <ShoppingBag size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Ingresos Tienda</p>
              <h3 className="text-2xl font-bold text-slate-800">${shopRevenue.toFixed(2)}</h3>
            </div>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full" style={{ width: totalRevenue > 0 ? `${(shopRevenue / totalRevenue) * 100}%` : '0%' }}></div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-slate-100 text-slate-600 rounded-lg">
              <TrendingUp size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Total</p>
              <h3 className="text-2xl font-bold text-slate-800">${totalRevenue.toFixed(2)}</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Details Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Room Transactions */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50">
            <h3 className="font-bold text-slate-700">Reservas ({getFilterLabel()})</h3>
          </div>
          <div className="overflow-y-auto max-h-80">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="p-3">Reserva</th>
                  <th className="p-3">Depto</th>
                  <th className="p-3">Check-In</th>
                  <th className="p-3 text-right">Monto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredReservations.length > 0 ? filteredReservations.map(res => (
                  <tr key={res.id} className="text-sm">
                    <td className="p-3 font-medium">#{res.id}</td>
                    <td className="p-3">{useApp().getRoomById(res.roomId)?.number}</td>
                    <td className="p-3 text-slate-500">{res.checkIn}</td>
                    <td className="p-3 text-right font-semibold">${res.totalAmount}</td>
                  </tr>
                )) : (
                    <tr><td colSpan={4} className="p-4 text-center text-slate-400">Sin movimientos</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Shop Transactions */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50">
            <h3 className="font-bold text-slate-700">Ventas Tienda ({getFilterLabel()})</h3>
          </div>
          <div className="overflow-y-auto max-h-80">
             <table className="w-full text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="p-3">Fecha</th>
                  <th className="p-3">Items</th>
                  <th className="p-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSales.length > 0 ? filteredSales.slice().reverse().map(sale => (
                  <tr key={sale.id} className="text-sm">
                    <td className="p-3 text-slate-500">{new Date(sale.date).toLocaleDateString()}</td>
                    <td className="p-3 text-slate-600">
                      {sale.items.length} productos
                    </td>
                    <td className="p-3 text-right font-semibold text-emerald-600">${sale.total.toFixed(2)}</td>
                  </tr>
                )) : (
                  <tr><td colSpan={3} className="p-4 text-center text-slate-400">Sin ventas</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Finances;