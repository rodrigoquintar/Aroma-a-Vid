
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Room, Client, Product, Reservation, Sale, RoomStatus, ReservationStatus, MaintenanceItem, User, UserRole } from '../types';
import { INITIAL_ROOMS, INITIAL_CLIENTS, INITIAL_PRODUCTS, INITIAL_RESERVATIONS, INITIAL_MAINTENANCE_ITEMS } from '../constants';

// Mock initial users
const INITIAL_USERS: User[] = [
  { id: 'u1', name: 'Admin General', role: 'admin' },
  { id: 'u2', name: 'Recepcionista', role: 'receptionist' },
];

interface AppContextType {
  rooms: Room[];
  clients: Client[];
  products: Product[];
  maintenanceItems: MaintenanceItem[];
  reservations: Reservation[];
  sales: Sale[];
  currentUser: User;
  // User Actions
  switchUser: (role: UserRole) => void;
  // Room Actions
  updateRoomStatus: (roomId: string, status: RoomStatus) => void;
  addRoom: (room: Room) => void;
  updateRoom: (room: Room) => void;
  deleteRoom: (roomId: string) => void;
  // Client Actions
  addClient: (client: Client) => void;
  deleteClient: (clientId: string) => void;
  // Reservation Actions
  addReservation: (reservation: Reservation) => void;
  deleteReservation: (reservationId: string) => void;
  updateReservationStatus: (reservationId: string, status: ReservationStatus) => void;
  // Sale Actions
  addSale: (sale: Sale) => void;
  // Stock Actions (Products)
  addProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  updateProductStock: (productId: string, quantity: number) => void;
  // Stock Actions (Maintenance)
  addMaintenanceItem: (item: MaintenanceItem) => void;
  deleteMaintenanceItem: (itemId: string) => void;
  updateMaintenanceStock: (itemId: string, quantity: number) => void;
  // Getters
  getRoomById: (id: string) => Room | undefined;
  getClientById: (id: string) => Client | undefined;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Helper to load from local storage or fallback to initial data
const loadFromStorage = <T,>(key: string, initialValue: T): T => {
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (error) {
    console.error(`Error loading ${key} from localStorage`, error);
  }
  return initialValue;
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User>(INITIAL_USERS[0]); // Default to Admin
  
  // Initialize State from LocalStorage
  const [rooms, setRooms] = useState<Room[]>(() => loadFromStorage('AROMA_ROOMS', INITIAL_ROOMS));
  const [clients, setClients] = useState<Client[]>(() => loadFromStorage('AROMA_CLIENTS', INITIAL_CLIENTS));
  const [products, setProducts] = useState<Product[]>(() => loadFromStorage('AROMA_PRODUCTS', INITIAL_PRODUCTS));
  const [maintenanceItems, setMaintenanceItems] = useState<MaintenanceItem[]>(() => loadFromStorage('AROMA_MAINTENANCE', INITIAL_MAINTENANCE_ITEMS));
  const [reservations, setReservations] = useState<Reservation[]>(() => loadFromStorage('AROMA_RESERVATIONS', INITIAL_RESERVATIONS));
  const [sales, setSales] = useState<Sale[]>(() => loadFromStorage('AROMA_SALES', []));

  // --- PERSISTENCE EFFECTS ---
  // Save to LocalStorage whenever state changes
  useEffect(() => { localStorage.setItem('AROMA_ROOMS', JSON.stringify(rooms)); }, [rooms]);
  useEffect(() => { localStorage.setItem('AROMA_CLIENTS', JSON.stringify(clients)); }, [clients]);
  useEffect(() => { localStorage.setItem('AROMA_PRODUCTS', JSON.stringify(products)); }, [products]);
  useEffect(() => { localStorage.setItem('AROMA_MAINTENANCE', JSON.stringify(maintenanceItems)); }, [maintenanceItems]);
  useEffect(() => { localStorage.setItem('AROMA_RESERVATIONS', JSON.stringify(reservations)); }, [reservations]);
  useEffect(() => { localStorage.setItem('AROMA_SALES', JSON.stringify(sales)); }, [sales]);

  // --- User Logic ---
  const switchUser = (role: UserRole) => {
    const user = INITIAL_USERS.find(u => u.role === role);
    if (user) setCurrentUser(user);
  };

  // --- Room Logic ---
  const updateRoomStatus = (roomId: string, status: RoomStatus) => {
    setRooms(prev => prev.map(r => String(r.id) === String(roomId) ? { ...r, status } : r));
  };

  const addRoom = (room: Room) => {
    setRooms(prev => [...prev, room]);
  };

  const updateRoom = (updatedRoom: Room) => {
    setRooms(prev => prev.map(r => String(r.id) === String(updatedRoom.id) ? updatedRoom : r));
  };

  const deleteRoom = (roomId: string) => {
    setRooms(prev => prev.filter(r => String(r.id) !== String(roomId)));
  };

  // --- Client Logic ---
  const addClient = (client: Client) => {
    setClients(prev => [...prev, client]);
  };

  const deleteClient = (clientId: string) => {
      // Robust comparison using String() to avoid type mismatch
      setClients(prev => prev.filter(c => String(c.id) !== String(clientId)));
  };

  // --- Reservation Logic ---
  const addReservation = (reservation: Reservation) => {
    setReservations(prev => [...prev, reservation]);
  };

  const deleteReservation = (reservationId: string) => {
    setReservations(prev => prev.filter(r => String(r.id) !== String(reservationId)));
  };

  const updateReservationStatus = (reservationId: string, status: ReservationStatus) => {
    setReservations(prev => prev.map(r => {
        if (String(r.id) === String(reservationId)) {
            // Side effects for room status based on reservation flow
            if (status === ReservationStatus.CHECKED_IN) {
                updateRoomStatus(r.roomId, RoomStatus.OCCUPIED);
            } else if (status === ReservationStatus.CHECKED_OUT) {
                updateRoomStatus(r.roomId, RoomStatus.CLEANING);
            }
            return { ...r, status };
        }
        return r;
    }));
  };

  // --- Sales Logic ---
  const addSale = (sale: Sale) => {
    setSales(prev => [...prev, sale]);
    // Decrease stock
    sale.items.forEach(item => {
        setProducts(prev => prev.map(p => String(p.id) === String(item.id) ? { ...p, stock: p.stock - item.quantity } : p));
    });
    // Add to reservation total if linked
    if (sale.reservationId) {
        setReservations(prev => prev.map(r => 
            String(r.id) === String(sale.reservationId) 
            ? { ...r, storeCharges: (r.storeCharges || 0) + sale.total } 
            : r
        ));
    }
  };

  // --- Stock Logic (Products) ---
  const addProduct = (product: Product) => {
    setProducts(prev => [...prev, product]);
  };

  const deleteProduct = (productId: string) => {
    setProducts(prev => prev.filter(p => String(p.id) !== String(productId)));
  };

  const updateProductStock = (productId: string, quantity: number) => {
    setProducts(prev => prev.map(p => String(p.id) === String(productId) ? { ...p, stock: p.stock + quantity } : p));
  };

  // --- Stock Logic (Maintenance) ---
  const addMaintenanceItem = (item: MaintenanceItem) => {
    setMaintenanceItems(prev => [...prev, item]);
  };

  const deleteMaintenanceItem = (itemId: string) => {
    setMaintenanceItems(prev => prev.filter(i => String(i.id) !== String(itemId)));
  };

  const updateMaintenanceStock = (itemId: string, quantity: number) => {
    setMaintenanceItems(prev => prev.map(item => String(item.id) === String(itemId) ? { ...item, stock: item.stock + quantity } : item));
  };

  const getRoomById = (id: string) => rooms.find(r => String(r.id) === String(id));
  const getClientById = (id: string) => clients.find(c => String(c.id) === String(id));

  return (
    <AppContext.Provider value={{
      rooms,
      clients,
      products,
      maintenanceItems,
      reservations,
      sales,
      currentUser,
      switchUser,
      updateRoomStatus,
      addRoom,
      updateRoom,
      deleteRoom,
      addClient,
      deleteClient,
      addReservation,
      deleteReservation,
      updateReservationStatus,
      addSale,
      addProduct,
      deleteProduct,
      updateProductStock,
      addMaintenanceItem,
      deleteMaintenanceItem,
      updateMaintenanceStock,
      getRoomById,
      getClientById
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
