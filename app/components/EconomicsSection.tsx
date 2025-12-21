'use client';

import type { EconomicsResult } from '@/lib/domain';
import { formatNumber, formatCurrency } from '../utils/format';

interface EconomicsSectionProps {
  economics: EconomicsResult;
  totalEnergyKwh: number;
}

export default function EconomicsSection({
  economics,
  totalEnergyKwh,
}: EconomicsSectionProps) {
  const rows = [
    {
      label: 'Total Energy',
      daily: `${formatNumber(totalEnergyKwh, 1)} kWh`,
      monthly: `${formatNumber(totalEnergyKwh * 30, 1)} kWh`,
    },
    {
      label: 'Cost',
      daily: formatCurrency(economics.dailyCost),
      monthly: formatCurrency(economics.monthlyCost),
      isCost: true,
    },
    {
      label: 'Revenue',
      daily: formatCurrency(economics.dailyRevenue),
      monthly: formatCurrency(economics.monthlyRevenue),
      isRevenue: true,
    },
    {
      label: 'Profit',
      daily: formatCurrency(economics.dailyProfit),
      monthly: formatCurrency(economics.monthlyProfit),
      isProfit: true,
      isPositive: economics.dailyProfit >= 0,
    },
  ];

  return (
    <div className="bg-gradient-to-br from-white to-amber-50/30 rounded-xl shadow-lg border-2 border-amber-100 overflow-hidden">
      <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-4">
        <h3 className="text-lg font-bold text-white">Economics</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gradient-to-r from-amber-400 to-orange-400">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">
                Metric
              </th>
              <th className="px-6 py-3 text-right text-xs font-bold text-white uppercase tracking-wider">
                Daily
              </th>
              <th className="px-6 py-3 text-right text-xs font-bold text-white uppercase tracking-wider">
                Monthly (30 days)
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-amber-100">
            {rows.map((row, index) => (
              <tr
                key={row.label}
                className={index % 2 === 0 ? 'bg-white' : 'bg-amber-50/50'}
              >
                <td className="px-6 py-4 text-sm font-bold text-slate-800">
                  {row.label}
                </td>
                <td
                  className={`px-6 py-4 text-sm text-right font-semibold ${
                    row.isProfit
                      ? row.isPositive
                        ? 'text-emerald-700'
                        : 'text-rose-700'
                      : 'text-slate-700'
                  }`}
                >
                  {row.daily}
                </td>
                <td
                  className={`px-6 py-4 text-sm text-right font-semibold ${
                    row.isProfit
                      ? row.isPositive
                        ? 'text-emerald-700'
                        : 'text-rose-700'
                      : 'text-slate-700'
                  }`}
                >
                  {row.monthly}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

