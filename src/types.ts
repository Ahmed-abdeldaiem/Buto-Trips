export type ProgramCategory = "عمرة" | "سياحة داخلية" | "ليموزين";
export type ProgramStatus = "active" | "inactive" | "draft";
export type BookingStatus = "new" | "confirmed" | "pending" | "cancelled";

export interface Program {
  id: string;
  nameAr: string;
  nameEn: string;
  imageUrl?: string;
  rating?: number;
  ratingCount?: number;
  supplier: string;
  supplierId?: string;
  category: ProgramCategory;
  price: number;
  status: ProgramStatus;
  commission?: number;
  netCost?: number;
  days?: number;
  nights?: number;
  startDate?: string;
  startCity?: string;
  destination?: string;
  transportType?: string;
  inclusions?: string[];
  itinerary?: string;
  bookingPolicies?: string;
  cancellationPolicies?: string;
  makkahHotel?: string;
  makkahHotelRating?: string;
  makkahDistance?: string;
  madinahHotel?: string;
  madinahHotelRating?: string;
  madinahDistance?: string;
  details?: {
    year?: string;
    seats?: string;
    bags?: string;
    serviceType?: string;
    carTypes?: string[];
    tripDate?: string;
    tripTime?: string;
    from?: string;
    to?: string;
  };
  description?: string;
  policy?: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface Booking {
  id: string;
  client: string;
  program: string;
  programId: string;
  phone?: string;
  date: string;
  amount: number;
  status: BookingStatus;
  notes?: string;
  createdAt?: any;
  updatedAt?: any;
  travelers?: string[];
  travelerDetails?: Array<{
    name: string;
    type: string;
    gender: string;
    passportNumber?: string;
    passportExpiry?: string;
  }>;
  paymentMethod?: string;
  valuMonths?: number;
}

export interface Supplier {
  id: string;
  name: string;
  nameAr?: string;
  nameEn?: string;
  location: string;
  type: string;
  phone: string;
  email?: string;
  emergencyPhone?: string;
  verified: boolean;
  image?: string;
  licenseNumber?: string;
  commercialRecord?: string;
  taxId?: string;
  serviceTypes?: string[];
  governorate?: string;
  area?: string;
  managerName?: string;
  detailedAddress?: string;
  bankName?: string;
  accountHolder?: string;
  iban?: string;
  agreedCommission?: number;
  stats?: {
    label: string;
    value: string;
  };
  createdAt?: any;
  updatedAt?: any;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email?: string;
  governorate?: string;
  address?: string;
  notes?: string;
  createdAt?: any;
  updatedAt?: any;
}

export interface CustomerRequest {
  id: string;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  type: 'car_only' | 'domestic_trip' | 'umrah' | 'custom';
  destination: string;
  details: any;
  status: 'new' | 'contacted' | 'fulfilled' | 'cancelled';
  createdAt?: any;
}

export type ViewType = 
  // Admin Views
  "dashboard" | "programs" | "bookings" | "suppliers" | "clients" | "requests" | 
  "add-program" | "add-supplier" | "add-limo" | "add-umrah" | "add-booking" | "add-client" | "program-detail" |
  // Traveler Views
  "traveler-home" | "traveler-catalog" | "traveler-booking" | "traveler-profile" | "traveler-login" | "traveler-signup";
