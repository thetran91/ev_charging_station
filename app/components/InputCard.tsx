'use client';

import { CarModel, BATTERY_CAPACITY_KWH } from '../types';

interface InputCardProps {
  model: CarModel;
  count: number;
  socPercent?: number;
  showSocInput: boolean;
  onCountChange: (model: CarModel, count: number) => void;
  onSocChange?: (model: CarModel, soc: number) => void;
}

export default function InputCard({
  model,
  count,
  socPercent,
  showSocInput,
  onCountChange,
  onSocChange,
}: InputCardProps) {
  const capacity = BATTERY_CAPACITY_KWH[model];

  return (
    <div className="bg-gradient-to-br from-white to-indigo-50/30 rounded-xl shadow-md border border-indigo-100 p-5 hover:shadow-lg hover:border-indigo-200 transition-all duration-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">{model}</h3>
        <span className="text-xs font-semibold bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-3 py-1 rounded-full shadow-sm">
          {capacity} kWh
        </span>
      </div>
      
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Number of vehicles
          </label>
          <input
            type="number"
            min="0"
            value={count || ''}
            onChange={(e) => {
              const value = parseInt(e.target.value) || 0;
              onCountChange(model, Math.max(0, value));
            }}
            className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-400 transition-all bg-white"
            placeholder="0"
          />
        </div>
        
        {showSocInput && (
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              % Energy to charge
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={socPercent || ''}
              onChange={(e) => {
                if (onSocChange) {
                  const value = parseFloat(e.target.value) || 0;
                  onSocChange(model, Math.max(0, Math.min(100, value)));
                }
              }}
              className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-400 transition-all bg-white"
              placeholder="0"
            />
          </div>
        )}
      </div>
    </div>
  );
}

