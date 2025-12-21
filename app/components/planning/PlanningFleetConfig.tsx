'use client';

import { useState, useMemo } from 'react';
import type { VehicleModelSpec } from '@/lib/domain';

interface PlanningFleetConfigProps {
  modelSpecs: VehicleModelSpec[];
  fleet: Record<string, { count: number; socPercent?: number }>;
  socMode: 'common' | 'per-model';
  commonSocPercent: number;
  onFleetChange: (modelSpecId: string, count: number) => void;
  onSocChange: (modelSpecId: string, soc: number) => void;
  onSocModeChange: (mode: 'common' | 'per-model') => void;
  onCommonSocChange: (soc: number) => void;
}

export default function PlanningFleetConfig({
  modelSpecs,
  fleet,
  socMode,
  commonSocPercent,
  onFleetChange,
  onSocChange,
  onSocModeChange,
  onCommonSocChange,
}: PlanningFleetConfigProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedBrands, setExpandedBrands] = useState<Set<string>>(new Set());
  const [hasManualToggle, setHasManualToggle] = useState(false);

  // Group models by brand, with VinFast first
  const modelsByBrand = useMemo(() => {
    const grouped: Record<string, VehicleModelSpec[]> = {};
    modelSpecs.forEach((model) => {
      if (!grouped[model.brand]) {
        grouped[model.brand] = [];
      }
      grouped[model.brand].push(model);
    });
    
    // Sort brands: VinFast first, then alphabetically
    const sortedEntries = Object.entries(grouped).sort(([brandA], [brandB]) => {
      if (brandA === 'VinFast') return -1;
      if (brandB === 'VinFast') return 1;
      return brandA.localeCompare(brandB);
    });
    
    return Object.fromEntries(sortedEntries);
  }, [modelSpecs]);

  // Filter models based on search query
  const filteredModelsByBrand = useMemo(() => {
    if (!searchQuery.trim()) return modelsByBrand;

    const query = searchQuery.toLowerCase().trim();
    const filtered: Record<string, VehicleModelSpec[]> = {};

    Object.entries(modelsByBrand).forEach(([brand, models]) => {
      const matchingModels = models.filter(
        (model) =>
          brand.toLowerCase().includes(query) ||
          model.modelName.toLowerCase().includes(query) ||
          `${brand} ${model.modelName}`.toLowerCase().includes(query)
      );
      if (matchingModels.length > 0) {
        filtered[brand] = matchingModels;
      }
    });

    return filtered;
  }, [modelsByBrand, searchQuery]);

  const toggleBrand = (brand: string) => {
    setHasManualToggle(true);
    setExpandedBrands((prev) => {
      const next = new Set(prev);
      if (next.has(brand)) {
        next.delete(brand);
      } else {
        next.add(brand);
      }
      return next;
    });
  };

  const expandAll = () => {
    setHasManualToggle(true);
    const allBrands = new Set(Object.keys(filteredModelsByBrand));
    setExpandedBrands(allBrands);
  };

  const collapseAll = () => {
    setHasManualToggle(true);
    setExpandedBrands(new Set());
  };

  // Auto-expand brands if there are few models or search is active
  // But only if user hasn't manually toggled
  const shouldAutoExpand = useMemo(() => {
    if (hasManualToggle) return false;
    if (searchQuery.trim().length > 0) return true;
    if (Object.keys(filteredModelsByBrand).length <= 3) return true;
    return false;
  }, [hasManualToggle, searchQuery, filteredModelsByBrand]);

  return (
    <>
      {/* Fleet Configuration */}
      <section className="bg-gradient-to-br from-white to-indigo-50/50 rounded-xl shadow-lg border-2 border-indigo-100 p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Fleet Configuration
          </h2>
          <div className="flex gap-2">
            <button
              onClick={expandAll}
              className="px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors"
            >
              Expand All
            </button>
            <button
              onClick={collapseAll}
              className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
            >
              Collapse All
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-5">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              const newQuery = e.target.value;
              setSearchQuery(newQuery);
              // Reset manual toggle when search changes so results auto-expand
              if (newQuery.trim().length > 0) {
                setHasManualToggle(false);
              }
            }}
            placeholder="Search by brand or model name..."
            className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-400 transition-all bg-white"
          />
        </div>

        {/* Models grouped by brand */}
        <div className="space-y-3">
          {Object.entries(filteredModelsByBrand).map(([brand, models]) => {
            // Determine expansion state: use auto-expand if enabled, otherwise use manual state
            const isExpanded = shouldAutoExpand ? true : expandedBrands.has(brand);
            const totalInFleet = models.reduce((sum, model) => sum + (fleet[model.id]?.count || 0), 0);

            return (
              <div
                key={brand}
                className="border-2 border-indigo-200 rounded-lg overflow-hidden bg-white/50"
              >
                {/* Brand Header */}
                <button
                  onClick={() => toggleBrand(brand)}
                  className="w-full flex items-center justify-between p-4 hover:bg-indigo-50/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-bold text-indigo-700">{brand}</span>
                    <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded">
                      {models.length} model{models.length !== 1 ? 's' : ''}
                    </span>
                    {totalInFleet > 0 && (
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-100 px-2 py-1 rounded">
                        {totalInFleet} vehicle{totalInFleet !== 1 ? 's' : ''} in fleet
                      </span>
                    )}
                  </div>
                  <svg
                    className={`w-5 h-5 text-indigo-600 transition-transform ${isExpanded ? 'transform rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Models Grid */}
                {isExpanded && (
                  <div className="p-4 pt-0">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {models.map((model) => (
                        <div
                          key={model.id}
                          className={`bg-gradient-to-br from-white to-indigo-50/30 rounded-lg shadow-sm border-2 p-4 hover:shadow-md hover:border-indigo-300 transition-all duration-200 ${
                            (fleet[model.id]?.count || 0) > 0
                              ? 'border-emerald-300 bg-emerald-50/30'
                              : 'border-indigo-100'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="text-sm font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                              {model.modelName}
                            </h3>
                            <span className="text-xs font-semibold bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-2 py-0.5 rounded-full">
                              {model.batteryCapacityKWh} kWh
                            </span>
                          </div>

                          <div className="space-y-2">
                            <div>
                              <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Vehicles
                              </label>
                              <input
                                type="number"
                                min="0"
                                value={fleet[model.id]?.count || 0}
                                onChange={(e) => {
                                  const value = parseInt(e.target.value) || 0;
                                  onFleetChange(model.id, Math.max(0, value));
                                }}
                                className="w-full px-3 py-2 text-sm border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-400 transition-all bg-white"
                                placeholder="0"
                              />
                            </div>

                            {socMode === 'per-model' && (
                              <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                  % Energy
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  value={fleet[model.id]?.socPercent || 0}
                                  onChange={(e) => {
                                    const value = parseFloat(e.target.value) || 0;
                                    onSocChange(model.id, Math.max(0, Math.min(100, value)));
                                  }}
                                  className="w-full px-3 py-2 text-sm border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-400 transition-all bg-white"
                                  placeholder="0"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {Object.keys(filteredModelsByBrand).length === 0 && (
            <div className="text-center py-8 text-slate-500">
              No models found matching "{searchQuery}"
            </div>
          )}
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
                onChange={() => onSocModeChange('common')}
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
                onChange={() => onSocModeChange('per-model')}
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
                  onCommonSocChange(Math.max(0, Math.min(100, value)));
                }}
                className="w-full px-4 py-2.5 border-2 border-emerald-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-400 transition-all bg-white"
              />
            </div>
          )}
        </div>
      </section>
    </>
  );
}

