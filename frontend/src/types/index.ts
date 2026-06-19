export type Role = 'CUSTOMER' | 'SELLER' | 'ADMIN' | 'DEALER';
export type UserStatus = 'ACTIVE' | 'BLOCKED';
export type FuelType = 'PETROL' | 'DIESEL' | 'CNG' | 'ELECTRIC';
export type Transmission = 'MANUAL' | 'AUTOMATIC';
export type CarStatus = 'AVAILABLE' | 'PENDING_VERIFICATION' | 'SOLD';
export type BookingStatus = 'PENDING' | 'APPROVED' | 'CANCELLED' | 'COMPLETED';
export type OfferStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';
export type PaymentStatus = 'SUCCESS' | 'PENDING' | 'FAILED';
export type DocType = 'RC_BOOK' | 'INSURANCE' | 'POLLUTION_CERT' | 'DRIVING_LICENSE';
export type DocStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  status: UserStatus;
  createdDate: string;
}

export interface CarImage {
  id: string;
  imageUrl: string;
}

export interface Car {
  id: string;
  seller: User;
  brand: string;
  model: string;
  variant: string;
  year: number;
  fuelType: FuelType;
  transmission: Transmission;
  kmDriven: number;
  price: number;
  location: string;
  ownerCount: number;
  insuranceDetails?: string;
  rcDetails?: string;
  status: CarStatus;
  createdDate: string;
  images: CarImage[];
}

export interface Wishlist {
  id: string;
  user: User;
  car: Car;
  createdDate: string;
}

export interface Booking {
  id: string;
  user: User;
  car: Car;
  bookingDate: string;
  status: BookingStatus;
}

export interface Offer {
  id: string;
  car: Car;
  buyer: User;
  offerAmount: number;
  status: OfferStatus;
  createdDate: string;
}

export interface Payment {
  id: string;
  user: User;
  booking: Booking;
  amount: number;
  transactionId: string;
  status: PaymentStatus;
  createdDate: string;
}

export interface Review {
  id: string;
  reviewer: User;
  rating: number;
  comment: string;
  createdDate: string;
}

export interface DocumentVerify {
  id: string;
  car: Car;
  docType: DocType;
  fileUrl: string;
  status: DocStatus;
  uploadedDate: string;
}

export interface KafkaEvent {
  eventId: string;
  topic: string;
  payload: string;
  timestamp: string;
}

export interface CacheStats {
  hits: number;
  misses: number;
  size: number;
  keys: Array<{
    key: string;
    type: string;
    expiresAt: string;
  }>;
}

export interface AuthResponse {
  token: string;
  userId: string;
  name: string;
  email: string;
  role: Role;
}

export interface Notification {
  id: string;
  user: User;
  message: string;
  read: boolean;
  type: string;
  createdDate: string;
}
