'use client';

import { useState, useMemo } from 'react';
import {
  CarModel,
  CalculatorInputs,
  DEFAULT_SOC_PERCENT,
  CalculationResults,
} from './types';
import { calculateResults } from './utils/calculations';
import { calculateHoursBetween } from './utils/time';
import InputCard from './components/InputCard';
import SummaryCards from './components/SummaryCards';
import ResultsTable from './components/ResultsTable';
import EconomicsSection from './components/EconomicsSection';

const allModels: CarModel[] = ['VF3', 'VF5', 'VF6', 'VF7', 'VF8', 'VF9'];

export default function Home() {
  // Initialize fleet state with all models
  const [fleet, setFleet] = useState<Record<CarModel, { count: number; socPercent?: number }>>(
    () => {
      const initial: Record<CarModel, { count: number; socPercent?: number }> = {} as any;
      allModels.forEach((model) => {
        initial[model] = { count: 0, socPercent: DEFAULT_SOC_PERCENT[model] };
      });
      return initial;
    }
  );

  const [socMode, setSocMode] = useState<'common' | 'per-model'>('common');
  const [commonSocPercent, setCommonSocPercent] = useState(40);
  const [startTime, setStartTime] = useState('07:00');
  const [endTime, setEndTime] = useState('17:00');
  const [electricityCostPerKwh, setElectricityCostPerKwh] = useState(2500);
  const [chargingPricePerKwh, setChargingPricePerKwh] = useState(4000);

  // Calculate charging window hours from time range
  const chargingWindowHours = useMemo(() => {
    try {
      return calculateHoursBetween(startTime, endTime);
    } catch {
      return 8; // Default fallback
    }
  }, [startTime, endTime]);

  // Handle fleet count changes
  const handleCountChange = (model: CarModel, count: number) => {
    setFleet((prev) => ({
      ...prev,
      [model]: { ...prev[model], count },
    }));
  };

  // Handle SOC changes (per-model mode)
  const handleSocChange = (model: CarModel, soc: number) => {
    setFleet((prev) => ({
      ...prev,
      [model]: { ...prev[model], socPercent: soc },
    }));
  };

  // Prepare inputs for calculation
  const inputs: CalculatorInputs = useMemo(
    () => ({
      fleet: Object.fromEntries(
        allModels.map((model) => [
          model,
          {
            count: fleet[model].count,
            socPercent: fleet[model].socPercent,
          },
        ])
      ) as Record<CarModel, { count: number; socPercent?: number }>,
      socMode,
      commonSocPercent,
      chargingWindowHours,
      electricityCostPerKwh,
      chargingPricePerKwh,
    }),
    [fleet, socMode, commonSocPercent, chargingWindowHours, electricityCostPerKwh, chargingPricePerKwh]
  );

  // Calculate results
  const results: CalculationResults = useMemo(() => calculateResults(inputs), [inputs]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20">
      {/* Header */}
      <header className="relative bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 shadow-2xl overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/5 rounded-full blur-3xl"></div>
        </div>
        
        {/* Grid pattern overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>
        
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          {/* Badge */}
          <div className="flex items-center gap-3 mb-6">
            <span className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md text-white px-4 py-2 rounded-full text-xs font-bold border border-white/30 shadow-lg">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
              Teaching Demo
            </span>
            <span className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md text-white px-4 py-2 rounded-full text-xs font-bold border border-white/30 shadow-lg">
              ⚡ Next.js 14 + TypeScript
            </span>
          </div>
          
          {/* Main Title */}
          <h1 className="text-5xl lg:text-6xl font-extrabold text-white mb-6 leading-tight">
            <span className="block mb-2 bg-gradient-to-r from-white via-indigo-100 to-white bg-clip-text text-transparent drop-shadow-2xl">
              EV Charging Station Planner
            </span>
            <span className="block text-4xl lg:text-5xl font-bold bg-gradient-to-r from-amber-200 via-yellow-200 to-amber-200 bg-clip-text text-transparent">
              VinFast Fleet
            </span>
          </h1>
          
          {/* Description */}
          <p className="text-xl text-indigo-50 mb-8 max-w-3xl leading-relaxed font-medium drop-shadow-md">
            Calculate charging station requirements, energy needs, and economics for a mixed VinFast EV fleet on campus. 
            <span className="block mt-2 text-lg text-indigo-100">
              Design your charging infrastructure with precision and confidence.
            </span>
          </p>
          
          {/* Stats or Features */}
          <div className="flex flex-wrap gap-6 mt-10">
            <div className="bg-white/15 backdrop-blur-md rounded-xl px-6 py-4 border border-white/20 shadow-lg">
              <div className="text-2xl font-bold text-white mb-1">6 Models</div>
              <div className="text-sm text-indigo-100 font-medium">VF3 to VF9</div>
            </div>
            <div className="bg-white/15 backdrop-blur-md rounded-xl px-6 py-4 border border-white/20 shadow-lg">
              <div className="text-2xl font-bold text-white mb-1">7 kW</div>
              <div className="text-sm text-indigo-100 font-medium">AC Type 2 Charger</div>
            </div>
            <div className="bg-white/15 backdrop-blur-md rounded-xl px-6 py-4 border border-white/20 shadow-lg">
              <div className="text-2xl font-bold text-white mb-1">200 kW</div>
              <div className="text-sm text-indigo-100 font-medium">Grid Limit</div>
            </div>
          </div>
        </div>
        
        {/* Bottom wave decoration */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg className="w-full h-12 text-white" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M0,0 C150,100 350,0 600,50 C850,100 1050,0 1200,50 L1200,120 L0,120 Z" fill="currentColor" opacity="0.1"></path>
          </svg>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Panel */}
          <div className="space-y-6">
            {/* Fleet Configuration */}
            <section className="bg-gradient-to-br from-white to-indigo-50/50 rounded-xl shadow-lg border-2 border-indigo-100 p-6">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-5">
                Fleet Configuration
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {allModels.map((model) => (
                  <InputCard
                    key={model}
                    model={model}
                    count={fleet[model].count}
                    socPercent={fleet[model].socPercent}
                    showSocInput={socMode === 'per-model'}
                    onCountChange={handleCountChange}
                    onSocChange={handleSocChange}
                  />
                ))}
              </div>
            </section>

            {/* Energy to Charge */}
            <section className="bg-gradient-to-br from-white to-emerald-50/50 rounded-xl shadow-lg border-2 border-emerald-100 p-6">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-5">
                Energy to Charge (% of battery per day)
              </h2>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <label className="flex items-center cursor-pointer group">
                    <input
                      type="radio"
                      name="socMode"
                      value="common"
                      checked={socMode === 'common'}
                      onChange={() => setSocMode('common')}
                      className="mr-3 w-4 h-4 text-indigo-600 focus:ring-indigo-500 focus:ring-2"
                    />
                    <span className="text-sm font-medium text-slate-700 group-hover:text-indigo-600 transition-colors">
                      Use same % energy to charge for all models
                    </span>
                  </label>
                </div>
                <div className="flex gap-4">
                  <label className="flex items-center cursor-pointer group">
                    <input
                      type="radio"
                      name="socMode"
                      value="per-model"
                      checked={socMode === 'per-model'}
                      onChange={() => setSocMode('per-model')}
                      className="mr-3 w-4 h-4 text-indigo-600 focus:ring-indigo-500 focus:ring-2"
                    />
                    <span className="text-sm font-medium text-slate-700 group-hover:text-indigo-600 transition-colors">
                      Specify % per model
                    </span>
                  </label>
                </div>

                {socMode === 'common' && (
                  <div className="pt-3">
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      SOC to charge (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={commonSocPercent}
                      onChange={(e) => {
                        const value = parseFloat(e.target.value) || 0;
                        setCommonSocPercent(Math.max(0, Math.min(100, value)));
                      }}
                      className="w-full px-4 py-2.5 border-2 border-emerald-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-400 transition-all bg-white"
                    />
                  </div>
                )}
              </div>
            </section>

            {/* Charging Window */}
            <section className="bg-gradient-to-br from-white to-cyan-50/50 rounded-xl shadow-lg border-2 border-cyan-100 p-6">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent mb-5">
                Charging Window
              </h2>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Start Time
                    </label>
                    <input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full px-4 py-2.5 border-2 border-cyan-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-400 transition-all bg-white text-slate-800 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      End Time
                    </label>
                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full px-4 py-2.5 border-2 border-cyan-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-400 transition-all bg-white text-slate-800 font-medium"
                    />
                  </div>
                </div>
                <div className="bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg p-3 border border-cyan-200">
                  <div className="text-xs font-semibold text-cyan-700 mb-1">Calculated Duration</div>
                  <div className="text-lg font-bold text-cyan-800">
                    {chargingWindowHours.toFixed(1)} hours
                  </div>
                </div>
              </div>
            </section>

            {/* Electricity & Pricing */}
            <section className="bg-gradient-to-br from-white to-amber-50/50 rounded-xl shadow-lg border-2 border-amber-100 p-6">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent mb-5">
                Electricity & Pricing
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Electricity cost (VNĐ per kWh)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={electricityCostPerKwh}
                    onChange={(e) => {
                      const value = parseFloat(e.target.value) || 0;
                      setElectricityCostPerKwh(Math.max(0, value));
                    }}
                    className="w-full px-4 py-2.5 border-2 border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-400 transition-all bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Charging price (VNĐ per kWh)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={chargingPricePerKwh}
                    onChange={(e) => {
                      const value = parseFloat(e.target.value) || 0;
                      setChargingPricePerKwh(Math.max(0, value));
                    }}
                    className="w-full px-4 py-2.5 border-2 border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-400 transition-all bg-white"
                  />
                </div>
              </div>
            </section>
          </div>

          {/* Results Panel */}
          <div className="space-y-6">
            {/* Summary Cards */}
            <section>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-5">
                Summary
              </h2>
              <SummaryCards summary={results.summary} />
            </section>

            {/* Detailed Table */}
            <section>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-5">
                Detailed Results by Model
              </h2>
              <ResultsTable results={results.perModel} />
            </section>

            {/* Economics */}
            <section>
              <EconomicsSection
                economics={results.economics}
                totalEnergyKwh={results.summary.totalEnergyKwh}
              />
            </section>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-indigo-600 to-purple-600 mt-12 border-t-4 border-indigo-400">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-sm text-white/90">
          <p className="font-medium">EV Charging Station Calculator | Built with Next.js 14, TypeScript, and Tailwind CSS</p>
        </div>
      </footer>
    </div>
  );
}

