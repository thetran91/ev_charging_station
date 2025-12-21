'use client';

import type { SummaryResult } from '@/lib/domain';
import { formatNumber } from '../utils/format';

const P_LIMIT_KW = 200; // Grid power limit

interface SummaryCardsProps {
  summary: SummaryResult;
}

export default function SummaryCards({ summary }: SummaryCardsProps) {
  const cards = [
    {
      title: 'Total Vehicles',
      value: formatNumber(summary.totalVehicles),
      unit: 'vehicles',
      icon: '🚗',
      gradient: 'from-blue-500 to-cyan-500',
      bgGradient: 'from-blue-50 to-cyan-50',
      borderColor: 'border-blue-300',
      textColor: 'text-blue-700',
      iconBg: 'bg-blue-100',
    },
    {
      title: 'Total Energy',
      value: formatNumber(summary.totalEnergyKwh, 1),
      unit: 'kWh/day',
      icon: '⚡',
      gradient: 'from-emerald-500 to-teal-500',
      bgGradient: 'from-emerald-50 to-teal-50',
      borderColor: 'border-emerald-300',
      textColor: 'text-emerald-700',
      iconBg: 'bg-emerald-100',
    },
    {
      title: 'Required Chargers',
      value: formatNumber(summary.requiredChargers),
      unit: 'chargers',
      icon: '🔌',
      gradient: 'from-purple-500 to-pink-500',
      bgGradient: 'from-purple-50 to-pink-50',
      borderColor: 'border-purple-300',
      textColor: 'text-purple-700',
      iconBg: 'bg-purple-100',
    },
    {
      title: 'Peak Power',
      value: `${formatNumber(summary.peakPowerKw, 1)} / ${P_LIMIT_KW} kW`,
      unit: summary.isWithinLimit ? '✓ Within limit' : '⚠ Exceeds limit',
      icon: summary.isWithinLimit ? '✅' : '⚠️',
      gradient: summary.isWithinLimit
        ? 'from-green-500 to-emerald-500'
        : 'from-rose-500 to-red-500',
      bgGradient: summary.isWithinLimit
        ? 'from-green-50 to-emerald-50'
        : 'from-rose-50 to-red-50',
      borderColor: summary.isWithinLimit
        ? 'border-green-300'
        : 'border-rose-300',
      textColor: summary.isWithinLimit
        ? 'text-green-700'
        : 'text-rose-700',
      iconBg: summary.isWithinLimit
        ? 'bg-green-100'
        : 'bg-rose-100',
    },
  ];

  return (
    <div className="space-y-3">
      {cards.map((card, index) => (
        <div
          key={index}
          className={`bg-gradient-to-r ${card.bgGradient} rounded-xl border-2 ${card.borderColor} p-5 shadow-lg hover:shadow-xl transition-all duration-200`}
        >
          <div className="flex items-center justify-between">
            {/* Left side - Icon and Title */}
            <div className="flex items-center gap-4 flex-1">
              <div className={`${card.iconBg} rounded-xl p-3 shadow-md`}>
                <span className="text-3xl">{card.icon}</span>
              </div>
              <div className="flex-1">
                <div className={`text-sm font-semibold ${card.textColor} opacity-80 mb-1`}>
                  {card.title}
                </div>
                <div className={`text-2xl lg:text-3xl font-bold ${card.textColor}`}>
                  {card.value}
                </div>
              </div>
            </div>
            
            {/* Right side - Unit/Badge */}
            <div className="flex items-center">
              <div className={`px-4 py-2 rounded-lg bg-gradient-to-r ${card.gradient} text-white text-sm font-bold shadow-md`}>
                {card.unit}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

