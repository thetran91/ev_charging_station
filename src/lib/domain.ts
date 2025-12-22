// Shared TypeScript types for the EV Charging & Battery Digital Twin Platform
// These types mirror Prisma models and provide additional view model types for the frontend

// ============================================================================
// Core Domain Types (mirroring Prisma models)
// ============================================================================

export interface VehicleModelSpec {
  id: string;
  brand: string;
  modelName: string;
  batteryCapacityKWh: number;
  maxAcPowerKw?: number | null;
  maxDcPowerKw?: number | null;
  connectorTypes: string; // JSON string
  createdAt: Date;
  updatedAt: Date;
}

export interface Vehicle {
  id: string;
  plateNumber: string;
  modelSpecId: string;
  odometerKm?: number | null;
  initialSOHPercent?: number | null;
  initialRULEstimateKm?: number | null;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
  modelSpec?: VehicleModelSpec;
}

export interface ChargerType {
  id: string;
  name: string;
  powerKw: number;
  hardwareCostPerUnit?: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface StationScenarioConfiguration {
  vehicleMix: Array<{
    modelSpecId: string;
    count: number;
    dailyChargeProbability: number;
  }>;
  avgTargetSOCPercent: number;
  stationOperatingHoursPerDay: number;
  electricityPricePerKWh: number;
  chargingPricePerKWh: number;
}

export interface StationScenario {
  id: string;
  name: string;
  description?: string | null;
  configuration: StationScenarioConfiguration; // Parsed from JSON
  // CAPEX fields
  infrastructureCost?: number | null;
  designAndPermitCost?: number | null;
  // OPEX fields
  maintenanceCostPerYear?: number | null;
  otherFixedOpexPerYear?: number | null;
  // Financial parameters
  projectLifetimeYears?: number | null;
  discountRatePercent?: number | null;
  createdAt: Date;
  updatedAt: Date;
  chargerConfigs?: StationScenarioChargerConfig[];
}

export interface StationScenarioChargerConfig {
  id: string;
  scenarioId: string;
  chargerTypeId: string;
  count: number;
  createdAt: Date;
  chargerType?: ChargerType;
}

export interface ChargingSession {
  id: string;
  vehicleId: string;
  chargerTypeId: string;
  bayId?: string | null;
  startTime: Date;
  endTime?: Date | null;
  estimatedEnergyKWh?: number | null;
  measuredEnergyKWh?: number | null;
  electricityCost?: number | null;
  revenue?: number | null;
  createdAt: Date;
  updatedAt: Date;
  vehicle?: Vehicle;
  chargerType?: ChargerType;
}

export interface BatteryHealthSnapshot {
  id: string;
  vehicleId: string;
  timestamp: Date;
  sohPercent: number;
  rulKmEstimate?: number | null;
  rulTimeDaysEstimate?: number | null;
  notes?: string | null;
  createdAt: Date;
  vehicle?: Vehicle;
}

// ============================================================================
// View Model Types (for frontend display)
// ============================================================================

export interface VehicleModelSpecWithStats extends VehicleModelSpec {
  vehicleCount?: number;
}

export interface VehicleWithDetails extends Vehicle {
  modelSpec: VehicleModelSpec;
  latestBatteryHealth?: BatteryHealthSnapshot;
}

export interface StationScenarioWithDetails extends StationScenario {
  chargerConfigs: Array<StationScenarioChargerConfig & { chargerType: ChargerType }>;
}

export interface ChargingSessionWithDetails extends ChargingSession {
  vehicle: Vehicle & { modelSpec: VehicleModelSpec };
  chargerType: ChargerType;
}

export interface BatteryHealthSnapshotWithDetails extends BatteryHealthSnapshot {
  vehicle: Vehicle & { modelSpec: VehicleModelSpec };
}

// ============================================================================
// Calculation Types (from existing calculator)
// ============================================================================

export interface ModelInput {
  count: number;
  socPercent?: number;
}

export interface CalculatorInputs {
  fleet: Record<string, ModelInput>;
  socMode: 'common' | 'per-model';
  commonSocPercent: number;
  chargingWindowHours: number;
  electricityCostPerKwh: number;
  chargingPricePerKwh: number;
}

export interface ModelResult {
  modelSpecId: string;
  modelName: string;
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
  dailyCost: number;
  dailyRevenue: number;
  dailyProfit: number;
  monthlyCost: number;
  monthlyRevenue: number;
  monthlyProfit: number;
}

export interface CalculationResults {
  perModel: ModelResult[];
  summary: SummaryResult;
  economics: EconomicsResult;
}

// ============================================================================
// Form/Input Types
// ============================================================================

export interface CreateVehicleModelSpecInput {
  brand: string;
  modelName: string;
  batteryCapacityKWh: number;
  maxAcPowerKw?: number;
  maxDcPowerKw?: number;
  connectorTypes: string[];
}

export interface CreateVehicleInput {
  plateNumber: string;
  modelSpecId: string;
  odometerKm?: number;
  initialSOHPercent?: number;
  initialRULEstimateKm?: number;
  notes?: string;
}

export interface CreateChargerTypeInput {
  name: string;
  powerKw: number;
  hardwareCostPerUnit?: number;
}

export interface CreateStationScenarioInput {
  name: string;
  description?: string;
  configuration: StationScenarioConfiguration;
  chargerConfigs: Array<{
    chargerTypeId: string;
    count: number;
  }>;
  // CAPEX fields
  infrastructureCost?: number;
  designAndPermitCost?: number;
  // OPEX fields
  maintenanceCostPerYear?: number;
  otherFixedOpexPerYear?: number;
  // Financial parameters
  projectLifetimeYears?: number;
  discountRatePercent?: number;
}

export interface CreateChargingSessionInput {
  vehicleId: string;
  chargerTypeId: string;
  bayId?: string;
  startTime: Date;
  endTime?: Date;
  estimatedEnergyKWh?: number;
  measuredEnergyKWh?: number;
  electricityCost?: number;
  revenue?: number;
}

export interface CreateBatteryHealthSnapshotInput {
  vehicleId: string;
  timestamp?: Date;
  sohPercent: number;
  rulKmEstimate?: number;
  rulTimeDaysEstimate?: number;
  notes?: string;
}

