'use client';

import type { EconomicsResults } from '@/lib/economics';
import { formatNumber } from '../../utils/format';

interface EconomicsResultsCardProps {
  economics: EconomicsResults;
}

export default function EconomicsResultsCard({ economics }: EconomicsResultsCardProps) {
  const { capex, opex, financial } = economics;

  return (
    <section className="bg-gradient-to-br from-white to-emerald-50/50 rounded-xl shadow-lg border-2 border-emerald-100 p-6">
      <h2 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-5">
        Economics Summary (CAPEX & OPEX)
      </h2>

      <div className="space-y-6">
        {/* CAPEX Results */}
        <div>
          <h3 className="text-lg font-semibold text-slate-800 mb-4 pb-2 border-b-2 border-emerald-200">
            CAPEX
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white rounded-lg p-4 border-2 border-emerald-200">
              <div className="text-sm font-semibold text-slate-600 mb-1">Total CAPEX</div>
              <div className="text-2xl font-bold text-emerald-700">
                {formatNumber(capex.totalCapex, 0)} VNĐ
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 border-2 border-emerald-200">
              <div className="text-sm font-semibold text-slate-600 mb-1">Charger Hardware CAPEX</div>
              <div className="text-xl font-bold text-emerald-700">
                {formatNumber(capex.totalChargerHardwareCapex, 0)} VNĐ
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 border-2 border-emerald-200">
              <div className="text-sm font-semibold text-slate-600 mb-1">CAPEX per Charger</div>
              <div className="text-xl font-bold text-emerald-700">
                {formatNumber(capex.capexPerCharger, 0)} VNĐ
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 border-2 border-emerald-200">
              <div className="text-sm font-semibold text-slate-600 mb-1">CAPEX per kW</div>
              <div className="text-xl font-bold text-emerald-700">
                {formatNumber(capex.capexPerKw, 0)} VNĐ/kW
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 border-2 border-emerald-200 sm:col-span-2">
              <div className="text-sm font-semibold text-slate-600 mb-1">Total Installed Power</div>
              <div className="text-xl font-bold text-emerald-700">
                {formatNumber(capex.totalInstalledPowerKw, 1)} kW ({capex.totalNumberOfChargers} chargers)
              </div>
            </div>
          </div>
        </div>

        {/* OPEX Results */}
        <div>
          <h3 className="text-lg font-semibold text-slate-800 mb-4 pb-2 border-b-2 border-emerald-200">
            Daily OPEX
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white rounded-lg p-4 border-2 border-emerald-200">
              <div className="text-sm font-semibold text-slate-600 mb-1">Energy Cost</div>
              <div className="text-xl font-bold text-emerald-700">
                {formatNumber(opex.energyCostPerDay, 0)} VNĐ/day
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 border-2 border-emerald-200">
              <div className="text-sm font-semibold text-slate-600 mb-1">Maintenance & Other OPEX</div>
              <div className="text-xl font-bold text-emerald-700">
                {formatNumber(opex.maintenanceCostPerDay + opex.otherFixedOpexPerDay, 0)} VNĐ/day
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 border-2 border-emerald-200 sm:col-span-2">
              <div className="text-sm font-semibold text-slate-600 mb-1">Total OPEX per Day</div>
              <div className="text-2xl font-bold text-emerald-700">
                {formatNumber(opex.totalOpexPerDay, 0)} VNĐ/day
              </div>
            </div>
          </div>
        </div>

        {/* Financial Results */}
        <div>
          <h3 className="text-lg font-semibold text-slate-800 mb-4 pb-2 border-b-2 border-emerald-200">
            Financial Results
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white rounded-lg p-4 border-2 border-emerald-200">
              <div className="text-sm font-semibold text-slate-600 mb-1">Revenue per Day</div>
              <div className="text-2xl font-bold text-emerald-700">
                {formatNumber(financial.revenuePerDay, 0)} VNĐ/day
              </div>
            </div>
            <div className={`bg-white rounded-lg p-4 border-2 ${
              financial.profitPerDay >= 0 ? 'border-emerald-200' : 'border-red-200'
            }`}>
              <div className="text-sm font-semibold text-slate-600 mb-1">Profit per Day</div>
              <div className={`text-2xl font-bold ${
                financial.profitPerDay >= 0 ? 'text-emerald-700' : 'text-red-600'
              }`}>
                {formatNumber(financial.profitPerDay, 0)} VNĐ/day
              </div>
            </div>
            <div className="bg-white rounded-lg p-4 border-2 border-emerald-200 sm:col-span-2">
              <div className="text-sm font-semibold text-slate-600 mb-1">Simple Payback Period</div>
              <div className="text-2xl font-bold text-emerald-700">
                {financial.simplePaybackYears !== null
                  ? `${formatNumber(financial.simplePaybackYears, 1)} years`
                  : 'N/A (negative profit)'}
              </div>
              {financial.simplePaybackYears !== null && financial.simplePaybackYears > 0 && (
                <p className="text-xs text-slate-500 mt-1">
                  {formatNumber(financial.simplePaybackYears * 12, 1)} months
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

