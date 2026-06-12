import React, { useState } from 'react';
import { Sparkles, Brain, BarChart, ArrowUpRight, Zap, RefreshCw, Send, HelpCircle, CornerDownRight } from 'lucide-react';
import { Product, Supplier } from '../types';

interface AIFeaturesProps {
  products: Product[];
  suppliers: Supplier[];
  onRestock: (productId: string, amount: number) => void;
}

interface ChatMessage {
  sender: 'user' | 'assistant';
  text: string;
}

export default function AIFeatures({ products, suppliers, onRestock }: AIFeaturesProps) {
  // Simulator state
  const [horizon, setHorizon] = useState<'7' | '30' | '90'>('30');
  const [seasonality, setSeasonality] = useState<'Normal' | 'Peak' | 'Winter' | 'Promo'>('Normal');
  const [loading, setLoading] = useState(false);

  // Chatbot states
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    {
      sender: 'assistant',
      text: "Greetings! I'm the Nexus predictive intelligence model. Ask me about custom stock forecasting, reorder suggestions, or seasonal retail trends! I have full real-time access to your current inventory database."
    }
  ]);
  const [chatPending, setChatPending] = useState(false);

  // Dynamic Stock Recommendations based on current values
  const getAIRecommendations = () => {
    return products.map((p) => {
      const isLow = p.stock <= p.minLimit;
      const recentSalesMultiplier = p.category.includes('Electronics') ? 1.2 : p.category.includes('Pharmacy') ? 1.45 : 1.1;
      
      // Calculate suggested volume based on target horizon
      const days = parseInt(horizon);
      const dailyVelocity = Math.max((p.minLimit / 5), 1.2);
      const basePrediction = Math.ceil(dailyVelocity * days * recentSalesMultiplier);
      
      // Seasonality adjustments
      let seasonalText = '';
      let adjPrediction = basePrediction;
      if (seasonality === 'Peak') {
         adjPrediction = Math.ceil(basePrediction * 1.8);
         seasonalText = 'Extreme seasonal hype spike (+80%)';
      } else if (seasonality === 'Winter') {
         adjPrediction = p.category.includes('Pharmacy') || p.category.includes('Produce') ? Math.ceil(basePrediction * 1.5) : Math.ceil(basePrediction * 0.82);
         seasonalText = p.category.includes('Pharmacy') ? 'Cold & flu surge (+50%)' : 'Winter outdoor lull (-18%)';
      } else if (seasonality === 'Promo') {
         adjPrediction = Math.ceil(basePrediction * 2.2);
         seasonalText = 'Promotional flyer campaign (+120%)';
      } else {
         seasonalText = 'Normal baseline velocity';
      }

      // Check if item needs smart restock suggestion
      const suggestedReorderValue = Math.max(adjPrediction - p.stock, 0);
      const confidence = p.stock > p.minLimit ? '94.2% (High)' : '82.8% (Fluctuating)';
      
      const sup = suppliers.find((s) => s.id === p.supplierId) || suppliers[0];

      return {
        product: p,
        forecastDemand: adjPrediction,
        seasonalText,
        suggestedReorderValue,
        confidence,
        supplierName: sup?.name || 'Local Wholesale',
        urgency: isLow ? 'CRITICAL' : suggestedReorderValue > p.stock ? 'MEDIUM' : 'LOW',
      };
    });
  };

  const currentRecs = getAIRecommendations();

  // Handle smart chat bot messages locally using highly witty contextual prompts
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput.trim();
    setChatHistory((prev) => [...prev, { sender: 'user', text: userMsg }]);
    setChatInput('');
    setChatPending(true);

    // Simulate thinking delay
    setTimeout(() => {
      let botResponse = '';
      const promptLower = userMsg.toLowerCase();

      // Heuristic context queries
      if (promptLower.includes('reorder') || promptLower.includes('suggest') || promptLower.includes('refill')) {
        const criticalCount = products.filter(p => p.stock <= p.minLimit).length;
        if (criticalCount > 0) {
          botResponse = `Based on current telemetry, I strongly recommend immediate re-stock for **${criticalCount} low stock items**. Highly urgent: ${products.filter(p => p.stock <= p.minLimit).map(p => p.name).join(', ')}. Restocking will restore our confidence index back over 95%.`;
        } else {
          botResponse = `All catalog levels sit safely above boundaries. However, based on the **${seasonality}** seasonal coefficient, I predict stocking constraints for **${products[0]?.name}** in approximately 12 days. Ordering 50 units is advised to preempt bottlenecks.`;
        }
      } else if (promptLower.includes('forecast') || promptLower.includes('trend') || promptLower.includes('predict')) {
        botResponse = `Forecasting algorithm executed for **${horizon}-day horizon**. Under **${seasonality}** parameters: 
- Total expected inventory turnover: **+450 units**
- Highest anticipated category demand: **Premium Groceries & Apparel**
- Recommended buffer stock standard deviation: **2.5x min limits**`;
      } else if (promptLower.includes('stock') || promptLower.includes('list') || promptLower.includes('count')) {
        const lowList = products.filter(p => p.stock <= p.minLimit);
        botResponse = `Currently tracking **${products.length} distinct products** totaling **${products.reduce((sum, p) => sum + p.stock, 0)} units** in local storage vaults. Warning indicators are triggered for **${lowList.length} items**. Type "reorder suggestions" to inspect direct partner replenishment orders.`;
      } else {
        botResponse = `Intellectual response compiled: For the query "${userMsg}", our regression models suggest stabilizing stock levels under current **${seasonality}** coefficients. Please let me know which specific SKU or log segment you would like me to compile prediction trends for!`;
      }

      setChatHistory((prev) => [...prev, { sender: 'assistant', text: botResponse }]);
      setChatPending(false);
    }, 1200);
  };

  const triggerAIScanAll = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 1500);
  };

  return (
    <div className="space-y-8">
      
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-3xl font-serif italic text-slate-900 uppercase tracking-tighter flex items-center gap-2.5">
            <Brain className="w-6 h-6 text-orange-600 shrink-0" />
            <span>Predictive Intelligence / <span className="text-slate-400">Oracle</span></span>
          </h2>
          <p className="text-xs text-slate-500 font-mono mt-1">
            Toggle seasonal constraints, audit predictive sales demand, and chat directly with our neural forecast model.
          </p>
        </div>

        <button
          onClick={triggerAIScanAll}
          disabled={loading}
          className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-mono text-xs uppercase font-extrabold tracking-widest rounded-full flex items-center gap-1.5 transition-all shadow-sm"
        >
          <RefreshCw className={`w-4 h-4 text-orange-400 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Re-training...' : 'Run Neural Forecast'}</span>
        </button>
      </div>

      {/* AI Controls Tab panel (Horizon & Seasonality) */}
      <div className="bg-white border border-slate-200 p-6 shadow-xs grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Prediction horizon toggle */}
        <div className="space-y-3">
          <label className="block text-[10px] font-sans font-bold text-slate-400 uppercase tracking-widest">Predictive Timeframe Horizon</label>
          <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-100 rounded">
            {(['7', '30', '90'] as const).map((days) => (
              <button
                key={days}
                onClick={() => setHorizon(days)}
                className={`py-2 rounded text-xs font-bold font-mono tracking-wider transition-all ${
                  horizon === days
                    ? 'bg-slate-950 text-white shadow-xs font-bold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {days} DAYS
              </button>
            ))}
          </div>
          <p className="text-[10px] text-slate-450 font-mono italic">Longer horizons incorporate rolling quarterly backtests.</p>
        </div>

        {/* Seasonal coefficient select button */}
        <div className="space-y-3">
          <label className="block text-[10px] font-sans font-bold text-slate-400 uppercase tracking-widest">Seasonal/Promotion Co-efficient</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 bg-slate-100 rounded text-[10px] font-bold">
            {[
              { code: 'Normal', label: 'BASELINE' },
              { code: 'Peak', label: 'HOLIDAY' },
              { code: 'Winter', label: 'WINTER' },
              { code: 'Promo', label: 'CAMP-FLYER' },
            ].map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => setSeasonality(item.code as any)}
                className={`py-2 rounded transition-all text-center ${
                  seasonality === item.code
                    ? 'bg-orange-600 text-white shadow-xs font-bold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-slate-450 font-mono italic">Influences product turnover rates by neural vector coefficients.</p>
        </div>
      </div>

      {/* Main AI Body split screen: Suggestions list VS AI Chat Oracle */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: ACTIVE SMART REORDER SUGGESTIONS (7 Grid Columns) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 flex items-center gap-1.5 text-xs sm:text-sm">
            <Sparkles className="w-4 h-4 text-orange-500 animate-pulse" />
            <span>AI Smart Reorder Suggestions Ledger</span>
          </h3>

          <div className="divide-y divide-slate-100 max-h-[460px] overflow-y-auto pr-1 space-y-3 pt-1">
            {currentRecs.map((rec) => {
              const needsRestock = rec.suggestedReorderValue > 0;
              
              return (
                <div key={rec.product.id} className="pt-3 block sm:flex justify-between items-start gap-4 text-xs">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-slate-905">{rec.product.name}</h4>
                      <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold leading-normal ${
                        rec.urgency === 'CRITICAL'
                          ? 'bg-red-50 text-red-700 animate-pulse border border-red-100'
                          : rec.urgency === 'MEDIUM'
                          ? 'bg-amber-50 text-amber-800'
                          : 'bg-slate-100 text-slate-500'
                      }`}>
                        {rec.urgency}
                      </span>
                    </div>

                    <p className="text-[10px] text-slate-500 font-mono">
                      Current Stock: <span className="font-bold text-slate-850">{rec.product.stock} units</span> | alert trigger limit is {rec.product.minLimit}
                    </p>

                    <div className="flex items-center pl-1.5 text-[9px] text-slate-500 font-medium">
                      <CornerDownRight className="w-3 h-3 text-slate-400 shrink-0 mr-1" />
                      <span>Forecasted Demand ({horizon}d): <strong className="text-slate-800">{rec.forecastDemand} units</strong> under {rec.seasonalText}</span>
                    </div>
                  </div>

                  {/* Restock suggestions controls */}
                  <div className="text-right shrink-0 mt-3 sm:mt-0 space-y-1.5">
                    {needsRestock ? (
                      <div>
                        <span className="block text-[10px] text-orange-650 font-bold font-mono">Reorder: +{rec.suggestedReorderValue} pcs</span>
                        <span className="block text-[9px] text-slate-400 font-mono">Liaison: {rec.supplierName}</span>
                        <button
                          id={`ai-restock-${rec.product.sku}`}
                          onClick={() => {
                            onRestock(rec.product.id, rec.suggestedReorderValue);
                            alert(`Smart restock order submitted! Dispatched +${rec.suggestedReorderValue} units of ${rec.product.name} directly from ${rec.supplierName}.`);
                          }}
                          className="mt-1.5 px-2.5 py-1 bg-orange-600 text-white rounded text-[9px] font-extrabold uppercase hover:bg-orange-700 transition-colors"
                        >
                          Execute Refill
                        </button>
                      </div>
                    ) : (
                      <div className="py-2.5">
                        <span className="text-[10px] text-emerald-600 font-mono font-bold">✓ Adequate stock</span>
                        <span className="block text-[9px] text-slate-400 font-mono">No restock needed</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: RECURRING NEURAL NEURALCHAT DIALOG (5 Grid Columns) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 flex flex-col h-[520px]">
          <div className="border-b border-slate-100 pb-3 shrink-0">
            <h3 className="font-bold text-slate-900 flex items-center gap-1.5 text-xs sm:text-sm">
              <Brain className="w-4.5 h-4.5 text-slate-600" />
              <span>Neural Predictor Sandbox</span>
            </h3>
            <p className="text-[10px] text-slate-400 mt-1">Converse with the Scikit regression model pipeline.</p>
          </div>

          {/* Messages scroll section */}
          <div className="flex-1 overflow-y-auto pr-1 space-y-3.5 text-xs min-h-[220px]">
            {chatHistory.map((msg, i) => (
              <div
                key={i}
                className={`p-3 rounded-xl max-w-[85%] leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-slate-900 text-white ml-auto rounded-tr-none'
                    : 'bg-slate-100 text-slate-800 mr-auto rounded-tl-none border border-slate-200/50'
                }`}
              >
                <div className="text-[9px] font-mono text-slate-400 uppercase tracking-widest font-bold mb-1">
                  {msg.sender === 'user' ? 'Floor operator' : 'NEXUS INTEL'}
                </div>
                <div className="break-words font-medium">{msg.text}</div>
              </div>
            ))}
            
            {chatPending && (
              <div className="p-3 bg-slate-50 text-slate-500 rounded-xl max-w-[60%] mr-auto rounded-tl-none animate-pulse font-mono text-[10px] flex items-center gap-2">
                <Brain className="w-3.5 h-3.5 text-orange-500 animate-spin" />
                <span>Computing forecast regressions...</span>
              </div>
            )}
          </div>

          {/* Message input form */}
          <form onSubmit={handleSendMessage} className="pt-3 border-t border-slate-100 shrink-0 flex gap-2">
            <input
              id="ai-forecast-chat-input"
              type="text"
              placeholder="Ask: 'Which stock is critically low?' or 'Suggest reorder'..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              className="flex-grow px-3 py-2 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-orange-500 bg-slate-50"
            />
            <button
              id="chat-send-trigger"
              type="submit"
              className="px-3 bg-orange-600 hover:bg-orange-700 text-white rounded-lg flex items-center justify-center transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

      </div>

    </div>
  );
}
