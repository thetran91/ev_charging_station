import { prisma } from '../db';
import type { ChargerType } from '@prisma/client';

export async function listChargerTypes() {
  return prisma.chargerType.findMany({
    orderBy: { powerKw: 'asc' },
  });
}

export async function getChargerTypeById(id: string) {
  return prisma.chargerType.findUnique({
    where: { id },
  });
}

export async function createChargerType(data: {
  name: string;
  powerKw: number;
  hardwareCostPerUnit?: number;
}) {
  return prisma.chargerType.create({
    data,
  });
}

export async function updateChargerType(
  id: string,
  data: Partial<Omit<ChargerType, 'id' | 'createdAt' | 'updatedAt'>>
) {
  return prisma.chargerType.update({
    where: { id },
    data,
  });
}

export async function deleteChargerType(id: string) {
  return prisma.chargerType.delete({
    where: { id },
  });
}

