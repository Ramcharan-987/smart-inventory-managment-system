import { Package, TrendingUp, AlertTriangle, CreditCard, RotateCcw, Clock, ArrowRight, ShieldAlert, Sparkles } from 'lucide-react';
import { Product, Transaction } from '../types';

interface DashboardProps {
  products: Product[];
  transactions: Transaction[];
  onNavigate: (tab: string) => void;
  onRestock: (productId: string, amount: number) => void;
}

export default function Dashboard({ products, transactions, onNavigate, onRestock }: DashboardProps) {
  // Metrics Calculations
  const totalProductsCount = products.length;
  
  const totalStockCount = products.reduce((sum, p) => sum + p.stock, 0);
  
  const lowStockItems = products.filter((p) => p.stock <= p.minLimit);
  const lowStockCount = lowStockItems.length;

  const totalSalesRevenue = transactions.reduce((sum, t) => sum + t.finalTotal, 0);

  // SVG Chart data preparation - Sales by payment method
  const salesByPayment: Record<string, number> = { Cash: 0, Card: 0, UPI: 0, NetBanking: 0 };
  transactions.forEach((t) => {
    salesByPayment[t.paymentMethod] = (salesByPayment[t.paymentMethod] || 0) + t.finalTotal;
  });

  // Simple custom interactive SVG Trend Curve (representing simulated 7 days)
  const simulatedDays = [
    { day: 'Mon', sales: 1250 },
    { day: 'Tue', sales: 1840 },
    { day: 'Wed', sales: 1400 },
    { day: 'Thu', sales: 2100 },
    { day: 'Fri', sales: 2800 },
    { day: 'Sat', sales: 3400 },
    { day: 'Sun', sales: totalSalesRevenue > 3000 ? Math.round(totalSalesRevenue) : 3100 },
  ];

  const maxVal = Math.max(...simulatedDays.map((d) => d.sales), 1000);
  const graphHeight = 140;
  const graphWidth = 500;

  // Build SVG points for trend line
  const points = simulatedDays
    .map((d, i) => {
      const x = (i * (graphWidth / (simulatedDays.length - 1))) + 10;
      const y = graphHeight - (d.sales / maxVal) * (graphHeight - 30) - 10;
      return `${x},${y}`;
    })
    .join(' ');

  // Category summary counts
  const categorySummary = products.reduce((acc: Record<string, number>, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {});

  const formattedRevenue = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(totalSalesRevenue);

  return (
    <div className="space-y-8">
      
      {/* Top Welcome Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-3xl font-serif italic text-slate-900 uppercase tracking-tighter">Control Hub / <span className="text-slate-400">Overview</span></h2>
          <p className="text-xs text-slate-500 font-mono mt-1">
            Real-time telemetry, synchronized logs, and interactive sales summary analysis.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            id="dash-quick-checkout"
            onClick={() => onNavigate('billing')}
            className="px-6 py-2.5 bg-orange-600 text-white hover:bg-orange-700 rounded-full text-xs font-bold uppercase tracking-widest transition-all shadow-sm flex items-center gap-1.5"
          >
            <CreditCard className="w-4 h-4" />
            <span>Launch POS Checkout</span>
          </button>
        </div>
      </div>

      {/* KPI Metric Summary Grid with Editorial Massive Typography */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* KPI: Total Products */}
        <div className="bg-white border-l-4 border-slate-900 p-6 shadow-xs border border-y-slate-200 border-r-slate-200 transition-all">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Total SKU Products</p>
              <h3 className="text-4xl font-serif font-black italic text-slate-900">{totalProductsCount}</h3>
            </div>
            <div className="p-2 bg-slate-100 text-slate-800 rounded">
              <Package className="w-5 h-5 text-slate-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs">
            <span className="text-emerald-700 font-bold">✓ Active Catalog</span>
            <span className="text-slate-400">across 5 groups</span>
          </div>
        </div>

        {/* KPI: Available Stock */}
        <div className="bg-white border-l-4 border-slate-900 p-6 shadow-xs border border-y-slate-200 border-r-slate-200 transition-all">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400">In-Stock Volume</p>
              <h3 className="text-4xl font-serif font-black italic text-slate-900">{totalStockCount}</h3>
            </div>
            <div className="p-2 bg-slate-100 text-slate-800 rounded">
              <TrendingUp className="w-5 h-5 text-slate-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
            <span className="font-bold text-slate-800">{Math.round(totalStockCount / totalProductsCount)} avg</span>
            <span>stock level per product</span>
          </div>
        </div>

        {/* KPI: Low Stock Alerts */}
        <div className="bg-white border-l-4 border-orange-600 p-6 shadow-xs border border-y-slate-200 border-r-slate-200 transition-all relative overflow-hidden">
          {lowStockCount > 0 && (
            <div className="absolute top-0 right-0 w-16 h-16 bg-orange-500/5 rounded-full blur-xl animate-pulse"></div>
          )}
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Low Stock Triggers</p>
              <h3 className={`text-4xl font-serif font-black italic ${lowStockCount > 0 ? 'text-orange-600' : 'text-slate-900'}`}>
                {lowStockCount}<span className="text-lg uppercase ml-1.5 text-slate-300 tracking-normal font-sans not-italic">SKUs</span>
              </h3>
            </div>
            <div className={`p-2 rounded ${lowStockCount > 0 ? 'bg-orange-50 text-orange-600' : 'bg-slate-100 text-slate-400'}`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs">
            {lowStockCount > 0 ? (
              <>
                <span className="text-orange-655 font-bold animate-pulse">● Action Required</span>
                <span className="text-slate-400 underline cursor-pointer" onClick={() => {
                  const el = document.getElementById('low-stock-watchlist-indicator');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}>Review active alerts</span>
              </>
            ) : (
              <span className="text-emerald-700 font-bold">✓ System Safe (No Warnings)</span>
            )}
          </div>
        </div>

        {/* KPI: Total Sales Revenue (Editorial Dark Callout) */}
        <div className="bg-slate-900 text-white border-l-4 border-orange-550 p-6 shadow-xs border border-y-slate-900 border-r-slate-900 transition-all">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Aggregated Sales</p>
              <h3 className="text-3xl font-serif font-black italic text-orange-500">{formattedRevenue}</h3>
            </div>
            <div className="p-2 bg-slate-800 text-orange-500 rounded">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-400">
            <span className="text-orange-400 font-bold font-mono">+{transactions.length} orders</span>
            <span>completed active period</span>
          </div>
        </div>
      </div>

      {/* Main Analytics Charts & Low Stock Action Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sales Trend SVG Visualizer */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="font-bold text-slate-900">Revenue Stream Analysis (Weekly)</h4>
              <p className="text-xs text-slate-400">Aggregated shop floor checkout streams and invoice cash flows</p>
            </div>
            <div className="flex gap-2 text-xs">
              <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded font-mono font-medium">Daily Track</span>
            </div>
          </div>

          {/* SVG Line Chart */}
          <div className="relative pt-2">
            <svg viewBox={`0 0 ${graphWidth} ${graphHeight}`} className="w-full overflow-visible">
              <defs>
                <linearGradient id="gradient-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f97316" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Horizontal Help lines */}
              <line x1="10" y1="20" x2={graphWidth - 10} y2="20" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="10" y1="60" x2={graphWidth - 10} y2="60" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="10" y1="100" x2={graphWidth - 10} y2="100" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="10" y1={graphHeight - 10} x2={graphWidth - 10} y2={graphHeight - 10} stroke="#e2e8f0" strokeWidth="1.5" />

              {/* Line Area Gradient */}
              <polygon
                points={`10,${graphHeight - 10} ${points} ${graphWidth - 10},${graphHeight - 10}`}
                fill="url(#gradient-area)"
              />

              {/* Line Curve */}
              <polyline
                fill="none"
                stroke="#f97316"
                strokeWidth="3.5"
                points={points}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Dot Markers */}
              {simulatedDays.map((d, i) => {
                const x = (i * (graphWidth / (simulatedDays.length - 1))) + 10;
                const y = graphHeight - (d.sales / maxVal) * (graphHeight - 30) - 10;
                return (
                  <g key={i} className="group cursor-help">
                    <circle cx={x} cy={y} r="5" fill="#ffffff" stroke="#f97316" strokeWidth="3" />
                    <text
                      x={x}
                      y={y - 12}
                      textAnchor="middle"
                      className="text-[10px] font-mono fill-slate-800 font-bold opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900"
                    >
                      ${d.sales}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* X-Axis labels */}
            <div className="flex justify-between px-2 mt-2 border-t border-slate-100 pt-2 text-xs text-slate-500 font-mono">
              {simulatedDays.map((d, i) => (
                <span key={i}>{d.day}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Category breakdown visual card */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h4 className="font-bold text-slate-900 mb-1">Catalog Diversity</h4>
          <p className="text-xs text-slate-400 mb-4">Percentage of inventory listing by categories</p>

          <div className="space-y-4">
            {Object.entries(categorySummary).map(([cat, count]) => {
              const perc = Math.round((count / totalProductsCount) * 100);
              return (
                <div key={cat} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-600 font-medium truncate max-w-[140px]">{cat}</span>
                    <span className="text-slate-800 font-bold">{count} items ({perc}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        cat.includes('Electronics')
                          ? 'bg-blue-600'
                          : cat.includes('Pharmacy')
                          ? 'bg-purple-500'
                          : cat.includes('Produce')
                          ? 'bg-emerald-500'
                          : 'bg-orange-500'
                      }`}
                      style={{ width: `${perc}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Low Stock Alerts Action panel & Recent Transactions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Low Stock Watch & Reorder Trigger */}
        <div id="low-stock-watchlist-indicator" className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm scroll-mt-24">
          <div className="flex items-center justify-between mb-6 pb-2 border-b border-slate-150">
            <div>
              <h4 className="text-sm font-bold uppercase tracking-widest text-slate-900 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-orange-500" />
                <span>Low Inventory Watchlist</span>
              </h4>
              <p className="text-xs text-slate-400">Directly bypass bulk ordering with a quick-restock trigger.</p>
            </div>
            {lowStockCount > 0 && (
              <span className="px-2 py-0.5 bg-orange-100 text-orange-850 rounded text-[9px] font-mono font-bold animate-pulse">REORDER</span>
            )}
          </div>

          <div className="divide-y divide-slate-100 max-h-[290px] overflow-y-auto pr-1">
            {lowStockItems.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                <Package className="w-8 h-8 mx-auto stroke-slate-300 mb-2" />
                <span>Excellent! All catalog stocks lie safely above limits.</span>
              </div>
            ) : (
              lowStockItems.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <h5 className="font-semibold text-slate-900 truncate max-w-[180px]">{item.name}</h5>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                      Zone: {item.warehouseZone.split(' ')[0]} | Current SKU: <span className="text-slate-600 font-bold">{item.sku}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="px-2 py-0.5 bg-red-100 text-red-800 rounded font-mono font-bold text-[10px]">
                        {item.stock} left
                      </span>
                      <p className="text-[10px] text-slate-400 mt-0.5">Limit is {item.minLimit}</p>
                    </div>
                    {/* RESTOCK ACTION BUTTON */}
                    <button
                      id={`restock-${item.sku}`}
                      onClick={() => onRestock(item.id, 50)}
                      className="px-2.5 py-1 bg-slate-900 text-white rounded text-[10px] font-bold hover:bg-orange-600 transition-colors uppercase tracking-wider"
                    >
                      +50 Units
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Checkout Streams */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6 pb-2 border-b border-slate-150">
            <div>
              <h4 className="text-sm font-bold uppercase tracking-widest text-slate-900 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-slate-500" />
                <span>Live Transaction Streams</span>
              </h4>
              <p className="text-xs text-slate-400">Recently completed point-of-sale customer receipts</p>
            </div>
            <button
              onClick={() => onNavigate('reports')}
              className="text-xs text-orange-600 hover:underline font-bold uppercase tracking-widest flex items-center gap-1"
            >
              <span>Ledger</span>
              <ArrowRight className="w-3" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 max-h-[290px] overflow-y-auto pr-1">
            {transactions.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                <span>No checkout logs currently saved in local memory ledger.</span>
              </div>
            ) : (
              [...transactions].reverse().map((tx) => (
                <div key={tx.id} className="py-3 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-slate-800">{tx.invoiceNo}</span>
                      <span className="text-slate-300">|</span>
                      <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-[9px] font-mono uppercase">
                        {tx.paymentMethod}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1 truncate max-w-[220px]">
                      {tx.items.map((i) => `${i.quantity}x ${i.productName}`).join(', ')}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-slate-900">₹{tx.finalTotal.toFixed(2)}</span>
                    <p className="text-[9px] text-slate-400 font-mono mt-0.5">
                      {new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
