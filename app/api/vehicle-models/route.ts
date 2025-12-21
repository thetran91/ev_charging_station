import { NextResponse } from 'next/server';
import * as vehicleModelSpecs from '@/server/db/vehicleModelSpecs';

export async function GET() {
  try {
    const models = await vehicleModelSpecs.listVehicleModelSpecs();
    return NextResponse.json(models);
  } catch (error) {
    console.error('Error fetching vehicle models:', error);
    return NextResponse.json({ error: 'Failed to fetch vehicle models' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const model = await vehicleModelSpecs.createVehicleModelSpec({
      brand: body.brand,
      modelName: body.modelName,
      batteryCapacityKWh: body.batteryCapacityKWh,
      maxAcPowerKw: body.maxAcPowerKw,
      maxDcPowerKw: body.maxDcPowerKw,
      connectorTypes: JSON.stringify(body.connectorTypes || []),
    });
    return NextResponse.json(model, { status: 201 });
  } catch (error) {
    console.error('Error creating vehicle model:', error);
    return NextResponse.json({ error: 'Failed to create vehicle model' }, { status: 500 });
  }
}

