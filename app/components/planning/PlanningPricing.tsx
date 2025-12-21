'use client';

interface PlanningPricingProps {
  electricityCostPerKwh: number;
  chargingPricePerKwh: number;
  onElectricityCostChange: (cost: number) => void;
  onChargingPriceChange: (price: number) => void;
}

export default function PlanningPricing({
  electricityCostPerKwh,
  chargingPricePerKwh,
  onElectricityCostChange,
  onChargingPriceChange,
}: PlanningPricingProps) {
  return (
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
              onElectricityCostChange(Math.max(0, value));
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
              onChargingPriceChange(Math.max(0, value));
            }}
            className="w-full px-4 py-2.5 border-2 border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-400 transition-all bg-white"
          />
        </div>
      </div>
    </section>
  );
}

