import React, { useState, useEffect } from 'react';
import { 
  Package, LayoutDashboard, Search, Database, RefreshCw, Barcode, HelpCircle, 
  Settings, Users, Shield, TrendingUp, AlertTriangle, Play, LogOut, Clock, Activity, Brain, ShoppingCart, User
} from 'lucide-react';

// Core Type Imports
import { Product, Supplier, Transaction, ActivityLog, UserAccount } from './types';

// Mock DB helper loads
import { getStoredData, saveStoredData } from './mockData';

// Modular Component Screens Imports
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import ProductManagement from './components/ProductManagement';
import InventoryManagement from './components/InventoryManagement';
import BillingModule from './components/BillingModule';
import SupplierManagement from './components/SupplierManagement';
import ReportsAnalytics from './components/ReportsAnalytics';
import AIFeatures from './components/AIFeatures';
import UserManagement from './components/UserManagement';

export default function App() {
  // Session authentication states
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);

  // Core synchronized State from Local Storage
  const [simData, setSimData] = useState(() => getStoredData());
  const [activeTab, setActiveTab] = useState('dashboard');

  // Time dynamic simulated UTC display
  const [systemTime, setSystemTime] = useState(new Date().toISOString());

  useEffect(() => {
    const timer = setInterval(() => {
      setSystemTime(new Date().toISOString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Synchronize state changes to localStorage
  const updateDataState = (newData: Partial<typeof simData>) => {
    setSimData((prev) => {
      const merged = { ...prev, ...newData };
      saveStoredData(merged);
      return merged;
    });
  };

  // 1. PRODUCT OPERATIONS
  const handleAddProduct = (pData: any) => {
    const fresh: Product = {
      id: 'prod-' + Math.random().toString(36).substring(2, 9),
      sku: pData.sku,
      name: pData.name,
      category: pData.category,
      stock: pData.stock,
      minLimit: pData.minLimit,
      price: pData.price,
      cost: pData.cost,
      warehouseZone: pData.warehouseZone,
      supplierId: pData.supplierId,
      qrCode: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${pData.sku}`
    };

    const nextProducts = [...simData.products, fresh];
    
    // Log entry
    const newLog: ActivityLog = {
      id: 'log-' + Math.random().toString(36).substring(2, 8),
      userId: currentUser?.id || 'sys',
      userName: currentUser?.fullName || 'System',
      role: currentUser?.role || 'Staff',
      actionType: 'Product Update',
      details: `Added new product SKU ${fresh.sku}: "${fresh.name}" in Catalog.`,
      timestamp: new Date().toISOString()
    };

    updateDataState({
      products: nextProducts,
      logs: [...simData.logs, newLog]
    });
  };

  const handleUpdateProduct = (updated: Product) => {
    const nextProducts = simData.products.map((p) => p.id === updated.id ? updated : p);
    
    // Log entry
    const newLog: ActivityLog = {
      id: 'log-' + Math.random().toString(36).substring(2, 8),
      userId: currentUser?.id || 'sys',
      userName: currentUser?.fullName || 'System',
      role: currentUser?.role || 'Staff',
      actionType: 'Product Update',
      details: `Updated SKU details for ${updated.sku} ("${updated.name}").`,
      timestamp: new Date().toISOString()
    };

    updateDataState({
      products: nextProducts,
      logs: [...simData.logs, newLog]
    });
  };

  const handleDeleteProduct = (productId: string) => {
    const target = simData.products.find(p => p.id === productId);
    if (!target) return;

    if (!window.confirm(`Are you sure you want to permanently delete SKU Specs for ${target.sku}?`)) {
      return;
    }

    const nextProducts = simData.products.filter((p) => p.id !== productId);
    
    const newLog: ActivityLog = {
      id: 'log-' + Math.random().toString(36).substring(2, 8),
      userId: currentUser?.id || 'sys',
      userName: currentUser?.fullName || 'System',
      role: currentUser?.role || 'Staff',
      actionType: 'Product Delete',
      details: `Deleted product specification SKU ${target.sku} ("${target.name}").`,
      timestamp: new Date().toISOString()
    };

    updateDataState({
      products: nextProducts,
      logs: [...simData.logs, newLog]
    });
  };

  const handleAddCategory = (newCat: string) => {
    if (!simData.categories.includes(newCat)) {
      updateDataState({
        categories: [...simData.categories, newCat]
      });
    }
  };

  // 2. STOCK ADJUSTMENTS
  const handleStockAdjustment = (productId: string, quantity: number, type: 'In' | 'Out', reason: string) => {
    const nextProducts = simData.products.map((p) => {
      if (p.id === productId) {
        const adjustment = type === 'In' ? quantity : -quantity;
        return { ...p, stock: Math.max(p.stock + adjustment, 0) };
      }
      return p;
    });

    const target = simData.products.find(p => p.id === productId);
    if (!target) return;

    const newLog: ActivityLog = {
      id: 'log-' + Math.random().toString(36).substring(2, 8),
      userId: currentUser?.id || 'sys',
      userName: currentUser?.fullName || 'System',
      role: currentUser?.role || 'Staff',
      actionType: type === 'In' ? 'Stock In' : 'Stock Out',
      details: `Manual Stock adjusted ${type === 'In' ? '+' : '-'}${quantity} units for SKU ${target.sku}. Note: ${reason}.`,
      timestamp: new Date().toISOString()
    };

    updateDataState({
      products: nextProducts,
      logs: [...simData.logs, newLog]
    });
  };

  // Dynamic dashboard Restock click logic
  const handleRestockCount = (productId: string, qty: number) => {
    handleStockAdjustment(productId, qty, 'In', 'Predictive smart restock trigger replenishment');
  };

  // 3. BILLING AUTOMATION (POS)
  const handleCompleteSale = (
    cartItems: Array<{ productId: string; quantity: number }>,
    paymentMethod: Transaction['paymentMethod'],
    discount: number
  ): Transaction | null => {
    // 1. Check stock holds
    let errorMsg = '';
    cartItems.forEach((cart) => {
      const match = simData.products.find((p) => p.id === cart.productId);
      if (!match) {
        errorMsg = 'Item not found in catalog database.';
      } else if (match.stock < cart.quantity) {
        errorMsg = `Insufficient inventory for "${match.name}". Stock holds is ${match.stock}.`;
      }
    });

    if (errorMsg) {
      alert(errorMsg);
      return null;
    }

    // 2. Perform stock deductions
    const nextProducts = simData.products.map((p) => {
      const cartItem = cartItems.find((ci) => ci.productId === p.id);
      if (cartItem) {
        return { ...p, stock: Math.max(p.stock - cartItem.quantity, 0) };
      }
      return p;
    });

    // 3. Formulate line items
    let calculatedSubtotal = 0;
    const invoiceItems = cartItems.map((cart) => {
      const prod = simData.products.find((p) => p.id === cart.productId)!;
      calculatedSubtotal += prod.price * cart.quantity;
      return {
        productId: prod.id,
        productName: prod.name,
        quantity: cart.quantity,
        price: prod.price,
      };
    });

    const stateTaxValue = calculatedSubtotal * 0.08;
    const finalBillTotal = Math.max(calculatedSubtotal + stateTaxValue - discount, 0);

    const newTransaction: Transaction = {
      id: 'tx-' + Math.random().toString(36).substring(2, 8),
      invoiceNo: 'INV-2026-' + (1000 + simData.transactions.length + 1),
      timestamp: new Date().toISOString(),
      items: invoiceItems,
      total: calculatedSubtotal,
      tax: stateTaxValue,
      discount: discount,
      finalTotal: finalBillTotal,
      paymentMethod: paymentMethod,
      cashierName: currentUser?.fullName || 'John Miller'
    };

    // 4. Create operator logging
    const newLog: ActivityLog = {
      id: 'log-' + Math.random().toString(36).substring(2, 8),
      userId: currentUser?.id || 'sys',
      userName: currentUser?.fullName || 'System',
      role: currentUser?.role || 'Staff',
      actionType: 'Sale',
      details: `Created Checkout Bill ${newTransaction.invoiceNo}. Value: $${finalBillTotal.toFixed(2)}. Deducted ${cartItems.reduce((sum, ci) => sum + ci.quantity, 0)} total physical units.`,
      timestamp: new Date().toISOString()
    };

    updateDataState({
      products: nextProducts,
      transactions: [...simData.transactions, newTransaction],
      logs: [...simData.logs, newLog]
    });

    return newTransaction;
  };

  // 4. SUPPLIER OPERATIONS
  const handleAddSupplier = (sData: Omit<Supplier, 'id'>) => {
    const nextSup: Supplier = {
      id: 'sup-' + (simData.suppliers.length + 1),
      ...sData,
    };

    updateDataState({
      suppliers: [...simData.suppliers, nextSup]
    });
  };

  const handleUpdateSupplier = (updated: Supplier) => {
    const nextSups = simData.suppliers.map((s) => s.id === updated.id ? updated : s);
    updateDataState({
      suppliers: nextSups
    });
  };

  // 5. USER MANAGEMENT
  const handleAddUser = (uData: Omit<UserAccount, 'id'>) => {
    const fresh: UserAccount = {
      id: 'u-' + (simData.users.length + 1),
      ...uData,
    };

    const newLog: ActivityLog = {
      id: 'log-' + Math.random().toString(36).substring(2, 8),
      userId: currentUser?.id || 'sys',
      userName: currentUser?.fullName || 'System',
      role: currentUser?.role || 'Staff',
      actionType: 'User Management',
      details: `Registered new terminal operator account: @${fresh.username} ("${fresh.fullName}").`,
      timestamp: new Date().toISOString()
    };

    updateDataState({
      users: [...simData.users, fresh],
      logs: [...simData.logs, newLog]
    });
  };

  const handleUpdateUserRole = (userId: string, role: UserAccount['role']) => {
    const nextUsers = simData.users.map((u) => u.id === userId ? { ...u, role } : u);
    
    updateDataState({
      users: nextUsers
    });
  };

  const handleToggleUserStatus = (userId: string) => {
    const nextUsers = simData.users.map((u) => u.id === userId ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active' as any } : u);
    updateDataState({
      users: nextUsers
    });
  };

  const handleResetPassword = (userId: string) => {
    const match = simData.users.find(u => u.id === userId);
    if (!match) return;

    const newLog: ActivityLog = {
      id: 'log-' + Math.random().toString(36).substring(2, 8),
      userId: currentUser?.id || 'sys',
      userName: currentUser?.fullName || 'System',
      role: currentUser?.role || 'Staff',
      actionType: 'User Management',
      details: `Triggered master security credential password reset for operator @${match.username}.`,
      timestamp: new Date().toISOString()
    };

    updateDataState({
      logs: [...simData.logs, newLog]
    });
  };

  const handleLogOut = () => {
    setCurrentUser(null);
    setActiveTab('dashboard');
  };

  // Switch tabs mapping helper
  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard
            products={simData.products}
            transactions={simData.transactions}
            onNavigate={setActiveTab}
            onRestock={handleRestockCount}
          />
        );
      case 'products':
        return (
          <ProductManagement
            products={simData.products}
            suppliers={simData.suppliers}
            categories={simData.categories}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            onAddCategory={handleAddCategory}
          />
        );
      case 'inventory':
        return (
          <InventoryManagement
            products={simData.products}
            suppliers={simData.suppliers}
            onStockAdjustment={handleStockAdjustment}
          />
        );
      case 'billing':
        return (
          <BillingModule
            products={simData.products}
            currentCashierName={currentUser?.fullName || 'John Miller'}
            onCompleteSale={handleCompleteSale}
          />
        );
      case 'suppliers':
        return (
          <SupplierManagement
            suppliers={simData.suppliers}
            products={simData.products}
            onAddSupplier={handleAddSupplier}
            onUpdateSupplier={handleUpdateSupplier}
          />
        );
      case 'reports':
        return (
          <ReportsAnalytics
            products={simData.products}
            transactions={simData.transactions}
          />
        );
      case 'ai':
        return (
          <AIFeatures
            products={simData.products}
            suppliers={simData.suppliers}
            onRestock={handleRestockCount}
          />
        );
      case 'users':
        return (
          <UserManagement
            users={simData.users}
            logs={simData.logs}
            currentUser={currentUser!}
            onAddUser={handleAddUser}
            onUpdateUserRole={handleUpdateUserRole}
            onToggleUserStatus={handleToggleUserStatus}
            onResetPassword={handleResetPassword}
          />
        );
      default:
        return <div className="text-center py-20 text-slate-500 font-mono">Terminal block not mounted.</div>;
    }
  };

  // If session is empty, require security verification Login
  if (!currentUser) {
    return <Login onLoginSuccess={setCurrentUser} availableUsers={simData.users} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col md:flex-row">
      
      {/* SIDEBAR NAVIGATION BAR (White with orange and dark blue theme, elegant layout) */}
      <aside className="w-full md:w-64 bg-slate-900 text-white shrink-0 md:sticky md:top-0 md:h-screen flex flex-col justify-between p-4 z-40 border-r border-slate-800">
        
        {/* Sidebar Header Block */}
        <div className="space-y-6">
          <div className="flex items-center space-x-2.5 pt-2 px-1">
            <div className="p-2 bg-orange-600 rounded-lg text-white">
              <Package className="w-5.5 h-5.5" />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-widest text-white leading-none">
                NEXUS<span className="text-orange-500">PRO</span>
              </h1>
              <span className="text-[10px] text-slate-450 font-mono">Terminal 9.04-x</span>
            </div>
          </div>

          {/* Nav List links */}
          <nav className="space-y-1 text-xs font-semibold">
            {[
              { id: 'dashboard', label: 'Dashboard Control', icon: LayoutDashboard },
              { id: 'products', label: 'Catalog Director', icon: Database },
              { id: 'inventory', label: 'Warehouse Zone Maps', icon: Barcode },
              { id: 'billing', label: 'Point Of Sale (POS)', icon: ShoppingCart },
              { id: 'suppliers', label: 'Logistics Partners', icon: Users },
              { id: 'reports', label: 'Ledger Audit trail', icon: TrendingUp },
              { id: 'ai', label: 'Predictive Neural Oracle', icon: Brain, badge: 'AI' },
              { id: 'users', label: 'User Operators Console', icon: Settings },
            ].map((btn) => {
              const Icon = btn.icon;
              const isActive = activeTab === btn.id;

              return (
                <button
                  key={btn.id}
                  id={`side-nav-${btn.id}`}
                  onClick={() => setActiveTab(btn.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg transition-all ${
                    isActive
                      ? 'bg-orange-600 text-white font-bold shadow-md shadow-orange-600/10'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    <span>{btn.label}</span>
                  </div>
                  {btn.badge && (
                    <span className="px-1.5 py-0.5 bg-orange-500 text-white rounded text-[8px] font-mono leading-none font-bold animate-pulse">
                      {btn.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Block - showing details of authorized cashier */}
        <div className="pt-6 border-t border-slate-800 space-y-4">
          <div className="flex items-center gap-2.5 px-1.5 py-1">
            <div className="w-8 h-8 rounded-full bg-slate-850 border border-slate-700 flex items-center justify-center font-mono font-bold text-orange-500 text-xs shrink-0 select-none">
              {currentUser.fullName.substring(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-slate-100 truncate">{currentUser.fullName}</h4>
              <span className="text-[10px] text-slate-450 font-mono block truncate">{currentUser.role === 'Admin' ? 'Terminal Admin' : 'Floor Cashier Operations'}</span>
            </div>
          </div>

          <button
            id="operator-session-logout"
            onClick={handleLogOut}
            className="w-full py-2 bg-slate-800 hover:bg-red-950 text-slate-350 hover:text-red-400 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 border border-slate-750"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Lock & Sign Out</span>
          </button>
        </div>

      </aside>

      {/* MAIN BODY WORKSPACE (Generous grid, clean margins) */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        
        {/* Dynamic header row showing system date, live UTC connection clock, and logo branding */}
        <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex flex-col sm:flex-row justify-between items-baseline sm:items-center gap-3 shrink-0 sticky top-0 z-30">
          <div className="flex flex-wrap items-center gap-3 text-[10px] sm:text-xs">
            <div className="flex items-center gap-1.5 text-slate-500 font-mono">
              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>LOGGED TIME UTC:</span>
              <span className="font-bold text-slate-800">{systemTime.replace('T', ' ').substring(0, 19)}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-mono">
            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-md font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
              <span>LIVE</span>
            </span>
            <span className="text-slate-400">|</span>
            <span className="text-slate-550">Mem cache synced storage</span>
          </div>
        </header>

        {/* Content Box */}
        <div className="p-6 md:p-8 flex-1">
          {renderTabContent()}
        </div>

      </main>

    </div>
  );
}
