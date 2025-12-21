'use client';

import type { ModelResult } from '@/lib/domain';
import { formatNumber } from '../utils/format';

interface ResultsTableProps {
  results: ModelResult[];
}

export default function ResultsTable({ results }: ResultsTableProps) {
  // Filter out models with zero vehicles for cleaner display
  const activeResults = results.filter((r) => r.count > 0);

  if (activeResults.length === 0) {
    return (
      <div className="bg-gradient-to-br from-white to-indigo-50/50 rounded-xl shadow-lg border-2 border-indigo-100 p-8 text-center">
        <p className="text-slate-600 font-medium">No vehicles configured. Add vehicles to see detailed calculations.</p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-white to-indigo-50/30 rounded-xl shadow-lg border-2 border-indigo-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gradient-to-r from-indigo-500 to-purple-500">
            <tr>
              <th className="px-4 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">
                Model
              </th>
              <th className="px-4 py-4 text-right text-xs font-bold text-white uppercase tracking-wider">
                Vehicles
              </th>
              <th className="px-4 py-4 text-right text-xs font-bold text-white uppercase tracking-wider">
                Battery (kWh)
              </th>
              <th className="px-4 py-4 text-right text-xs font-bold text-white uppercase tracking-wider">
                % to Charge
              </th>
              <th className="px-4 py-4 text-right text-xs font-bold text-white uppercase tracking-wider">
                Energy/Vehicle (kWh)
              </th>
              <th className="px-4 py-4 text-right text-xs font-bold text-white uppercase tracking-wider">
                Total Energy (kWh)
              </th>
              <th className="px-4 py-4 text-right text-xs font-bold text-white uppercase tracking-wider">
                Time/Vehicle (h)
              </th>
              <th className="px-4 py-4 text-right text-xs font-bold text-white uppercase tracking-wider">
                Total Hours (h)
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-indigo-100">
            {activeResults.map((result, index) => (
              <tr
                key={result.modelSpecId}
                className={index % 2 === 0 ? 'bg-white' : 'bg-indigo-50/50'}
              >
                <td className="px-4 py-3 text-sm font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  {result.modelName}
                </td>
                <td className="px-4 py-3 text-sm text-slate-700 text-right font-medium">
                  {formatNumber(result.count)}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600 text-right">
                  {formatNumber(result.capacityKwh)}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600 text-right">
                  {formatNumber(result.socPercent, 1)}%
                </td>
                <td className="px-4 py-3 text-sm text-slate-600 text-right">
                  {formatNumber(result.energyPerVehicleKwh, 2)}
                </td>
                <td className="px-4 py-3 text-sm font-bold text-indigo-700 text-right">
                  {formatNumber(result.totalEnergyKwh, 2)}
                </td>
                <td className="px-4 py-3 text-sm text-slate-600 text-right">
                  {formatNumber(result.timePerVehicleHours, 2)}
                </td>
                <td className="px-4 py-3 text-sm font-bold text-indigo-700 text-right">
                  {formatNumber(result.totalChargerHours, 2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

