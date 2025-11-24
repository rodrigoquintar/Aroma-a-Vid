
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ShoppingBag, Wrench, Plus, Minus, AlertTriangle, Trash2 } from 'lucide-react';
import { Product, MaintenanceItem } from '../types';

const Stock: React.FC = () => {
  const { products, maintenanceItems, updateProductStock, updateMaintenanceStock, addProduct, deleteProduct, addMaintenanceItem, deleteMaintenanceItem } = useApp();
  const [activeTab, setActiveTab] = useState<'sales' | 'maintenance'>('sales');
  
  // Create Modal State
  const [showModal, setShowModal] = useState(false);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({ name: '', category: '', price: 0, stock: 0 });
  const [newItem, setNewItem] = useState<Partial<MaintenanceItem>>({ name: '', category: '', unit: '', stock: 0, minStock: 0 });

  // Delete Modal State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{id: string, type: 'product' | 'maintenance'} | null>(null);

  const handleAddProduct = () => {
      if(!newProduct.name) return;
      addProduct({
          id: `p-${Date.now()}`,
          name: newProduct.name,
          category: newProduct.category || 'General',
          price: Number(newProduct.price),
          stock: Number(newProduct.stock)
      } as Product);
      setShowModal(false);
      setNewProduct({ name: '', category: '', price: 0, stock: 0 });
  };

  const handleAddItem = () => {
      if(!newItem.name) return;
      addMaintenanceItem({
          id: `m-${Date.now()}`,
          name: newItem.name,
          category: newItem.category || 'General',
          unit: newItem.unit || 'unidades',
          stock: Number(newItem.stock),
          minStock: Number(newItem.minStock)
      } as MaintenanceItem);
      setShowModal(false);
      setNewItem({ name: '', category: '', unit: '', stock: 0, minStock: 0 });
  };

  const requestDelete = (e: React.MouseEvent, id: string, type: 'product' | 'maintenance') => {
      e.preventDefault();
      e.stopPropagation();
      setItemToDelete({ id, type });
      setShowDeleteModal(true);
  };

  const confirmDelete = () => {
      if (itemToDelete) {
          if (itemToDelete.type === 'product') {
              deleteProduct(itemToDelete.id);
          } else {
              deleteMaintenanceItem(itemToDelete.id);
          }
          setShowDeleteModal(false);
          setItemToDelete(null);
      }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-slate-800">Control de Stock</h2>
        <button 
            onClick={() => setShowModal(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-indigo-700 transition"
        >
            <Plus size={18} className="mr-2" />
            {activeTab === 'sales' ? 'Agregar Producto' : 'Agregar Insumo'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex space-x-4 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('sales')}
          className={`pb-4 px-2 flex items-center font-medium transition-colors ${
            activeTab === 'sales' 
            ? 'border-b-2 border-indigo-600 text-indigo-600' 
            : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <ShoppingBag size={18} className="mr-2" />
          Tienda (Venta)
        </button>
        <button
          onClick={() => setActiveTab('maintenance')}
          className={`pb-4 px-2 flex items-center font-medium transition-colors ${
            activeTab === 'maintenance' 
            ? 'border-b-2 border-indigo-600 text-indigo-600' 
            : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Wrench size={18} className="mr-2" />
          Mantenimiento (Interno)
        </button>
      </div>

      {/* Content */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-600 text-sm uppercase tracking-wider">
            <tr>
              <th className="p-4 font-semibold">Item / Producto</th>
              <th className="p-4 font-semibold">Categoría</th>
              <th className="p-4 font-semibold text-center">Stock Actual</th>
              <th className="p-4 font-semibold text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {activeTab === 'sales' ? (
              products.map(product => (
                <tr key={product.id} className="hover:bg-slate-50 group">
                  <td className="p-4">
                    <div className="font-medium text-slate-800">{product.name}</div>
                    <div className="text-xs text-slate-400">Precio Venta: ${product.price.toFixed(2)}</div>
                  </td>
                  <td className="p-4 text-slate-600">{product.category}</td>
                  <td className="p-4 text-center">
                    <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                        product.stock <= 5 ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'
                    }`}>
                        {product.stock}
                    </span>
                  </td>
                  <td className="p-4 flex justify-end gap-2 items-center">
                    <button 
                        onClick={() => updateProductStock(product.id, -1)}
                        className="p-2 border border-slate-200 rounded hover:bg-slate-100 text-slate-600"
                        title="Restar Stock"
                    >
                        <Minus size={16} />
                    </button>
                    <button 
                        onClick={() => updateProductStock(product.id, 1)}
                        className="p-2 bg-indigo-50 border border-indigo-100 rounded hover:bg-indigo-100 text-indigo-600"
                        title="Sumar Stock"
                    >
                        <Plus size={16} />
                    </button>
                    <button 
                        type="button"
                        onClick={(e) => requestDelete(e, product.id, 'product')}
                        className="p-2 text-slate-400 hover:text-red-600 ml-2 hover:bg-red-50 rounded transition-colors"
                        title="Eliminar"
                    >
                        <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              maintenanceItems.map(item => (
                <tr key={item.id} className="hover:bg-slate-50 group">
                  <td className="p-4">
                    <div className="font-medium text-slate-800">{item.name}</div>
                    <div className="text-xs text-slate-400">Unidad: {item.unit}</div>
                  </td>
                  <td className="p-4 text-slate-600">{item.category}</td>
                  <td className="p-4 text-center">
                     <div className="flex flex-col items-center">
                        <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                            item.stock <= item.minStock ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                        }`}>
                            {item.stock} {item.unit}
                        </span>
                        {item.stock <= item.minStock && (
                            <span className="flex items-center text-[10px] text-red-500 mt-1 font-medium">
                                <AlertTriangle size={10} className="mr-1" /> Stock Bajo
                            </span>
                        )}
                    </div>
                  </td>
                  <td className="p-4 flex justify-end gap-2 items-center">
                    <button 
                         onClick={() => updateMaintenanceStock(item.id, -1)}
                         className="p-2 border border-slate-200 rounded hover:bg-slate-100 text-slate-600"
                         title="Consumir / Usar"
                    >
                        <Minus size={16} />
                    </button>
                    <button 
                         onClick={() => updateMaintenanceStock(item.id, 1)}
                         className="p-2 bg-indigo-50 border border-indigo-100 rounded hover:bg-indigo-100 text-indigo-600"
                         title="Comprar / Reponer"
                    >
                        <Plus size={16} />
                    </button>
                    <button 
                        type="button"
                        onClick={(e) => requestDelete(e, item.id, 'maintenance')}
                        className="p-2 text-slate-400 hover:text-red-600 ml-2 hover:bg-red-50 rounded transition-colors"
                        title="Eliminar"
                    >
                        <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        {((activeTab === 'sales' && products.length === 0) || (activeTab === 'maintenance' && maintenanceItems.length === 0)) && (
            <div className="p-8 text-center text-slate-500">No hay items registrados.</div>
        )}
      </div>

      {/* Modal for Adding Items */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg w-full max-w-md">
                <h3 className="text-xl font-bold mb-4">
                    {activeTab === 'sales' ? 'Agregar Producto a Tienda' : 'Agregar Insumo de Mantenimiento'}
                </h3>
                
                {activeTab === 'sales' ? (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700">Nombre del Producto</label>
                            <input type="text" className="w-full border rounded p-2" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700">Categoría</label>
                            <input type="text" className="w-full border rounded p-2" placeholder="Ej: Bebidas, Snacks" value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700">Precio</label>
                                <input type="number" className="w-full border rounded p-2" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: parseFloat(e.target.value)})} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700">Stock Inicial</label>
                                <input type="number" className="w-full border rounded p-2" value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: parseInt(e.target.value)})} />
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700">Nombre del Insumo</label>
                            <input type="text" className="w-full border rounded p-2" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700">Categoría</label>
                            <input type="text" className="w-full border rounded p-2" placeholder="Ej: Limpieza, Baño" value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})} />
                        </div>
                         <div className="grid grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700">Unidad</label>
                                <input type="text" className="w-full border rounded p-2" placeholder="Lts, Unid." value={newItem.unit} onChange={e => setNewItem({...newItem, unit: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700">Stock</label>
                                <input type="number" className="w-full border rounded p-2" value={newItem.stock} onChange={e => setNewItem({...newItem, stock: parseInt(e.target.value)})} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700">Min. Stock</label>
                                <input type="number" className="w-full border rounded p-2" value={newItem.minStock} onChange={e => setNewItem({...newItem, minStock: parseInt(e.target.value)})} />
                            </div>
                        </div>
                    </div>
                )}

                <div className="mt-6 flex justify-end gap-2">
                    <button onClick={() => setShowModal(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded">Cancelar</button>
                    <button onClick={activeTab === 'sales' ? handleAddProduct : handleAddItem} className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">Guardar</button>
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
                <h3 className="text-xl font-bold text-slate-800 mb-2">
                    {itemToDelete?.type === 'product' ? '¿Eliminar Producto?' : '¿Eliminar Insumo?'}
                </h3>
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

export default Stock;
