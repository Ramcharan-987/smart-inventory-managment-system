import React, { useState } from 'react';
import { AreaChart, TrendingUp, DollarSign, Download, Percent, BarChart3, TrendingDown, RefreshCw, FileSpreadsheet } from 'lucide-react';
import { Product, Transaction } from '../types';

interface ReportsAnalyticsProps {
  products: Product[];
  transactions: Transactions[];
}

type Transactions = Transaction;

export default function ReportsAnalytics({ products, transactions }: ReportsAnalyticsProps) {
  const [reportType, setReportType] = useState<'Daily' | 'Monthly' | 'P&L' | 'Inventory'>('Daily');

  // Metrics live calculations
  const totalRevenue = transactions.reduce((sum, t) => sum + t.finalTotal, 0);
  
  // Calculate COGS - Cost of goods sold for items actually sold
  let totalCOGS = 0;
  transactions.forEach((t) => {
    t.items.forEach((item) => {
      // Find cost in products
      const pMatch = products.find((prod) => prod.id === item.productId);
      if (pMatch) {
         totalCOGS += (pMatch.cost * item.quantity);
      } else {
         totalCOGS += ((item.price * 0.6) * item.quantity); // Fallback cost estimate
      }
    });
  });

  const grossProfit = Math.max(totalRevenue - totalCOGS, 0);
  const profitMarginPercent = totalRevenue > 0 ? Math.round((grossProfit / totalRevenue) * 100) : 0;

  // Operating Expenses Simulation (Staff payroll, warehouse heating rent, optical laser scanner maintenance)
  const simulatedExpenses = 850; 
  const netEarnings = Math.max(grossProfit - simulatedExpenses, -simulatedExpenses);

  // Daily report items list (from transaction lists)
  const dailyTotalItems = transactions.reduce((sum, t) => sum + t.items.reduce((s, i) => s + i.quantity, 0), 0);

  // CSV Downloader simulation
  const exportToCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    
    if (reportType === 'P&L') {
      csvContent += 'Financial Metric,Value (INR)\r\n';
      csvContent += `Total Sales Revenue,${totalRevenue.toFixed(2)}\r\n`;
      csvContent += `Cost of Goods Sold (COGS),${totalCOGS.toFixed(2)}\r\n`;
      csvContent += `Gross Profit Margin,${grossProfit.toFixed(2)}\r\n`;
      csvContent += `Operative Logistics Expense,${simulatedExpenses.toFixed(2)}\r\n`;
      csvContent += `Calculated Net Profits,${netEarnings.toFixed(2)}\r\n`;
    } else if (reportType === 'Inventory') {
      csvContent += 'SKU,Name,Category,In Stock,Limit,Price (INR),Cost (INR)\r\n';
      products.forEach((p) => {
        csvContent += `"${p.sku}","${p.name.replace(/"/g, '""')}","${p.category}",${p.stock},${p.minLimit},${p.price},${p.cost}\r\n`;
      });
    } else {
      csvContent += 'Invoice Number,Operator,Timestamp,Payment Method,Final Total (INR)\r\n';
      transactions.forEach((t) => {
        csvContent += `"${t.invoiceNo}","${t.cashierName}","${t.timestamp}","${t.paymentMethod}",${t.finalTotal}\r\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Nexus_Report_${reportType}_2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-3xl font-serif italic text-slate-900 uppercase tracking-tighter">Reports & Analytics / <span className="text-slate-400">Ledger</span></h2>
          <p className="text-xs text-slate-500 font-mono mt-1">
            Analyze profit & loss statements, daily floor summaries, and click to export reports as usable CSV tables.
          </p>
        </div>

        <button
          id="export-csv-trigger"
          onClick={exportToCSV}
          className="px-5 py-3 bg-slate-900 hover:bg-orange-600 text-white rounded-full text-xs font-bold uppercase tracking-widest transition-all shadow-sm flex items-center gap-1.5 self-start sm:self-center"
        >
          <Download className="w-3.5 h-3.5 text-orange-400" />
          <span>Export CSV Spreadsheet</span>
        </button>
      </div>

      {/* Report Selection Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-4 p-1 bg-slate-100 border border-slate-200 font-sans">
        {(['Daily', 'Monthly', 'P&L', 'Inventory'] as const).map((tab) => (
          <button
            key={tab}
            id={`report-tab-${tab.toLowerCase()}`}
            onClick={() => setReportType(tab)}
            className={`py-2 text-[10px] font-sans font-extrabold uppercase tracking-widest transition-all text-center ${
              reportType === tab
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-550 hover:text-slate-900'
            }`}
          >
            {tab === 'Daily' && 'Daily Sales'}
            {tab === 'Monthly' && 'Monthly Analysis'}
            {tab === 'P&L' && 'Profit & Loss'}
            {tab === 'Inventory' && 'Stock Report'}
          </button>
        ))}
      </div>

      {/* Dynamic Content Cards based on Selected Tab */}
      {reportType === 'P&L' ? (
        /* PROFIT & LOSS ANALYSIS PAGE */
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-slate-100">
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">Comprehensive Profit & Loss (P&L) Ledger</h3>
              <p className="text-xs text-slate-400 font-mono">Calculated immediately off live transactions and product distributor costs.</p>
            </div>
            <span className="px-2.5 py-1 bg-slate-100 rounded text-xs font-mono font-bold text-slate-600">Period: Q2 2026</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
              <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Gross Sales Receipts</span>
              <h4 className="text-2xl font-black text-slate-900 font-mono">₹{totalRevenue.toFixed(2)}</h4>
              <p className="text-[10px] text-slate-400">Total cash registered at floor checkout POS</p>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
              <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Cost of Goods Sold (COGS)</span>
              <h4 className="text-2xl font-black text-slate-900 font-mono">₹{totalCOGS.toFixed(2)}</h4>
              <p className="text-[10px] text-slate-400">Distributor costs paid to logistics suppliers</p>
            </div>

            <div className="p-4 bg-orange-50/20 border border-orange-200 rounded-xl space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-orange-900 font-mono uppercase tracking-wider">Operating Margin Markups</span>
                <span className="px-2 py-0.5 bg-orange-100 text-orange-850 rounded font-mono font-bold text-[10px]">
                  {profitMarginPercent}% Margin
                </span>
              </div>
              <h4 className="text-2xl font-black text-slate-900 font-mono">₹{grossProfit.toFixed(2)}</h4>
              <p className="text-[10px] text-slate-400">Revenue minus product distributor costs</p>
            </div>

          </div>

          {/* Full balance ledger breakdown table */}
          <div className="border border-slate-150 rounded-xl overflow-hidden text-xs">
            <div className="p-4 bg-slate-50 font-bold text-slate-800 border-b border-slate-150">Financial Statement Ledger Breakdown</div>
            
            <div className="divide-y divide-slate-100 font-mono">
              <div className="p-3 px-4 flex justify-between">
                <span className="text-slate-600 font-semibold">1. Revenue (Retail Sales Cash Flow)</span>
                <span className="text-slate-900 font-bold">₹{totalRevenue.toFixed(2)}</span>
              </div>
              <div className="p-3 px-4 flex justify-between bg-slate-50/40">
                <span className="text-slate-600 pl-4">|- Gross taxable sales receipts</span>
                <span className="text-slate-800">₹{(totalRevenue * 0.92).toFixed(2)}</span>
              </div>
              <div className="p-3 px-4 flex justify-between">
                <span className="text-red-700 font-semibold">2. Cost of Sales (COGS)</span>
                <span className="text-red-700 font-bold">-₹{totalCOGS.toFixed(2)}</span>
              </div>
              <div className="p-3 px-4 flex justify-between bg-slate-50/40">
                <span className="text-slate-900 font-bold">3. Gross Margin Earnings</span>
                <span className="text-slate-905 font-black">₹{grossProfit.toFixed(2)}</span>
              </div>
              <div className="p-3 px-4 flex justify-between">
                <span className="text-slate-600 font-semibold">4. Operating Business Overhead (Rent/Payroll)</span>
                <span className="text-slate-750 font-bold">-₹{simulatedExpenses.toFixed(2)}</span>
              </div>
              <div className="p-3 px-4 flex justify-between bg-slate-50/75 border-t border-slate-200 text-sm font-black">
                <span className="text-slate-900">NET RETAIL EARNINGS</span>
                <span className={netEarnings >= 0 ? 'text-emerald-700' : 'text-red-650'}>
                  ₹{netEarnings.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : reportType === 'Inventory' ? (
        /* DETAILED INVENTORY SUMMARY REPORT */
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-baseline border-b border-slate-105 pb-3">
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">SKU Stock Valuations Audit</h3>
              <p className="text-xs text-slate-400">Total value calculations based on in-stock capacity and partner margins.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <span className="block text-[10px] text-slate-400 font-mono uppercase">Inventory Total Asset Valuation</span>
              <h4 className="text-3xl font-black text-slate-900 font-mono mt-1">
                ₹{products.reduce((sum, p) => sum + (p.cost * p.stock), 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h4>
              <p className="text-[10px] text-slate-400 mt-1">Calculated as: SUM(cost * stock)</p>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <span className="block text-[10px] text-slate-400 font-mono uppercase">Estimated Retail Potential Value</span>
              <h4 className="text-3xl font-black text-slate-900 font-mono mt-1">
                ₹{products.reduce((sum, p) => sum + (p.price * p.stock), 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h4>
              <p className="text-[10px] text-slate-400 mt-1">Calculated as: SUM(price * stock)</p>
            </div>
          </div>

          <div className="border border-slate-150 rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 border-b border-slate-150 text-[10px] text-slate-415 uppercase font-mono tracking-wider">
                <tr>
                  <th className="py-2.5 px-3">Product Name & SKU</th>
                  <th className="py-2.5 px-3 uppercase text-right">In Stock</th>
                  <th className="py-2.5 px-3 uppercase text-right">Unit cost (₹)</th>
                  <th className="py-2.5 px-3 uppercase text-right">Assets Value (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-650 font-mono">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="py-2 px-3 text-slate-900">
                      <span className="font-bold">{p.sku}</span> - <span className="text-slate-600 font-sans">{p.name}</span>
                    </td>
                    <td className="py-2 px-3 text-right text-slate-800 font-bold">{p.stock}</td>
                    <td className="py-2 px-3 text-right">₹{p.cost.toFixed(2)}</td>
                    <td className="py-2 px-3 text-right font-semibold text-slate-900">
                      ₹{(p.cost * p.stock).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* DAILY / WEEKLY CHECKOUT SUMMARIES (Daily & Monthly) */
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-sm sm:text-base">
              {reportType === 'Daily' ? 'Floor Checkout Audit Trail (Today)' : 'Logistics Sales ledger Breakdown'}
            </h3>
            <p className="text-xs text-slate-400">Complete historical index of point-of-sale customer bills.</p>
          </div>

          <div className="border border-slate-150 rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 border-b border-slate-150 text-[10px] text-slate-415 uppercase font-mono tracking-wider">
                <tr>
                  <th className="py-2.5 px-3">Invoice No</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Cashier</th>
                  <th className="py-2.5 px-3">Method</th>
                  <th className="py-2.5 px-3 text-right">Loyalty disc</th>
                  <th className="py-2.5 px-3 text-right">Cash flow (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-650 font-mono">
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      No sales receipts located in stored terminal memories.
                    </td>
                  </tr>
                ) : (
                  transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-900">{tx.invoiceNo}</td>
                      <td className="py-2.5 px-3 text-xs text-slate-500">
                        {new Date(tx.timestamp).toLocaleString([], { hour: '2-digit', minute: '2-digit', year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td className="py-2.5 px-3 font-sans truncate" style={{ maxWidth: 100 }}>{tx.cashierName}</td>
                      <td className="py-2.5 px-3 uppercase text-slate-600 font-bold">{tx.paymentMethod}</td>
                      <td className="py-2.5 px-3 text-right text-orange-600 font-bold">-₹{tx.discount.toFixed(2)}</td>
                      <td className="py-2.5 px-3 text-right font-black text-slate-900">₹{tx.finalTotal.toFixed(2)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
