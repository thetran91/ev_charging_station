import { prisma } from '../db';

export async function listChargingSessions() {
  return prisma.chargingSession.findMany({
    include: {
      vehicle: {
        include: {
          modelSpec: true,
        },
      },
      chargerType: true,
    },
    orderBy: { startTime: 'desc' },
  });
}

export async function getChargingSessionById(id: string) {
  return prisma.chargingSession.findUnique({
    where: { id },
    include: {
      vehicle: {
        include: {
          modelSpec: true,
        },
      },
      chargerType: true,
    },
  });
}

export async function createChargingSession(data: {
  vehicleId: string;
  chargerTypeId: string;
  bayId?: string;
  startTime: Date;
  endTime?: Date;
  estimatedEnergyKWh?: number;
  measuredEnergyKWh?: number;
  electricityCost?: number;
  revenue?: number;
}) {
  return prisma.chargingSession.create({
    data,
    include: {
      vehicle: {
        include: {
          modelSpec: true,
        },
      },
      chargerType: true,
    },
  });
}

export async function updateChargingSession(
  id: string,
  data: {
    vehicleId?: string;
    chargerTypeId?: string;
    bayId?: string;
    startTime?: Date;
    endTime?: Date;
    estimatedEnergyKWh?: number;
    measuredEnergyKWh?: number;
    electricityCost?: number;
    revenue?: number;
  }
) {
  return prisma.chargingSession.update({
    where: { id },
    data,
    include: {
      vehicle: {
        include: {
          modelSpec: true,
        },
      },
      chargerType: true,
    },
  });
}

export async function deleteChargingSession(id: string) {
  return prisma.chargingSession.delete({
    where: { id },
  });
}

