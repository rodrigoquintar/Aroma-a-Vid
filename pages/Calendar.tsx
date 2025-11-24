import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Reservation, ReservationStatus } from '../types';

const Calendar: React.FC = () => {
  const { rooms, reservations, clients } = useApp();
  const [currentDate, setCurrentDate] = useState(new Date());

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const daysInMonth = getDaysInMonth(currentDate);
  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const monthName = currentDate.toLocaleString('es-ES', { month: 'long', year: 'numeric' });

  const changeMonth = (delta: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + delta, 1));
  };

  // Helper to check if a room is occupied on a specific day
  const getReservationForDay = (roomId: string, day: number): Reservation | undefined => {
    const targetDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    
    // Normalize time for comparison
    targetDate.setHours(0, 0, 0, 0);

    return reservations.find(r => {
      if (r.roomId !== roomId || r.status === ReservationStatus.CANCELLED) return false;
      
      // Parse dates from string YYYY-MM-DD
      const [startYear, startMonth, startDay] = r.checkIn.split('-').map(Number);
      const [endYear, endMonth, endDay] = r.checkOut.split('-').map(Number);
      
      const startDate = new Date(startYear, startMonth - 1, startDay);
      const endDate = new Date(endYear, endMonth - 1, endDay);
      
      startDate.setHours(0,0,0,0);
      endDate.setHours(0,0,0,0);

      // Simple overlap logic: start <= target < end
      return targetDate >= startDate && targetDate <= endDate;
    });
  };

  const getCellStatus = (res: Reservation | undefined, day: number) => {
    if (!res) return 'bg-white'; // Free

    const targetDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    targetDate.setHours(0, 0, 0, 0);
    
    const [startYear, startMonth, startDay] = res.checkIn.split('-').map(Number);
    const [endYear, endMonth, endDay] = res.checkOut.split('-').map(Number);
    
    const startDate = new Date(startYear, startMonth - 1, startDay);
    const endDate = new Date(endYear, endMonth - 1, endDay);
    startDate.setHours(0,0,0,0);
    endDate.setHours(0,0,0,0);

    if (targetDate.getTime() === startDate.getTime()) return 'bg-indigo-200 border-l-4 border-indigo-600'; // Check In
    if (targetDate.getTime() === endDate.getTime()) return 'bg-slate-200'; // Check Out (usually half day, but marked gray here)
    
    return 'bg-red-100 text-red-800'; // Occupied
  };

  return (
    <div className="h-[calc(100vh-2rem)] flex flex-col space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-slate-800">Calendario de Ocupación</h2>
        <div className="flex items-center space-x-4 bg-white p-2 rounded-lg border border-slate-200 shadow-sm">
          <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-slate-100 rounded-full text-slate-600">
            <ChevronLeft size={20} />
          </button>
          {/* Changed text color here to text-slate-800 to ensure visibility */}
          <span className="text-lg font-semibold capitalize min-w-[150px] text-center text-slate-800">{monthName}</span>
          <button onClick={() => changeMonth(1)} className="p-2 hover:bg-slate-100 rounded-full text-slate-600">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-auto flex-1">
        <table className="w-full border-collapse">
          <thead className="bg-slate-50 sticky top-0 z-10">
            <tr>
              <th className="p-3 border-b border-r border-slate-200 min-w-[150px] text-left text-sm font-semibold text-slate-600 bg-slate-50 sticky left-0 z-20">
                Departamento
              </th>
              {daysArray.map(day => (
                <th key={day} className="p-2 border-b border-slate-200 min-w-[40px] text-center text-xs text-slate-500 font-medium">
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rooms.map(room => (
              <tr key={room.id} className="hover:bg-slate-50">
                <td className="p-3 border-b border-r border-slate-200 font-medium text-slate-700 sticky left-0 bg-white z-10">
                  {room.number}
                  <span className="block text-[10px] text-slate-400 font-normal">{room.type}</span>
                </td>
                {daysArray.map(day => {
                  const reservation = getReservationForDay(room.id, day);
                  const client = reservation ? clients.find(c => c.id === reservation.clientId) : null;
                  
                  return (
                    <td 
                      key={day} 
                      className={`border-b border-r border-slate-100 h-16 relative group transition-colors ${getCellStatus(reservation, day)}`}
                      title={reservation ? `Reserva #${reservation.id} - ${client?.firstName} ${client?.lastName}` : 'Disponible'}
                    >
                       {/* Only show name on start date to avoid clutter */}
                       {reservation && parseInt(reservation.checkIn.split('-')[2]) === day && (
                         <div className="absolute inset-0 flex items-center pl-1 overflow-hidden whitespace-nowrap z-0 pointer-events-none">
                            <span className="text-[10px] font-bold text-indigo-900 truncate">
                                {client?.lastName}
                            </span>
                         </div>
                       )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="flex gap-4 text-xs text-slate-600">
        <div className="flex items-center"><span className="w-3 h-3 bg-white border border-slate-300 mr-2"></span> Disponible</div>
        <div className="flex items-center"><span className="w-3 h-3 bg-indigo-200 border-l-4 border-indigo-600 mr-2"></span> Entrada (Check-in)</div>
        <div className="flex items-center"><span className="w-3 h-3 bg-red-100 mr-2"></span> Ocupado</div>
        <div className="flex items-center"><span className="w-3 h-3 bg-slate-200 mr-2"></span> Salida (Check-out)</div>
      </div>
    </div>
  );
};

export default Calendar;