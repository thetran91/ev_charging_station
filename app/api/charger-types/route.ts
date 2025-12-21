import { NextResponse } from 'next/server';
import * as chargerTypes from '@/server/db/chargerTypes';

export async function GET() {
  try {
    const types = await chargerTypes.listChargerTypes();
    return NextResponse.json(types);
  } catch (error) {
    console.error('Error fetching charger types:', error);
    return NextResponse.json({ error: 'Failed to fetch charger types' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const chargerType = await chargerTypes.createChargerType({
      name: body.name,
      powerKw: body.powerKw,
      hardwareCostPerUnit: body.hardwareCostPerUnit,
    });
    return NextResponse.json(chargerType, { status: 201 });
  } catch (error) {
    console.error('Error creating charger type:', error);
    return NextResponse.json({ error: 'Failed to create charger type' }, { status: 500 });
  }
}

