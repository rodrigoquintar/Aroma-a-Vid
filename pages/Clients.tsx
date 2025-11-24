
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Search, Trash2, User, Phone, FileText, AlertTriangle } from 'lucide-react';

const Clients: React.FC = () => {
  const { clients, deleteClient } = useApp();
  const [searchTerm, setSearchTerm] = useState('');

  // Delete Modal State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [clientToDelete, setClientToDelete] = useState<string | null>(null);

  const filteredClients = clients.filter(client => 
    client.firstName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    client.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.phone.includes(searchTerm) ||
    client.documentNumber.includes(searchTerm)
  );

  const requestDelete = (e: React.MouseEvent, id: string) => {
      e.preventDefault();
      e.stopPropagation();
      setClientToDelete(id);
      setShowDeleteModal(true);
  };

  const confirmDelete = () => {
      if (clientToDelete) {
          deleteClient(clientToDelete);
          setShowDeleteModal(false);
          setClientToDelete(null);
      }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-slate-800">Cartera de Clientes</h2>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Buscar por nombre, documento o teléfono..." 
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Clients Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-visible">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-600 text-sm uppercase tracking-wider">
              <th className="p-4 font-semibold">Cliente</th>
              <th className="p-4 font-semibold">Documento (DNI)</th>
              <th className="p-4 font-semibold">Contacto</th>
              <th className="p-4 font-semibold text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredClients.map((client) => (
              <tr key={client.id} className="hover:bg-slate-50 transition text-sm group relative">
                <td className="p-4">
                  <div className="flex items-center">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center mr-3 font-bold">
                        {client.firstName.charAt(0)}{client.lastName.charAt(0)}
                    </div>
                    <div>
                        <div className="font-medium text-slate-800">{client.firstName} {client.lastName}</div>
                        <div className="text-xs text-slate-400">ID: {client.id}</div>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-slate-600">
                    <div className="flex items-center">
                        <FileText size={14} className="mr-2 text-slate-400" />
                        {client.documentNumber}
                    </div>
                </td>
                <td className="p-4 text-slate-600">
                    <div className="flex items-center">
                        <Phone size={14} className="mr-2 text-slate-400" />
                        {client.phone}
                    </div>
                </td>
                <td className="p-4 text-right">
                  <button 
                    type="button"
                    onClick={(e) => requestDelete(e, client.id)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors inline-flex items-center justify-center border border-transparent hover:border-red-100"
                    title="Eliminar Cliente"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredClients.length === 0 && (
            <div className="p-8 text-center text-slate-500">No se encontraron clientes.</div>
        )}
      </div>

      {/* CUSTOM DELETE MODAL */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 px-4 backdrop-blur-sm">
            <div className="bg-white p-6 rounded-xl w-full max-w-sm shadow-2xl text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 text-red-600">
                    <AlertTriangle size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">¿Eliminar Cliente?</h3>
                <p className="text-slate-500 mb-6 text-sm">
                    Se eliminará al cliente de la base de datos.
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

export default Clients;
