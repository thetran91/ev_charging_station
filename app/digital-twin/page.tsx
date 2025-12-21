'use client';

import { useState, useEffect, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type {
  Vehicle,
  VehicleModelSpec,
  BatteryHealthSnapshot,
  ChargingSession,
  ChargerType,
} from '@/lib/domain';
import { formatNumber } from '../utils/format';
import { estimateBatteryHealthForVehicle, type TwinEstimateConfig } from '@/lib/digitalTwin';

export default function DigitalTwinPage() {
  const [vehicles, setVehicles] = useState<(Vehicle & { modelSpec: VehicleModelSpec })[]>([]);
  const [snapshots, setSnapshots] = useState<
    (BatteryHealthSnapshot & { vehicle: Vehicle & { modelSpec: VehicleModelSpec } })[]
  >([]);
  const [sessions, setSessions] = useState<ChargingSession[]>([]);
  const [chargerTypes, setChargerTypes] = useState<ChargerType[]>([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [estimating, setEstimating] = useState(false);
  const [twinConfig, setTwinConfig] = useState<TwinEstimateConfig>({
    baseDegradationPerKWh: 0.001, // 0.001% per kWh
    fastChargeMultiplier: 1.5, // 1.5x degradation for fast charging
    fastChargePowerThresholdKw: 50, // Above 50kW is considered fast charging
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedVehicleId) {
      loadSnapshots(selectedVehicleId);
      loadVehicleSessions(selectedVehicleId);
    } else {
      loadSnapshots();
    }
  }, [selectedVehicleId]);

  async function loadData() {
    try {
      const [vehiclesRes, chargersRes] = await Promise.all([
        fetch('/api/vehicles'),
        fetch('/api/charger-types'),
      ]);
      const vehiclesData = await vehiclesRes.json();
      const chargersData = await chargersRes.json();
      setVehicles(vehiclesData);
      setChargerTypes(chargersData);
      if (vehiclesData.length > 0 && !selectedVehicleId) {
        setSelectedVehicleId(vehiclesData[0].id);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loadSnapshots(vehicleId?: string) {
    try {
      const url = vehicleId ? `/api/battery-health?vehicleId=${vehicleId}` : '/api/battery-health';
      const res = await fetch(url);
      const data = await res.json();
      setSnapshots(data);
    } catch (error) {
      console.error('Error loading snapshots:', error);
    }
  }

  async function loadVehicleSessions(vehicleId: string) {
    try {
      const res = await fetch(`/api/charging-sessions?vehicleId=${vehicleId}`);
      const data = await res.json();
      setSessions(data);
    } catch (error) {
      console.error('Error loading sessions:', error);
    }
  }

  async function handleEstimateHealth() {
    if (!selectedVehicleId) {
      alert('Please select a vehicle');
      return;
    }

    const vehicle = vehicles.find((v) => v.id === selectedVehicleId);
    if (!vehicle) return;

    setEstimating(true);
    try {
      // Estimate battery health using the digital twin module
      const estimate = estimateBatteryHealthForVehicle(vehicle, sessions, chargerTypes, twinConfig);

      // Save the snapshot to DB
      const res = await fetch('/api/battery-health', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicleId: estimate.vehicleId,
          sohPercent: estimate.sohPercent,
          rulKmEstimate: estimate.rulKmEstimate,
          rulTimeDaysEstimate: estimate.rulTimeDaysEstimate,
          notes: estimate.notes,
        }),
      });

      if (res.ok) {
        await loadSnapshots(selectedVehicleId);
      }
    } catch (error) {
      console.error('Error estimating health:', error);
      alert('Failed to estimate battery health');
    } finally {
      setEstimating(false);
    }
  }

  const filteredSnapshots = useMemo(() => {
    if (!selectedVehicleId) return snapshots;
    return snapshots.filter((s) => s.vehicleId === selectedVehicleId).sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [snapshots, selectedVehicleId]);

  const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId);
  const latestSnapshot = filteredSnapshots[0];

  // Prepare chart data
  const chartData = useMemo(() => {
    return filteredSnapshots.map((snapshot) => ({
      date: new Date(snapshot.timestamp).toLocaleDateString('vi-VN'),
      soh: snapshot.sohPercent,
      rulKm: snapshot.rulKmEstimate || 0,
    }));
  }, [filteredSnapshots]);

  // Calculate statistics
  const totalEnergy = useMemo(() => {
    return sessions.reduce((sum, s) => sum + (s.measuredEnergyKWh || s.estimatedEnergyKWh || 0), 0);
  }, [sessions]);

  const fastChargeCount = useMemo(() => {
    return sessions.filter((s) => {
      const charger = chargerTypes.find((c) => c.id === s.chargerTypeId);
      return charger && charger.powerKw > twinConfig.fastChargePowerThresholdKw;
    }).length;
  }, [sessions, chargerTypes, twinConfig.fastChargePowerThresholdKw]);

  const fastChargeShare = sessions.length > 0 ? (fastChargeCount / sessions.length) * 100 : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20 flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl font-bold text-slate-700 mb-2">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Battery Digital Twin Layer
          </h1>
          <p className="text-slate-600">Battery health monitoring with SOH/RUL estimation (BOYL-based placeholder)</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Panel - Configuration */}
          <div className="space-y-6">
            {/* Vehicle Selector */}
            <div className="bg-white rounded-xl shadow-lg border-2 border-indigo-100 p-6">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Select Vehicle</label>
              <select
                value={selectedVehicleId}
                onChange={(e) => setSelectedVehicleId(e.target.value)}
                className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select a vehicle...</option>
                {vehicles.map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.plateNumber} - {vehicle.modelSpec.brand} {vehicle.modelSpec.modelName}
                  </option>
                ))}
              </select>
            </div>

            {/* TwinEstimateConfig */}
            <div className="bg-white rounded-xl shadow-lg border-2 border-indigo-100 p-6">
              <h3 className="text-xl font-bold text-slate-800 mb-4">Estimation Configuration</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Base Degradation per kWh (%)
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    min="0"
                    value={twinConfig.baseDegradationPerKWh}
                    onChange={(e) =>
                      setTwinConfig({ ...twinConfig, baseDegradationPerKWh: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <p className="mt-1 text-xs text-slate-500">Default: 0.001% per kWh</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Fast Charge Multiplier
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    value={twinConfig.fastChargeMultiplier}
                    onChange={(e) =>
                      setTwinConfig({ ...twinConfig, fastChargeMultiplier: parseFloat(e.target.value) || 1 })
                    }
                    className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <p className="mt-1 text-xs text-slate-500">Default: 1.5x (50% more degradation)</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Fast Charge Power Threshold (kW)
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    value={twinConfig.fastChargePowerThresholdKw}
                    onChange={(e) =>
                      setTwinConfig({ ...twinConfig, fastChargePowerThresholdKw: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <p className="mt-1 text-xs text-slate-500">Default: 50 kW (above this is fast charging)</p>
                </div>
                <button
                  onClick={handleEstimateHealth}
                  disabled={!selectedVehicleId || estimating}
                  className="w-full px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {estimating ? 'Estimating...' : 'Estimate Battery Health'}
                </button>
              </div>
            </div>
          </div>

          {/* Right Panel - Results & Chart */}
          <div className="space-y-6">
            {/* Current Health Status */}
            {selectedVehicle && latestSnapshot && (
              <div className="grid grid-cols-1 gap-6">
                <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl shadow-lg border-2 border-emerald-200 p-6">
                  <div className="text-sm font-semibold text-emerald-700 mb-2">State of Health (SOH)</div>
                  <div className="text-4xl font-bold text-emerald-800 mb-1">
                    {formatNumber(latestSnapshot.sohPercent, 1)}%
                  </div>
                  <div className="text-xs text-emerald-600">
                    {latestSnapshot.timestamp && new Date(latestSnapshot.timestamp).toLocaleDateString('vi-VN')}
                  </div>
                </div>
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl shadow-lg border-2 border-blue-200 p-6">
                  <div className="text-sm font-semibold text-blue-700 mb-2">Remaining Useful Life (RUL)</div>
                  <div className="text-4xl font-bold text-blue-800 mb-1">
                    {latestSnapshot.rulKmEstimate
                      ? formatNumber(latestSnapshot.rulKmEstimate / 1000, 0) + 'k km'
                      : '-'}
                  </div>
                  <div className="text-xs text-blue-600">
                    {latestSnapshot.rulTimeDaysEstimate
                      ? `~${formatNumber(latestSnapshot.rulTimeDaysEstimate / 30, 1)} months`
                      : ''}
                  </div>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl shadow-lg border-2 border-purple-200 p-6">
                  <div className="text-sm font-semibold text-purple-700 mb-2">Battery Capacity</div>
                  <div className="text-4xl font-bold text-purple-800 mb-1">
                    {formatNumber(
                      (selectedVehicle.modelSpec.batteryCapacityKWh * latestSnapshot.sohPercent) / 100,
                      1
                    )}
                  </div>
                  <div className="text-xs text-purple-600">
                    of {formatNumber(selectedVehicle.modelSpec.batteryCapacityKWh, 1)} kWh nominal
                  </div>
                </div>
              </div>
            )}

            {/* Statistics */}
            {selectedVehicle && (
              <div className="bg-white rounded-xl shadow-lg border-2 border-indigo-100 p-6">
                <h3 className="text-xl font-bold text-slate-800 mb-4">Statistics</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm font-semibold text-slate-700">Total Energy Delivered</div>
                    <div className="text-2xl font-bold text-indigo-600">{formatNumber(totalEnergy, 1)} kWh</div>
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-700">Number of Sessions</div>
                    <div className="text-2xl font-bold text-indigo-600">{sessions.length}</div>
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-700">Fast Charge Share</div>
                    <div className="text-2xl font-bold text-indigo-600">{formatNumber(fastChargeShare, 1)}%</div>
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-700">Snapshots Recorded</div>
                    <div className="text-2xl font-bold text-indigo-600">{filteredSnapshots.length}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Trend Chart */}
            {filteredSnapshots.length > 1 && (
              <div className="bg-white rounded-xl shadow-lg border-2 border-indigo-100 p-6">
                <h3 className="text-xl font-bold text-slate-800 mb-4">SOH Trend Over Time</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[0, 100]} label={{ value: 'SOH (%)', angle: -90, position: 'insideLeft' }} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="soh" stroke="#6366f1" strokeWidth={2} name="SOH (%)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        {/* Historical Snapshots */}
        <div className="bg-white rounded-xl shadow-lg border-2 border-indigo-100 overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h2 className="text-2xl font-bold text-slate-800">Battery Health History</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-indigo-500 to-purple-500">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase">Vehicle</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase">Timestamp</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-white uppercase">SOH (%)</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-white uppercase">RUL (km)</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-white uppercase">RUL (days)</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredSnapshots.map((snapshot, idx) => (
                  <tr key={snapshot.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                    <td className="px-6 py-4 text-sm font-bold text-slate-800">
                      {snapshot.vehicle.plateNumber}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-700">
                      {new Date(snapshot.timestamp).toLocaleString('vi-VN')}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-700 text-right">
                      <span
                        className={`font-semibold ${
                          snapshot.sohPercent >= 90
                            ? 'text-emerald-600'
                            : snapshot.sohPercent >= 80
                            ? 'text-yellow-600'
                            : 'text-red-600'
                        }`}
                      >
                        {formatNumber(snapshot.sohPercent, 1)}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-700 text-right">
                      {snapshot.rulKmEstimate ? formatNumber(snapshot.rulKmEstimate, 0) : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-700 text-right">
                      {snapshot.rulTimeDaysEstimate ? formatNumber(snapshot.rulTimeDaysEstimate, 0) : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{snapshot.notes || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-6 bg-blue-50 border-2 border-blue-200 rounded-xl p-6">
          <h3 className="text-lg font-bold text-blue-800 mb-2">About Battery Health Estimation</h3>
          <p className="text-sm text-blue-700 mb-2">
            This is a simplified Digital Twin demo. In production, this module will call a BOYL-based battery model API
            trained on real EV battery data.
          </p>
          <p className="text-sm text-blue-700">
            The current implementation uses a heuristic model that considers total energy delivered, fast charging
            patterns, and applies configurable degradation rates. For accurate predictions, integrate with advanced ML
            models that consider temperature, calendar aging, charging profiles, and real-time battery telemetry.
          </p>
        </div>
      </div>
    </div>
  );
}
