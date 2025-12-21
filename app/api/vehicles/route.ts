import { NextResponse } from 'next/server';
import * as vehicles from '@/server/db/vehicles';

export async function GET() {
  try {
    const vehicleList = await vehicles.listVehicles();
    return NextResponse.json(vehicleList);
  } catch (error) {
    console.error('Error fetching vehicles:', error);
    return NextResponse.json({ error: 'Failed to fetch vehicles' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const vehicle = await vehicles.createVehicle({
      plateNumber: body.plateNumber,
      modelSpecId: body.modelSpecId,
      odometerKm: body.odometerKm,
      initialSOHPercent: body.initialSOHPercent,
      initialRULEstimateKm: body.initialRULEstimateKm,
      notes: body.notes,
    });
    return NextResponse.json(vehicle, { status: 201 });
  } catch (error) {
    console.error('Error creating vehicle:', error);
    return NextResponse.json({ error: 'Failed to create vehicle' }, { status: 500 });
  }
}

