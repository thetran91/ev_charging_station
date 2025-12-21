import { prisma } from '../db';

export async function listBatteryHealthSnapshots(vehicleId?: string) {
  return prisma.batteryHealthSnapshot.findMany({
    where: vehicleId ? { vehicleId } : undefined,
    include: {
      vehicle: {
        include: {
          modelSpec: true,
        },
      },
    },
    orderBy: { timestamp: 'desc' },
  });
}

export async function getBatteryHealthSnapshotById(id: string) {
  return prisma.batteryHealthSnapshot.findUnique({
    where: { id },
    include: {
      vehicle: {
        include: {
          modelSpec: true,
        },
      },
    },
  });
}

export async function createBatteryHealthSnapshot(data: {
  vehicleId: string;
  timestamp?: Date;
  sohPercent: number;
  rulKmEstimate?: number;
  rulTimeDaysEstimate?: number;
  notes?: string;
}) {
  return prisma.batteryHealthSnapshot.create({
    data,
    include: {
      vehicle: {
        include: {
          modelSpec: true,
        },
      },
    },
  });
}

export async function updateBatteryHealthSnapshot(
  id: string,
  data: {
    timestamp?: Date;
    sohPercent?: number;
    rulKmEstimate?: number;
    rulTimeDaysEstimate?: number;
    notes?: string;
  }
) {
  return prisma.batteryHealthSnapshot.update({
    where: { id },
    data,
    include: {
      vehicle: {
        include: {
          modelSpec: true,
        },
      },
    },
  });
}

export async function deleteBatteryHealthSnapshot(id: string) {
  return prisma.batteryHealthSnapshot.delete({
    where: { id },
  });
}

