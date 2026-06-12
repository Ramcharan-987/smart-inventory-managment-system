import React, { useState } from 'react';
import { ShoppingCart, Search, CreditCard, Tag, BadgePercent, Trash2, Printer, CheckCircle, Package, ArrowRight, CornerDownRight, X } from 'lucide-react';
import { Product, Transaction } from '../types';

interface BillingModuleProps {
  products: Product[];
  currentCashierName: string;
  onCompleteSale: (items: Array<{ productId: string; quantity: number }>, paymentMethod: Transaction['paymentMethod'], discount: number) => Transaction | null;
}

interface CartItem {
  product: Product;
  quantity: number;
}

export default function BillingModule({
  products,
  currentCashierName,
  onCompleteSale,
}: BillingModuleProps) {
  // Billing States
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [discountField, setDiscountField] = useState('0.00');
  const [paymentMethod, setPaymentMethod] = useState<Transaction['paymentMethod']>('Cash');
  
  // Cash Register Specific states
  const [cashTendered, setCashTendered] = useState('20.00');

  // Finalized Receipt Visuals State
  const [activeReceipt, setActiveReceipt] = useState<Transaction | null>(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  // Quick Filter items
  const productsWithStock = products.filter((p) => p.stock > 0);
  const filteredProducts = productsWithStock.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Cart operations
  const addToCart = (product: Product) => {
    const existing = cart.find((i) => i.product.id === product.id);
    const currentQty = existing ? existing.quantity : 0;

    if (currentQty >= product.stock) {
      alert(`Cannot add more. Only ${product.stock} units are currently in stock!`);
      return;
    }

    if (existing) {
      setCart(cart.map((i) => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i));
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const updateQuantity = (productId: string, qty: number) => {
    const item = cart.find((i) => i.product.id === productId);
    if (!item) return;

    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }

    if (qty > item.product.stock) {
      alert(`Only ${item.product.stock} units are in stock!`);
      return;
    }

    setCart(cart.map((i) => i.product.id === productId ? { ...i, quantity: qty } : i));
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter((i) => i.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  // Calculations
  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const taxRate = 0.08; // 8% State Tax
  const taxAmount = cartSubtotal * taxRate;
  const appliedDiscount = parseFloat(discountField) || 0;
  const grandTotal = Math.max(cartSubtotal + taxAmount - appliedDiscount, 0);

  // Cash change logic
  const changeDue = Math.max((parseFloat(cashTendered) || 0) - grandTotal, 0);

  // Handle final invoice submission
  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const saleItems = cart.map((i) => ({
      productId: i.product.id,
      quantity: i.quantity,
    }));

    const finalTransaction = onCompleteSale(saleItems, paymentMethod, appliedDiscount);
    if (finalTransaction) {
      setActiveReceipt(finalTransaction);
      setShowReceiptModal(true);
      clearCart();
      setDiscountField('0.00');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Module Title */}
      <div className="pb-4 border-b border-slate-200">
        <h2 className="text-3xl font-serif italic text-slate-900 uppercase tracking-tighter">POS Terminal / <span className="text-slate-400">Checkout</span></h2>
        <p className="text-xs text-slate-500 font-mono mt-1">
          Perform point-of-sale catalog deductions, adjust billing metrics, and issue custom printed tax bills.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: ACTIVE PRODUCT CATALOG INVOICER (7 Grid columns) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row items-baseline sm:items-center justify-between gap-3">
            <h3 className="font-bold text-slate-900 flex items-center gap-1.5 text-sm sm:text-base">
              <Package className="w-4 h-4 text-orange-600" />
              <span>SKU Quick Selection</span>
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">Clicking items automatically populates cart</span>
          </div>

          {/* Catalog search bar */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              id="billing-catalog-search"
              type="text"
              placeholder="Search by Product Name or SKU code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white"
            />
          </div>

          {/* Product Items selective Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[460px] overflow-y-auto pr-1">
            {filteredProducts.length === 0 ? (
              <div className="py-12 text-center text-slate-400 col-span-2 text-xs">
                No matching product reserves currently sitting on the shelves.
              </div>
            ) : (
              filteredProducts.map((p) => {
                const alreadyInCart = cart.find((i) => i.product.id === p.id);
                const cartQty = alreadyInCart ? alreadyInCart.quantity : 0;
                const remStock = p.stock - cartQty;

                return (
                  <button
                    key={p.id}
                    id={`add-bill-${p.sku}`}
                    onClick={() => addToCart(p)}
                    disabled={remStock <= 0}
                    type="button"
                    className={`p-3.5 border rounded-xl text-left transition-all ${
                      remStock <= 0
                        ? 'bg-slate-50 border-slate-200/50 opacity-50 cursor-not-allowed'
                        : 'bg-white border-slate-200 hover:border-orange-500 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <span className="font-bold text-[10px] font-mono text-slate-450 uppercase tracking-wide truncate">
                        {p.sku}
                      </span>
                      <span className="font-bold text-slate-900 font-mono text-xs">₹{p.price.toFixed(2)}</span>
                    </div>

                    <h4 className="font-bold text-slate-800 text-xs mt-1.5 line-clamp-1">{p.name}</h4>

                    <div className="flex justify-between items-center mt-3 pt-2.5 border-t border-slate-100/65 text-[10px]">
                      <span className="text-slate-400 font-mono">Zone: {p.warehouseZone.split(' ')[0]}</span>
                      <span className={`font-mono font-semibold ${remStock <= 5 ? 'text-orange-600' : 'text-slate-500'}`}>
                        {remStock <= 0 ? 'Sold Out' : `${remStock} units left`}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: POS LEDGER & CASHIER CHECKOUT (5 Grid columns) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-900 flex items-center gap-1.5 text-sm sm:text-base">
              <ShoppingCart className="w-4 h-4 text-slate-700" />
              <span>Checkout Invoice Ledger</span>
            </h3>
            {cart.length > 0 && (
              <button
                onClick={clearCart}
                className="text-[10px] text-red-500 hover:underline font-bold uppercase font-mono tracking-wider"
              >
                Clear Cart
              </button>
            )}
          </div>

          {/* Cart items list */}
          <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
            {cart.length === 0 ? (
              <div className="py-12 text-center text-slate-400 font-medium text-xs flex flex-col items-center justify-center gap-2">
                <ShoppingCart className="w-8 h-8 stroke-1 stroke-slate-300" />
                <span>The checkout ledger is empty. Click SKU boxes on the left to start.</span>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.product.id} className="p-2 bg-slate-50 rounded-lg flex items-center justify-between text-xs gap-2">
                  <div className="min-w-0 flex-1">
                    <h5 className="font-bold text-slate-800 truncate">{item.product.name}</h5>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">₹{item.product.price.toFixed(2)} each</p>
                  </div>
                  
                  {/* Quantity interactive toggle */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="w-5 h-5 bg-white border border-slate-200 rounded flex items-center justify-center font-bold hover:bg-slate-100 text-slate-600 text-xs"
                    >
                      -
                    </button>
                    <span className="w-6 text-center font-bold font-mono text-slate-800">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      className="w-5 h-5 bg-white border border-slate-200 rounded flex items-center justify-center font-bold hover:bg-slate-100 text-slate-600 text-xs"
                    >
                      +
                    </button>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.product.id)}
                      className="p-1 text-slate-400 hover:text-red-500 rounded ml-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Checkout tax and discount calculations */}
          <div className="border-t border-slate-100 pt-4 space-y-2 text-xs">
            <div className="flex justify-between font-medium text-slate-500 font-mono">
              <span>Items Total:</span>
              <span>₹{cartSubtotal.toFixed(2)}</span>
            </div>
            
            <div className="flex justify-between font-medium text-slate-500 font-mono">
              <span className="flex items-center gap-1">
                <span>Tax calculated (8%):</span>
              </span>
              <span>+₹{taxAmount.toFixed(2)}</span>
            </div>

            {/* Coupons / Discount Field input */}
            <div className="flex items-center justify-between gap-4 py-1">
              <span className="text-slate-500 font-semibold flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                <span>Loyalty Discount (₹):</span>
              </span>
              <input
                id="invoice-ledger-discount"
                type="number"
                step="0.01"
                min="0"
                value={discountField}
                onChange={(e) => setDiscountField(e.target.value)}
                className="w-20 px-2 py-0.5 border border-slate-300 rounded font-bold font-mono text-xs text-right text-slate-800 focus:outline-none"
              />
            </div>

            <div className="flex justify-between border-t border-slate-100 pt-3 text-sm font-bold text-slate-900 font-mono bg-slate-50/50 p-2 rounded">
              <span>Grand Total Bill:</span>
              <span className="text-base text-orange-600">₹{grandTotal.toFixed(2)}</span>
            </div>
          </div>

          {/* Payment parameters Form wrapper */}
          <form onSubmit={handleCheckoutSubmit} className="space-y-3 pt-2">
            <div>
              <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Select payment method</label>
              <div className="grid grid-cols-2 gap-1.5 text-xs font-semibold">
                {(['Cash', 'Card', 'UPI', 'NetBanking'] as const).map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`py-1.5 rounded-lg border text-center transition-all ${
                      paymentMethod === method
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>

            {/* Tender input if selecting Cash */}
            {paymentMethod === 'Cash' && (
              <div className="p-3 bg-orange-50/40 border border-orange-200/50 rounded-lg grid grid-cols-2 gap-3 items-center text-xs animate-fade-in">
                <div>
                  <label className="block text-[10px] font-mono text-orange-850 uppercase mb-1 font-bold">Cash Tendered (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    value={cashTendered}
                    onChange={(e) => setCashTendered(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-orange-300 rounded font-bold font-mono text-xs bg-white text-slate-850"
                  />
                </div>
                <div className="text-right">
                  <span className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Calculated Change Due</span>
                  <span className="text-sm font-black font-mono text-slate-900">₹{changeDue.toFixed(2)}</span>
                </div>
              </div>
            )}

            <button
              id="bill-checkout-button"
              type="submit"
              disabled={cart.length === 0}
              className={`w-full py-3.5 font-sans font-extrabold text-xs uppercase tracking-widest rounded-full transition-all flex items-center justify-center gap-1.5 ${
                cart.length === 0
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-orange-600 text-white hover:bg-orange-700 shadow-sm'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>Complete Transaction</span>
            </button>
          </form>
        </div>
      </div>

      {/* DETAILED PRINT INVOICE RECEIPT MODAL */}
      {showReceiptModal && activeReceipt && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full border border-slate-200 overflow-hidden my-8">
            
            <div className="bg-slate-950 p-4 text-white flex justify-between items-center pr-2">
              <span className="text-xs font-mono font-bold tracking-widest text-orange-400">POS THERMAL TRANSACTION</span>
              <button onClick={() => setShowReceiptModal(false)} className="text-slate-400 hover:text-white p-1 rounded-full">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Paper scroll receipt emulator */}
            <div className="p-6 bg-amber-50/15 text-slate-800 text-xs font-mono">
              
              {/* Receipt Header */}
              <div className="text-center space-y-1 mb-6">
                <h4 className="text-sm font-extrabold text-slate-900 tracking-tight">NEXUS RETAIL SUPERMARKET</h4>
                <p className="text-[10px] text-slate-500">100 Enterprise Way, Silicon Center, CA</p>
                <p className="text-[10px] text-slate-500">Phone: +1 (555) 010-9999</p>
                <div className="border-b border-dashed border-slate-300 pt-3"></div>
              </div>

              {/* Receipt meta list */}
              <div className="space-y-1 text-[10px] text-slate-600">
                <div className="flex justify-between">
                  <span>INVOICE NO:</span>
                  <span className="font-bold text-slate-900">{activeReceipt.invoiceNo}</span>
                </div>
                <div className="flex justify-between">
                  <span>TERMINAL DATE:</span>
                  <span>{new Date(activeReceipt.timestamp).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>OPERATOR:</span>
                  <span className="uppercase">{activeReceipt.cashierName}</span>
                </div>
                <div className="flex justify-between">
                  <span>CUST PYMT METHOD:</span>
                  <span className="font-bold text-slate-900">{activeReceipt.paymentMethod}</span>
                </div>
                <div className="border-b border-dashed border-slate-300 pt-3"></div>
              </div>

              {/* Receipt Line Items Table */}
              <div className="py-4 space-y-2">
                <div className="flex justify-between font-bold text-[10px] text-slate-900">
                  <span>ITEM SPECIFIC DESCRIPTION</span>
                  <span>TOTAL COST</span>
                </div>
                
                {activeReceipt.items.map((it, idx) => (
                  <div key={idx} className="space-y-0.5 text-[10px] text-slate-700">
                    <div className="flex justify-between">
                      <span className="truncate max-w-[210px]">{it.productName}</span>
                      <span>₹{(it.quantity * it.price).toFixed(2)}</span>
                    </div>
                    <div className="text-[9px] text-slate-450 flex items-center pl-1">
                      <CornerDownRight className="w-2.5 h-2.5 shrink-0 text-slate-400 mr-1" />
                      <span>{it.quantity} units x ₹{it.price.toFixed(2)}</span>
                    </div>
                  </div>
                ))}
                <div className="border-b border-dashed border-slate-300 pt-3"></div>
              </div>

              {/* Totals */}
              <div className="space-y-1 text-right text-[10px] text-slate-600">
                <div className="flex justify-between pl-12">
                  <span>SUBTOTAL AMOUNT:</span>
                  <span className="text-slate-800">₹{activeReceipt.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between pl-12">
                  <span>STATE TAX (8.00%):</span>
                  <span>+₹{activeReceipt.tax.toFixed(2)}</span>
                </div>
                {activeReceipt.discount > 0 && (
                  <div className="flex justify-between pl-12 text-orange-600 font-bold">
                    <span>COUPON DISCOUNT:</span>
                    <span>-₹{activeReceipt.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between pl-12 border-t border-slate-200 pt-1.5 text-xs text-slate-900 font-black">
                  <span>TOTAL BILL:</span>
                  <span>₹{activeReceipt.finalTotal.toFixed(2)}</span>
                </div>
                <div className="border-b border-dashed border-slate-300 pt-3"></div>
              </div>

              {/* Receipt Footer Message */}
              <div className="text-center space-y-2 mt-4">
                <p className="text-[9px] text-slate-500 uppercase font-semibold">★ Thank you for shopping with us ★</p>
                <p className="text-[9px] text-slate-400">Tax Invoice printed from Nexus POS System. Stock has been deducted on server.</p>
                
                {/* Visual barcode scan indicator */}
                <div className="pt-3 flex flex-col items-center">
                  <div className="w-36 h-8 bg-slate-900 rounded-sm flex items-center justify-center py-1">
                    <div className="flex items-center gap-[1px] justify-center w-full h-full text-white">
                      {[1,3,2,1,4,2,1,3,2,4,1,2,3,1,2,4,1,3].map((w, i) => (
                        <div key={i} className="bg-white h-full" style={{ width: `${w}px` }}></div>
                      ))}
                    </div>
                  </div>
                  <span className="text-[8px] text-slate-400 mt-1 font-mono tracking-widest uppercase">{activeReceipt.invoiceNo}</span>
                </div>
              </div>

            </div>

            {/* Print and Close controls */}
            <div className="p-4 bg-slate-100 border-t border-slate-200 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  window.print();
                }}
                className="flex-1 py-1.5 px-3 bg-slate-900 hover:bg-slate-800 rounded font-bold text-xs text-white uppercase tracking-wider flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Simulate Print</span>
              </button>
              <button
                type="button"
                onClick={() => setShowReceiptModal(false)}
                className="py-1.5 px-4 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs uppercase tracking-wider rounded"
              >
                Done
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
