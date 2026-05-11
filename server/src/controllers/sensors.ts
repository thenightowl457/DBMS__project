// server/src/controllers/sensors.ts
import { Request, Response } from 'express';
import prisma from '../utils/prisma';

export const updateSensorState = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { Curr_state } = req.body;
  try {
    const sensor = await prisma.sensor.update({
      where: { Sensor_id: parseInt(id as string) },
      data: { Curr_state },
    });

    const io = req.app.get('io');

    // Business Rule: Alert if occupied but no active reservation
    if (Curr_state === 'occupied') {
      const now = new Date();
      const activeRes = await prisma.reservation.findFirst({
        where: {
          Slot_id: sensor.Slot_id,
          R_status: 'ACTIVE',
          Start_time: { lte: now },
          End_time: { gte: now },
        },
      });

      if (!activeRes) {
        io.emit('alert', {
          type: 'UNAUTHORIZED_OCCUPANCY',
          message: `Slot ${sensor.Slot_id} occupied without active reservation!`,
          timestamp: now
        });
      }
    }

    io.emit('sensorUpdate', { Slot_id: sensor.Slot_id, Curr_state });

    res.json(sensor);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update sensor state' });
  }
};
