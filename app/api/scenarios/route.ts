import { NextResponse } from 'next/server';
import * as scenarios from '@/server/db/stationScenarios';

export async function GET() {
  try {
    const scenarioList = await scenarios.listStationScenarios();
    // Parse configuration JSON for each scenario
    const scenariosWithParsedConfig = scenarioList.map((s) => ({
      ...s,
      configuration: JSON.parse(s.configuration as unknown as string),
    }));
    return NextResponse.json(scenariosWithParsedConfig);
  } catch (error) {
    console.error('Error fetching scenarios:', error);
    return NextResponse.json({ error: 'Failed to fetch scenarios' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const scenario = await scenarios.createStationScenario({
      name: body.name,
      description: body.description,
      configuration: body.configuration,
      chargerConfigs: body.chargerConfigs,
      infrastructureCost: body.infrastructureCost,
      designAndPermitCost: body.designAndPermitCost,
      maintenanceCostPerYear: body.maintenanceCostPerYear,
      otherFixedOpexPerYear: body.otherFixedOpexPerYear,
      projectLifetimeYears: body.projectLifetimeYears,
      discountRatePercent: body.discountRatePercent,
    });
    // Parse configuration JSON
    const scenarioWithParsedConfig = {
      ...scenario,
      configuration: JSON.parse(scenario.configuration as unknown as string),
    };
    return NextResponse.json(scenarioWithParsedConfig, { status: 201 });
  } catch (error) {
    console.error('Error creating scenario:', error);
    return NextResponse.json({ error: 'Failed to create scenario' }, { status: 500 });
  }
}

