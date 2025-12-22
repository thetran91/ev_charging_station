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
import PlanningEconomicsCapexOpex from '../components/planning/PlanningEconomicsCapexOpex';
import EconomicsResultsCard from '../components/planning/EconomicsResultsCard';
import SaveScenarioDialog from '../components/planning/SaveScenarioDialog';
import { calculateEconomics } from '@/lib/economics';
import { useRouter } from 'next/navigation';

export default function PlanningPage() {
  const router = useRouter();
  const [modelSpecs, setModelSpecs] = useState<VehicleModelSpec[]>([]);
  const [chargerTypes, setChargerTypes] = useState<ChargerType[]>([]);
  const [fleet, setFleet] = useState<Record<string, { count: number; socPercent?: number }>>({});
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const [socMode, setSocMode] = useState<'common' | 'per-model'>('common');
  const [commonSocPercent, setCommonSocPercent] = useState(40);
  const [startTime, setStartTime] = useState('07:00');
  const [endTime, setEndTime] = useState('17:00');
  const [electricityCostPerKwh, setElectricityCostPerKwh] = useState(2500);
  const [chargingPricePerKwh, setChargingPricePerKwh] = useState(4000);
  const [selectedChargerTypeId, setSelectedChargerTypeId] = useState<string>('');
  const [gridLimitKw, setGridLimitKw] = useState(200);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  
  // CAPEX/OPEX state
  const [infrastructureCost, setInfrastructureCost] = useState(0);
  const [designAndPermitCost, setDesignAndPermitCost] = useState(0);
  const [maintenanceCostPerYear, setMaintenanceCostPerYear] = useState(0);
  const [otherFixedOpexPerYear, setOtherFixedOpexPerYear] = useState(0);
  const [projectLifetimeYears, setProjectLifetimeYears] = useState(10);

  // Load data from API (only on mount)
  useEffect(() => {
    async function loadData() {
      try {
        const [modelsRes, chargersRes] = await Promise.all([
          fetch('/api/vehicle-models'),
          fetch('/api/charger-types'),
        ]);
        
        if (!modelsRes.ok) {
          const errorData = await modelsRes.json();
          console.error('Error fetching vehicle models:', errorData);
          throw new Error(errorData.error || 'Failed to fetch vehicle models');
        }
        
        if (!chargersRes.ok) {
          const errorData = await chargersRes.json();
          console.error('Error fetching charger types:', errorData);
          throw new Error(errorData.error || 'Failed to fetch charger types');
        }
        
        const models = await modelsRes.json();
        const chargers = await chargersRes.json();
        
        // Ensure we got arrays
        if (!Array.isArray(models)) {
          console.error('Invalid vehicle models response:', models);
          throw new Error('Invalid vehicle models response format');
        }
        
        if (!Array.isArray(chargers)) {
          console.error('Invalid charger types response:', chargers);
          throw new Error('Invalid charger types response format');
        }
        
        console.log('Loaded vehicle models:', models.length);
        console.log('Loaded charger types:', chargers.length);
        
        setModelSpecs(models);
        setChargerTypes(chargers);
        
        // Set default charger type (prefer 7kW AC, otherwise first available)
        if (chargers.length > 0) {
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
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        setLoadingError(errorMessage);
        // Set empty arrays to prevent infinite loading
        setModelSpecs([]);
        setChargerTypes([]);
      }
    }
    loadData();
  }, []); // Only run on mount

  // Update fleet SOC when commonSocPercent changes (but don't reload data)
  useEffect(() => {
    if (modelSpecs.length > 0 && socMode === 'common') {
      setFleet((prev) => {
        const updated: Record<string, { count: number; socPercent?: number }> = {};
        Object.keys(prev).forEach((modelId) => {
          updated[modelId] = { ...prev[modelId], socPercent: commonSocPercent };
        });
        return updated;
      });
    }
  }, [commonSocPercent, socMode, modelSpecs.length]);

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

  // Calculate CAPEX/OPEX economics
  const economicsResults = useMemo(() => {
    if (!results || chargerTypes.length === 0 || !selectedChargerTypeId) {
      return null;
    }

    const selectedCharger = chargerTypes.find((c) => c.id === selectedChargerTypeId);
    if (!selectedCharger) return null;

    // Build charger configs for economics calculation
    const chargerConfigs = [{
      chargerType: selectedCharger,
      count: results.summary.requiredChargers,
    }];

    return calculateEconomics({
      infrastructureCost,
      designAndPermitCost,
      chargerConfigs,
      energyCostPerDay: results.economics.dailyCost,
      maintenanceCostPerYear,
      otherFixedOpexPerYear,
      revenuePerDay: results.economics.dailyRevenue,
    });
  }, [
    results,
    chargerTypes,
    selectedChargerTypeId,
    infrastructureCost,
    designAndPermitCost,
    maintenanceCostPerYear,
    otherFixedOpexPerYear,
  ]);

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
        infrastructureCost,
        designAndPermitCost,
        maintenanceCostPerYear,
        otherFixedOpexPerYear,
        projectLifetimeYears,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to save scenario');
    }

    // Optionally redirect to scenarios page
    router.push('/planning/scenarios');
  };

  // Show loading only if we don't have the basic data yet
  if (modelSpecs.length === 0 || chargerTypes.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20 flex items-center justify-center">
        <div className="text-center max-w-md">
          {loadingError ? (
            <>
              <div className="text-2xl font-bold text-red-600 mb-2">Error Loading Data</div>
              <div className="text-red-500 mb-4">{loadingError}</div>
              <button
                onClick={() => {
                  setLoadingError(null);
                  window.location.reload();
                }}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Retry
              </button>
            </>
          ) : (
            <>
              <div className="text-2xl font-bold text-slate-700 mb-2">Loading...</div>
              <div className="text-slate-500">Fetching vehicle models and charger types</div>
            </>
          )}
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

            <PlanningEconomicsCapexOpex
              infrastructureCost={infrastructureCost}
              designAndPermitCost={designAndPermitCost}
              maintenanceCostPerYear={maintenanceCostPerYear}
              otherFixedOpexPerYear={otherFixedOpexPerYear}
              projectLifetimeYears={projectLifetimeYears}
              onInfrastructureCostChange={setInfrastructureCost}
              onDesignAndPermitCostChange={setDesignAndPermitCost}
              onMaintenanceCostPerYearChange={setMaintenanceCostPerYear}
              onOtherFixedOpexPerYearChange={setOtherFixedOpexPerYear}
              onProjectLifetimeYearsChange={setProjectLifetimeYears}
            />
          </div>

          {/* Results Panel */}
          <div className="lg:col-span-1 space-y-6">
            {results ? (
              <>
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

                {economicsResults && (
                  <section>
                    <EconomicsResultsCard economics={economicsResults} />
                  </section>
                )}
              </>
            ) : (
              <div className="bg-white rounded-xl shadow-lg border-2 border-indigo-100 p-8 text-center">
                <p className="text-slate-600">Select a charger type to see calculation results</p>
              </div>
            )}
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

