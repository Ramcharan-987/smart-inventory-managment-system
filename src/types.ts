export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  stock: number;
  minLimit: number;
  price: number;
  cost: number;
  warehouseZone: string;
  supplierId: string;
  qrCode: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
}

export interface Transaction {
  id: string;
  invoiceNo: string;
  timestamp: string;
  items: Array<{
    productId: string;
    productName: string;
    quantity: number;
    price: number;
  }>;
  total: number;
  tax: number;
  discount: number;
  finalTotal: number;
  paymentMethod: 'Cash' | 'Card' | 'UPI' | 'NetBanking';
  cashierName: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  role: string;
  actionType: 'Stock In' | 'Stock Out' | 'Sale' | 'Product Update' | 'Product Delete' | 'User Management' | 'Settings';
  details: string;
  timestamp: string;
}

export interface UserAccount {
  id: string;
  username: string;
  fullName: string;
  role: 'Admin' | 'Staff';
  email: string;
  status: 'Active' | 'Inactive';
}

export interface AIChatMessage {
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}
