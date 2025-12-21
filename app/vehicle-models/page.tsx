'use client';

import { useState, useEffect } from 'react';
import type { VehicleModelSpec } from '@/lib/domain';
import { formatNumber } from '../utils/format';

export default function VehicleModelsPage() {
  const [models, setModels] = useState<VehicleModelSpec[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    brand: '',
    modelName: '',
    batteryCapacityKWh: '',
    maxAcPowerKw: '',
    maxDcPowerKw: '',
    connectorTypes: '',
  });

  useEffect(() => {
    loadModels();
  }, []);

  async function loadModels() {
    try {
      const res = await fetch('/api/vehicle-models');
      const data = await res.json();
      setModels(data);
    } catch (error) {
      console.error('Error loading models:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const connectorTypesArray = formData.connectorTypes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch('/api/vehicle-models', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brand: formData.brand,
          modelName: formData.modelName,
          batteryCapacityKWh: parseFloat(formData.batteryCapacityKWh),
          maxAcPowerKw: formData.maxAcPowerKw ? parseFloat(formData.maxAcPowerKw) : undefined,
          maxDcPowerKw: formData.maxDcPowerKw ? parseFloat(formData.maxDcPowerKw) : undefined,
          connectorTypes: connectorTypesArray,
        }),
      });

      if (res.ok) {
        await loadModels();
        setShowAddForm(false);
        setFormData({
          brand: '',
          modelName: '',
          batteryCapacityKWh: '',
          maxAcPowerKw: '',
          maxDcPowerKw: '',
          connectorTypes: '',
        });
      }
    } catch (error) {
      console.error('Error creating model:', error);
      alert('Failed to create vehicle model');
    }
  }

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
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
              Vehicle Model Library
            </h1>
            <p className="text-slate-600">Manage vehicle model specifications</p>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all"
          >
            {showAddForm ? 'Cancel' : '+ Add Model'}
          </button>
        </div>

        {showAddForm && (
          <div className="mb-8 bg-white rounded-xl shadow-lg border-2 border-indigo-100 p-6">
            <h2 className="text-2xl font-bold text-slate-800 mb-4">Add New Vehicle Model</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Brand *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-400"
                    placeholder="e.g., VinFast"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Model Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.modelName}
                    onChange={(e) => setFormData({ ...formData, modelName: e.target.value })}
                    className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-400"
                    placeholder="e.g., VF8"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Battery Capacity (kWh) *
                  </label>
                  <input
                    type="number"
                    required
                    step="0.1"
                    value={formData.batteryCapacityKWh}
                    onChange={(e) => setFormData({ ...formData, batteryCapacityKWh: e.target.value })}
                    className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-400"
                    placeholder="e.g., 88"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Max AC Power (kW)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.maxAcPowerKw}
                    onChange={(e) => setFormData({ ...formData, maxAcPowerKw: e.target.value })}
                    className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-400"
                    placeholder="e.g., 11"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Max DC Power (kW)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.maxDcPowerKw}
                    onChange={(e) => setFormData({ ...formData, maxDcPowerKw: e.target.value })}
                    className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-400"
                    placeholder="e.g., 150"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Connector Types (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={formData.connectorTypes}
                    onChange={(e) => setFormData({ ...formData, connectorTypes: e.target.value })}
                    className="w-full px-4 py-2.5 border-2 border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-400"
                    placeholder="e.g., Type 2 AC, CCS2"
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all"
                >
                  Create Model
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
                  <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">
                    Brand
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">
                    Model
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-white uppercase tracking-wider">
                    Battery (kWh)
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-white uppercase tracking-wider">
                    Max AC (kW)
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-white uppercase tracking-wider">
                    Max DC (kW)
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">
                    Connectors
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-100">
                {models.map((model, index) => {
                  const connectors = JSON.parse(model.connectorTypes || '[]') as string[];
                  return (
                    <tr
                      key={model.id}
                      className={index % 2 === 0 ? 'bg-white' : 'bg-indigo-50/50'}
                    >
                      <td className="px-6 py-4 text-sm font-bold text-slate-800">
                        {model.brand}
                      </td>
                      <td className="px-6 py-4 text-sm font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                        {model.modelName}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700 text-right">
                        {formatNumber(model.batteryCapacityKWh, 1)}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700 text-right">
                        {model.maxAcPowerKw ? formatNumber(model.maxAcPowerKw, 1) : '-'}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700 text-right">
                        {model.maxDcPowerKw ? formatNumber(model.maxDcPowerKw, 1) : '-'}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {connectors.join(', ') || '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

