'use client';

import { useState, useMemo, useEffect } from 'react';
import type {
  VehicleModelSpec,
  ChargerType,
  CalculatorInputs,
  CalculationResults,
} from '@/lib/domain';
import { calculateResults } from '@/lib/calculations';
import { calculateHoursBetween } from '@/app/utils/time';
import SummaryCards from '../components/SummaryCards';
import ResultsTable from '../components/ResultsTable';
import EconomicsSection from '../components/EconomicsSection';
import PlanningFleetConfig from '../components/planning/PlanningFleetConfig';
import PlanningChargingWindow from '../components/planning/PlanningChargingWindow';
import PlanningPricing from '../components/planning/PlanningPricing';
import PlanningChargerConfig from '../components/planning/PlanningChargerConfig';
import SaveScenarioDialog from '../components/planning/SaveScenarioDialog';
import { useRouter } from 'next/navigation';

export default function PlanningPage() {
  const router = useRouter();
  const [modelSpecs, setModelSpecs] = useState<VehicleModelSpec[]>([]);
  const [chargerTypes, setChargerTypes] = useState<ChargerType[]>([]);
  const [fleet, setFleet] = useState<Record<string, { count: number; socPercent?: number }>>({});
  const [socMode, setSocMode] = useState<'common' | 'per-model'>('common');
  const [commonSocPercent, setCommonSocPercent] = useState(40);
  const [startTime, setStartTime] = useState('07:00');
  const [endTime, setEndTime] = useState('17:00');
  const [electricityCostPerKwh, setElectricityCostPerKwh] = useState(2500);
  const [chargingPricePerKwh, setChargingPricePerKwh] = useState(4000);
  const [selectedChargerTypeId, setSelectedChargerTypeId] = useState<string>('');
  const [gridLimitKw, setGridLimitKw] = useState(200);
  const [showSaveDialog, setShowSaveDialog] = useState(false);

  // Load data from API
  useEffect(() => {
    async function loadData() {
      try {
        const [modelsRes, chargersRes] = await Promise.all([
          fetch('/api/vehicle-models'),
          fetch('/api/charger-types'),
        ]);
        const models = await modelsRes.json();
        const chargers = await chargersRes.json();
        setModelSpecs(models);
        setChargerTypes(chargers);
        
        // Set default charger type (prefer 7kW AC, otherwise first available)
        if (chargers.length > 0 && !selectedChargerTypeId) {
          const defaultCharger = chargers.find((c: ChargerType) => c.powerKw === 7) || chargers[0];
          setSelectedChargerTypeId(defaultCharger.id);
        }
        
        // Initialize fleet state with all models
        const initialFleet: Record<string, { count: number; socPercent?: number }> = {};
        models.forEach((model: VehicleModelSpec) => {
          initialFleet[model.id] = { count: 0, socPercent: commonSocPercent };
        });
        setFleet(initialFleet);
      } catch (error) {
        console.error('Error loading data:', error);
      }
    }
    loadData();
  }, [commonSocPercent]);

  // Calculate charging window hours from time range
  const chargingWindowHours = useMemo(() => {
    try {
      return calculateHoursBetween(startTime, endTime);
    } catch {
      return 8; // Default fallback
    }
  }, [startTime, endTime]);

  // Handle fleet count changes
  const handleCountChange = (modelSpecId: string, count: number) => {
    setFleet((prev) => ({
      ...prev,
      [modelSpecId]: { ...prev[modelSpecId], count },
    }));
  };

  // Handle SOC changes (per-model mode)
  const handleSocChange = (modelSpecId: string, soc: number) => {
    setFleet((prev) => ({
      ...prev,
      [modelSpecId]: { ...prev[modelSpecId], socPercent: soc },
    }));
  };

  // Prepare inputs for calculation
  const inputs: CalculatorInputs = useMemo(
    () => ({
      fleet,
      socMode,
      commonSocPercent,
      chargingWindowHours,
      electricityCostPerKwh,
      chargingPricePerKwh,
    }),
    [fleet, socMode, commonSocPercent, chargingWindowHours, electricityCostPerKwh, chargingPricePerKwh]
  );

  // Calculate results
  const results: CalculationResults | null = useMemo(() => {
    if (modelSpecs.length === 0 || chargerTypes.length === 0 || !selectedChargerTypeId) {
      return null;
    }
    return calculateResults(inputs, modelSpecs, chargerTypes, gridLimitKw, selectedChargerTypeId);
  }, [inputs, modelSpecs, chargerTypes, gridLimitKw, selectedChargerTypeId]);

  // Handle save scenario
  const handleSaveScenario = async (dialogData: {
    name: string;
    description?: string;
    chargerConfigs: Array<{ chargerTypeId: string; count: number }>;
  }) => {
    // Build vehicle mix from current fleet
    const vehicleMix = Object.entries(fleet)
      .filter(([_, config]) => config.count > 0)
      .map(([modelSpecId, config]) => ({
        modelSpecId,
        count: config.count,
        dailyChargeProbability: 1.0, // Default to 100% for saved scenarios
      }));

    if (vehicleMix.length === 0) {
      throw new Error('Please add at least one vehicle to the fleet');
    }

    const configuration = {
      vehicleMix,
      avgTargetSOCPercent: socMode === 'common' ? commonSocPercent : 0, // If per-model, use average or 0
      stationOperatingHoursPerDay: chargingWindowHours,
      electricityPricePerKWh: electricityCostPerKwh,
      chargingPricePerKWh: chargingPricePerKwh,
    };

    const response = await fetch('/api/scenarios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: dialogData.name,
        description: dialogData.description,
        configuration,
        chargerConfigs: dialogData.chargerConfigs,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to save scenario');
    }

    // Optionally redirect to scenarios page
    router.push('/planning/scenarios');
  };

  if (!results) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20 flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl font-bold text-slate-700 mb-2">Loading...</div>
          <div className="text-slate-500">Fetching vehicle models and charger types</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20">
      {/* Header */}
      <header className="relative bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 shadow-2xl overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <h1 className="text-5xl lg:text-6xl font-extrabold text-white mb-6 leading-tight">
            <span className="block mb-2 bg-gradient-to-r from-white via-indigo-100 to-white bg-clip-text text-transparent drop-shadow-2xl">
              EV Charging Station Planner
            </span>
          </h1>
          
          <p className="text-xl text-indigo-50 mb-8 max-w-3xl leading-relaxed font-medium drop-shadow-md">
            Calculate charging station requirements, energy needs, and economics for your EV fleet.
            Design your charging infrastructure with precision and confidence.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setShowSaveDialog(true)}
              className="px-6 py-3 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-lg backdrop-blur-sm border border-white/30 transition-all shadow-lg"
            >
              💾 Save as Scenario
            </button>
            <button
              onClick={() => router.push('/planning/scenarios')}
              className="px-6 py-3 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-lg backdrop-blur-sm border border-white/30 transition-all shadow-lg"
            >
              📊 View Scenarios
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Input Panel */}
          <div className="lg:col-span-2 space-y-6">
            <PlanningFleetConfig
              modelSpecs={modelSpecs}
              fleet={fleet}
              socMode={socMode}
              commonSocPercent={commonSocPercent}
              onFleetChange={handleCountChange}
              onSocChange={handleSocChange}
              onSocModeChange={setSocMode}
              onCommonSocChange={setCommonSocPercent}
            />

            <PlanningChargingWindow
              startTime={startTime}
              endTime={endTime}
              chargingWindowHours={chargingWindowHours}
              onStartTimeChange={setStartTime}
              onEndTimeChange={setEndTime}
            />

            <PlanningChargerConfig
              chargerTypes={chargerTypes}
              selectedChargerTypeId={selectedChargerTypeId}
              gridLimitKw={gridLimitKw}
              onChargerTypeChange={setSelectedChargerTypeId}
              onGridLimitChange={setGridLimitKw}
            />

            <PlanningPricing
              electricityCostPerKwh={electricityCostPerKwh}
              chargingPricePerKwh={chargingPricePerKwh}
              onElectricityCostChange={setElectricityCostPerKwh}
              onChargingPriceChange={setChargingPricePerKwh}
            />
          </div>

          {/* Results Panel */}
          <div className="lg:col-span-1 space-y-6">
            <section>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-5">
                Summary
              </h2>
              <SummaryCards summary={results.summary} />
            </section>

            <section>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-5">
                Detailed Results by Model
              </h2>
              <ResultsTable results={results.perModel} />
            </section>

            <section>
              <EconomicsSection
                economics={results.economics}
                totalEnergyKwh={results.summary.totalEnergyKwh}
              />
            </section>
          </div>
        </div>
      </main>

      <SaveScenarioDialog
        isOpen={showSaveDialog}
        onClose={() => setShowSaveDialog(false)}
        onSave={handleSaveScenario}
        chargerTypes={chargerTypes}
        selectedChargerTypeId={selectedChargerTypeId}
        requiredChargers={results?.summary.requiredChargers}
      />
    </div>
  );
}

