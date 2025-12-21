import { prisma } from '../db';

export async function listVehicles() {
  return prisma.vehicle.findMany({
    include: {
      modelSpec: true,
    },
    orderBy: { plateNumber: 'asc' },
  });
}

export async function getVehicleById(id: string) {
  return prisma.vehicle.findUnique({
    where: { id },
    include: {
      modelSpec: true,
    },
  });
}

export async function createVehicle(data: {
  plateNumber: string;
  modelSpecId: string;
  odometerKm?: number;
  initialSOHPercent?: number;
  initialRULEstimateKm?: number;
  notes?: string;
}) {
  return prisma.vehicle.create({
    data,
    include: {
      modelSpec: true,
    },
  });
}

export async function updateVehicle(
  id: string,
  data: {
    plateNumber?: string;
    modelSpecId?: string;
    odometerKm?: number;
    initialSOHPercent?: number;
    initialRULEstimateKm?: number;
    notes?: string;
  }
) {
  return prisma.vehicle.update({
    where: { id },
    data,
    include: {
      modelSpec: true,
    },
  });
}

export async function deleteVehicle(id: string) {
  return prisma.vehicle.delete({
    where: { id },
  });
}

