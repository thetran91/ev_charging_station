// Digital Twin Battery Health Estimation Module
// This is a placeholder implementation for battery health estimation
// In production, this module will call a BOYL-based battery model API
// trained on real EV battery data.

import type {
  Vehicle,
  ChargingSession,
  BatteryHealthSnapshot,
  ChargerType,
} from './domain';

export interface TwinEstimateConfig {
  baseDegradationPerKWh: number; // Base degradation per kWh delivered (e.g., 0.001% per kWh)
  fastChargeMultiplier: number; // Multiplier for fast charging degradation (e.g., 1.5x)
  fastChargePowerThresholdKw: number; // Power threshold above which charging is considered "fast" (e.g., 50 kW)
}

/**
 * Estimates battery health for a vehicle based on charging history
 * This is a simplified heuristic implementation. In production, this would:
 * 1. Fetch detailed battery telemetry data
 * 2. Call a BOYL-based ML model API
 * 3. Consider temperature, charging patterns, calendar aging, etc.
 */
export function estimateBatteryHealthForVehicle(
  vehicle: Vehicle,
  sessions: ChargingSession[],
  chargerTypes: ChargerType[],
  config: TwinEstimateConfig
): BatteryHealthSnapshot {
  // Start from initial SOH or assume 100% if not set
  const initialSOH = vehicle.initialSOHPercent || 100;
  
  // Create a map for quick charger type lookup
  const chargerTypeMap = new Map(chargerTypes.map((c) => [c.id, c]));
  
  // Calculate total energy delivered and degradation
  let totalEnergyKWh = 0;
  let fastChargeEnergyKWh = 0;
  let degradation = 0;
  
  sessions.forEach((session) => {
    const energy = session.measuredEnergyKWh || session.estimatedEnergyKWh || 0;
    totalEnergyKWh += energy;
    
    const chargerType = chargerTypeMap.get(session.chargerTypeId);
    const isFastCharge = chargerType && chargerType.powerKw > config.fastChargePowerThresholdKw;
    
    if (isFastCharge) {
      fastChargeEnergyKWh += energy;
      // Apply fast charge multiplier to degradation
      degradation += energy * config.baseDegradationPerKWh * config.fastChargeMultiplier;
    } else {
      degradation += energy * config.baseDegradationPerKWh;
    }
  });
  
  // Calculate current SOH
  const currentSOH = Math.max(0, Math.min(100, initialSOH - degradation));
  
  // Estimate RUL (Remaining Useful Life)
  // Assume end-of-life at 70% SOH
  const eolSoh = 70;
  const remainingSOH = currentSOH - eolSoh;
  
  let rulKmEstimate: number | null = null;
  let rulTimeDaysEstimate: number | null = null;
  
  if (remainingSOH > 0 && sessions.length > 0 && vehicle.odometerKm) {
    // Estimate degradation rate per km based on historical data
    const totalKm = vehicle.odometerKm;
    const sohLoss = initialSOH - currentSOH;
    const degradationPerKm = sohLoss / totalKm;
    
    if (degradationPerKm > 0) {
      rulKmEstimate = remainingSOH / degradationPerKm;
      
      // Assume average daily usage of 50km for time estimate
      const avgDailyKm = 50;
      rulTimeDaysEstimate = rulKmEstimate / avgDailyKm;
    }
  }
  
  return {
    id: '', // Will be set when saved to DB
    vehicleId: vehicle.id,
    timestamp: new Date(),
    sohPercent: currentSOH,
    rulKmEstimate,
    rulTimeDaysEstimate,
    notes: `Estimated from ${sessions.length} charging sessions, ${totalEnergyKWh.toFixed(1)} kWh total energy`,
    createdAt: new Date(),
  };
}

