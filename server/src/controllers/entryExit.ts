// server/src/controllers/entryExit.ts
import { Request, Response } from 'express';
import prisma from '../utils/prisma';

const RATES: Record<string, number> = {
  bike: 20,
  car: 50,
  EV: 80,
};

export const logEntry = async (req: Request, res: Response) => {
  const { V_id, Slot_id } = req.body;
  try {
    // 1. Check for active reservation
    const reservation = await prisma.reservation.findFirst({
      where: {
        V_id,
        Slot_id,
        R_status: 'PENDING', // Should be pending or active
      },
    });

    if (!reservation) {
      return res.status(400).json({ error: 'No active reservation found for this vehicle/slot' });
    }

    // 2. Create Log
    const log = await prisma.entryExitLog.create({
      data: {
        V_id,
        Slot_id,
        Entry_time: new Date(),
      },
    });

    // 3. Update reservation status
    await prisma.reservation.update({
      where: { Res_id: reservation.Res_id },
      data: { R_status: 'ACTIVE' },
    });

    // 4. Update sensor state (manual simulation of IoT)
    await prisma.sensor.update({
      where: { Slot_id },
      data: { Curr_state: 'occupied' },
    });

    // Emit socket update
    const io = req.app.get('io');
    io.emit('sensorUpdate', { Slot_id, Curr_state: 'occupied' });

    res.status(201).json(log);
  } catch (error) {
    res.status(500).json({ error: 'Failed to log entry' });
  }
};

export const logExit = async (req: Request, res: Response) => {
  const { Log_id } = req.body;
  try {
    const log = await prisma.entryExitLog.findUnique({
      where: { Log_id },
      include: { Slot: true, Vehicle: true },
    });

    if (!log) return res.status(404).json({ error: 'Log not found' });

    const exitTime = new Date();
    const entryTime = new Date(log.Entry_time);
    const diffMs = exitTime.getTime() - entryTime.getTime();
    const diffHrs = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60))); // Min 1 hour

    const rate = RATES[log.Slot.S_type] || 50;
    const amount = diffHrs * rate;

    // Update log
    const updatedLog = await prisma.entryExitLog.update({
      where: { Log_id },
      data: { Exit_time: exitTime },
    });

    // Find reservation to update payment
    const reservation = await prisma.reservation.findFirst({
      where: {
        V_id: log.V_id,
        Slot_id: log.Slot_id,
        R_status: 'ACTIVE',
      },
    });

    if (reservation) {
      await prisma.reservation.update({
        where: { Res_id: reservation.Res_id },
        data: { R_status: 'COMPLETED' },
      });

      await prisma.payment.update({
        where: { Res_id: reservation.Res_id },
        data: {
          Amount: amount,
          P_status: 'COMPLETED',
          Method: 'CARD', // Default for simulation
        },
      });
    }

    // Update sensor state
    await prisma.sensor.update({
      where: { Slot_id: log.Slot_id },
      data: { Curr_state: 'free' },
    });

    const io = req.app.get('io');
    io.emit('sensorUpdate', { Slot_id: log.Slot_id, Curr_state: 'free' });

    res.json({ log: updatedLog, amount });
  } catch (error) {
    res.status(500).json({ error: 'Failed to log exit' });
  }
};
