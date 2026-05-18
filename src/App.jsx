import React, { useState, useEffect } from 'react';
import { useStockStore } from './store';
import { Plus, Trash2, Edit2, AlertTriangle, Printer, CheckCircle, X, Pill, Loader2 } from 'lucide-react';

function App() {
  const { 
    items, 
    editingItem, 
    loading,
    addItem, 
    updateItem, 
    deleteItem, 
    setEditingItem, 
    clearEditingItem,
    fetchItems
  } = useStockStore();

  const [formData, setFormData] = useState({
    nombre: '', presentacion: '', laboratorio: '', cantidad: '', minimo: '', precio: ''
  });

  // Efecto clave: Trae los datos de la base de datos distribuida en la nube al montar la app
  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  useEffect(() => {
    if (editingItem) {
      setFormData({
        nombre: editingItem.nombre,
        presentacion: editingItem.presentacion,
        laboratorio: editingItem.laboratorio,
        cantidad: editingItem.cantidad,
        minimo: editingItem.minimo,
        precio: editingItem.precio || ''
      });
    } else {
      setFormData({ nombre: '', presentacion: '', laboratorio: '', cantidad: '', minimo: '', precio: '' });
    }
  }, [editingItem]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const itemData = {
      nombre: formData.nombre,
      presentacion: formData.presentacion,
      laboratorio: formData.laboratorio,
      cantidad: parseInt(formData.cantidad, 10) || 0,
      minimo: parseInt(formData.minimo, 10) || 0,
      precio: floatValue => parseFloat(formData.precio) || 0
    };
    itemData.precio = parseFloat(formData.precio) || 0;

    if (editingItem) {
      updateItem(editingItem.id, itemData);
    } else {
      addItem(itemData);
    }
    setFormData({ nombre: '', presentacion: '', laboratorio: '', cantidad: '', minimo: '', precio: '' });
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(price);
  };

  const lowStockItems = items.filter(item => item.cantidad <= item.minimo);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased pb-12">
      
      <header className="bg-white border-b border-slate-200 py-5 px-4 mb-8 no-print shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-600 text-white p-2.5 rounded-xl shadow-md shadow-emerald-100">
              <Pill size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">Control de Stock</h1>
              <p className="text-xs text-slate-500">Instituto Médico - Inventario en Tiempo Real</p>
            </div>
          </div>
          <button
            onClick={() => window.print()}
            disabled={items.length === 0 || loading}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-medium px-4 py-2.5 rounded-xl shadow-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed text-sm"
          >
            <Printer size={18} />
            Imprimir Reporte (PDF)
          </button>
        </div>
      </header>

      {/* REPORTE IMPRESIÓN PDF */}
      <div className="hidden print:block print-container">
        <div className="mb-6 border-b pb-4">
          <h1 className="text-xl font-bold text-black uppercase tracking-wide">Reporte de Inventario de Stock</h1>
          <p className="text-xs text-gray-600">Fecha de emisión: {new Date().toLocaleDateString()} a las {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>Nombre del Producto</th>
              <th>Presentación</th>
              <th>Laboratorio</th>
              <th>Stock Actual</th>
              <th>Precio Venta</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td className="font-semibold">{item.nombre}</td>
                <td>{item.presentacion}</td>
                <td>{item.laboratorio}</td>
                <td>{item.cantidad} unidades</td>
                <td className="font-medium">{formatPrice(item.precio)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* INTERFAZ DEL DASHBOARD */}
      <main className="max-w-7xl mx-auto px-4 no-print">
        
        {lowStockItems.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 flex flex-col md:flex-row gap-4 items-start md:items-center shadow-sm">
            <div className="bg-amber-500 text-white p-2 rounded-xl shrink-0">
              <AlertTriangle size={20} />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-amber-950 text-base">Alerta de Reposición Crítica</h3>
              <p className="text-sm text-amber-800 mt-0.5">Hay {lowStockItems.length} {lowStockItems.length === 1 ? 'producto que requiere' : 'productos que requieren'} reponer stock.</p>
            </div>
            <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto w-full md:w-auto">
              {lowStockItems.map(item => (
                <span key={item.id} className="inline-flex items-center gap-1 bg-white border border-amber-200 text-amber-900 text-xs px-2.5 py-1 rounded-lg font-medium shadow-sm">
                  {item.nombre} ({item.cantidad})
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* FORMULARIO */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-fit">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-slate-900">{editingItem ? 'Modificar Registro' : 'Nuevo Ingreso'}</h2>
              {editingItem && (
                <button onClick={clearEditingItem} className="text-slate-400 hover:text-slate-600 transition-colors p-1 hover:bg-slate-100 rounded-lg"><X size={18} /></button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Nombre comercial / Genérico</label>
                <input type="text" required placeholder="Ej. Ibuprofeno 400mg" value={formData.nombre} onChange={(e) => setFormData({ ...formData, nombre: e.target.value })} className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none text-sm bg-slate-50/50" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Presentación detallada</label>
                <input type="text" required placeholder="Ej. Cápsulas x30" value={formData.presentacion} onChange={(e) => setFormData({ ...formData, presentacion: e.target.value })} className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none text-sm bg-slate-50/50" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Laboratorio</label>
                  <input type="text" required placeholder="Ej. Roemmers" value={formData.laboratorio} onChange={(e) => setFormData({ ...formData, laboratorio: e.target.value })} className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none text-sm bg-slate-50/50" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Precio Venta</label>
                  <input type="number" step="0.01" min="0" required placeholder="$ 0.00" value={formData.precio} onChange={(e) => setFormData({ ...formData, precio: e.target.value })} className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none text-sm bg-slate-50/50" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Stock Actual</label>
                  <input type="number" min="0" required placeholder="0" value={formData.cantidad} onChange={(e) => setFormData({ ...formData, cantidad: e.target.value })} className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none text-sm bg-slate-50/50" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Mínimo (Alerta)</label>
                  <input type="number" min="0" required placeholder="Ej. 5" value={formData.minimo} onChange={(e) => setFormData({ ...formData, minimo: e.target.value })} className="w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none text-sm bg-slate-50/50" />
                </div>
              </div>
              <button type="submit" className="w-full mt-2 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2.5 rounded-xl transition-all text-sm shadow-sm">
                {editingItem ? <CheckCircle size={18} /> : <Plus size={18} />}
                {editingItem ? 'Actualizar Producto' : 'Registrar Stock'}
              </button>
            </form>
          </div>

          {/* LISTADO GENERAL */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-base font-bold text-slate-900">Listado General de Inventario</h2>
              <span className="text-xs bg-slate-200/70 text-slate-700 px-2.5 py-1 rounded-full font-bold">
                {items.length} {items.length === 1 ? 'Producto' : 'Productos'}
              </span>
            </div>

            <div className="overflow-x-auto flex-1">
              {loading ? (
                <div className="text-center py-16 text-slate-400 flex flex-col items-center justify-center gap-2">
                  <Loader2 size={32} className="animate-spin text-emerald-600" />
                  <span className="text-xs font-medium">Sincronizando base de datos...</span>
                </div>
              ) : items.length === 0 ? (
                <div className="text-center py-16 px-4">
                  <div className="inline-flex p-4 bg-slate-100 text-slate-400 rounded-full mb-3"><Pill size={32} /></div>
                  <h3 className="text-sm font-semibold text-slate-900">No hay existencias registradas</h3>
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wider text-slate-400 bg-slate-50/50">
                      <th className="py-3 px-5">Producto</th>
                      <th className="py-3 px-5">Presentación</th>
                      <th className="py-3 px-5 text-right">Precio</th>
                      <th className="py-3 px-5 text-center">Stock</th>
                      <th className="py-3 px-5 text-center">Estado</th>
                      <th className="py-3 px-5 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {items.map((item) => {
                      const isLow = item.cantidad <= item.minimo;
                      return (
                        <tr key={item.id} className="hover:bg-slate-50/30 transition-colors">
                          <td className="py-3.5 px-5">
                            <div className="font-semibold text-slate-900">{item.nombre}</div>
                            <div className="text-xs text-slate-400">{item.laboratorio}</div>
                          </td>
                          <td className="py-3.5 px-5 text-slate-600">{item.presentacion}</td>
                          <td className="py-3.5 px-5 text-right font-medium text-emerald-600">{formatPrice(item.precio)}</td>
                          <td className="py-3.5 px-5 text-center font-bold text-slate-900">{item.cantidad}</td>
                          <td className="py-3.5 px-5 text-center">
                            {isLow ? (
                              <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 text-xs px-2.5 py-0.5 rounded-full font-medium border border-amber-200"><AlertTriangle size={12} /> Reponer</span>
                            ) : (
                              <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-xs px-2.5 py-0.5 rounded-full font-medium border border-emerald-100">Óptimo</span>
                            )}
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <div className="flex justify-end gap-1.5">
                              <button onClick={() => setEditingItem(item)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"><Edit2 size={15} /></button>
                              <button onClick={() => deleteItem(item.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={15} /></button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

export default App;