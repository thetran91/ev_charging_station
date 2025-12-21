import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Seed Vehicle Model Specs
  console.log('📦 Seeding vehicle model specs...');
  
  const vinfastModels = [
    { brand: 'VinFast', modelName: 'VF3', batteryCapacityKWh: 19, maxAcPowerKw: 3.7, maxDcPowerKw: null, connectorTypes: JSON.stringify(['Type 2 AC', 'CCS2']) },
    { brand: 'VinFast', modelName: 'VF5', batteryCapacityKWh: 37, maxAcPowerKw: 7, maxDcPowerKw: 50, connectorTypes: JSON.stringify(['Type 2 AC', 'CCS2']) },
    { brand: 'VinFast', modelName: 'VF6', batteryCapacityKWh: 60, maxAcPowerKw: 11, maxDcPowerKw: 90, connectorTypes: JSON.stringify(['Type 2 AC', 'CCS2']) },
    { brand: 'VinFast', modelName: 'VF7', batteryCapacityKWh: 75, maxAcPowerKw: 11, maxDcPowerKw: 150, connectorTypes: JSON.stringify(['Type 2 AC', 'CCS2']) },
    { brand: 'VinFast', modelName: 'VF8', batteryCapacityKWh: 88, maxAcPowerKw: 11, maxDcPowerKw: 150, connectorTypes: JSON.stringify(['Type 2 AC', 'CCS2']) },
    { brand: 'VinFast', modelName: 'VF9', batteryCapacityKWh: 123, maxAcPowerKw: 11, maxDcPowerKw: 180, connectorTypes: JSON.stringify(['Type 2 AC', 'CCS2']) },
  ];

  const bydModels = [
    { brand: 'BYD', modelName: 'Atto 3', batteryCapacityKWh: 60, maxAcPowerKw: 11, maxDcPowerKw: 88, connectorTypes: JSON.stringify(['Type 2 AC', 'CCS2']) },
    { brand: 'BYD', modelName: 'Dolphin', batteryCapacityKWh: 44.9, maxAcPowerKw: 7, maxDcPowerKw: 60, connectorTypes: JSON.stringify(['Type 2 AC', 'CCS2']) },
  ];

  const teslaModels = [
    { brand: 'Tesla', modelName: 'Model 3', batteryCapacityKWh: 75, maxAcPowerKw: 11, maxDcPowerKw: 250, connectorTypes: JSON.stringify(['Type 2 AC', 'CCS2', 'Tesla Supercharger']) },
    { brand: 'Tesla', modelName: 'Model Y', batteryCapacityKWh: 75, maxAcPowerKw: 11, maxDcPowerKw: 250, connectorTypes: JSON.stringify(['Type 2 AC', 'CCS2', 'Tesla Supercharger']) },
  ];

  const allModels = [...vinfastModels, ...bydModels, ...teslaModels];

  for (const model of allModels) {
    await prisma.vehicleModelSpec.upsert({
      where: {
        id: `${model.brand}-${model.modelName}`.toLowerCase().replace(/\s+/g, '-'),
      },
      update: model,
      create: {
        id: `${model.brand}-${model.modelName}`.toLowerCase().replace(/\s+/g, '-'),
        ...model,
      },
    });
  }

  console.log(`✅ Seeded ${allModels.length} vehicle model specs`);

  // Seed Charger Types
  console.log('🔌 Seeding charger types...');

  const chargerTypes = [
    { name: 'AC 7 kW', powerKw: 7, hardwareCostPerUnit: 5000000 },
    { name: 'AC 11 kW', powerKw: 11, hardwareCostPerUnit: 7000000 },
    { name: 'AC 22 kW', powerKw: 22, hardwareCostPerUnit: 12000000 },
    { name: 'DC 30 kW', powerKw: 30, hardwareCostPerUnit: 150000000 },
    { name: 'DC 60 kW', powerKw: 60, hardwareCostPerUnit: 250000000 },
    { name: 'DC 120 kW', powerKw: 120, hardwareCostPerUnit: 450000000 },
  ];

  for (const charger of chargerTypes) {
    await prisma.chargerType.upsert({
      where: { name: charger.name },
      update: charger,
      create: charger,
    });
  }

  console.log(`✅ Seeded ${chargerTypes.length} charger types`);

  console.log('🎉 Seed completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

