
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { RoomStatus, Room } from '../types';
import { Bed, User, Brush, Wrench, CheckCircle, Plus, Trash2, Edit, AlertTriangle, X } from 'lucide-react';

const Rooms: React.FC = () => {
  const { rooms, updateRoomStatus, addRoom, deleteRoom, updateRoom } = useApp();
  
  // Modals State
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  
  // Data State
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [roomToDelete, setRoomToDelete] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<Room>>({
    number: '',
    type: 'Suite Familiar',
    capacity: 2,
    pricePerNight: 100,
    description: '',
    status: RoomStatus.AVAILABLE
  });

  const getStatusColor = (status: RoomStatus) => {
    switch (status) {
      case RoomStatus.AVAILABLE: return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case RoomStatus.OCCUPIED: return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case RoomStatus.MAINTENANCE: return 'bg-rose-100 text-rose-800 border-rose-200';
      case RoomStatus.CLEANING: return 'bg-amber-100 text-amber-800 border-amber-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const openModal = (room?: Room) => {
      if (room) {
          setEditingRoom(room);
          setFormData(room);
      } else {
          setEditingRoom(null);
          setFormData({
            number: '',
            type: 'Suite Familiar',
            capacity: 2,
            pricePerNight: 100,
            description: '',
            status: RoomStatus.AVAILABLE
          });
      }
      setShowModal(true);
  };

  const handleSave = () => {
      if (!formData.number) return alert('El número/nombre es obligatorio');
      
      if (editingRoom) {
          updateRoom({ ...formData, id: editingRoom.id } as Room);
      } else {
          addRoom({ 
              ...formData, 
              id: `room-${Date.now()}`,
              status: RoomStatus.AVAILABLE 
          } as Room);
      }
      setShowModal(false);
  };

  // --- Nueva Lógica de Eliminación (Modal Personalizado) ---
  const requestDelete = (e: React.MouseEvent, id: string) => {
      e.preventDefault();
      e.stopPropagation();
      setRoomToDelete(id);
      setShowDeleteModal(true);
  };

  const confirmDelete = () => {
      if (roomToDelete) {
          deleteRoom(roomToDelete);
          setShowDeleteModal(false);
          setRoomToDelete(null);
      }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-slate-800">Gestión de Departamentos</h2>
        <button 
            onClick={() => openModal()}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-indigo-700 transition shadow-sm"
        >
            <Plus size={18} className="mr-2" />
            Agregar Departamento
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rooms.map((room) => (
          <div key={room.id} className="bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow flex flex-col">
            
            {/* Header Flexbox Simple */}
            <div className="flex justify-between items-start p-5 pb-2">
                <div className="pr-2">
                   <h3 className="text-xl font-bold text-slate-800 truncate" title={room.number}>{room.number}</h3>
                   <p className="text-sm text-slate-500 font-medium">{room.type}</p>
                </div>
                
                {/* Botones de Acción con colores de fondo explícitos para visibilidad */}
                <div className="flex gap-2">
                    <button 
                        type="button"
                        onClick={(e) => { e.stopPropagation(); openModal(room); }} 
                        className="h-9 w-9 flex items-center justify-center bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors border border-indigo-100"
                        title="Editar"
                    >
                        <Edit size={16} />
                    </button>
                    <button 
                        type="button"
                        onClick={(e) => requestDelete(e, room.id)} 
                        className="h-9 w-9 flex items-center justify-center bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors border border-red-100"
                        title="Eliminar"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            </div>

            <div className="p-5 pt-2 flex-1 flex flex-col">
              <div className="mb-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(room.status)}`}>
                    {room.status}
                  </span>
              </div>
              
              <div className="space-y-3 mb-6 flex-1 bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div className="flex items-center text-slate-700 text-sm">
                  <User size={16} className="mr-2 text-slate-400" />
                  <span className="font-medium">Capacidad: {room.capacity} personas</span>
                </div>
                <div className="flex items-center text-slate-700 text-sm">
                  <Bed size={16} className="mr-2 text-slate-400" />
                  <span className="font-medium">${room.pricePerNight} / noche</span>
                </div>
                {room.description && (
                     <p className="text-xs text-slate-500 mt-1 italic border-t border-slate-200 pt-2">{room.description}</p>
                )}
              </div>

              <div className="flex gap-2 mt-auto">
                {room.status === RoomStatus.CLEANING && (
                    <button 
                        onClick={() => updateRoomStatus(room.id, RoomStatus.AVAILABLE)}
                        className="flex-1 bg-emerald-600 text-white hover:bg-emerald-700 py-2 rounded-lg text-sm font-medium flex justify-center items-center transition-colors shadow-sm"
                    >
                        <CheckCircle size={16} className="mr-2" />
                        Fin Limpieza
                    </button>
                )}
                {room.status === RoomStatus.AVAILABLE && (
                    <>
                        <button 
                            onClick={() => updateRoomStatus(room.id, RoomStatus.MAINTENANCE)}
                            className="flex-1 bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 py-2 rounded-lg text-sm font-medium flex justify-center items-center transition-colors"
                        >
                            <Wrench size={16} className="mr-2" />
                            Mant.
                        </button>
                         <button 
                            onClick={() => updateRoomStatus(room.id, RoomStatus.CLEANING)}
                            className="flex-1 bg-white border border-amber-200 text-amber-600 hover:bg-amber-50 py-2 rounded-lg text-sm font-medium flex justify-center items-center transition-colors"
                        >
                            <Brush size={16} className="mr-2" />
                            Limpiar
                        </button>
                    </>
                )}
                {room.status === RoomStatus.OCCUPIED && (
                     <div className="w-full text-center text-sm font-bold text-indigo-700 py-2 bg-indigo-50 rounded-lg border border-indigo-100 flex justify-center items-center">
                        <User size={16} className="mr-2" />
                        Ocupada
                     </div>
                )}
                 {room.status === RoomStatus.MAINTENANCE && (
                     <button 
                        onClick={() => updateRoomStatus(room.id, RoomStatus.AVAILABLE)}
                        className="flex-1 bg-emerald-600 text-white hover:bg-emerald-700 py-2 rounded-lg text-sm font-medium flex justify-center items-center transition-colors shadow-sm"
                    >
                        <CheckCircle size={16} className="mr-2" />
                        Habilitar
                    </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

       {/* Modal Agregar/Editar */}
       {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 px-4 backdrop-blur-sm">
              <div className="bg-white p-6 rounded-xl w-full max-w-md shadow-2xl transform transition-all scale-100">
                  <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
                      <h3 className="text-xl font-bold text-slate-800">{editingRoom ? 'Editar Departamento' : 'Agregar Departamento'}</h3>
                      <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 bg-slate-100 p-1 rounded-full"><X size={20}/></button>
                  </div>
                  
                  <div className="space-y-4">
                      <div>
                          <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Nombre / Número</label>
                          <input 
                            type="text" 
                            className="w-full border border-slate-300 rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 bg-slate-50" 
                            placeholder="Ej: Depto 1"
                            value={formData.number}
                            onChange={e => setFormData({...formData, number: e.target.value})}
                          />
                      </div>
                      <div>
                          <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Tipo de Habitación</label>
                          <input 
                            type="text" 
                            className="w-full border border-slate-300 rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 bg-slate-50" 
                            value={formData.type}
                            onChange={e => setFormData({...formData, type: e.target.value})}
                          />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Capacidad</label>
                            <input 
                                type="number" 
                                className="w-full border border-slate-300 rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 bg-slate-50" 
                                value={formData.capacity}
                                onChange={e => setFormData({...formData, capacity: parseInt(e.target.value)})}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Precio Noche</label>
                            <input 
                                type="number" 
                                className="w-full border border-slate-300 rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 bg-slate-50" 
                                value={formData.pricePerNight}
                                onChange={e => setFormData({...formData, pricePerNight: parseFloat(e.target.value)})}
                            />
                        </div>
                      </div>
                      <div>
                          <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Descripción</label>
                          <textarea 
                            className="w-full border border-slate-300 rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 bg-slate-50" 
                            rows={3}
                            value={formData.description}
                            onChange={e => setFormData({...formData, description: e.target.value})}
                          />
                      </div>
                  </div>
                  <div className="mt-8 flex justify-end gap-3">
                      <button onClick={() => setShowModal(false)} className="px-5 py-2.5 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors">Cancelar</button>
                      <button onClick={handleSave} className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium shadow-md transition-colors">Guardar Cambios</button>
                  </div>
              </div>
          </div>
      )}

      {/* CUSTOM DELETE MODAL */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 px-4 backdrop-blur-sm">
            <div className="bg-white p-6 rounded-xl w-full max-w-sm shadow-2xl text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 text-red-600">
                    <AlertTriangle size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">¿Eliminar Departamento?</h3>
                <p className="text-slate-500 mb-6 text-sm">
                    Esta acción es permanente y no se puede deshacer. 
                    ¿Está seguro de que desea continuar?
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

export default Rooms;
