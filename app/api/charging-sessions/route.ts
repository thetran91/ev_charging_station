import { NextResponse } from 'next/server';
import * as chargingSessions from '@/server/db/chargingSessions';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const vehicleId = searchParams.get('vehicleId');
    
    const sessionList = await chargingSessions.listChargingSessions();
    // Filter by vehicleId if provided (this would ideally be done in the DB layer)
    const filtered = vehicleId
      ? sessionList.filter((s) => s.vehicleId === vehicleId)
      : sessionList;
    return NextResponse.json(filtered);
  } catch (error) {
    console.error('Error fetching charging sessions:', error);
    return NextResponse.json({ error: 'Failed to fetch charging sessions' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const session = await chargingSessions.createChargingSession({
      vehicleId: body.vehicleId,
      chargerTypeId: body.chargerTypeId,
      bayId: body.bayId,
      startTime: new Date(body.startTime),
      endTime: body.endTime ? new Date(body.endTime) : undefined,
      estimatedEnergyKWh: body.estimatedEnergyKWh,
      measuredEnergyKWh: body.measuredEnergyKWh,
      electricityCost: body.electricityCost,
      revenue: body.revenue,
    });
    return NextResponse.json(session, { status: 201 });
  } catch (error) {
    console.error('Error creating charging session:', error);
    return NextResponse.json({ error: 'Failed to create charging session' }, { status: 500 });
  }
}

