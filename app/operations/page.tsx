'use client';

import { useState, useEffect, useMemo } from 'react';
import type { Vehicle, VehicleModelSpec, ChargingSession, ChargerType } from '@/lib/domain';
import { formatNumber } from '../utils/format';
import CameraAISimulation from '../components/operations/CameraAISimulation';

export default function OperationsPage() {
  const [vehicles, setVehicles] = useState<(Vehicle & { modelSpec: VehicleModelSpec })[]>([]);
  const [sessions, setSessions] = useState<(ChargingSession & { vehicle: Vehicle & { modelSpec: VehicleModelSpec }; chargerType: ChargerType })[]>([]);
  const [modelSpecs, setModelSpecs] = useState<VehicleModelSpec[]>([]);
  const [chargerTypes, setChargerTypes] = useState<ChargerType[]>([]);
  const [activeTab, setActiveTab] = useState<'vehicles' | 'sessions' | 'camera'>('vehicles');
  const [showVehicleForm, setShowVehicleForm] = useState(false);
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [vehicleForm, setVehicleForm] = useState({
    plateNumber: '',
    modelSpecId: '',
    odometerKm: '',
    initialSOHPercent: '',
    initialRULEstimateKm: '',
    notes: '',
  });
  const [sessionForm, setSessionForm] = useState({
    vehicleId: '',
    chargerTypeId: '',
    bayId: '',
    startTime: new Date().toISOString().slice(0, 16),
    endTime: '',
    estimatedEnergyKWh: '',
    measuredEnergyKWh: '',
    electricityCost: '',
    revenue: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [vehiclesRes, sessionsRes, modelsRes, chargersRes] = await Promise.all([
        fetch('/api/vehicles'),
        fetch('/api/charging-sessions'),
        fetch('/api/vehicle-models'),
        fetch('/api/charger-types'),
      ]);
      setVehicles(await vehiclesRes.json());
      setSessions(await sessionsRes.json());
      setModelSpecs(await modelsRes.json());
      setChargerTypes(await chargersRes.json());
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateVehicle(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch('/api/vehicles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plateNumber: vehicleForm.plateNumber,
          modelSpecId: vehicleForm.modelSpecId,
          odometerKm: vehicleForm.odometerKm ? parseFloat(vehicleForm.odometerKm) : undefined,
          initialSOHPercent: vehicleForm.initialSOHPercent ? parseFloat(vehicleForm.initialSOHPercent) : undefined,
          initialRULEstimateKm: vehicleForm.initialRULEstimateKm ? parseFloat(vehicleForm.initialRULEstimateKm) : undefined,
          notes: vehicleForm.notes || undefined,
        }),
      });
      if (res.ok) {
        await loadData();
        setShowVehicleForm(false);
        setVehicleForm({
          plateNumber: '',
          modelSpecId: '',
          odometerKm: '',
          initialSOHPercent: '',
          initialRULEstimateKm: '',
          notes: '',
        });
      }
    } catch (error) {
      console.error('Error creating vehicle:', error);
      alert('Failed to create vehicle');
    }
  }

  // Auto-calculate energy when charger type and duration change
  const calculatedEnergy = useMemo(() => {
    if (!sessionForm.chargerTypeId || !sessionForm.startTime || !sessionForm.endTime) return null;
    
    const charger = chargerTypes.find((c) => c.id === sessionForm.chargerTypeId);
    if (!charger) return null;
    
    const start = new Date(sessionForm.startTime);
    const end = new Date(sessionForm.endTime);
    if (end <= start) return null;
    
    const durationHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    const efficiencyFactor = 0.9; // Default efficiency
    const estimatedEnergy = charger.powerKw * durationHours * efficiencyFactor;
    
    return estimatedEnergy;
  }, [sessionForm.chargerTypeId, sessionForm.startTime, sessionForm.endTime, chargerTypes]);

  async function handleCreateSession(e: React.FormEvent) {
    e.preventDefault();
    try {
      // Use measured energy if provided, otherwise use estimated or calculated
      const energyKWh = sessionForm.measuredEnergyKWh
        ? parseFloat(sessionForm.measuredEnergyKWh)
        : sessionForm.estimatedEnergyKWh
        ? parseFloat(sessionForm.estimatedEnergyKWh)
        : calculatedEnergy;

      const res = await fetch('/api/charging-sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicleId: sessionForm.vehicleId,
          chargerTypeId: sessionForm.chargerTypeId,
          bayId: sessionForm.bayId || undefined,
          startTime: new Date(sessionForm.startTime).toISOString(),
          endTime: sessionForm.endTime ? new Date(sessionForm.endTime).toISOString() : undefined,
          estimatedEnergyKWh: !sessionForm.measuredEnergyKWh && energyKWh ? energyKWh : undefined,
          measuredEnergyKWh: sessionForm.measuredEnergyKWh ? parseFloat(sessionForm.measuredEnergyKWh) : undefined,
          electricityCost: sessionForm.electricityCost ? parseFloat(sessionForm.electricityCost) : undefined,
          revenue: sessionForm.revenue ? parseFloat(sessionForm.revenue) : undefined,
        }),
      });
      if (res.ok) {
        await loadData();
        setShowSessionForm(false);
        setSessionForm({
          vehicleId: '',
          chargerTypeId: '',
          bayId: '',
          startTime: new Date().toISOString().slice(0, 16),
          endTime: '',
          estimatedEnergyKWh: '',
          measuredEnergyKWh: '',
          electricityCost: '',
          revenue: '',
        });
      }
    } catch (error) {
      console.error('Error creating session:', error);
      alert('Failed to create charging session');
    }
  }

  // Handle camera AI detection
  const handleCameraDetection = (plateNumber: string, detectedModelId?: string) => {
    const vehicle = vehicles.find((v) => v.plateNumber.toUpperCase() === plateNumber.toUpperCase());
    
    if (vehicle) {
      // Known vehicle - prefill session form
      setSessionForm((prev) => ({
        ...prev,
        vehicleId: vehicle.id,
        startTime: new Date().toISOString().slice(0, 16),
      }));
      setShowSessionForm(true);
      setActiveTab('sessions');
    } else if (detectedModelId) {
      // Unknown vehicle - prefill vehicle form
      setVehicleForm((prev) => ({
        ...prev,
        plateNumber: plateNumber.toUpperCase(),
        modelSpecId: detectedModelId,
      }));
      setShowVehicleForm(true);
      setActiveTab('vehicles');
    }
  };

  // Calculate aggregation metrics for filtered sessions
  const filteredSessions = useMemo(() => {
    if (!dateRange.start && !dateRange.end) return sessions;
    
    return sessions.filter((session) => {
      const sessionDate = new Date(session.startTime);
      if (dateRange.start && sessionDate < new Date(dateRange.start)) return false;
      if (dateRange.end) {
        const endDate = new Date(dateRange.end);
        endDate.setHours(23, 59, 59, 999);
        if (sessionDate > endDate) return false;
      }
      return true;
    });
  }, [sessions, dateRange]);

  const aggregationMetrics = useMemo(() => {
    const totalEnergy = filteredSessions.reduce((sum, s) => {
      return sum + (s.measuredEnergyKWh || s.estimatedEnergyKWh || 0);
    }, 0);
    
    const totalCost = filteredSessions.reduce((sum, s) => sum + (s.electricityCost || 0), 0);
    const totalRevenue = filteredSessions.reduce((sum, s) => sum + (s.revenue || 0), 0);
    
    // Calculate utilization (total hours / available hours)
    const totalHours = filteredSessions.reduce((sum, s) => {
      if (!s.endTime) return sum;
      const duration = (new Date(s.endTime).getTime() - new Date(s.startTime).getTime()) / (1000 * 60 * 60);
      return sum + duration;
    }, 0);
    
    const dateRangeDays = dateRange.start && dateRange.end
      ? (new Date(dateRange.end).getTime() - new Date(dateRange.start).getTime()) / (1000 * 60 * 60 * 24) + 1
      : 30; // Default to 30 days if no range
    
    const availableHours = chargerTypes.length * dateRangeDays * 24; // Assume all chargers available 24/7
    const utilization = availableHours > 0 ? (totalHours / availableHours) * 100 : 0;
    
    return {
      totalEnergy,
      totalCost,
      totalRevenue,
      totalSessions: filteredSessions.length,
      utilization,
    };
  }, [filteredSessions, chargerTypes, dateRange]);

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
            Operations Layer
          </h1>
          <p className="text-slate-600">Vehicle & charging session tracking with Camera AI hooks</p>
        </div>

        {/* Tabs */}
        <div className="mb-6 flex gap-2 border-b border-slate-200">
          <button
            onClick={() => setActiveTab('vehicles')}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeTab === 'vehicles'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-slate-600 hover:text-indigo-600'
            }`}
          >
            🚗 Vehicles
          </button>
          <button
            onClick={() => setActiveTab('sessions')}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeTab === 'sessions'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-slate-600 hover:text-indigo-600'
            }`}
          >
            ⚡ Charging Sessions
          </button>
          <button
            onClick={() => setActiveTab('camera')}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeTab === 'camera'
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-slate-600 hover:text-indigo-600'
            }`}
          >
            📷 Camera AI
          </button>
        </div>

        {/* Vehicles Tab */}
        {activeTab === 'vehicles' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-slate-800">Vehicle Fleet</h2>
              <button
                onClick={() => setShowVehicleForm(true)}
                className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all"
              >
                + Add Vehicle
              </button>
            </div>

            {showVehicleForm && (
              <div className="bg-white rounded-xl shadow-lg border-2 border-indigo-100 p-6">
                <h3 className="text-xl font-bold text-slate-800 mb-4">Register New Vehicle</h3>
                <form onSubmit={handleCreateVehicle} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Plate Number *
                      </label>
                      <input
                        type="text"
                        required
                        value={vehicleForm.plateNumber}
                        onChange={(e) => setVehicleForm({ ...vehicleForm, plateNumber: e.target.value.toUpperCase() })}
                        className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="e.g., 29A-12345"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Vehicle Model *
                      </label>
                      <select
                        required
                        value={vehicleForm.modelSpecId}
                        onChange={(e) => setVehicleForm({ ...vehicleForm, modelSpecId: e.target.value })}
                        className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="">Select model...</option>
                        {modelSpecs.map((model) => (
                          <option key={model.id} value={model.id}>
                            {model.brand} {model.modelName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Odometer (km)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={vehicleForm.odometerKm}
                        onChange={(e) => setVehicleForm({ ...vehicleForm, odometerKm: e.target.value })}
                        className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Initial SOH (%)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="100"
                        value={vehicleForm.initialSOHPercent}
                        onChange={(e) => setVehicleForm({ ...vehicleForm, initialSOHPercent: e.target.value })}
                        className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Initial RUL Estimate (km)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={vehicleForm.initialRULEstimateKm}
                        onChange={(e) => setVehicleForm({ ...vehicleForm, initialRULEstimateKm: e.target.value })}
                        className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Notes</label>
                    <textarea
                      value={vehicleForm.notes}
                      onChange={(e) => setVehicleForm({ ...vehicleForm, notes: e.target.value })}
                      rows={2}
                      className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setShowVehicleForm(false)}
                      className="px-6 py-2.5 border-2 border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl"
                    >
                      Register Vehicle
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-lg border-2 border-indigo-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-indigo-500 to-purple-500">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase">Plate Number</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase">Model</th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-white uppercase">Odometer (km)</th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-white uppercase">Initial SOH (%)</th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-white uppercase">Initial RUL (km)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {vehicles.map((vehicle, idx) => (
                      <tr key={vehicle.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                        <td className="px-6 py-4 text-sm font-bold text-slate-800">{vehicle.plateNumber}</td>
                        <td className="px-6 py-4 text-sm text-slate-700">
                          {vehicle.modelSpec.brand} {vehicle.modelSpec.modelName}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-700 text-right">
                          {vehicle.odometerKm ? formatNumber(vehicle.odometerKm, 0) : '-'}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-700 text-right">
                          {vehicle.initialSOHPercent ? formatNumber(vehicle.initialSOHPercent, 1) : '-'}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-700 text-right">
                          {vehicle.initialRULEstimateKm ? formatNumber(vehicle.initialRULEstimateKm, 0) : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Sessions Tab */}
        {activeTab === 'sessions' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-slate-800">Charging Sessions</h2>
              <button
                onClick={() => setShowSessionForm(true)}
                className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all"
              >
                + New Session
              </button>
            </div>

            {/* Aggregation Metrics */}
            <div className="bg-white rounded-xl shadow-lg border-2 border-indigo-100 p-6">
              <h3 className="text-xl font-bold text-slate-800 mb-4">Aggregation Metrics</h3>
              <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Start Date</label>
                  <input
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                    className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">End Date</label>
                  <input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                    className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="bg-emerald-50 rounded-lg p-4 border-2 border-emerald-200">
                  <div className="text-sm font-semibold text-emerald-700 mb-1">Total Energy</div>
                  <div className="text-2xl font-bold text-emerald-800">{formatNumber(aggregationMetrics.totalEnergy, 1)}</div>
                  <div className="text-xs text-emerald-600">kWh</div>
                </div>
                <div className="bg-red-50 rounded-lg p-4 border-2 border-red-200">
                  <div className="text-sm font-semibold text-red-700 mb-1">Total Cost</div>
                  <div className="text-2xl font-bold text-red-800">{formatNumber(aggregationMetrics.totalCost, 0)}</div>
                  <div className="text-xs text-red-600">VNĐ</div>
                </div>
                <div className="bg-blue-50 rounded-lg p-4 border-2 border-blue-200">
                  <div className="text-sm font-semibold text-blue-700 mb-1">Total Revenue</div>
                  <div className="text-2xl font-bold text-blue-800">{formatNumber(aggregationMetrics.totalRevenue, 0)}</div>
                  <div className="text-xs text-blue-600">VNĐ</div>
                </div>
                <div className="bg-purple-50 rounded-lg p-4 border-2 border-purple-200">
                  <div className="text-sm font-semibold text-purple-700 mb-1">Profit</div>
                  <div className="text-2xl font-bold text-purple-800">
                    {formatNumber(aggregationMetrics.totalRevenue - aggregationMetrics.totalCost, 0)}
                  </div>
                  <div className="text-xs text-purple-600">VNĐ</div>
                </div>
                <div className="bg-amber-50 rounded-lg p-4 border-2 border-amber-200">
                  <div className="text-sm font-semibold text-amber-700 mb-1">Utilization</div>
                  <div className="text-2xl font-bold text-amber-800">{formatNumber(aggregationMetrics.utilization, 1)}</div>
                  <div className="text-xs text-amber-600">%</div>
                </div>
              </div>
              <div className="mt-4 text-sm text-slate-600">
                Showing {aggregationMetrics.totalSessions} session(s)
              </div>
            </div>

            {showSessionForm && (
              <div className="bg-white rounded-xl shadow-lg border-2 border-indigo-100 p-6">
                <h3 className="text-xl font-bold text-slate-800 mb-4">Record Charging Session</h3>
                <form onSubmit={handleCreateSession} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Vehicle *</label>
                      <select
                        required
                        value={sessionForm.vehicleId}
                        onChange={(e) => setSessionForm({ ...sessionForm, vehicleId: e.target.value })}
                        className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="">Select vehicle...</option>
                        {vehicles.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.plateNumber} - {v.modelSpec.brand} {v.modelSpec.modelName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Charger Type *</label>
                      <select
                        required
                        value={sessionForm.chargerTypeId}
                        onChange={(e) => setSessionForm({ ...sessionForm, chargerTypeId: e.target.value })}
                        className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="">Select charger...</option>
                        {chargerTypes.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.powerKw} kW)
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Bay ID</label>
                      <input
                        type="text"
                        value={sessionForm.bayId}
                        onChange={(e) => setSessionForm({ ...sessionForm, bayId: e.target.value })}
                        className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="e.g., Bay-01"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Start Time *</label>
                      <input
                        type="datetime-local"
                        required
                        value={sessionForm.startTime}
                        onChange={(e) => setSessionForm({ ...sessionForm, startTime: e.target.value })}
                        className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">End Time</label>
                      <input
                        type="datetime-local"
                        value={sessionForm.endTime}
                        onChange={(e) => setSessionForm({ ...sessionForm, endTime: e.target.value })}
                        className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Measured Energy (kWh) *
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={sessionForm.measuredEnergyKWh}
                        onChange={(e) => setSessionForm({ ...sessionForm, measuredEnergyKWh: e.target.value })}
                        className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder={calculatedEnergy ? `Auto: ${calculatedEnergy.toFixed(2)}` : 'Leave empty to auto-calculate'}
                      />
                      {!sessionForm.measuredEnergyKWh && calculatedEnergy && (
                        <p className="mt-1 text-xs text-slate-500">
                          Auto-calculated: {calculatedEnergy.toFixed(2)} kWh (power × duration × 0.9 efficiency)
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Estimated Energy (kWh) - Only if measured not available
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={sessionForm.estimatedEnergyKWh}
                        onChange={(e) => setSessionForm({ ...sessionForm, estimatedEnergyKWh: e.target.value })}
                        className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        disabled={!!sessionForm.measuredEnergyKWh}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Electricity Cost (VNĐ)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={sessionForm.electricityCost}
                        onChange={(e) => setSessionForm({ ...sessionForm, electricityCost: e.target.value })}
                        className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Revenue (VNĐ)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={sessionForm.revenue}
                        onChange={(e) => setSessionForm({ ...sessionForm, revenue: e.target.value })}
                        className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setShowSessionForm(false)}
                      className="px-6 py-2.5 border-2 border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl"
                    >
                      Record Session
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-lg border-2 border-indigo-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-indigo-500 to-purple-500">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase">Vehicle</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase">Charger</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase">Start Time</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase">End Time</th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-white uppercase">Energy (kWh)</th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-white uppercase">Revenue (VNĐ)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredSessions.slice(0, 50).map((session, idx) => (
                      <tr key={session.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                        <td className="px-6 py-4 text-sm font-bold text-slate-800">
                          {session.vehicle.plateNumber}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-700">{session.chargerType.name}</td>
                        <td className="px-6 py-4 text-sm text-slate-700">
                          {new Date(session.startTime).toLocaleString('vi-VN')}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-700">
                          {session.endTime ? new Date(session.endTime).toLocaleString('vi-VN') : 'Ongoing'}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-700 text-right">
                          {session.measuredEnergyKWh
                            ? formatNumber(session.measuredEnergyKWh, 2)
                            : session.estimatedEnergyKWh
                            ? formatNumber(session.estimatedEnergyKWh, 2) + ' (est)'
                            : '-'}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-700 text-right">
                          {session.revenue ? formatNumber(session.revenue, 0) : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Camera AI Tab */}
        {activeTab === 'camera' && (
          <div className="space-y-6">
            <CameraAISimulation
              vehicles={vehicles}
              modelSpecs={modelSpecs}
              onVehicleDetected={handleCameraDetection}
            />
          </div>
        )}
      </div>
    </div>
  );
}
