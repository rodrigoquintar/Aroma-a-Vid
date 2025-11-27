
export enum RoomStatus {
  AVAILABLE = 'Disponible',
  OCCUPIED = 'Ocupada',
  MAINTENANCE = 'Mantenimiento',
  CLEANING = 'Limpieza',
}

export enum ReservationStatus {
  PENDING = 'Pendiente',
  CONFIRMED = 'Confirmada',
  CHECKED_IN = 'Check-in',
  CHECKED_OUT = 'Check-out',
  CANCELLED = 'Cancelada',
}

export enum PaymentStatus {
  PENDING = 'Pendiente',
  PARTIAL = 'Parcial',
  PAID = 'Pagado',
}

export type UserRole = 'admin' | 'receptionist';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  avatar?: string;
}

export interface Room {
  id: string;
  number: string;
  type: string;
  capacity: number;
  pricePerNight: number;
  status: RoomStatus;
  description: string;
}

export interface Client {
  id: string;
  firstName: string;
  lastName: string;
  documentNumber: string; 
  email?: string;
  phone: string;
}

export interface Reservation {
  id: string;
  clientId: string;
  roomId: string;
  checkIn: string; // ISO Date string
  checkOut: string; // ISO Date string
  status: ReservationStatus;
  totalAmount: number;
  deposit?: number; // Seña
  discount?: number; // Porcentaje de descuento (0-100)
  paymentStatus: PaymentStatus;
  storeCharges: number; 
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
}

export interface MaintenanceItem {
  id: string;
  name: string;
  category: string;
  stock: number;
  unit: string; // e.g., 'litros', 'unidades', 'cajas'
  minStock: number; // threshold for warning
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Sale {
  id: string;
  date: string;
  items: CartItem[];
  total: number;
  reservationId?: string; // Optional link to room charge
}
