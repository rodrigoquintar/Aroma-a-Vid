
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Save, UserCircle, Building, CreditCard, Lock } from 'lucide-react';

const Settings: React.FC = () => {
  const { currentUser, switchUser } = useApp();
  
  // Mock Settings State
  const [hotelName, setHotelName] = useState('Aroma a Vid');
  const [address, setAddress] = useState('Av. Del Sol 123, Montaña Alta');
  const [checkInTime, setCheckInTime] = useState('14:00');
  const [checkOutTime, setCheckOutTime] = useState('10:00');
  const [ivaRate, setIvaRate] = useState(21);
  const [currency, setCurrency] = useState('USD');

  // Security State
  const [showPinModal, setShowPinModal] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSave = () => {
      alert("Configuración guardada correctamente");
  };

  const handleAdminClick = () => {
    if (currentUser.role === 'admin') return;
    setShowPinModal(true);
    setPin('');
    setError('');
  };

  const verifyPin = () => {
    // Hardcoded PIN for demo purposes
    if (pin === '1234') {
        switchUser('admin');
        setShowPinModal(false);
    } else {
        setError('Contraseña incorrecta');
        setPin('');
    }
  };

  return (
    <div className="space-y-6 relative">
      <h2 className="text-3xl font-bold text-slate-800">Configuración del Sistema</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* User Management / Role Simulation */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 md:col-span-2">
            <div className="flex items-center gap-3 mb-4 border-b border-slate-100 pb-3">
                <UserCircle className="text-indigo-600" size={24} />
                <h3 className="text-xl font-bold text-slate-800">Simulación de Usuario</h3>
            </div>
            <p className="text-sm text-slate-500 mb-4">
                Utilice estos botones para alternar entre roles y verificar los permisos de acceso en la barra lateral.
            </p>
            <div className="flex gap-4">
                <button 
                    onClick={handleAdminClick}
                    className={`flex-1 py-3 px-4 rounded-lg border text-sm font-semibold flex items-center justify-center transition-all ${currentUser.role === 'admin' ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                >
                    <Lock size={16} className="mr-2" />
                    Modo Administrador
                    {currentUser.role === 'admin' && <span className="ml-2 bg-indigo-500 text-white text-[10px] px-2 py-0.5 rounded-full">Activo</span>}
                </button>
                <button 
                    onClick={() => switchUser('receptionist')}
                    className={`flex-1 py-3 px-4 rounded-lg border text-sm font-semibold flex items-center justify-center transition-all ${currentUser.role === 'receptionist' ? 'bg-emerald-600 text-white border-emerald-600 shadow-md' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                >
                    Modo Recepcionista
                    {currentUser.role === 'receptionist' && <span className="ml-2 bg-emerald-500 text-white text-[10px] px-2 py-0.5 rounded-full">Activo</span>}
                </button>
            </div>
            {currentUser.role === 'receptionist' && (
                <div className="mt-4 p-3 bg-amber-50 text-amber-800 text-xs rounded border border-amber-200">
                    Nota: En modo Recepcionista, los módulos de <strong>Finanzas, Control de Stock y Reportes</strong> están ocultos.
                </div>
            )}
        </div>

        {/* General Info */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-6">
                <Building className="text-indigo-600" size={24} />
                <h3 className="text-lg font-bold text-slate-800">Información del Establecimiento</h3>
            </div>
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Nombre del Complejo</label>
                    <input type="text" className="w-full border rounded p-2 text-sm" value={hotelName} onChange={e => setHotelName(e.target.value)} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Dirección Comercial</label>
                    <input type="text" className="w-full border rounded p-2 text-sm" value={address} onChange={e => setAddress(e.target.value)} />
                </div>
            </div>
        </div>

        {/* Operations */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-3 mb-6">
                <CreditCard className="text-indigo-600" size={24} />
                <h3 className="text-lg font-bold text-slate-800">Parámetros Operativos</h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Horario Check-In</label>
                    <input type="time" className="w-full border rounded p-2 text-sm" value={checkInTime} onChange={e => setCheckInTime(e.target.value)} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Horario Check-Out</label>
                    <input type="time" className="w-full border rounded p-2 text-sm" value={checkOutTime} onChange={e => setCheckOutTime(e.target.value)} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Moneda Principal</label>
                    <select className="w-full border rounded p-2 text-sm" value={currency} onChange={e => setCurrency(e.target.value)}>
                        <option value="USD">Dólar (USD)</option>
                        <option value="ARS">Peso Arg (ARS)</option>
                        <option value="EUR">Euro (EUR)</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Impuesto (IVA %)</label>
                    <input type="number" className="w-full border rounded p-2 text-sm" value={ivaRate} onChange={e => setIvaRate(Number(e.target.value))} />
                </div>
            </div>
        </div>

        <div className="md:col-span-2 flex justify-end">
            <button 
                onClick={handleSave}
                className="bg-slate-800 text-white px-6 py-2 rounded-lg hover:bg-slate-900 flex items-center font-medium"
            >
                <Save size={18} className="mr-2" />
                Guardar Cambios
            </button>
        </div>
      </div>

      {/* PIN Modal */}
      {showPinModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-sm text-center">
                <h3 className="text-xl font-bold text-slate-800 mb-2">Acceso Administrativo</h3>
                <p className="text-sm text-slate-500 mb-6">Ingrese la clave de 4 dígitos para continuar.</p>
                
                <input 
                    type="password" 
                    maxLength={4}
                    className="w-full text-center text-3xl tracking-[1em] font-bold border-b-2 border-slate-300 focus:border-indigo-600 focus:outline-none py-2 mb-4"
                    autoFocus
                    placeholder="••••"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                />
                
                {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

                <div className="flex gap-3">
                    <button 
                        onClick={() => setShowPinModal(false)}
                        className="flex-1 py-2 text-slate-500 hover:bg-slate-100 rounded-lg"
                    >
                        Cancelar
                    </button>
                    <button 
                        onClick={verifyPin}
                        className="flex-1 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
                    >
                        Ingresar
                    </button>
                </div>
                <div className="mt-4 text-xs text-slate-400">
                    Clave por defecto: 1234
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default Settings;