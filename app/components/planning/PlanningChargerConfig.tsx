'use client';

import type { ChargerType } from '@/lib/domain';

interface PlanningChargerConfigProps {
  chargerTypes: ChargerType[];
  selectedChargerTypeId: string;
  gridLimitKw: number;
  onChargerTypeChange: (chargerTypeId: string) => void;
  onGridLimitChange: (limit: number) => void;
}

export default function PlanningChargerConfig({
  chargerTypes,
  selectedChargerTypeId,
  gridLimitKw,
  onChargerTypeChange,
  onGridLimitChange,
}: PlanningChargerConfigProps) {
  const selectedCharger = chargerTypes.find((c) => c.id === selectedChargerTypeId);

  return (
    <section className="bg-gradient-to-br from-white to-blue-50/50 rounded-xl shadow-lg border-2 border-blue-100 p-6">
      <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-5">
        Charger Configuration
      </h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Charger Type
          </label>
          <select
            value={selectedChargerTypeId}
            onChange={(e) => onChargerTypeChange(e.target.value)}
            className="w-full px-4 py-2.5 border-2 border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-400 transition-all bg-white"
          >
            {chargerTypes.map((charger) => (
              <option key={charger.id} value={charger.id}>
                {charger.name} ({charger.powerKw} kW)
              </option>
            ))}
          </select>
          {selectedCharger && (
            <p className="mt-2 text-xs text-slate-600">
              Selected: <span className="font-semibold">{selectedCharger.name}</span> -{' '}
              <span className="font-semibold">{selectedCharger.powerKw} kW</span> per charger
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Grid Limit / Peak Power (kW)
          </label>
          <input
            type="number"
            min="0"
            step="10"
            value={gridLimitKw}
            onChange={(e) => {
              const value = parseFloat(e.target.value) || 0;
              onGridLimitChange(Math.max(0, value));
            }}
            className="w-full px-4 py-2.5 border-2 border-blue-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-400 transition-all bg-white"
            placeholder="200"
          />
          <p className="mt-2 text-xs text-slate-600">
            Maximum total power allowed from the grid. The calculator will check if peak power exceeds this limit.
          </p>
        </div>
      </div>
    </section>
  );
}

