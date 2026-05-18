import { create } from 'zustand';

// Toma la URL del backend desde las variables de entorno de Vercel, o usa localhost por defecto
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const useStockStore = create((set, get) => ({
  items: [],
  editingItem: null,
  loading: false,
  error: null,

  // GET - Cargar desde la Base de Datos
  fetchItems: async () => {
    set({ loading: true, error: null });
    try {
      const response = await fetch(`${API_URL}/api/medicamentos`);
      if (!response.ok) throw new Error('Error al conectar con el servidor');
      const data = await response.json();
      set({ items: data, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  // POST - Guardar nuevo registro
  addItem: async (item) => {
    try {
      const response = await fetch(`${API_URL}/api/medicamentos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
      if (!response.ok) throw new Error('No se pudo registrar el producto');
      const newItem = await response.json();
      set((state) => ({ items: [...state.items, newItem] }));
    } catch (err) {
      set({ error: err.message });
    }
  },

  // PUT - Editar registro existente
  updateItem: async (id, updatedItem) => {
    try {
      const response = await fetch(`${API_URL}/api/medicamentos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedItem),
      });
      if (!response.ok) throw new Error('No se pudo actualizar el producto');
      const data = await response.json();
      set((state) => ({
        items: state.items.map((item) => (item.id === id ? data : item)),
        editingItem: null,
      }));
    } catch (err) {
      set({ error: err.message });
    }
  },

  // DELETE - Eliminar registro
  deleteItem: async (id) => {
    try {
      const response = await fetch(`${API_URL}/api/medicamentos/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('No se pudo eliminar el producto');
      set((state) => ({
        items: state.items.filter((item) => item.id !== id),
      }));
    } catch (err) {
      set({ error: err.message });
    }
  },

  setEditingItem: (item) => set({ editingItem: item }),
  clearEditingItem: () => set({ editingItem: null }),
}));