// server/src/controllers/lots.ts
import { Request, Response } from 'express';
import prisma from '../utils/prisma';

export const getLots = async (req: Request, res: Response) => {
  try {
    const lots = await prisma.parkingLot.findMany({
      include: {
        _count: {
          select: { Slots: true },
        },
        Slots: {
          include: { Sensor: true },
        },
      },
    });

    const result = lots.map((lot) => {
      const available = lot.Slots.filter((s) => s.Sensor?.Curr_state === 'free' || !s.Sensor).length;
      return {
        ...lot,
        availableCount: available,
      };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch lots' });
  }
};

export const getSlotsByLot = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const slots = await prisma.parkingSlot.findMany({
      where: { Lot_id: parseInt(id as string) },
      include: { Sensor: true },
    });
    const normalizedSlots = slots.map((slot) => ({
      ...slot,
      Sensor: slot.Sensor ?? { Sensor_id: 0, Sensor_type: 'unknown', Curr_state: 'free', Slot_id: slot.Slot_id },
    }));
    res.json(normalizedSlots);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch slots' });
  }
};
