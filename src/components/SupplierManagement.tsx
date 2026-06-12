import React, { useState } from 'react';
import { User, Phone, Mail, MapPin, Plus, Edit2, Search, ArrowUpRight, History, Calendar, Package } from 'lucide-react';
import { Supplier, Product } from '../types';

interface SupplierManagementProps {
  suppliers: Supplier[];
  products: Product[];
  onAddSupplier: (supplier: Omit<Supplier, 'id'>) => void;
  onUpdateSupplier: (supplier: Supplier) => void;
}

export default function SupplierManagement({
  suppliers,
  products,
  onAddSupplier,
  onUpdateSupplier,
}: SupplierManagementProps) {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal toggle state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedSupplierId, setSelectedSupplierId] = useState<string | null>(suppliers[0]?.id || null);

  // Form states
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [newSupplier, setNewSupplier] = useState({
    name: '',
    contactName: '',
    email: '',
    phone: '',
    address: '',
  });

  // Filter lists
  const filteredSuppliers = suppliers.filter((s) =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.contactName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeSupplier = suppliers.find((s) => s.id === selectedSupplierId) || suppliers[0];

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSupplier.name) return;
    onAddSupplier(newSupplier);
    setNewSupplier({ name: '', contactName: '', email: '', phone: '', address: '' });
    setIsAddOpen(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSupplier) {
      onUpdateSupplier(editingSupplier);
      setIsEditOpen(false);
    }
  };

  // Find products associated with the active supplier
  const supplierProducts = products.filter((p) => p.supplierId === activeSupplier?.id);

  // Simulated purchase history specific to suppliers
  const simulatedHistory = [
    { id: 'PO-9901', date: '2026-06-02', item: 'MacBook Pro M3 Max 16"', qty: 10, total: 15000, status: 'Completed' },
    { id: 'PO-9902', date: '2026-06-04', item: 'Apex Wireless Headphones', qty: 50, total: 4500, status: 'Completed' },
    { id: 'PO-9903', date: '2026-06-07', item: 'Cold-Pressed Avocado Oil', qty: 200, total: 2800, status: 'In Transit' },
    { id: 'PO-9904', date: '2026-06-08', item: 'Premium Ground Coffee 500g', qty: 120, total: 1080, status: 'Completed' },
  ].filter(h => {
    // Basic heuristics to match history items with suppliers
    if (activeSupplier?.name.includes('Aether') && h.total > 4000) return true;
    if (activeSupplier?.name.includes('Verdant') && h.total < 4000) return true;
    if (activeSupplier?.name.includes('MediGuard') && activeSupplier.id === 'sup-2') {
      // Return a pharmaceutical PO
      return h.id === 'PO-9903'; // fake match
    }
    return h.id === 'PO-9901'; // Fallback
  });

  return (
    <div className="space-y-6 font-sans">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-3xl font-serif italic text-slate-900 uppercase tracking-tighter">Supplier Partners / <span className="text-slate-400">Directory</span></h2>
          <p className="text-xs text-slate-500 font-mono mt-1">
            Maintain supply contract parameters, contact pipelines, and replenishment records.
          </p>
        </div>
        
        <button
          id="add-supplier-trigger"
          onClick={() => setIsAddOpen(true)}
          className="px-5 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs uppercase tracking-widest rounded-full transition-all shadow-sm flex items-center gap-1.5 self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          <span>Register Partner</span>
        </button>
      </div>

      {/* Main Grid: Supplier List VS Selected Supplier Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: SUPPLIER SEARCH LIST (5 columns) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              id="supplier-search-input"
              type="text"
              placeholder="Search logistics partners..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
            />
          </div>

          <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
            {filteredSuppliers.length === 0 ? (
              <p className="text-center text-slate-400 text-xs py-10 font-mono">No partner registered under those values.</p>
            ) : (
              filteredSuppliers.map((sup) => {
                const isActive = activeSupplier?.id === sup.id;
                return (
                  <button
                    key={sup.id}
                    id={`supplier-btn-${sup.id}`}
                    onClick={() => setSelectedSupplierId(sup.id)}
                    className={`w-full text-left p-3.5 border rounded-xl transition-all ${
                      isActive
                        ? 'border-orange-500 bg-orange-50/10'
                        : 'border-slate-200 hover:border-slate-350 bg-white'
                    }`}
                  >
                    <h4 className="font-bold text-slate-900 text-xs sm:text-sm">{sup.name}</h4>
                    <p className="text-[10px] text-slate-400 font-mono mt-1">Contact Account rep: {sup.contactName}</p>
                    
                    <div className="flex gap-2 text-[9px] font-mono mt-3 text-slate-500 uppercase tracking-wider">
                      <span>✓ Contract active</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: SUPPLIER CONTACT & HISTORY ANALYSIS (7 columns) */}
        {activeSupplier && (
          <div className="lg:col-span-7 space-y-6">
            
            {/* Contact details Card */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <span className="text-[10px] bg-slate-100 text-slate-650 px-2.5 py-0.5 rounded font-mono font-bold tracking-wider">
                    LOGISTICS ID: {activeSupplier.id.toUpperCase()}
                  </span>
                  <h3 className="font-black text-slate-950 text-base sm:text-lg mt-2">{activeSupplier.name}</h3>
                </div>
                <button
                  id={`edit-supplier-${activeSupplier.id}`}
                  onClick={() => { setEditingSupplier(activeSupplier); setIsEditOpen(true); }}
                  className="px-2.5 py-1 text-xs border border-slate-220 rounded hover:bg-slate-50 font-bold font-mono text-slate-650 flex items-center gap-1.5"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Update specifications</span>
                </button>
              </div>

              {/* Contact Grid details Layout */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2 border-t border-slate-100/75">
                <div className="flex items-center gap-2.5 text-slate-600">
                  <User className="w-4 h-4 text-slate-400 shrink-0" />
                  <div>
                    <span className="block text-[10px] font-mono text-slate-400">Primary Liaison</span>
                    <span className="font-semibold text-slate-800">{activeSupplier.contactName}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 text-slate-600">
                  <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                  <div>
                    <span className="block text-[10px] font-mono text-slate-400">Direct Telephone</span>
                    <span className="font-semibold text-slate-800 font-mono">{activeSupplier.phone}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 text-slate-600">
                  <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                  <div>
                    <span className="block text-[10px] font-mono text-slate-400">Corporate Email</span>
                    <span className="font-semibold text-slate-800 font-mono underline">{activeSupplier.email}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 text-slate-600">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <div>
                    <span className="block text-[10px] font-mono text-slate-400">Operational hub Address</span>
                    <span className="font-semibold text-slate-800 leading-snug">{activeSupplier.address}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Supplied active Catalog */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
              <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-xs sm:text-sm">
                <Package className="w-4.5 h-4.5 text-orange-500" />
                <span>Active Cataloged Items ({supplierProducts.length})</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {supplierProducts.map((p) => (
                  <div key={p.id} className="p-3 bg-slate-50 rounded border border-slate-200/55 flex justify-between items-center text-xs">
                    <div>
                      <h5 className="font-bold text-slate-800 truncate max-w-[150px]">{p.name}</h5>
                      <span className="text-[9px] text-slate-410 font-mono uppercase font-bold">{p.sku}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-bold text-slate-900">₹{p.price.toFixed(2)}</span>
                      <p className="text-[9px] text-slate-400 font-mono mt-0.5">Avail: {p.stock}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Simulated purchase history table */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
              <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-xs sm:text-sm">
                <History className="w-4.5 h-4.5 text-slate-700" />
                <span>Purchase Ledger & Order Logs</span>
              </h4>

              <div className="border border-slate-100 rounded-lg overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-50 border-b border-slate-150 text-[10px] text-slate-415 uppercase font-mono tracking-wider">
                    <tr>
                      <th className="py-2 px-3">Order Id</th>
                      <th className="py-2 px-3">Date</th>
                      <th className="py-2 px-3">Item Name</th>
                      <th className="py-2 px-3 text-right">Qty</th>
                      <th className="py-2 px-3 text-right">Val (₹)</th>
                      <th className="py-2 px-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-650">
                    {simulatedHistory.map((sh) => (
                      <tr key={sh.id} className="hover:bg-slate-55/40 text-xs">
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{sh.id}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-420">{sh.date}</td>
                        <td className="py-2.5 px-3 font-semibold text-slate-800 truncate" style={{ maxWidth: 120 }}>{sh.item}</td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold">{sh.qty}</td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-950">₹{sh.total.toFixed(0)}</td>
                        <td className="py-2.5 px-3 text-center">
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                            sh.status === 'Completed'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-orange-50 text-orange-700 animate-pulse'
                          }`}>
                            {sh.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}
      </div>

      {/* ADD SUPPLIER MODAL */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full border border-slate-200 overflow-hidden">
            <div className="bg-slate-950 p-4 text-white flex justify-between items-center">
              <h3 className="font-bold text-xs uppercase tracking-wider font-mono text-orange-400">Register Supply Partner</h3>
              <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-white p-1">
                [X]
              </button>
            </div>
            
            <form onSubmit={handleAddSubmit} className="p-6 space-y-4 text-xs text-slate-700">
              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Company / Team Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Acme Tech Corp"
                  value={newSupplier.name}
                  onChange={(e) => setNewSupplier({ ...newSupplier, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Assigned Account Liaison Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={newSupplier.contactName}
                  onChange={(e) => setNewSupplier({ ...newSupplier, contactName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded text-xs text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Direct Phone</label>
                  <input
                    type="text"
                    placeholder="+1 (555) 010-0000"
                    value={newSupplier.phone}
                    onChange={(e) => setNewSupplier({ ...newSupplier, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Corporate Email</label>
                  <input
                    type="email"
                    placeholder="liaison@company.com"
                    value={newSupplier.email}
                    onChange={(e) => setNewSupplier({ ...newSupplier, email: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Primary warehouse Address</label>
                <textarea
                  rows={2}
                  value={newSupplier.address}
                  onChange={(e) => setNewSupplier({ ...newSupplier, address: e.target.value })}
                  placeholder="123 Warehousing Ln, San Diego, CA"
                  className="w-full px-3 py-2 border border-slate-300 rounded text-xs text-slate-805"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold uppercase tracking-wider rounded transition-colors"
              >
                Register Logistics Partner
              </button>
            </form>
          </div>
        </div>
      )}

      {/* EDIT SUPPLIER MODAL */}
      {isEditOpen && editingSupplier && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full border border-slate-200 overflow-hidden">
            <div className="bg-slate-950 p-4 text-white flex justify-between items-center">
              <h3 className="font-bold text-xs uppercase tracking-wider font-mono text-orange-400">Update logistics details</h3>
              <button onClick={() => setIsEditOpen(false)} className="text-slate-400 hover:text-white p-1">
                [X]
              </button>
            </div>
            
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4 text-xs text-slate-700">
              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Company / Partner Name</label>
                <input
                  type="text"
                  required
                  value={editingSupplier.name}
                  onChange={(e) => setEditingSupplier({ ...editingSupplier, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Primary Liaison Name</label>
                <input
                  type="text"
                  required
                  value={editingSupplier.contactName}
                  onChange={(e) => setEditingSupplier({ ...editingSupplier, contactName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded text-xs text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Liaison direct Telephone</label>
                  <input
                    type="text"
                    value={editingSupplier.phone}
                    onChange={(e) => setEditingSupplier({ ...editingSupplier, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Corporate Email</label>
                  <input
                    type="email"
                    value={editingSupplier.email}
                    onChange={(e) => setEditingSupplier({ ...editingSupplier, email: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Warehouse Address</label>
                <textarea
                  rows={2}
                  value={editingSupplier.address}
                  onChange={(e) => setEditingSupplier({ ...editingSupplier, address: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded text-xs text-slate-805"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-slate-900 hover:bg-slate-850 text-white font-bold uppercase tracking-wider rounded transition-colors"
              >
                Save Details update
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
