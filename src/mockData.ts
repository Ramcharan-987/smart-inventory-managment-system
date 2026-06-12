import { Product, Supplier, Transaction, ActivityLog, UserAccount } from './types';

export const INITIAL_SUPPLIERS: Supplier[] = [
  {
    id: 'sup-1',
    name: 'Aether Tech Logistics',
    contactName: 'Sarah Jenkins',
    email: 'sarah.j@aethertech.com',
    phone: '+1 (555) 019-2834',
    address: '402 Technology Way, Suite 100, San Jose, CA'
  },
  {
    id: 'sup-2',
    name: 'MediGuard Pharmaceuticals',
    contactName: 'David Vance',
    email: 'procurement@mediguard.org',
    phone: '+1 (555) 014-9988',
    address: '12 Pharma Drive, Building B, North Brunswick, NJ'
  },
  {
    id: 'sup-3',
    name: 'Verdant Harvest Co.',
    contactName: 'Elena Rostova',
    email: 'elena@verdantharvest.com',
    phone: '+1 (555) 017-4321',
    address: '890 Orchard Lane, Yakima, WA'
  },
  {
    id: 'sup-4',
    name: 'Apex Wear & Design',
    contactName: 'Marcus Brodie',
    email: 'marcus@apexwear.com',
    phone: '+1 (555) 011-5432',
    address: '77 Fashion Avenue, Los Angeles, CA'
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    sku: 'SKU-MAC-M3',
    name: 'MacBook Pro M3 Max 16"',
    category: 'Electronics',
    stock: 12,
    minLimit: 5,
    price: 1999.00,
    cost: 1500.00,
    warehouseZone: 'Zone C (High-Value Electronics)',
    supplierId: 'sup-1',
    qrCode: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=SKU-MAC-M3'
  },
  {
    id: 'prod-2',
    sku: 'SKU-WHP-102',
    name: 'Apex Wireless Noise-Cancelling Headphones',
    category: 'Electronics',
    stock: 45,
    minLimit: 15,
    price: 149.99,
    cost: 90.00,
    warehouseZone: 'Zone C (High-Value Electronics)',
    supplierId: 'sup-1',
    qrCode: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=SKU-WHP-102'
  },
  {
    id: 'prod-3',
    sku: 'SKU-PAR-500',
    name: 'Paracetamol Tablets 500mg (100pk)',
    category: 'Pharmacy',
    stock: 250,
    minLimit: 50,
    price: 8.50,
    cost: 3.00,
    warehouseZone: 'Zone D (Temperature Controlled Meds)',
    supplierId: 'sup-2',
    qrCode: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=SKU-PAR-500'
  },
  {
    id: 'prod-4',
    sku: 'SKU-VIT-C90',
    name: 'Premium Vitamin C Chewables 90ct',
    category: 'Pharmacy',
    stock: 8,
    minLimit: 25,
    price: 12.99,
    cost: 6.00,
    warehouseZone: 'Zone D (Temperature Controlled Meds)',
    supplierId: 'sup-2',
    qrCode: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=SKU-VIT-C90'
  },
  {
    id: 'prod-5',
    sku: 'SKU-COF-PREM',
    name: 'Verdant Blend Ground Coffee 500g',
    category: 'Fresh Produce & Groceries',
    stock: 85,
    minLimit: 20,
    price: 15.50,
    cost: 9.00,
    warehouseZone: 'Zone B (Dry Goods & Pantry)',
    supplierId: 'sup-3',
    qrCode: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=SKU-COF-PREM'
  },
  {
    id: 'prod-6',
    sku: 'SKU-AVO-OIL',
    name: 'Cold-Pressed Organic Avocado Oil 750ml',
    category: 'Fresh Produce & Groceries',
    stock: 3,
    minLimit: 10,
    price: 22.00,
    cost: 14.00,
    warehouseZone: 'Zone B (Dry Goods & Pantry)',
    supplierId: 'sup-3',
    qrCode: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=SKU-AVO-OIL'
  },
  {
    id: 'prod-7',
    sku: 'SKU-CHI-SLIM',
    name: 'Premium Slim Fit Cotton Chinos Pants',
    category: 'Apparel & Clothing',
    stock: 34,
    minLimit: 10,
    price: 49.99,
    cost: 25.00,
    warehouseZone: 'Zone A (General Apparel)',
    supplierId: 'sup-4',
    qrCode: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=SKU-CHI-SLIM'
  },
  {
    id: 'prod-8',
    sku: 'SKU-ECO-BOT',
    name: 'Eco stainless Steel Vacuum Bottle 1L',
    category: 'Home & Kitchen',
    stock: 58,
    minLimit: 15,
    price: 29.99,
    cost: 15.00,
    warehouseZone: 'Zone B (Dry Goods & Pantry)',
    supplierId: 'sup-3',
    qrCode: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=SKU-ECO-BOT'
  },
  {
    id: 'prod-9',
    sku: 'SKU-LED-SMRT',
    name: 'Smart Multicolor LED Wi-Fi Bulb 9W',
    category: 'Electronics',
    stock: 4,
    minLimit: 10,
    price: 19.99,
    cost: 10.00,
    warehouseZone: 'Zone C (High-Value Electronics)',
    supplierId: 'sup-1',
    qrCode: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=SKU-LED-SMRT'
  },
  {
    id: 'prod-10',
    sku: 'SKU-GF-OATS',
    name: 'Organic Gluten-free Steel Cut Oats 1kg',
    category: 'Fresh Produce & Groceries',
    stock: 105,
    minLimit: 30,
    price: 6.99,
    cost: 3.50,
    warehouseZone: 'Zone B (Dry Goods & Pantry)',
    supplierId: 'sup-3',
    qrCode: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=SKU-GF-OATS'
  }
];

