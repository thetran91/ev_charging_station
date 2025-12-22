'use client';

interface PlanningEconomicsCapexOpexProps {
  // CAPEX inputs
  infrastructureCost: number;
  designAndPermitCost: number;
  // OPEX inputs
  maintenanceCostPerYear: number;
  otherFixedOpexPerYear: number;
  // Financial parameters
  projectLifetimeYears: number;
  discountRatePercent?: number;
  // Callbacks
  onInfrastructureCostChange: (value: number) => void;
  onDesignAndPermitCostChange: (value: number) => void;
  onMaintenanceCostPerYearChange: (value: number) => void;
  onOtherFixedOpexPerYearChange: (value: number) => void;
  onProjectLifetimeYearsChange: (value: number) => void;
  onDiscountRatePercentChange?: (value: number) => void;
}

export default function PlanningEconomicsCapexOpex({
  infrastructureCost,
  designAndPermitCost,
  maintenanceCostPerYear,
  otherFixedOpexPerYear,
  projectLifetimeYears,
  discountRatePercent,
  onInfrastructureCostChange,
  onDesignAndPermitCostChange,
  onMaintenanceCostPerYearChange,
  onOtherFixedOpexPerYearChange,
  onProjectLifetimeYearsChange,
  onDiscountRatePercentChange,
}: PlanningEconomicsCapexOpexProps) {
  return (
    <section className="bg-gradient-to-br from-white to-teal-50/50 rounded-xl shadow-lg border-2 border-teal-100 p-6">
      <h2 className="text-2xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent mb-5">
        Economics (CAPEX & OPEX)
      </h2>

      <div className="space-y-6">
        {/* CAPEX Section */}
        <div>
          <h3 className="text-lg font-semibold text-slate-800 mb-4 pb-2 border-b-2 border-teal-200">
            CAPEX (Capital Expenditure)
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Infrastructure Cost (VNĐ)
              </label>
              <input
                type="number"
                min="0"
                step="1000000"
                value={infrastructureCost}
                onChange={(e) => {
                  const value = parseFloat(e.target.value) || 0;
                  onInfrastructureCostChange(Math.max(0, value));
                }}
                className="w-full px-4 py-2.5 border-2 border-teal-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-400 transition-all bg-white"
                placeholder="0"
              />
              <p className="mt-1 text-xs text-slate-500">
                Civil works, cables, switchgear, etc.
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Design & Permit Cost (VNĐ)
              </label>
              <input
                type="number"
                min="0"
                step="1000000"
                value={designAndPermitCost}
                onChange={(e) => {
                  const value = parseFloat(e.target.value) || 0;
                  onDesignAndPermitCostChange(Math.max(0, value));
                }}
                className="w-full px-4 py-2.5 border-2 border-teal-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-400 transition-all bg-white"
                placeholder="0"
              />
            </div>

            <div className="bg-teal-50/50 border border-teal-200 rounded-lg p-3">
              <p className="text-xs text-teal-700">
                <strong>Note:</strong> Charger hardware costs are calculated automatically from the selected charger types and counts.
              </p>
            </div>
          </div>
        </div>

        {/* OPEX Section */}
        <div>
          <h3 className="text-lg font-semibold text-slate-800 mb-4 pb-2 border-b-2 border-teal-200">
            OPEX (Operating Expenditure) - Annual
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Maintenance Cost per Year (VNĐ)
              </label>
              <input
                type="number"
                min="0"
                step="1000000"
                value={maintenanceCostPerYear}
                onChange={(e) => {
                  const value = parseFloat(e.target.value) || 0;
                  onMaintenanceCostPerYearChange(Math.max(0, value));
                }}
                className="w-full px-4 py-2.5 border-2 border-teal-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-400 transition-all bg-white"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Other Fixed OPEX per Year (VNĐ) <span className="text-slate-400">(optional)</span>
              </label>
              <input
                type="number"
                min="0"
                step="1000000"
                value={otherFixedOpexPerYear}
                onChange={(e) => {
                  const value = parseFloat(e.target.value) || 0;
                  onOtherFixedOpexPerYearChange(Math.max(0, value));
                }}
                className="w-full px-4 py-2.5 border-2 border-teal-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-400 transition-all bg-white"
                placeholder="0"
              />
              <p className="mt-1 text-xs text-slate-500">
                Insurance, licenses, administrative costs, etc.
              </p>
            </div>

            <div className="bg-teal-50/50 border border-teal-200 rounded-lg p-3">
              <p className="text-xs text-teal-700">
                <strong>Note:</strong> Energy costs are calculated automatically from daily energy consumption and electricity price.
              </p>
            </div>
          </div>
        </div>

        {/* Financial Parameters */}
        <div>
          <h3 className="text-lg font-semibold text-slate-800 mb-4 pb-2 border-b-2 border-teal-200">
            Financial Parameters
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Project Lifetime (years)
              </label>
              <input
                type="number"
                min="1"
                max="50"
                step="1"
                value={projectLifetimeYears}
                onChange={(e) => {
                  const value = parseFloat(e.target.value) || 10;
                  onProjectLifetimeYearsChange(Math.max(1, Math.min(50, value)));
                }}
                className="w-full px-4 py-2.5 border-2 border-teal-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-400 transition-all bg-white"
              />
            </div>

            {onDiscountRatePercentChange && (
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Discount Rate (%) <span className="text-slate-400">(optional, for future NPV/IRR)</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max="20"
                  step="0.1"
                  value={discountRatePercent || ''}
                  onChange={(e) => {
                    const value = parseFloat(e.target.value);
                    if (!isNaN(value)) {
                      onDiscountRatePercentChange(Math.max(0, Math.min(20, value)));
                    }
                  }}
                  className="w-full px-4 py-2.5 border-2 border-teal-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-400 transition-all bg-white"
                  placeholder="e.g., 8.0"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

