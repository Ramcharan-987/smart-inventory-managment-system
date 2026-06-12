import React, { useState } from 'react';
import { Package, Inbox, LogOut, Search, Map, Eye, Tag, AlertTriangle, Thermometer, ShieldAlert } from 'lucide-react';
import { Product, Supplier } from '../types';

interface InventoryManagementProps {
  products: Product[];
  suppliers: Supplier[];
  onStockAdjustment: (productId: string, quantity: number, type: 'In' | 'Out', reason: string) => void;
}

export default function InventoryManagement({
  products,
  suppliers,
  onStockAdjustment,
}: InventoryManagementProps) {
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [searchInStock, setSearchInStock] = useState('');
  
  // Custom Stock-In/Out Form States
  const [adjustPid, setAdjustPid] = useState('');
  const [adjustQty, setAdjustQty] = useState(10);
  const [adjustType, setAdjustType] = useState<'In' | 'Out'>('In');
  const [adjustReason, setAdjustReason] = useState('Periodic manual stock audit replenishment');

  // Interactive Stock Status filter
  const [statusFilter, setStatusFilter] = useState<'All' | 'Low' | 'Healthy'>('All');

  // Filter items
  const filteredProducts = products.filter((p) => {
    const matchesSearch = 
      p.name.toLowerCase().includes(searchInStock.toLowerCase()) || 
      p.sku.toLowerCase().includes(searchInStock.toLowerCase());

    const matchesZone = !selectedZone || p.warehouseZone.includes(selectedZone);
    
    const isLow = p.stock <= p.minLimit;
    const matchesStatus = 
      statusFilter === 'All' || 
      (statusFilter === 'Low' && isLow) || 
      (statusFilter === 'Healthy' && !isLow);

    return matchesSearch && matchesZone && matchesStatus;
  });

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustPid) {
      alert('Please select a target SKU first');
      return;
    }
    onStockAdjustment(adjustPid, adjustQty, adjustType, adjustReason);
    setAdjustQty(10);
    // Notify alert
  };

  // Warehouse Zoning capacity helper
  const getZoneStats = (zoneChar: string) => {
    const zoneProducts = products.filter((p) => p.warehouseZone.includes(`Zone ${zoneChar}`));
    const stockLoadSum = zoneProducts.reduce((sum, p) => sum + p.stock, 0);
    const capacityLimit = zoneChar === 'C' ? 500 : zoneChar === 'D' ? 1200 : 2000;
    const loadPct = Math.min(Math.round((stockLoadSum / capacityLimit) * 100), 100);
    return {
      count: zoneProducts.length,
      volume: stockLoadSum,
      capacity: capacityLimit,
      percentage: loadPct,
    };
  };

  const zonesList = [
    { code: 'A', name: 'General Apparel', desc: 'Apparel & textiles', temp: '72°F', capacity: 2000 },
    { code: 'B', name: 'Dry Goods & Pantry', desc: 'Pre-packaged food & containers', temp: '68°F', capacity: 2000 },
    { code: 'C', name: 'High-Value Electronics', desc: 'Security vaults & alarms', temp: '65°F', capacity: 500 },
    { code: 'D', name: 'Temperature Controlled Meds', desc: 'Regulated pharmacy vault', temp: '41°F', capacity: 1200 },
  ];

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="pb-4 border-b border-slate-200">
        <h2 className="text-3xl font-serif italic text-slate-900 uppercase tracking-tighter">Warehouse Inventory / <span className="text-slate-400">Map</span></h2>
        <p className="text-xs text-slate-500 font-mono mt-1">
          Perform stock-in, stock-out adjustments, and monitor visual multi-zone high-resolution layouts.
        </p>
      </div>

      {/* Visual Interactive Warehouse Layout Maps: CLICK TO FILTER PRODUCTS! */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {zonesList.map((z) => {
          const stats = getZoneStats(z.code);
          const isSelected = selectedZone === `Zone ${z.code}`;

          return (
            <div
              key={z.code}
              id={`zone-card-${z.code}`}
              onClick={() => setSelectedZone(isSelected ? null : `Zone ${z.code}`)}
              className={`cursor-pointer rounded-xl border p-4 shadow-sm transition-all text-left relative overflow-hidden ${
                isSelected
                  ? 'border-orange-500 ring-2 ring-orange-500/10 bg-orange-50/20'
                  : 'bg-white border-slate-200 hover:border-slate-350 hover:shadow-md'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-bold text-slate-400 font-mono">Zone</span>
                    <span className="text-xl font-black text-slate-900 font-mono leading-none">{z.code}</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-800 leading-tight mt-1">{z.name}</h4>
                </div>
                {/* Temperature Indicator badges */}
                <div className="flex items-center gap-1.5 px-2 py-1 bg-slate-100 rounded text-[10px] font-mono text-slate-600 font-semibold">
                  <Thermometer className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                  <span>{z.temp}</span>
                </div>
              </div>

              <p className="text-[10px] text-slate-450 leading-tight mb-4 min-h-[22px]">{z.desc}</p>

              {/* Progress bar container */}
              <div className="space-y-1 pt-1.5 border-t border-slate-100">
                <div className="flex justify-between text-[10px] font-mono">
                  <span className="text-slate-500 font-medium">Zone Capacity</span>
                  <span className="text-slate-800 font-bold">{stats.volume} / {z.capacity} units ({stats.percentage}%)</span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      stats.percentage > 85
                        ? 'bg-red-500'
                        : stats.percentage > 60
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${stats.percentage}%` }}
                  ></div>
                </div>
              </div>

              {isSelected && (
                <div className="absolute bottom-1 right-2 bg-orange-600 text-white font-mono text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider scale-90">
                  Filtering Active
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Main Stock adjustments Form & Detailed real-time grid search */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: STOCK ADJUSTMENT FORM (STOCK IN / STOCK OUT) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 flex items-center gap-1.5">
              <Inbox className="w-4.5 h-4.5 text-orange-600" />
              <span>Perform Manual Stock Adjustment</span>
            </h3>
            <p className="text-xs text-slate-410 mt-1">Deduct client returns or supplement warehouse arrivals instantly.</p>
          </div>

          <form onSubmit={handleAdjustSubmit} className="space-y-4">
            
            {/* adjustment type selection */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                id="adjust-type-in"
                onClick={() => { setAdjustType('In'); setAdjustReason('Inbound partner replenishment'); }}
                className={`py-1.5 rounded text-xs font-semibold flex items-center justify-center gap-1.5 ${
                  adjustType === 'In'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-550 hover:text-slate-800'
                }`}
              >
                <Inbox className="w-3.5 h-3.5" />
                <span>Stock IN (+ Add)</span>
              </button>
              <button
                type="button"
                id="adjust-type-out"
                onClick={() => { setAdjustType('Out'); setAdjustReason('Wastage damage clearance write-off'); }}
                className={`py-1.5 rounded text-xs font-semibold flex items-center justify-center gap-1.5 ${
                  adjustType === 'Out'
                    ? 'bg-red-650 text-white shadow-sm'
                    : 'text-slate-550 hover:text-slate-800'
                }`}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Stock OUT (- Deduct)</span>
              </button>
            </div>

            {/* Target product selector */}
            <div>
              <label className="block text-[10px] font-mono text-slate-415 uppercase mb-1">Target Product SKU</label>
              <select
                id="adjust-product-select"
                value={adjustPid}
                onChange={(e) => setAdjustPid(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-355 rounded text-xs bg-white text-slate-800 focus:outline-none"
              >
                <option value="">-- Choose Product SKU --</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    [{p.sku}] {p.name} - (Stock: {p.stock})
                  </option>
                ))}
              </select>
            </div>

            {/* Adjustment Quantity input */}
            <div>
              <label className="block text-[10px] font-mono text-slate-415 uppercase mb-1">Units Quantity</label>
              <input
                id="adjust-qty-input"
                type="number"
                min="1"
                required
                value={adjustQty}
                onChange={(e) => setAdjustQty(parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-slate-355 rounded text-xs font-mono"
              />
            </div>

            {/* Adjustment Reason input */}
            <div>
              <label className="block text-[10px] font-mono text-slate-415 uppercase mb-1">Auditing Reason & Notes</label>
              <textarea
                id="adjust-reason-input"
                required
                rows={3}
                placeholder="Write specific auditing logs..."
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
                className="w-full px-3 py-2 border border-slate-355 rounded text-xs text-slate-800"
              />
            </div>

            <button
              id="confirm-adjust-button"
              type="submit"
              className="w-full py-3 bg-slate-900 text-white hover:bg-orange-600 rounded-full font-bold text-xs uppercase tracking-widest transition-all"
            >
              Apply Adjustment Matrix
            </button>
          </form>
        </div>

        {/* RIGHT COLUMN: DETAILED REAL TIME STOCK GRID MONITORING */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900 flex items-center gap-1.5">
                <Map className="w-4.5 h-4.5 text-slate-700" />
                <span>Zone Floor Telemetry</span>
              </h3>
              <p className="text-xs text-slate-400">
                {selectedZone ? (
                  <span>Currently showing stock located target {selectedZone} ONLY.</span>
                ) : (
                  <span>Showing real-time counts across the full multi-zone layout.</span>
                )}
              </p>
            </div>
            
            {selectedZone && (
              <button
                onClick={() => setSelectedZone(null)}
                className="px-2.5 py-1 text-[10px] bg-slate-100 hover:bg-slate-200 rounded text-slate-650 font-mono font-bold"
              >
                Clear Zone Filter [X]
              </button>
            )}
          </div>

          {/* Quick search input & healthy status filters */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Search className="w-3.5 h-3.5" />
              </span>
              <input
                type="text"
                placeholder="Filter search stock listing..."
                value={searchInStock}
                onChange={(e) => setSearchInStock(e.target.value)}
                className="block w-full pl-8 pr-3 py-1.5 border border-slate-300 rounded bg-slate-50 text-xs focus:outline-none"
              />
            </div>
            
            <div className="flex gap-1.5 bg-slate-100 p-0.5 rounded text-[11px] font-semibold">
              {(['All', 'Low', 'Healthy'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setStatusFilter(t)}
                  className={`px-2.5 py-1 rounded transition-all ${
                    statusFilter === t
                      ? 'bg-white text-slate-900 shadow-xs font-bold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Detailed stock monitoring logs table */}
          <div className="border border-slate-150 rounded-lg overflow-hidden max-h-[340px] overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 border-b border-slate-150 text-slate-450 uppercase font-mono text-[9px] tracking-wider sticky top-0">
                <tr>
                  <th className="py-2.5 px-3">Product Spec</th>
                  <th className="py-2.5 px-3">Warehouse Area</th>
                  <th className="py-2.5 px-3 text-right">Available Volume</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-650">
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-slate-405 font-mono">
                      No stock reserves match selected parameters.
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((p) => {
                    const isLow = p.stock <= p.minLimit;
                    
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/50">
                        <td className="py-2 px-3">
                          <div className="font-bold text-slate-900 font-mono">{p.sku}</div>
                          <div className="text-[10px] text-slate-450 truncate max-w-[170px]">{p.name}</div>
                        </td>
                        <td className="py-2 px-3">
                          <span className="font-semibold text-slate-700">{p.warehouseZone}</span>
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                          {p.stock} pcs
                        </td>
                        <td className="py-2 px-3 text-center">
                          {isLow ? (
                            <span className="px-1.5 py-0.5 bg-red-100 text-red-800 rounded font-bold text-[9px] uppercase font-mono">
                              Low Stock
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded-md font-bold text-[9px] uppercase font-mono">
                              Healthy
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
