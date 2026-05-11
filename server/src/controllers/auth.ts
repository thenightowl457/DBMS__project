// server/src/controllers/auth.ts
import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../utils/prisma';

export const register = async (req: Request, res: Response) => {
  const { DName, Phone, Email, Password } = req.body;
  
  // Validate required fields
  if (!DName || !Phone || !Email || !Password) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    const hashedPassword = await bcrypt.hash(Password, 10);
    const driver = await prisma.driver.create({
      data: {
        DName,
        Phone,
        Email,
        Password: hashedPassword,
      },
    });
    res.status(201).json({ message: 'Driver registered successfully', driverId: driver.DriverId });
  } catch (error: any) {
    console.error('Registration error:', error);
    
    // Check if it's a unique constraint error (email already exists)
    if (error.code === 'P2002') {
      return res.status(400).json({ error: 'Email already registered' });
    }
    
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
};

export const login = async (req: Request, res: Response) => {
  const { Email, Password } = req.body;
  try {
    const driver = await prisma.driver.findUnique({ where: { Email } });
    if (!driver || !(await bcrypt.compare(Password, driver.Password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ driverId: driver.DriverId, email: driver.Email }, process.env.JWT_SECRET!, {
      expiresIn: '24h',
    });
    res.json({ token, driverId: driver.DriverId, name: driver.DName });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
};
