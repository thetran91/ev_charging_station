import {
  CarModel,
  BATTERY_CAPACITY_KWH,
  P_CHARGER_KW,
  P_LIMIT_KW,
  CalculatorInputs,
  ModelResult,
  SummaryResult,
  EconomicsResult,
  CalculationResults,
} from '../types';

/**
 * Core calculation function for EV charging station requirements
 * This is a pure function that takes inputs and returns computed results
 */
export function calculateResults(inputs: CalculatorInputs): CalculationResults {
  const allModels: CarModel[] = ['VF3', 'VF5', 'VF6', 'VF7', 'VF8', 'VF9'];
  
  // Calculate per-model results
  const perModel: ModelResult[] = allModels.map((model) => {
    const modelInput = inputs.fleet[model];
    const count = Math.max(0, modelInput.count || 0);
    const capacityKwh = BATTERY_CAPACITY_KWH[model];
    
    // Determine SOC percentage for this model
    const socPercent = inputs.socMode === 'common' 
      ? inputs.commonSocPercent 
      : (modelInput.socPercent ?? 0);
    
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
      model,
      count,
      capacityKwh,
      socPercent,
      energyPerVehicleKwh,
      totalEnergyKwh,
      timePerVehicleHours,
      totalChargerHours,
    };
  });
  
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
  const isWithinLimit = peakPowerKw <= P_LIMIT_KW;
  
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

