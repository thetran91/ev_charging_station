import { NextResponse } from 'next/server';
import * as batteryHealth from '@/server/db/batteryHealthSnapshots';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const vehicleId = searchParams.get('vehicleId');
    
    const snapshots = await batteryHealth.listBatteryHealthSnapshots(vehicleId || undefined);
    return NextResponse.json(snapshots);
  } catch (error) {
    console.error('Error fetching battery health snapshots:', error);
    return NextResponse.json({ error: 'Failed to fetch battery health snapshots' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const snapshot = await batteryHealth.createBatteryHealthSnapshot({
      vehicleId: body.vehicleId,
      timestamp: body.timestamp ? new Date(body.timestamp) : undefined,
      sohPercent: body.sohPercent,
      rulKmEstimate: body.rulKmEstimate,
      rulTimeDaysEstimate: body.rulTimeDaysEstimate,
      notes: body.notes,
    });
    return NextResponse.json(snapshot, { status: 201 });
  } catch (error) {
    console.error('Error creating battery health snapshot:', error);
    return NextResponse.json({ error: 'Failed to create battery health snapshot' }, { status: 500 });
  }
}

