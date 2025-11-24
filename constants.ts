
import { Room, RoomStatus, Client, Product, Reservation, ReservationStatus, PaymentStatus, MaintenanceItem } from './types';

export const INITIAL_ROOMS: Room[] = [
  { id: '101', number: 'Depto 1', type: 'Suite Familiar', capacity: 4, pricePerNight: 120, status: RoomStatus.AVAILABLE, description: 'Vista al lago, cama king' },
  { id: '102', number: 'Depto 2', type: 'Suite Familiar', capacity: 4, pricePerNight: 120, status: RoomStatus.OCCUPIED, description: 'Cerca de la piscina' },
  { id: '103', number: 'Depto 3', type: 'Doble Standard', capacity: 2, pricePerNight: 80, status: RoomStatus.CLEANING, description: 'Ideal parejas' },
  { id: '104', number: 'Depto 4', type: 'Doble Standard', capacity: 2, pricePerNight: 80, status: RoomStatus.AVAILABLE, description: 'Privacidad total' },
  { id: '105', number: 'Depto 5', type: 'Eco Lodge', capacity: 3, pricePerNight: 100, status: RoomStatus.MAINTENANCE, description: 'Experiencia rústica' },
  { id: '106', number: 'Depto 6', type: 'Eco Lodge', capacity: 3, pricePerNight: 100, status: RoomStatus.AVAILABLE, description: 'Junto al bosque' },
];

export const INITIAL_CLIENTS: Client[] = [
  { id: 'c1', firstName: 'Juan', lastName: 'Pérez', documentNumber: '25.123.456', phone: '+54 911 1234 5678' },
  { id: 'c2', firstName: 'Maria', lastName: 'Gomez', documentNumber: '30.987.654', phone: '+54 911 8765 4321' },
];

export const INITIAL_PRODUCTS: Product[] = [
  { id: 'p1', name: 'Agua Mineral 500ml', category: 'Bebidas', price: 2.50, stock: 50 },
  { id: 'p2', name: 'Cerveza Artesanal', category: 'Bebidas', price: 5.00, stock: 24 },
  { id: 'p3', name: 'Papas Fritas', category: 'Snacks', price: 3.00, stock: 30 },
  { id: 'p4', name: 'Protector Solar', category: 'Cuidado', price: 15.00, stock: 10 },
  { id: 'p5', name: 'Alquiler Kayak (1h)', category: 'Servicios', price: 20.00, stock: 999 },
];

export const INITIAL_MAINTENANCE_ITEMS: MaintenanceItem[] = [
  { id: 'm1', name: 'Papel Higiénico (Pack x4)', category: 'Baño', stock: 20, unit: 'paquetes', minStock: 5 },
  { id: 'm2', name: 'Limpiador de Pisos', category: 'Limpieza', stock: 5, unit: 'litros', minStock: 2 },
  { id: 'm3', name: 'Detergente Lavavajillas', category: 'Cocina', stock: 8, unit: 'botellas', minStock: 3 },
  { id: 'm4', name: 'Bolsas de Residuo', category: 'Limpieza', stock: 50, unit: 'unidades', minStock: 10 },
  { id: 'm5', name: 'Focos LED', category: 'Electricidad', stock: 12, unit: 'unidades', minStock: 4 },
];

// Mocking a reservation for the occupied room
export const INITIAL_RESERVATIONS: Reservation[] = [
  {
    id: 'r1',
    clientId: 'c1',
    roomId: '102',
    checkIn: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString().split('T')[0], // Yesterday
    checkOut: new Date(new Date().setDate(new Date().getDate() + 2)).toISOString().split('T')[0], // In 2 days
    status: ReservationStatus.CHECKED_IN,
    totalAmount: 360,
    deposit: 100,
    paymentStatus: PaymentStatus.PARTIAL,
    storeCharges: 15.50
  }
];
