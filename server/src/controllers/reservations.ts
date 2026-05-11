// server/src/controllers/reservations.ts
import { Request, Response } from 'express';
import prisma from '../utils/prisma';

const RATES: Record<string, number> = {
  bike: 20,
  car: 50,
  EV: 80,
};

export const createReservation = async (req: Request, res: Response) => {
  const { Start_time, End_time, DriverId, V_id, Slot_id } = req.body;
  try {
    const start = new Date(Start_time);
    const end = new Date(End_time);

    // 1. Check if slot is occupied by sensor
    const slot = await prisma.parkingSlot.findUnique({
      where: { Slot_id },
      include: { Sensor: true },
    });
    if (slot?.Sensor?.Curr_state === 'occupied') {
      return res.status(400).json({ error: 'Slot is currently occupied' });
    }

    // 2. Check for overlapping reservations
    const overlapping = await prisma.reservation.findFirst({
      where: {
        Slot_id,
        R_status: { in: ['PENDING', 'ACTIVE'] },
        OR: [
          { Start_time: { lt: end }, End_time: { gt: start } },
        ],
      },
    });

    if (overlapping) {
      return res.status(400).json({ error: 'Slot is already reserved for this time range' });
    }

    // 3. Calculate amount
    const diffMs = end.getTime() - start.getTime();
    const diffHrs = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60))); // Min 1 hour
    const rate = RATES[slot?.S_type] || 50;
    const amount = diffHrs * rate;

    // 4. Create Reservation and Payment
    const reservation = await prisma.reservation.create({
      data: {
        Start_time: start,
        End_time: end,
        R_status: 'PENDING',
        DriverId,
        V_id,
        Slot_id,
        Payment: {
          create: {
            Amount: amount,
            Method: 'PENDING',
            P_status: 'PENDING',
          },
        },
      },
    });

    res.status(201).json(reservation);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create reservation' });
  }
};

export const getDriverReservations = async (req: Request, res: Response) => {
  const { driverId } = req.params;
  try {
    const reservations = await prisma.reservation.findMany({
      where: { DriverId: parseInt(driverId as string) },
      include: { Slot: { include: { Lot: true } }, Vehicle: true, Payment: true },
    });
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reservations' });
  }
};

export const cancelReservation = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await prisma.reservation.update({
      where: { Res_id: parseInt(id as string) },
      data: { R_status: 'CANCELLED' },
    });
    res.json({ message: 'Reservation cancelled' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to cancel reservation' });
  }
};
