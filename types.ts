
export enum InvoiceType {
  VEHICLE = 'VEHICLE',
  SERVICE = 'SERVICE'
}

export interface Customer {
  salutation: string;
  name: string;
  street: string;
  zipCity: string;
  taxId?: string;
  phone?: string;
  mobile?: string;
}

export interface Vehicle {
  make: string;
  model: string;
  vin: string;
  licensePlate: string;
  mileage: string;
  firstRegistration: string;
  engineCapacity: string;
  powerKW: string;
  powerPS: string;
  nextHU?: string;
  nextAU?: string;
  kbaNo?: string;
}

export interface InvoiceItem {
  id: string;
  code: string;
  description: string;
  quantity: number;
  unit: string;
  price: number;
}

export interface Invoice {
  id: string;
  type: InvoiceType;
  invoiceNumber: string;
  date: string;
  customerNumber: string;
  deliveryDate: string;
  salesperson: string;
  customer: Customer;
  vehicle: Vehicle;
  items: InvoiceItem[];
  paymentTerms: string;
  vatRate: number;
}
