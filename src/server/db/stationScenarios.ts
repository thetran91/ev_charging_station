import { prisma } from '../db';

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

export async function listStationScenarios() {
  return prisma.stationScenario.findMany({
    include: {
      chargerConfigs: {
        include: {
          chargerType: true,
        },
      },
    },
    orderBy: { updatedAt: 'desc' },
  });
}

export async function getStationScenarioById(id: string) {
  return prisma.stationScenario.findUnique({
    where: { id },
    include: {
      chargerConfigs: {
        include: {
          chargerType: true,
        },
      },
    },
  });
}

export async function createStationScenario(data: {
  name: string;
  description?: string;
  configuration: StationScenarioConfiguration;
  chargerConfigs: Array<{
    chargerTypeId: string;
    count: number;
  }>;
  infrastructureCost?: number;
  designAndPermitCost?: number;
  maintenanceCostPerYear?: number;
  otherFixedOpexPerYear?: number;
  projectLifetimeYears?: number;
  discountRatePercent?: number;
}) {
  return prisma.stationScenario.create({
    data: {
      name: data.name,
      description: data.description,
      configuration: JSON.stringify(data.configuration),
      infrastructureCost: data.infrastructureCost,
      designAndPermitCost: data.designAndPermitCost,
      maintenanceCostPerYear: data.maintenanceCostPerYear,
      otherFixedOpexPerYear: data.otherFixedOpexPerYear,
      projectLifetimeYears: data.projectLifetimeYears,
      discountRatePercent: data.discountRatePercent,
      chargerConfigs: {
        create: data.chargerConfigs.map((cc) => ({
          chargerTypeId: cc.chargerTypeId,
          count: cc.count,
        })),
      },
    },
    include: {
      chargerConfigs: {
        include: {
          chargerType: true,
        },
      },
    },
  });
}

export async function updateStationScenario(
  id: string,
  data: {
    name?: string;
    description?: string;
    configuration?: StationScenarioConfiguration;
    chargerConfigs?: Array<{
      chargerTypeId: string;
      count: number;
    }>;
    infrastructureCost?: number;
    designAndPermitCost?: number;
    maintenanceCostPerYear?: number;
    otherFixedOpexPerYear?: number;
    projectLifetimeYears?: number;
    discountRatePercent?: number;
  }
) {
  // First delete existing charger configs if updating
  if (data.chargerConfigs) {
    await prisma.stationScenarioChargerConfig.deleteMany({
      where: { scenarioId: id },
    });
  }

  return prisma.stationScenario.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.configuration !== undefined && {
        configuration: JSON.stringify(data.configuration),
      }),
      ...(data.infrastructureCost !== undefined && { infrastructureCost: data.infrastructureCost }),
      ...(data.designAndPermitCost !== undefined && { designAndPermitCost: data.designAndPermitCost }),
      ...(data.maintenanceCostPerYear !== undefined && { maintenanceCostPerYear: data.maintenanceCostPerYear }),
      ...(data.otherFixedOpexPerYear !== undefined && { otherFixedOpexPerYear: data.otherFixedOpexPerYear }),
      ...(data.projectLifetimeYears !== undefined && { projectLifetimeYears: data.projectLifetimeYears }),
      ...(data.discountRatePercent !== undefined && { discountRatePercent: data.discountRatePercent }),
      ...(data.chargerConfigs && {
        chargerConfigs: {
          create: data.chargerConfigs.map((cc) => ({
            chargerTypeId: cc.chargerTypeId,
            count: cc.count,
          })),
        },
      }),
    },
    include: {
      chargerConfigs: {
        include: {
          chargerType: true,
        },
      },
    },
  });
}

export async function deleteStationScenario(id: string) {
  return prisma.stationScenario.delete({
    where: { id },
  });
}

