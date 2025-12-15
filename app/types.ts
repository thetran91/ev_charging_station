// EV Car Model Types
export type CarModel = 'VF3' | 'VF5' | 'VF6' | 'VF7' | 'VF8' | 'VF9';

// Battery capacity in kWh for each model
export const BATTERY_CAPACITY_KWH: Record<CarModel, number> = {
  VF3: 19,
  VF5: 37,
  VF6: 60,
  VF7: 75,
  VF8: 88,
  VF9: 123,
};

// Charger specifications
export const P_CHARGER_KW = 7; // AC Type 2 charger power
export const P_LIMIT_KW = 200; // Grid power limit

// Default SOC percentages per model (when using per-model mode)
export const DEFAULT_SOC_PERCENT: Record<CarModel, number> = {
  VF3: 30,
  VF5: 30,
  VF6: 40,
  VF7: 40,
  VF8: 50,
  VF9: 50,
};

// Input types
export interface ModelInput {
  count: number;
  socPercent?: number; // Optional if using per-model SOC
}

export interface CalculatorInputs {
  fleet: Record<CarModel, ModelInput>;
  socMode: 'common' | 'per-model';
  commonSocPercent: number;
  chargingWindowHours: number; // Calculated from startTime and endTime
  electricityCostPerKwh: number; // VNĐ per kWh
  chargingPricePerKwh: number; // VNĐ per kWh
}

// Result types
export interface ModelResult {
  model: CarModel;
  count: number;
  capacityKwh: number;
  socPercent: number;
  energyPerVehicleKwh: number;
  totalEnergyKwh: number;
  timePerVehicleHours: number;
  totalChargerHours: number;
}

export interface SummaryResult {
  totalVehicles: number;
  totalEnergyKwh: number;
  requiredChargers: number;
  peakPowerKw: number;
  isWithinLimit: boolean;
}

export interface EconomicsResult {
  dailyCost: number; // VNĐ
  dailyRevenue: number; // VNĐ
  dailyProfit: number; // VNĐ
  monthlyCost: number; // VNĐ
  monthlyRevenue: number; // VNĐ
  monthlyProfit: number; // VNĐ
}

export interface CalculationResults {
  perModel: ModelResult[];
  summary: SummaryResult;
  economics: EconomicsResult;
}

