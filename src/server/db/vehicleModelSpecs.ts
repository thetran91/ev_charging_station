import { prisma } from '../db';
import type { VehicleModelSpec } from '@prisma/client';

export async function listVehicleModelSpecs() {
  return prisma.vehicleModelSpec.findMany({
    orderBy: { brand: 'asc' },
  });
}

export async function getVehicleModelSpecById(id: string) {
  return prisma.vehicleModelSpec.findUnique({
    where: { id },
  });
}

export async function createVehicleModelSpec(data: {
  brand: string;
  modelName: string;
  batteryCapacityKWh: number;
  maxAcPowerKw?: number;
  maxDcPowerKw?: number;
  connectorTypes: string;
}) {
  return prisma.vehicleModelSpec.create({
    data,
  });
}

export async function updateVehicleModelSpec(
  id: string,
  data: Partial<Omit<VehicleModelSpec, 'id' | 'createdAt' | 'updatedAt'>>
) {
  return prisma.vehicleModelSpec.update({
    where: { id },
    data,
  });
}

export async function deleteVehicleModelSpec(id: string) {
  return prisma.vehicleModelSpec.delete({
    where: { id },
  });
}

