import React, { useState } from 'react';
import { Search, Plus, Trash2, Edit3, Barcode, CheckCircle2, RotateCcw, AlertTriangle, RefreshCw, X } from 'lucide-react';
import { Product, Supplier } from '../types';

interface ProductManagementProps {
  products: Product[];
  suppliers: Supplier[];
  categories: string[];
  onAddProduct: (product: Omit<Product, 'id' | 'qrCode'>) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onAddCategory: (category: string) => void;
}

export default function ProductManagement({
  products,
  suppliers,
  categories,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onAddCategory,
}: ProductManagementProps) {
  // Navigation & Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Modals & Forms State
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isCatOpen, setIsCatOpen] = useState(false);
  const [isScanOpen, setIsScanOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');

  // form states
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    category: '',
    stock: 20,
    minLimit: 10,
    price: 9.99,
    cost: 5.00,
    warehouseZone: 'Zone B (Dry Goods & Pantry)',
    supplierId: '',
  });

  // Scanner simulator states
  const [scanResult, setScanResult] = useState('');
  const [scanSuccess, setScanSuccess] = useState(false);

  // Filter logic
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const handleOpenAdd = () => {
    setFormData({
      sku: 'SKU-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
      name: '',
      category: categories[0] || '',
      stock: 30,
      minLimit: 10,
      price: 24.99,
      cost: 12.50,
      warehouseZone: 'Zone B (Dry Goods & Pantry)',
      supplierId: suppliers[0]?.id || '',
    });
    setIsAddOpen(true);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.sku) return;
    onAddProduct(formData);
    setIsAddOpen(false);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setIsEditOpen(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      onUpdateProduct(editingProduct);
      setIsEditOpen(false);
    }
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCatName.trim() && !categories.includes(newCatName.trim())) {
      onAddCategory(newCatName.trim());
      setNewCatName('');
      setIsCatOpen(false);
    }
  };

  // Trigger high fidelity scanner simulator
  const startSimulateScanner = () => {
    setScanSuccess(false);
    setScanResult('');
    setIsScanOpen(true);
    
    // Simulate laser swept and recognizing code
    setTimeout(() => {
      // Pick a random product from lists to scan
      if (products.length > 0) {
        const randProduct = products[Math.floor(Math.random() * products.length)];
        setScanResult(randProduct.sku);
        setSearchTerm(randProduct.sku); // Load into list filtering automatically!
        setScanSuccess(true);
      }
    }, 2200);
  };

  return (
    <div className="space-y-8">
      
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-3xl font-serif italic text-slate-900 uppercase tracking-tighter">Product Catalog / <span className="text-slate-400">Director</span></h2>
          <p className="text-xs text-slate-500 font-mono mt-1">
            Search, edit, category management, and instant digital laser SKU scanning.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 mt-1 md:mt-0">
          {/* Custom Laser Scanner Button */}
          <button
            id="scan-sku-trigger"
            onClick={startSimulateScanner}
            className="px-5 py-2.5 bg-slate-900 text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-slate-800 transition-all shadow-sm flex items-center gap-1.5"
          >
            <Barcode className="w-4 h-4 text-orange-400" />
            <span>Simulate Scan</span>
          </button>
          
          <button
            id="open-category-mgr"
            onClick={() => setIsCatOpen(true)}
            className="px-5 py-2.5 bg-slate-100 text-slate-780 hover:bg-slate-200 rounded-full text-xs font-bold uppercase tracking-widest transition-all border border-slate-200"
          >
            Categories
          </button>

          <button
            id="add-product-trigger"
            onClick={handleOpenAdd}
            className="px-5 py-2.5 bg-orange-600 text-white hover:bg-orange-700 rounded-full text-xs font-bold uppercase tracking-widest transition-all shadow-sm flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Layout block */}
      <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            id="product-search-input"
            type="text"
            placeholder="Type Product Name or identifier SKU code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 text-xs"
            >
              Clear
            </button>
          )}
        </div>
        
        <div className="flex gap-2">
          <select
            id="category-filter"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main catalog Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table id="product-catalog-table" className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-200 text-slate-500 font-mono text-[10px] uppercase tracking-wider">
                <th className="py-3 px-4 font-bold">Product Name & SKU</th>
                <th className="py-3 px-4 font-bold">Category</th>
                <th className="py-3 px-4 font-bold">Barcode Label</th>
                <th className="py-3 px-4 font-bold text-right">In Stock</th>
                <th className="py-3 px-4 font-bold text-right">Retail Price</th>
                <th className="py-3 px-4 font-bold text-right">Profit Margin</th>
                <th className="py-3 px-4 font-bold">Warehouse Map</th>
                <th className="py-3 px-4 font-bold text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No SKU specifications match the selected search criteria.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const isLow = p.stock <= p.minLimit;
                  const profitPct = Math.round(((p.price - p.cost) / p.price) * 100);
                  
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                      {/* Name & SKU */}
                      <td className="py-3.5 px-4 font-medium text-slate-900 max-w-xs">
                        <div className="font-semibold text-slate-950 text-xs sm:text-sm">{p.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">{p.sku}</div>
                      </td>
                      {/* Category */}
                      <td className="py-3.5 px-4 font-medium text-slate-800">{p.category}</td>
                      {/* Barcode representation */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-500">
                          <Barcode className="w-4 h-4 text-slate-700" />
                          <span>{p.sku.replace('SKU-', '')}</span>
                        </div>
                      </td>
                      {/* Stock Level */}
                      <td className="py-3.5 px-4 text-right">
                        <span className={`font-bold font-mono px-2 py-0.5 rounded text-[11px] ${
                          isLow 
                            ? 'bg-red-50 text-red-700 font-extrabold animate-pulse border border-red-100' 
                            : 'text-slate-800'
                        }`}>
                          {p.stock} units
                        </span>
                        {isLow && (
                          <span className="block text-[9px] text-red-500 font-semibold font-mono mt-1">
                            LOW stock limit {p.minLimit}
                          </span>
                        )}
                      </td>
                      {/* Price */}
                      <td className="py-3.5 px-4 text-right font-bold text-slate-900 font-mono">
                        ₹{p.price.toFixed(2)}
                      </td>
                      {/* Profit Margin */}
                      <td className="py-3.5 px-4 text-right font-medium text-slate-500 font-mono">
                        <span className="text-emerald-700 font-semibold">₹{(p.price - p.cost).toFixed(2)}</span>
                        <span className="block text-[9px] text-slate-400">{profitPct}% margin</span>
                      </td>
                      {/* Warehouse Zone */}
                      <td className="py-3.5 px-4 text-slate-500 font-medium">
                        <span className="px-2 py-0.5 bg-slate-100 rounded text-[10px] text-slate-700 font-semibold">
                          {p.warehouseZone.split(' ')[0]}
                        </span>
                        <span className="block text-[9px] text-slate-400 mt-1 truncate max-w-[120px]">
                          {p.warehouseZone.substring(p.warehouseZone.indexOf('('))}
                        </span>
                      </td>
                      {/* Actions */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="inline-flex gap-2">
                          <button
                            id={`edit-item-${p.sku}`}
                            onClick={() => handleOpenEdit(p)}
                            className="p-1 px-1.5 text-slate-500 hover:text-orange-600 rounded hover:bg-slate-100 transition-colors"
                            title="Edit specifications"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            id={`delete-item-${p.sku}`}
                            onClick={() => onDeleteProduct(p.id)}
                            className="p-1 px-1.5 text-slate-500 hover:text-red-600 rounded hover:bg-slate-100 transition-colors"
                            title="Delete SKU specs"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD MODAL */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full border border-slate-200 overflow-hidden transform transition-all">
            <div className="bg-slate-950 p-4 text-white flex justify-between items-center">
              <h3 className="font-bold text-sm font-mono uppercase tracking-wider text-orange-400">Add Product Specifications</h3>
              <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">SKU identifier (Auto-generated)</label>
                  <input
                    type="text"
                    required
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded bg-slate-50 text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Category Group</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Organic Black Chia Seeds 500g"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Stock Vol</label>
                  <input
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Low Stock Limit Alert</label>
                  <input
                    type="number"
                    value={formData.minLimit}
                    onChange={(e) => setFormData({ ...formData, minLimit: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Supplier cost (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.cost}
                    onChange={(e) => setFormData({ ...formData, cost: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Retail Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Warehouse Map Area</label>
                  <select
                    value={formData.warehouseZone}
                    onChange={(e) => setFormData({ ...formData, warehouseZone: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs bg-white"
                  >
                    <option value="Zone A (General Apparel)">Zone A (General Apparel)</option>
                    <option value="Zone B (Dry Goods & Pantry)">Zone B (Dry Goods & Pantry)</option>
                    <option value="Zone C (High-Value Electronics)">Zone C (High-Value Electronics)</option>
                    <option value="Zone D (Temperature Controlled Meds)">Zone D (Temperature Controlled Meds)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Assigned Partner Supplier</label>
                  <select
                    value={formData.supplierId}
                    onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs bg-white"
                  >
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs uppercase tracking-wider rounded transition-colors mt-2"
              >
                Add SKU Specs to Database
              </button>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {isEditOpen && editingProduct && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full border border-slate-200 overflow-hidden">
            <div className="bg-slate-950 p-4 text-white flex justify-between items-center">
              <h3 className="font-bold text-sm font-mono uppercase tracking-wider text-orange-400">Edit Product Specifications</h3>
              <button onClick={() => setIsEditOpen(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">SKU (locked)</label>
                <input
                  type="text"
                  disabled
                  value={editingProduct.sku}
                  className="w-full px-3 py-2 border border-slate-250 bg-slate-100 text-slate-500 rounded text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Product Name Specification</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Stock Level Value</label>
                  <input
                    type="number"
                    value={editingProduct.stock}
                    onChange={(e) => setEditingProduct({ ...editingProduct, stock: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Stock Minimum Alert trigger</label>
                  <input
                    type="number"
                    value={editingProduct.minLimit}
                    onChange={(e) => setEditingProduct({ ...editingProduct, minLimit: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Retail Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editingProduct.price}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Distributor Cost (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editingProduct.cost}
                    onChange={(e) => setEditingProduct({ ...editingProduct, cost: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-slate-900 hover:bg-slate-850 text-white font-bold text-xs uppercase tracking-wider rounded transition-colors mt-2"
              >
                Update Specifications
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CATEGORY MANAGEMENT MODAL */}
      {isCatOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full border border-slate-200 overflow-hidden">
            <div className="p-4 bg-slate-100 border-b border-slate-200 flex justify-between items-center">
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700">Manage Categories</h3>
              <button onClick={() => setIsCatOpen(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="max-h-40 overflow-y-auto space-y-1 bg-slate-50 p-2.5 rounded border border-slate-100">
                {categories.map((c) => (
                  <div key={c} className="text-xs p-1.5 px-2 bg-white rounded border border-slate-200 flex justify-between items-center text-slate-700">
                    <span>{c}</span>
                    <span className="text-[10px] text-slate-400 font-mono italic">active</span>
                  </div>
                ))}
              </div>

              <form onSubmit={handleCreateCategory} className="space-y-3 pt-2">
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Create New Category Group</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sports & Fitness"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs text-slate-800"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold uppercase tracking-wider rounded transition-colors"
                >
                  Create Category Group
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* SCANNER SIMULATOR MODAL */}
      {isScanOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-950 text-white rounded-xl shadow-2xl max-w-sm w-full border border-slate-800 overflow-hidden flex flex-col items-center p-6 text-center">
            
            <div className="w-full flex justify-between items-center mb-4">
              <span className="text-xs font-mono font-bold text-orange-400 uppercase tracking-widest">NEXUS BARCODE SIMULATOR</span>
              <button onClick={() => setIsScanOpen(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Simulated laser scan viewport */}
            <div className="w-full h-44 bg-slate-900 rounded-lg border border-slate-800 relative overflow-hidden flex flex-col items-center justify-center">
              
              {/* Dynamic Laser Line */}
              {!scanSuccess && (
                <div className="absolute w-full h-1 bg-red-500 left-0 top-1/2 -translate-y-1/2 animate-bounce shadow-[0_0_8px_rgba(239,68,68,0.8)] z-10"></div>
              )}

              {/* Fake grid camera markings */}
              <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-slate-500"></div>
              <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-slate-500"></div>
              <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-slate-500"></div>
              <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-slate-500"></div>

              {scanSuccess ? (
                <div className="text-center animate-fade-in space-y-2 p-4 z-20">
                  <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                  <p className="text-xs font-semibold text-emerald-400">SKU Handshake Succeeded</p>
                  <p className="text-sm font-mono font-bold tracking-wider px-3 py-1 bg-slate-800 border border-slate-700/80 rounded">
                    {scanResult}
                  </p>
                </div>
              ) : (
                <div className="text-center space-y-3 p-4">
                  <RefreshCw className="w-8 h-8 text-orange-400 mx-auto animate-spin" />
                  <p className="text-xs text-slate-400 font-mono">Simulating Optical SKU handshake...</p>
                </div>
              )}
            </div>

            <p className="text-[11px] text-slate-400 mt-4 leading-normal">
              {scanSuccess 
                ? "The product's SKU specifications has been synced. The catalog list has been filtered automatically to target this exact model."
                : "Awaiting laser focus overlay to intercept and extract barcode signatures from standard label configurations."
              }
            </p>

            {scanSuccess && (
              <button
                onClick={() => setIsScanOpen(false)}
                className="w-full mt-6 py-2 bg-emerald-600 hover:bg-emerald-700 font-bold text-xs uppercase tracking-wider text-white rounded transition-colors"
                id="laser-result-confirm"
              >
                Inspect Scanned Item
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
