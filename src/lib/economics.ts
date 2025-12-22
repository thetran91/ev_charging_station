/**
 * Economics calculation module for EV charging station CAPEX/OPEX analysis
 */

import type { ChargerType, StationScenarioChargerConfig } from './domain';

export interface CapexInputs {
  infrastructureCost: number;
  designAndPermitCost: number;
  chargerConfigs: Array<{
    chargerType: ChargerType;
    count: number;
  }>;
}

export interface OpexInputs {
  energyCostPerDay: number; // Already calculated from totalEnergyKwh * electricityPricePerKWh
  maintenanceCostPerYear: number;
  otherFixedOpexPerYear: number;
}

export interface CapexResult {
  totalChargerHardwareCapex: number;
  totalCapex: number;
  totalInstalledPowerKw: number;
  totalNumberOfChargers: number;
  capexPerKw: number;
  capexPerCharger: number;
}

export interface OpexResult {
  energyCostPerDay: number;
  maintenanceCostPerDay: number;
  otherFixedOpexPerDay: number;
  totalOpexPerDay: number;
}

export interface FinancialResult {
  revenuePerDay: number;
  profitPerDay: number;
  simplePaybackYears: number | null; // null if profitPerDay <= 0
}

/**
 * Calculate CAPEX metrics
 */
export function calculateCapex(inputs: CapexInputs): CapexResult {
  // Calculate charger hardware costs
  const totalChargerHardwareCapex = inputs.chargerConfigs.reduce((sum, config) => {
    const hardwareCost = config.chargerType.hardwareCostPerUnit || 0;
    return sum + hardwareCost * config.count;
  }, 0);

  // Calculate total installed power
  const totalInstalledPowerKw = inputs.chargerConfigs.reduce((sum, config) => {
    return sum + config.chargerType.powerKw * config.count;
  }, 0);

  // Calculate total number of chargers
  const totalNumberOfChargers = inputs.chargerConfigs.reduce((sum, config) => {
    return sum + config.count;
  }, 0);

  // Total CAPEX
  const totalCapex =
    totalChargerHardwareCapex + inputs.infrastructureCost + inputs.designAndPermitCost;

  // Derived metrics
  const capexPerKw = totalInstalledPowerKw > 0 ? totalCapex / totalInstalledPowerKw : 0;
  const capexPerCharger = totalNumberOfChargers > 0 ? totalCapex / totalNumberOfChargers : 0;

  return {
    totalChargerHardwareCapex,
    totalCapex,
    totalInstalledPowerKw,
    totalNumberOfChargers,
    capexPerKw,
    capexPerCharger,
  };
}

/**
 * Calculate OPEX metrics
 */
export function calculateOpex(inputs: OpexInputs): OpexResult {
  const maintenanceCostPerDay = inputs.maintenanceCostPerYear / 365;
  const otherFixedOpexPerDay = inputs.otherFixedOpexPerYear / 365;

  const totalOpexPerDay =
    inputs.energyCostPerDay + maintenanceCostPerDay + otherFixedOpexPerDay;

  return {
    energyCostPerDay: inputs.energyCostPerDay,
    maintenanceCostPerDay,
    otherFixedOpexPerDay,
    totalOpexPerDay,
  };
}

/**
 * Calculate financial results including payback period
 */
export function calculateFinancialResults(
  revenuePerDay: number,
  totalOpexPerDay: number,
  totalCapex: number
): FinancialResult {
  const profitPerDay = revenuePerDay - totalOpexPerDay;

  let simplePaybackYears: number | null = null;
  if (profitPerDay > 0) {
    simplePaybackYears = totalCapex / (profitPerDay * 365);
  }

  return {
    revenuePerDay,
    profitPerDay,
    simplePaybackYears,
  };
}

/**
 * Combined economics calculation
 */
export interface EconomicsInputs {
  // CAPEX
  infrastructureCost: number;
  designAndPermitCost: number;
  chargerConfigs: Array<{
    chargerType: ChargerType;
    count: number;
  }>;
  // OPEX
  energyCostPerDay: number;
  maintenanceCostPerYear: number;
  otherFixedOpexPerYear: number;
  // Revenue
  revenuePerDay: number;
}

export interface EconomicsResults {
  capex: CapexResult;
  opex: OpexResult;
  financial: FinancialResult;
}

export function calculateEconomics(inputs: EconomicsInputs): EconomicsResults {
  const capex = calculateCapex({
    infrastructureCost: inputs.infrastructureCost,
    designAndPermitCost: inputs.designAndPermitCost,
    chargerConfigs: inputs.chargerConfigs,
  });

  const opex = calculateOpex({
    energyCostPerDay: inputs.energyCostPerDay,
    maintenanceCostPerYear: inputs.maintenanceCostPerYear,
    otherFixedOpexPerYear: inputs.otherFixedOpexPerYear,
  });

  const financial = calculateFinancialResults(
    inputs.revenuePerDay,
    opex.totalOpexPerDay,
    capex.totalCapex
  );

  return {
    capex,
    opex,
    financial,
  };
}

