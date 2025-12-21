import type {
  VehicleModelSpec,
  ChargerType,
  StationScenarioConfiguration,
  CalculatorInputs,
  ModelResult,
  SummaryResult,
  EconomicsResult,
  CalculationResults,
} from './domain';

/**
 * Core calculation function for EV charging station requirements
 * Refactored to work with database-backed models
 */
export function calculateResults(
  inputs: CalculatorInputs,
  modelSpecs: VehicleModelSpec[],
  chargerTypes: ChargerType[],
  gridLimitKw: number = 200,
  selectedChargerTypeId?: string
): CalculationResults {
  // Create a map for quick lookup
  const modelSpecMap = new Map(modelSpecs.map((m) => [m.id, m]));
  
  // Find the selected charger type, or default to first one or 7kW
  let primaryCharger: ChargerType | undefined;
  if (selectedChargerTypeId) {
    primaryCharger = chargerTypes.find((c) => c.id === selectedChargerTypeId);
  }
  if (!primaryCharger) {
    primaryCharger = chargerTypes.find((c) => c.powerKw === 7) || chargerTypes[0];
  }
  const P_CHARGER_KW = primaryCharger?.powerKw || 7;

  // Calculate per-model results
  const perModel: ModelResult[] = Object.entries(inputs.fleet)
    .map(([modelSpecId, modelInput]) => {
      const modelSpec = modelSpecMap.get(modelSpecId);
      if (!modelSpec) {
        return null;
      }

      const count = Math.max(0, modelInput.count || 0);
      const capacityKwh = modelSpec.batteryCapacityKWh;

      // Determine SOC percentage for this model
      const socPercent =
        inputs.socMode === 'common'
          ? inputs.commonSocPercent
          : modelInput.socPercent ?? 0;

      // Clamp SOC to valid range [0, 100]
      const socFraction = Math.max(0, Math.min(100, socPercent)) / 100;

      // Energy needed per vehicle (kWh)
      const energyPerVehicleKwh = socFraction * capacityKwh;

      // Total energy for this model (kWh)
      const totalEnergyKwh = count * energyPerVehicleKwh;

      // Time to charge one vehicle (hours)
      const timePerVehicleHours = energyPerVehicleKwh / P_CHARGER_KW;

      // Total charger-hours needed for this model
      const totalChargerHours = count * timePerVehicleHours;

      return {
        modelSpecId,
        modelName: `${modelSpec.brand} ${modelSpec.modelName}`,
        count,
        capacityKwh,
        socPercent,
        energyPerVehicleKwh,
        totalEnergyKwh,
        timePerVehicleHours,
        totalChargerHours,
      };
    })
    .filter((r): r is ModelResult => r !== null);

  // Calculate summary
  const totalVehicles = perModel.reduce((sum, m) => sum + m.count, 0);
  const totalEnergyKwh = perModel.reduce((sum, m) => sum + m.totalEnergyKwh, 0);
  const totalChargerHours = perModel.reduce((sum, m) => sum + m.totalChargerHours, 0);

  // Charging window validation
  const chargingWindowHours = Math.max(0.1, inputs.chargingWindowHours || 8);

  // Number of chargers required (rounded up)
  const requiredChargers = Math.ceil(totalChargerHours / chargingWindowHours);

  // Peak power if all chargers are active
  const peakPowerKw = requiredChargers * P_CHARGER_KW;
  const isWithinLimit = peakPowerKw <= gridLimitKw;

  const summary: SummaryResult = {
    totalVehicles,
    totalEnergyKwh,
    requiredChargers,
    peakPowerKw,
    isWithinLimit,
  };

  // Calculate economics
  const electricityCostPerKwh = Math.max(0, inputs.electricityCostPerKwh || 0);
  const chargingPricePerKwh = Math.max(0, inputs.chargingPricePerKwh || 0);

  const dailyCost = totalEnergyKwh * electricityCostPerKwh;
  const dailyRevenue = totalEnergyKwh * chargingPricePerKwh;
  const dailyProfit = dailyRevenue - dailyCost;

  const economics: EconomicsResult = {
    dailyCost,
    dailyRevenue,
    dailyProfit,
    monthlyCost: dailyCost * 30,
    monthlyRevenue: dailyRevenue * 30,
    monthlyProfit: dailyProfit * 30,
  };

  return {
    perModel,
    summary,
    economics,
  };
}

/**
 * Calculate results from a StationScenario
 */
export function calculateResultsFromScenario(
  scenarioConfig: StationScenarioConfiguration,
  modelSpecs: VehicleModelSpec[],
  chargerTypes: ChargerType[],
  gridLimitKw: number = 200
): CalculationResults {
  // Convert scenario config to calculator inputs
  const fleet: Record<string, { count: number; socPercent?: number }> = {};
  
  scenarioConfig.vehicleMix.forEach((mix) => {
    fleet[mix.modelSpecId] = {
      count: mix.count,
      socPercent: scenarioConfig.avgTargetSOCPercent,
    };
  });

  const inputs: CalculatorInputs = {
    fleet,
    socMode: 'common',
    commonSocPercent: scenarioConfig.avgTargetSOCPercent,
    chargingWindowHours: scenarioConfig.stationOperatingHoursPerDay,
    electricityCostPerKwh: scenarioConfig.electricityPricePerKWh,
    chargingPricePerKwh: scenarioConfig.chargingPricePerKWh,
  };

  return calculateResults(inputs, modelSpecs, chargerTypes, gridLimitKw, selectedChargerTypeId);
}

