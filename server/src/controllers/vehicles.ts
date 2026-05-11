// server/src/controllers/vehicles.ts
import { Request, Response } from 'express';
import prisma from '../utils/prisma';

export const getDriverVehicles = async (req: Request, res: Response) => {
  const { driverId } = req.params;
  try {
    const vehicles = await prisma.vehicle.findMany({
      where: { DriverId: parseInt(driverId as string) },
    });
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch vehicles' });
  }
};

export const createVehicle = async (req: Request, res: Response) => {
  // Frontend se jo bhi key aaye, hum use sahi backend keys mein map karenge
  const { licensePlate, v_type, model, driverId, License_Plate, V_type, Model, DriverId } = req.body;

  try {
    const vehicle = await prisma.vehicle.create({
      data: {
        // Frontend 'licensePlate' ya backend 'License_Plate' dono handle honge
        License_Plate: License_Plate || licensePlate,
        V_type: V_type || v_type || 'car', // Default 'car' agar nahi aaya toh
        Model: Model || model,
        DriverId: parseInt(DriverId || driverId), // Pakka integer mein convert kiya
      },
    });
    res.status(201).json(vehicle);
  } catch (error) {
    console.error("Vehicle Creation Error:", error);
    res.status(400).json({ error: 'License plate already exists or invalid data' });
  }
};