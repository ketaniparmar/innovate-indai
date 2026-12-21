'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useHospitalStore } from '../store';
import { trackEvent } from '../utils/revenue-engine';
import { 
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, ComposedChart, Bar
} from 'recharts';
import { 
  Activity, TrendingUp, AlertTriangle, ShieldCheck, 
  Target, Zap, DollarSign, BrainCircuit, Sliders, RefreshCw,
  BarChart4, ArrowDownRight, ArrowUpRight
} from 'lucide-react';

// ... (keep the rest of your formatting utilities and component code exactly as is)

// ============================================================================
// 1. FORMATTING UTILITIES
// ============================================================================
const formatCr = (val) => `₹${(val / 10000000).toFixed(2)} Cr`;
const formatNum = (val) => new Intl.NumberFormat('en-IN').format(val);

// ============================================================================
// 2. MAIN COMPONENT: FINANCIAL WAR SIMULATOR
// ============================================================================
export default function FinancialSimulator({ triggerGate }) {
  const { config, engineData } = useHospitalStore();
  
  // Base Parameters
  const beds = config?.beds || 100;
  const capex = engineData?.totalProjectCost || 250000000; // Default ₹25 Cr
  
  // Interactive State
  const [scenario, setScenario] = useState('Realistic');
  const [occupancy, setOccupancy] = useState(65); // Percentage
  const [arpob, setArpob] = useState(25000); // INR per day
  const [equity, setEquity] = useState(30); // Percentage
  
  // Simulation State
  const [isSimulating, setIsSimulating] = useState(false);
  const [monteCarloConfidence, setMonteCarloConfidence] = useState(null);

  // --- ANALYTICS ---
  useEffect(() => {
    trackEvent('FINANCIAL_SIMULATOR_OPENED', { beds, capex });
  }, [beds, capex]);

  // ============================================================================
  // 3. CORE FINANCIAL ENGINE
  // ============================================================================
  const finance = useMemo(() => {
    // 1. Revenue
    const dailyRevenue = beds * (occupancy / 100) * arpob;
    const annualRevenue = dailyRevenue * 365;
    
    // 2. Costs (Simplified modeling: Fixed + Variable scaling with occupancy)
    const fixedCost = capex * 0.08; // 8% of capex as fixed operational overhead
    const variableCost = annualRevenue * 0.40; // 40% of revenue goes to variable (consumables, doctors)
    const annualCost = fixedCost + variableCost;
    
    // 3. EBITDA
    const ebitda = annualRevenue - annualCost;
    const ebitdaMargin = (ebitda / annualRevenue) * 100;

    // 4. Debt & Servicing (Assuming 11% interest, 7-year term)
    const debtAmount = capex * (1 - (equity / 100));
    const annualInterest = debtAmount * 0.11;
    const annualPrincipal = debtAmount / 7;
    const totalDebtService = annualInterest + annualPrincipal;
    
    // 5. DSCR & Break-even
    const dscr = totalDebtService > 0 ? (ebitda / totalDebtService) : 99;
    const breakEvenOcc = ((fixedCost + totalDebtService) / ((arpob * 365) * 0.60)) / beds * 100;

    return {
      revenue: annualRevenue,
      cost: annualCost,
      ebitda,
      ebitdaMargin,
      debtAmount,
      debtService: totalDebtService,
      dscr,
      breakEvenOcc
    };
  }, [beds, occupancy, arpob, equity, capex]);

  // ============================================================================
  // 4. AI SENSITIVITY & RISK ADVISORY
  // ============================================================================
  const insights = useMemo(() => {
    const alerts = [];
    const suggestions = [];

    // Stress Test 1: 10% Occupancy Drop
    const stressedOcc = occupancy - 10;
    const stressedRev = beds * (stressedOcc / 100) * arpob * 365;
    const stressedEbitda = stressedRev - ((capex * 0.08) + (stressedRev * 0.40));
    const stressedDscr = finance.debtService > 0 ? (stressedEbitda / finance.debtService) : 99;

    if (stressedDscr < 1.2) {
      alerts.push(`Danger: A 10% drop in occupancy crashes DSCR to ${stressedDscr.toFixed(2)}x, risking loan default.`);
    }

    // Stress Test 2: Equity & Leverage
    if (finance.dscr < 1.4 && equity < 40) {
      alerts.push(`High Leverage Risk: DSCR is tight (${finance.dscr.toFixed(2)}x). Increase equity to 40% to secure bank syndication.`);
    }

    if (finance.breakEvenOcc > 50) {
      suggestions.push(`High Break-even: You need ${finance.breakEvenOcc.toFixed(0)}% occupancy just to cover debt. Reduce fixed operational costs or increase ARPOB.`);
    } else {
      suggestions.push(`Strong Buffer: Your break-even occupancy is a highly achievable ${finance.breakEvenOcc.toFixed(0)}%.`);
    }

    return { alerts, suggestions, stressedDscr };
  }, [finance, occupancy, arpob, equity, capex, beds]);

  // ============================================================================
  // 5. CHART DATA GENERATION
  // ============================================================================
  const chartData = useMemo(() => {
    return Array.from({length: 10}, (_, i) => {
      // Apply 5% YoY growth to Revenue, 6% to Costs (Inflation)
      const yrRev = finance.revenue * Math.pow(1.05, i);
      const yrCost = finance.cost * Math.pow(1.06, i);
      return {
        year: `Y${i+1}`,
        Revenue: Number((yrRev / 10000000).toFixed(2)),
        Cost: Number((yrCost / 10000000).toFixed(2)),
        EBITDA: Number(((yrRev - yrCost) / 10000000).toFixed(2))
      };
    });
  }, [finance]);

  // ============================================================================
  // 6. ACTIONS & PRESETS
  // ============================================================================
  const handlePreset = (type) => {
    setScenario(type);
    trackEvent('FINANCIAL_SCENARIO_CHANGED', { type });
    setMonteCarloConfidence(null); // Reset sim
    if (type === 'Conservative') { setOccupancy(50); setArpob(20000); setEquity(40); }
    if (type === 'Realistic') { setOccupancy(65); setArpob(25000); setEquity(30); }
    if (type === 'Aggressive') { setOccupancy(85); setArpob(35000); setEquity(20); }
  };

  // Real Monte Carlo Simulation (1000 iterations of random variance)
  const runMonteCarlo = () => {
    trackEvent('MONTE_CARLO_RUN', { base_dscr: finance.dscr });
    setIsSimulating(true);
    
    setTimeout(() => {
      let successCount = 0;
      const iterations = 1000;
      
      for(let i=0; i<iterations; i++) {
        // Random variance between -15% and +15%
        const simOcc = occupancy * (1 + (Math.random() * 0.30 - 0.15));
        const simArpob = arpob * (1 + (Math.random() * 0.30 - 0.15));
        
        const simRev = beds * (simOcc / 100) * simArpob * 365;
        const simEbitda = simRev - ((capex * 0.08) + (simRev * 0.40));
        const simDscr = finance.debtService > 0 ? (simEbitda / finance.debtService) : 99;
        
        if (simDscr >= 1.3) successCount++; // 1.3 is the typical bankable floor
      }
      
      setMonteCarloConfidence((successCount / iterations) * 100);
      setIsSimulating(false);
    }, 1200);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-700 pb-32">
      
      {/* ------------------------------------------------------------------------
          HEADER & SCENARIO PRESETS
      ------------------------------------------------------------------------- */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 bg-[#051626] border border-white/10 p-6 rounded-2xl shadow-2xl">
        <div>
          <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tighter text-white flex items-center gap-3">
            <Activity className="text-blue-500"/> Financial <span className="text-[#D4AF37]">War Simulator</span>
          </h1>
          <p className="text-white/50 text-xs font-bold tracking-widest uppercase mt-1">
            Dynamic Stress-Testing • Monte Carlo Engine
          </p>
        </div>

        <div className="flex bg-[#010810] border border-white/10 rounded-xl p-1 shrink-0">
          {['Conservative', 'Realistic', 'Aggressive'].map((s) => (
            <button 
              key={s} onClick={() => handlePreset(s)}
              className={`px-6 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${scenario === s ? 'bg-[#D4AF37] text-black shadow-lg' : 'text-white/50 hover:text-white'}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* ------------------------------------------------------------------------
          MAIN GRID
      ------------------------------------------------------------------------- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT PANEL: WAR ROOM CONTROLS */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-[#051626] border border-white/10 p-8 rounded-2xl shadow-xl">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-6 flex items-center gap-2">
              <Sliders size={14}/> Simulation Parameters
            </h3>
            
            <div className="space-y-8">
              <div>
                <label className="flex justify-between text-xs font-bold text-white mb-3">
                  <span>Occupancy Rate</span>
                  <span className={`${occupancy < finance.breakEvenOcc ? 'text-red-400' : 'text-[#D4AF37]'} bg-white/5 px-2 py-1 rounded`}>{occupancy}%</span>
                </label>
                <input type="range" min="10" max="100" step="1" value={occupancy} onChange={(e) => {setOccupancy(Number(e.target.value)); setMonteCarloConfidence(null);}} className={`w-full ${occupancy < finance.breakEvenOcc ? 'accent-red-500' : 'accent-[#D4AF37]'}`} />
              </div>

              <div>
                <label className="flex justify-between text-xs font-bold text-white mb-3">
                  <span>ARPOB (Avg. Revenue/Bed)</span>
                  <span className="text-[#D4AF37] bg-white/5 px-2 py-1 rounded">₹{formatNum(arpob)}</span>
                </label>
                <input type="range" min="10000" max="100000" step="1000" value={arpob} onChange={(e) => {setArpob(Number(e.target.value)); setMonteCarloConfidence(null);}} className="w-full accent-[#D4AF37]" />
              </div>

              <div>
                <label className="flex justify-between text-xs font-bold text-white mb-3">
                  <span>Equity Injection %</span>
                  <span className="text-blue-400 bg-blue-400/10 px-2 py-1 rounded">{equity}%</span>
                </label>
                <input type="range" min="10" max="100" step="5" value={equity} onChange={(e) => {setEquity(Number(e.target.value)); setMonteCarloConfidence(null);}} className="w-full accent-blue-500" />
                <p className="text-[9px] text-white/30 uppercase font-black mt-2 text-right">Debt: {100 - equity}% (₹{formatNum(finance.debtAmount)})</p>
              </div>
            </div>
          </div>

          {/* MONTE CARLO ENGINE */}
          <div className="bg-gradient-to-br from-[#0A2540] to-[#010810] border border-blue-500/30 p-6 rounded-2xl relative overflow-hidden">
            <h3 className="text-xs font-black uppercase tracking-widest text-blue-400 mb-2 flex items-center gap-2"><BrainCircuit size={14}/> Stochastic Analysis</h3>
            <p className="text-[10px] font-bold text-white/50 mb-6 leading-relaxed">Runs 1,000 simulations varying inputs by ±15% to calculate bankability odds.</p>
            
            {monteCarloConfidence !== null ? (
              <div className="text-center animate-in zoom-in-95">
                <div className="text-5xl font-black text-white tracking-tighter mb-1">
                  {monteCarloConfidence.toFixed(1)}<span className="text-2xl text-white/40">%</span>
                </div>
                <p className={`text-[10px] font-black uppercase tracking-widest ${monteCarloConfidence > 80 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {monteCarloConfidence > 80 ? 'Highly Bankable Probability' : 'High Risk of Syndication Failure'}
                </p>
              </div>
            ) : (
              <button 
                onClick={runMonteCarlo} disabled={isSimulating}
                className="w-full py-4 bg-blue-600 text-white font-black uppercase tracking-widest text-[10px] rounded-xl hover:bg-blue-500 transition-colors flex justify-center items-center gap-2 disabled:opacity-50"
              >
                {isSimulating ? <><RefreshCw className="animate-spin" size={14}/> Processing 1,000 Simulations...</> : "Run Monte Carlo Simulation"}
              </button>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: VISUALIZATION & KPI */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* TOP KPI ROW */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-[#051626] border border-white/5 p-5 rounded-2xl">
              <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest mb-1">EBITDA Margin</p>
              <p className="text-2xl font-black text-white">{finance.ebitdaMargin.toFixed(1)}%</p>
            </div>
            <div className={`bg-[#051626] border ${finance.dscr >= 1.5 ? 'border-emerald-500/30' : 'border-red-500/30'} p-5 rounded-2xl`}>
              <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest mb-1">DSCR</p>
              <p className={`text-2xl font-black ${finance.dscr >= 1.5 ? 'text-emerald-400' : 'text-red-400'}`}>{finance.dscr.toFixed(2)}x</p>
            </div>
            <div className="bg-[#051626] border border-white/5 p-5 rounded-2xl">
              <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest mb-1">Break-Even Occ.</p>
              <p className="text-2xl font-black text-white">{finance.breakEvenOcc.toFixed(0)}%</p>
            </div>
            <div className="bg-[#051626] border border-white/5 p-5 rounded-2xl">
              <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest mb-1">Debt Service (Yr)</p>
              <p className="text-2xl font-black text-white">{formatCr(finance.debtService)}</p>
            </div>
          </div>

          {/* MAIN CHART */}
          <div className="bg-[#051626] border border-white/5 p-6 rounded-2xl shadow-xl">
            <h3 className="text-sm font-black uppercase tracking-widest text-white mb-6 flex items-center gap-2"><BarChart4 size={16}/> Revenue vs Cost Trajectory (10-Yr)</h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                  <XAxis dataKey="year" stroke="#ffffff50" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#ffffff50" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} />
                  <Tooltip contentStyle={{ backgroundColor: '#010810', border: '1px solid #ffffff20', borderRadius: '8px', fontSize: '12px', fontWeight: 'bold' }} />
                  <Bar dataKey="EBITDA" fill="#10B981" radius={[4, 4, 0, 0]} barSize={20} />
                  <Line type="monotone" dataKey="Revenue" stroke="#3B82F6" strokeWidth={3} dot={false} />
                  <Line type="monotone" dataKey="Cost" stroke="#EF4444" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI INTELLIGENCE ALERTS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#010810] border border-white/5 p-6 rounded-2xl">
               <h4 className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-4 flex items-center gap-2"><AlertTriangle size={14}/> Stress Test Alerts</h4>
               {insights.alerts.length === 0 ? (
                 <p className="text-xs font-bold text-emerald-400">Resilient. Survives 10% market downturns.</p>
               ) : (
                 <ul className="space-y-3">
                   {insights.alerts.map((alert, i) => (
                     <li key={i} className="text-xs font-bold text-red-300/80 leading-relaxed flex items-start gap-2">
                       <ArrowDownRight size={14} className="shrink-0 mt-0.5"/> {alert}
                     </li>
                   ))}
                 </ul>
               )}
            </div>
            
            <div className="bg-[#010810] border border-white/5 p-6 rounded-2xl">
               <h4 className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest mb-4 flex items-center gap-2"><Zap size={14}/> Strategic Optimization</h4>
               <ul className="space-y-3">
                 {insights.suggestions.map((sug, i) => (
                   <li key={i} className="text-xs font-bold text-white/70 leading-relaxed flex items-start gap-2">
                     <ArrowUpRight size={14} className="shrink-0 mt-0.5 text-[#D4AF37]"/> {sug}
                   </li>
                 ))}
               </ul>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}