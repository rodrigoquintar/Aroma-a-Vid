
import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ReservationStatus, Reservation, RoomStatus, PaymentStatus, Room, Client } from '../types';
import { Search, Plus, Filter, LogIn, LogOut, CreditCard, ChevronLeft, ChevronRight, UserPlus, Trash2, AlertTriangle } from 'lucide-react';

// Custom Mini Calendar Component for Date Selection
const MiniCalendar = ({ 
    selectedDate, 
    onChange, 
    label 
}: { 
    selectedDate: string, 
    onChange: (date: string) => void,
    label: string 
}) => {
    const [viewDate, setViewDate] = useState(selectedDate ? new Date(selectedDate) : new Date());
    
    // Normalize "Today" to midnight for comparison
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    useEffect(() => {
        if (selectedDate) {
            // Fix timezone offset issues by parsing explicitly
            const [y, m, d] = selectedDate.split('-').map(Number);
            setViewDate(new Date(y, m - 1, d));
        }
    }, [selectedDate]);

    const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
    const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay(); // 0 = Sun

    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const startDay = getFirstDayOfMonth(year, month); // Adjust if week starts on Mon

    const handlePrevMonth = (e: React.MouseEvent) => {
        e.preventDefault();
        setViewDate(new Date(year, month - 1, 1));
    };

    const handleNextMonth = (e: React.MouseEvent) => {
        e.preventDefault();
        setViewDate(new Date(year, month + 1, 1));
    };

    const handleDayClick = (day: number, isPast: boolean) => {
        if (isPast) return;
        // Construct YYYY-MM-DD
        const m = (month + 1).toString().padStart(2, '0');
        const d = day.toString().padStart(2, '0');
        onChange(`${year}-${m}-${d}`);
    };

    const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

    return (
        <div className="border border-slate-200 rounded-lg p-3 bg-white w-full">
            <label className="block text-sm font-medium text-slate-700 mb-2">{label}</label>
            
            {/* Calendar Header with Arrows on Sides */}
            <div className="flex justify-between items-center mb-2 bg-slate-50 p-1 rounded">
                <button onClick={handlePrevMonth} className="p-1 hover:bg-slate-200 rounded text-slate-600">
                    <ChevronLeft size={16} />
                </button>
                <span className="font-semibold text-sm text-slate-800">{monthNames[month]} {year}</span>
                <button onClick={handleNextMonth} className="p-1 hover:bg-slate-200 rounded text-slate-600">
                    <ChevronRight size={16} />
                </button>
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-1 text-center">
                {['D','L','M','M','J','V','S'].map((d, i) => (
                    <div key={i} className="text-[10px] text-slate-400 font-bold">{d}</div>
                ))}
                
                {/* Empty cells for start padding */}
                {Array.from({ length: startDay }).map((_, i) => (
                    <div key={`empty-${i}`} />
                ))}

                {/* Days */}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const dateToCheck = new Date(year, month, day);
                    const isPast = dateToCheck < today;
                    const isToday = dateToCheck.getTime() === today.getTime();
                    
                    // Check if selected
                    const mStr = (month + 1).toString().padStart(2, '0');
                    const dStr = day.toString().padStart(2, '0');
                    const dateStr = `${year}-${mStr}-${dStr}`;
                    const isSelected = selectedDate === dateStr;
                    
                    return (
                        <button
                            key={day}
                            type="button"
                            onClick={() => handleDayClick(day, isPast)}
                            disabled={isPast}
                            className={`h-7 w-7 text-xs rounded-full flex items-center justify-center transition-all
                                ${isSelected 
                                    ? 'bg-indigo-600 text-white font-bold shadow-md transform scale-105' 
                                    : isPast 
                                        ? 'text-slate-300 cursor-not-allowed bg-slate-50' 
                                        : 'text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 font-medium'
                                }
                                ${!isSelected && isToday ? 'border-2 border-indigo-400 font-bold text-indigo-600' : ''}
                            `}
                        >
                            {day}
                        </button>
                    )
                })}
            </div>
        </div>
    );
};