export const INITIAL_USERS: UserAccount[] = [
  {
    id: 'u-1',
    username: 'admin',
    fullName: 'Robert Sterling (Admin)',
    role: 'Admin',
    email: 'robert.s@company.com',
    status: 'Active'
  },
  {
    id: 'u-2',
    username: 'staff1',
    fullName: 'Clara Oswald (Duty Manager)',
    role: 'Staff',
    email: 'clara.o@company.com',
    status: 'Active'
  },
  {
    id: 'u-3',
    username: 'staff2',
    fullName: 'John Miller (Billing Associate)',
    role: 'Staff',
    email: 'john.m@company.com',
    status: 'Active'
  }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-1',
    invoiceNo: 'INV-2026-1001',
    timestamp: '2026-06-08T09:12:00Z',
    items: [
      { productId: 'prod-1', productName: 'MacBook Pro M3 Max 16"', quantity: 1, price: 1999.00 },
      { productId: 'prod-2', productName: 'Apex Wireless Headphones', quantity: 2, price: 149.99 }
    ],
    total: 2298.98,
    tax: 183.92,
    discount: 50.00,
    finalTotal: 2432.90,
    paymentMethod: 'Card',
    cashierName: 'John Miller'
  },
  {
    id: 'tx-2',
    invoiceNo: 'INV-2026-1002',
    timestamp: '2026-06-08T14:45:00Z',
    items: [
      { productId: 'prod-3', productName: 'Paracetamol Tablets 500mg', quantity: 5, price: 8.50 },
      { productId: 'prod-4', productName: 'Premium Vitamin C Chewables 90ct', quantity: 1, price: 12.99 }
    ],
    total: 55.49,
    tax: 4.44,
    discount: 0.00,
    finalTotal: 59.93,
    paymentMethod: 'UPI',
    cashierName: 'John Miller'
  },
  {
    id: 'tx-3',
    invoiceNo: 'INV-2026-1003',
    timestamp: '2026-06-09T02:30:00Z',
    items: [
      { productId: 'prod-5', productName: 'Verdant Blend Ground Coffee 500g', quantity: 4, price: 15.50 },
      { productId: 'prod-8', productName: 'Eco stainless Steel Vacuum Bottle 1L', quantity: 1, price: 29.99 }
    ],
    total: 91.99,
    tax: 7.36,
    discount: 5.00,
    finalTotal: 94.35,
    paymentMethod: 'Cash',
    cashierName: 'Clara Oswald'
  }
];

export const INITIAL_LOGS: ActivityLog[] = [
  {
    id: 'log-1',
    userId: 'u-1',
    userName: 'Robert Sterling',
    role: 'Admin',
    actionType: 'Product Update',
    details: 'Increased restock trigger limit of Premium Vitamin C Chewables from 15 to 25.',
    timestamp: '2026-06-08T08:00:00Z'
  },
  {
    id: 'log-2',
    userId: 'u-3',
    userName: 'John Miller',
    role: 'Staff',
    actionType: 'Sale',
    details: 'Created Invoice INV-2026-1001. Deducted 1 MacBook Pro and 2 Wireless Headphones.',
    timestamp: '2026-06-08T09:12:00Z'
  },
  {
    id: 'log-3',
    userId: 'u-2',
    userName: 'Clara Oswald',
    role: 'Staff',
    actionType: 'Stock In',
    details: 'Received physical delivery of SKU-COF-PREM. Added 50 units (Supplier: Verdant Harvest Co.).',
    timestamp: '2026-06-08T11:20:00Z'
  }
];

// Helper to initialize local storage
export function getStoredData() {
  if (typeof window === 'undefined') {
    return {
      products: INITIAL_PRODUCTS,
      suppliers: INITIAL_SUPPLIERS,
      users: INITIAL_USERS,
      transactions: INITIAL_TRANSACTIONS,
      logs: INITIAL_LOGS,
      categories: ['Electronics', 'Pharmacy', 'Fresh Produce & Groceries', 'Apparel & Clothing', 'Home & Kitchen']
    };
  }

  const getOrSet = (key: string, initial: any) => {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    try {
      return JSON.parse(raw);
    } catch {
      localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
  };

  return {
    products: getOrSet('sim_products', INITIAL_PRODUCTS) as Product[],
    suppliers: getOrSet('sim_suppliers', INITIAL_SUPPLIERS) as Supplier[],
    users: getOrSet('sim_users', INITIAL_USERS) as UserAccount[],
    transactions: getOrSet('sim_transactions', INITIAL_TRANSACTIONS) as Transaction[],
    logs: getOrSet('sim_logs', INITIAL_LOGS) as ActivityLog[],
    categories: getOrSet('sim_categories', ['Electronics', 'Pharmacy', 'Fresh Produce & Groceries', 'Apparel & Clothing', 'Home & Kitchen']) as string[]
  };
}

export function saveStoredData(data: {
  products: Product[];
  suppliers: Supplier[];
  users: UserAccount[];
  transactions: Transaction[];
  logs: ActivityLog[];
  categories: string[];
}) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('sim_products', JSON.stringify(data.products));
  localStorage.setItem('sim_suppliers', JSON.stringify(data.suppliers));
  localStorage.setItem('sim_users', JSON.stringify(data.users));
  localStorage.setItem('sim_transactions', JSON.stringify(data.transactions));
  localStorage.setItem('sim_logs', JSON.stringify(data.logs));
  localStorage.setItem('sim_categories', JSON.stringify(data.categories));
}
