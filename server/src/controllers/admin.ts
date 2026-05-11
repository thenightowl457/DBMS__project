// server/src/controllers/admin.ts
import { Request, Response } from 'express';
import prisma from '../utils/prisma';

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const totalRevenue = await prisma.payment.aggregate({
      where: { P_status: 'COMPLETED' },
      _sum: { Amount: true },
    });

    const activeReservations = await prisma.reservation.count({
      where: { R_status: 'ACTIVE' },
    });

    const totalSlots = await prisma.parkingSlot.count();
    const occupiedSlots = await prisma.sensor.count({
      where: { Curr_state: 'occupied' },
    });

    const occupancyRate = totalSlots > 0 ? (occupiedSlots / totalSlots) * 100 : 0;

    res.json({
      totalRevenue: totalRevenue._sum.Amount || 0,
      activeReservations,
      occupancyRate: Math.round(occupancyRate),
      totalSlots,
      occupiedSlots,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
};

export const getRevenueTrend = async (req: Request, res: Response) => {
  try {
    const { days = 30 } = req.query;
    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - parseInt(days as string));

    const revenueData = await prisma.payment.findMany({
      where: {
        P_status: 'COMPLETED',
        Created_at: {
          gte: daysAgo,
        },
      },
      select: {
        Amount: true,
        Created_at: true,
      },
      orderBy: {
        Created_at: 'asc',
      },
    });

    // Group by date and sum amounts
    const groupedData = revenueData.reduce((acc: any, payment) => {
      const date = payment.Created_at.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = 0;
      }
      acc[date] += payment.Amount;
      return acc;
    }, {});

    const trend = Object.entries(groupedData).map(([date, amount]) => ({
      date,
      revenue: amount,
    }));

    res.json(trend);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch revenue trend' });
  }
};