const Bookings: React.FC = () => {
  const { reservations, rooms, clients, updateReservationStatus, addReservation, addClient, deleteReservation } = useApp();
  const [filter, setFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);

  // Delete State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [reservationToDelete, setReservationToDelete] = useState<string | null>(null);

  // --- New Reservation State ---
  const [dates, setDates] = useState<{checkIn: string, checkOut: string}>({ checkIn: '', checkOut: '' });
  const [availableRooms, setAvailableRooms] = useState<Room[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [deposit, setDeposit] = useState<number>(0);
  const [discount, setDiscount] = useState<number>(0);
  
  // New Client State within Modal
  const [isAddingClient, setIsAddingClient] = useState(false);
  const [newClient, setNewClient] = useState<Partial<Client>>({ firstName: '', lastName: '', phone: '', documentNumber: '' });

  // ----------------------------------

  useEffect(() => {
    if (dates.checkIn && dates.checkOut) {
        checkAvailability();
    } else {
        setAvailableRooms([]);
    }
  }, [dates]);

  const resetModal = () => {
    setDates({ checkIn: '', checkOut: '' });
    setAvailableRooms([]);
    setSelectedRoomId('');
    setSelectedClientId('');
    setDeposit(0);
    setDiscount(0);
    setIsAddingClient(false);
    setNewClient({ firstName: '', lastName: '', phone: '', documentNumber: '' });
    setShowModal(false);
  };

  const checkAvailability = () => {
      if (dates.checkIn > dates.checkOut) {
          setAvailableRooms([]);
          return;
      }

      const start = new Date(dates.checkIn + 'T00:00:00');
      const end = new Date(dates.checkOut + 'T00:00:00');

      const available = rooms.filter(room => {
          const hasConflict = reservations.some(res => {
              if (res.roomId !== room.id || res.status === ReservationStatus.CANCELLED) return false;
              
              const resStart = new Date(res.checkIn + 'T00:00:00');
              const resEnd = new Date(res.checkOut + 'T00:00:00');

              return start < resEnd && end > resStart;
          });
          return !hasConflict;
      });

      setAvailableRooms(available);
  };

  const handleSaveClient = () => {
      if (!newClient.firstName || !newClient.lastName) {
          alert("Nombre y Apellido son obligatorios");
          return;
      }
      const client: Client = {
          id: `c-${Date.now()}`,
          firstName: newClient.firstName || '',
          lastName: newClient.lastName || '',
          phone: newClient.phone || '',
          documentNumber: newClient.documentNumber || ''
      };
      addClient(client);
      setSelectedClientId(client.id);
      setIsAddingClient(false);
  };

  const handleCreateReservation = () => {
     if(!selectedRoomId) {
         alert("Debe seleccionar un departamento.");
         return;
     }
     if(!selectedClientId) {
         alert("Debe seleccionar un cliente.");
         return;
     }

     const room = rooms.find(r => r.id === selectedRoomId);
     if(!room) return;

     // Calculate Total with Discount
     const diffTime = Math.abs(new Date(dates.checkOut).getTime() - new Date(dates.checkIn).getTime());
     const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
     
     const subtotal = diffDays * room.pricePerNight;
     const discountAmount = subtotal * (discount / 100);
     const finalTotal = subtotal - discountAmount;
     
     const res: Reservation = {
         id: `r${Date.now()}`, // Simple ID
         clientId: selectedClientId,
         roomId: selectedRoomId,
         checkIn: dates.checkIn,
         checkOut: dates.checkOut,
         status: ReservationStatus.CONFIRMED,
         totalAmount: finalTotal,
         deposit: deposit,
         discount: discount,
         paymentStatus: PaymentStatus.PENDING,
         storeCharges: 0
     };
     addReservation(res);
     resetModal();
  };

  const requestDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setReservationToDelete(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (reservationToDelete) {
        deleteReservation(reservationToDelete);
        setShowDeleteModal(false);
        setReservationToDelete(null);
    }
  };

  const filteredReservations = filter === 'all' 
    ? reservations 
    : reservations.filter(r => r.status === filter);

  const getStatusBadge = (status: ReservationStatus) => {
    switch (status) {
      case ReservationStatus.CONFIRMED: return 'bg-blue-100 text-blue-800';
      case ReservationStatus.CHECKED_IN: return 'bg-purple-100 text-purple-800';
      case ReservationStatus.CHECKED_OUT: return 'bg-gray-100 text-gray-800';
      case ReservationStatus.CANCELLED: return 'bg-red-100 text-red-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-3xl font-bold text-slate-800">Reservas</h2>
        <button 
            onClick={() => setShowModal(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-indigo-700 transition"
        >
          <Plus size={18} className="mr-2" />
          Nueva Reserva
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Buscar por cliente o ID..." 
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="flex items-center gap-2">
            <Filter size={18} className="text-slate-400" />
            <select 
                className="border border-slate-200 rounded-lg py-2 px-3 focus:outline-none"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
            >
                <option value="all">Todos los estados</option>
                <option value={ReservationStatus.CONFIRMED}>Confirmadas</option>
                <option value={ReservationStatus.CHECKED_IN}>En Casa (Checked In)</option>
                <option value={ReservationStatus.CHECKED_OUT}>Finalizadas</option>
            </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-sm uppercase tracking-wider">
                <th className="p-4 font-semibold">ID</th>
                <th className="p-4 font-semibold">Cliente</th>
                <th className="p-4 font-semibold">Depto</th>
                <th className="p-4 font-semibold">Check-In</th>
                <th className="p-4 font-semibold">Check-Out</th>
                <th className="p-4 font-semibold">Estado</th>
                <th className="p-4 font-semibold">Seña</th>
                <th className="p-4 font-semibold">Total</th>
                <th className="p-4 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredReservations.map((res) => {
                  const client = clients.find(c => c.id === res.clientId);
                  const room = rooms.find(r => r.id === res.roomId);
                  return (
                    <tr key={res.id} className="hover:bg-slate-50 transition text-sm">
                        <td className="p-4 font-medium text-slate-800">#{res.id}</td>
                        <td className="p-4 text-slate-600">
                            <div className="font-medium text-slate-800">{client?.firstName} {client?.lastName}</div>
                            <div className="text-xs text-slate-500 flex items-center mt-1">
                                {client?.phone}
                            </div>
                        </td>
                        <td className="p-4 text-slate-600 font-medium">{room?.number}</td>
                        <td className="p-4 text-slate-600">{res.checkIn}</td>
                        <td className="p-4 text-slate-600">{res.checkOut}</td>
                        <td className="p-4">
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${getStatusBadge(res.status)}`}>
                                {res.status}
                            </span>
                        </td>
                         <td className="p-4 text-slate-600">
                            {res.deposit ? `$${res.deposit}` : '-'}
                        </td>
                        <td className="p-4 text-slate-800 font-bold">
                            ${res.totalAmount + (res.storeCharges || 0)}
                            {res.discount ? <span className="block text-[10px] text-green-600 font-normal">(-{res.discount}%)</span> : null}
                        </td>
                        <td className="p-4 text-right flex justify-end items-center">
                            {res.status === ReservationStatus.CONFIRMED && (
                                <button 
                                    onClick={() => updateReservationStatus(res.id, ReservationStatus.CHECKED_IN)}
                                    title="Check In"
                                    className="p-2 bg-emerald-50 text-emerald-600 rounded hover:bg-emerald-100 mr-2 transition-colors"
                                >
                                    <LogIn size={18} />
                                </button>
                            )}
                            {res.status === ReservationStatus.CHECKED_IN && (
                                <button 
                                    onClick={() => updateReservationStatus(res.id, ReservationStatus.CHECKED_OUT)}
                                    title="Check Out & Pay"
                                    className="p-2 bg-slate-100 text-slate-600 rounded hover:bg-slate-200 mr-2 transition-colors"
                                >
                                    <LogOut size={18} />
                                </button>
                            )}
                            <button 
                                onClick={(e) => requestDelete(e, res.id)}
                                title="Eliminar Reserva"
                                className="p-2 bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors"
                            >
                                <Trash2 size={18} />
                            </button>
                        </td>
                    </tr>
                  );
              })}
            </tbody>
          </table>
          {filteredReservations.length === 0 && (
              <div className="p-8 text-center text-slate-500">No se encontraron reservas.</div>
          )}
        </div>
      </div>

      {/* NEW RESERVATION MODAL */}
      {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
                  <div className="p-6 border-b border-slate-100 sticky top-0 bg-white z-10 flex justify-between items-center">
                      <h3 className="text-xl font-bold text-slate-800">Nueva Reserva</h3>
                      <button onClick={resetModal} className="text-slate-400 hover:text-slate-600">X</button>
                  </div>

                  <div className="p-6 space-y-6">
                       {/* 1. Custom Calendar Dates */}
                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                           <MiniCalendar 
                                label="Fecha Check-In"
                                selectedDate={dates.checkIn}
                                onChange={(d) => setDates(prev => ({ ...prev, checkIn: d }))}
                           />
                           <MiniCalendar 
                                label="Fecha Check-Out"
                                selectedDate={dates.checkOut}
                                onChange={(d) => setDates(prev => ({ ...prev, checkOut: d }))}
                           />
                       </div>

                       {/* 2. Available Departments */}
                       <div className="border-t border-slate-100 pt-4">
                          <label className="block text-sm font-medium text-slate-700 mb-2">Seleccionar Departamento</label>
                          {!dates.checkIn || !dates.checkOut ? (
                              <div className="p-3 text-center text-slate-400 text-sm bg-slate-50 rounded-lg">
                                  Seleccione fechas primero para ver disponibilidad.
                              </div>
                          ) : availableRooms.length > 0 ? (
                              <select 
                                className="w-full border rounded-lg p-3 bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                                value={selectedRoomId}
                                onChange={(e) => setSelectedRoomId(e.target.value)}
                              >
                                  <option value="">-- Seleccione un depto disponible --</option>
                                  {availableRooms.map(room => (
                                      <option key={room.id} value={room.id}>
                                          {room.number} - {room.type} (Cap: {room.capacity}) - ${room.pricePerNight}/noche
                                      </option>
                                  ))}
                              </select>
                          ) : (
                              <div className="p-3 text-center text-rose-500 bg-rose-50 rounded-lg text-sm border border-rose-100">
                                  No hay departamentos disponibles para estas fechas.
                              </div>
                          )}
                       </div>

                       {/* 3. Client Selection */}
                       <div className="border-t border-slate-100 pt-4">
                           <div className="flex justify-between items-end mb-2">
                                <label className="block text-sm font-medium text-slate-700">Cliente</label>
                                {!isAddingClient && (
                                    <button 
                                        onClick={() => setIsAddingClient(true)} 
                                        className="text-indigo-600 text-xs font-semibold hover:underline flex items-center"
                                    >
                                        <UserPlus size={14} className="mr-1"/> Nuevo Cliente
                                    </button>
                                )}
                           </div>
                           
                           {isAddingClient ? (
                               <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-3">
                                   <div className="grid grid-cols-2 gap-3">
                                       <input type="text" placeholder="Nombre" className="w-full border rounded p-2 text-sm text-slate-900 bg-white" value={newClient.firstName} onChange={e => setNewClient({...newClient, firstName: e.target.value})}/>
                                       <input type="text" placeholder="Apellido" className="w-full border rounded p-2 text-sm text-slate-900 bg-white" value={newClient.lastName} onChange={e => setNewClient({...newClient, lastName: e.target.value})}/>
                                   </div>
                                   <div className="grid grid-cols-2 gap-3">
                                       <input type="text" placeholder="Documento / DNI" className="w-full border rounded p-2 text-sm text-slate-900 bg-white" value={newClient.documentNumber} onChange={e => setNewClient({...newClient, documentNumber: e.target.value})}/>
                                       <input type="text" placeholder="Teléfono" className="w-full border rounded p-2 text-sm text-slate-900 bg-white" value={newClient.phone} onChange={e => setNewClient({...newClient, phone: e.target.value})}/>
                                   </div>
                                   <div className="flex justify-end gap-2 pt-1">
                                       <button onClick={() => setIsAddingClient(false)} className="text-xs text-slate-500 hover:text-slate-700 px-2 py-1">Cancelar</button>
                                       <button onClick={handleSaveClient} className="bg-indigo-600 text-white text-xs px-3 py-1 rounded hover:bg-indigo-700">Guardar Cliente</button>
                                   </div>
                               </div>
                           ) : (
                               <select className="w-full border rounded-lg p-3 bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none" value={selectedClientId} onChange={e => setSelectedClientId(e.target.value)}>
                                  <option value="">-- Seleccionar Cliente --</option>
                                  {clients.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName} (DNI: {c.documentNumber})</option>)}
                               </select>
                           )}
                       </div>
                       
                       {/* 4. Deposit & Discount */}
                       <div className="border-t border-slate-100 pt-4 grid grid-cols-2 gap-4">
                           <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Seña (Monto abonado)</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">$</span>
                                    <input 
                                        type="number" 
                                        className="w-full border rounded-lg p-2 pl-6 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 bg-white" 
                                        value={deposit}
                                        onChange={e => setDeposit(Number(e.target.value))}
                                    />
                                </div>
                           </div>
                           <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Descuento (%)</label>
                                <div className="relative">
                                    <input 
                                        type="number"
                                        min="0"
                                        max="100"
                                        className="w-full border rounded-lg p-2 pr-6 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 bg-white" 
                                        value={discount}
                                        onChange={e => setDiscount(Number(e.target.value))}
                                    />
                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">%</span>
                                </div>
                           </div>
                       </div>
                  </div>

                  <div className="p-6 border-t border-slate-100 bg-slate-50 rounded-b-xl flex justify-end gap-3">
                      <button onClick={resetModal} className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">Cancelar</button>
                      <button 
                        onClick={handleCreateReservation} 
                        disabled={!selectedRoomId || !selectedClientId} 
                        className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-colors"
                      >
                          Confirmar Reserva
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* DELETE MODAL */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 px-4 backdrop-blur-sm">
            <div className="bg-white p-6 rounded-xl w-full max-w-sm shadow-2xl text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 text-red-600">
                    <AlertTriangle size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">¿Eliminar Reserva?</h3>
                <p className="text-slate-500 mb-6 text-sm">
                    Esta acción es irreversible. ¿Está seguro de que desea eliminar esta reserva?
                </p>
                
                <div className="flex gap-3 justify-center">
                    <button 
                        onClick={() => setShowDeleteModal(false)}
                        className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-lg font-semibold hover:bg-slate-200 transition-colors"
                    >
                        Cancelar
                    </button>
                    <button 
                        onClick={confirmDelete}
                        className="flex-1 py-2.5 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 shadow-md transition-colors"
                    >
                        Sí, Eliminar
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default Bookings;
