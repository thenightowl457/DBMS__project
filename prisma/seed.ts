// prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('password123', 10);

  // 1. Create Drivers
  const drivers = [];
  for (let i = 1; i <= 5; i++) {
    const driver = await prisma.driver.create({
      data: {
        DName: `Driver ${i}`,
        Phone: `987654321${i}`,
        Email: `driver${i}@example.com`,
        Password: hashedPassword,
      },
    });
    drivers.push(driver);
  }

  // 2. Create Vehicles
  const vehicleTypes = ['car', 'bike', 'EV'];
  const vehicles = [];
  for (let i = 0; i < 3; i++) {
    const vehicle = await prisma.vehicle.create({
      data: {
        License_Plate: `ABC-${100 + i}`,
        V_type: vehicleTypes[i % 3],
        Model: `Model ${String.fromCharCode(65 + i)}`,
        DriverId: drivers[i].DriverId,
      },
    });
    vehicles.push(vehicle);
  }

  // 3. Create Parking Lots
  const lots = [];
  for (let i = 1; i <= 2; i++) {
    const lot = await prisma.parkingLot.create({
      data: {
        Lot_name: `Main Lot ${i === 1 ? 'North' : 'South'}`,
        Address: `${100 * i} Parking St, City`,
        Total_cap: 20,
      },
    });
    lots.push(lot);

    // 4. Create Slots and Sensors for each lot
    for (let j = 1; j <= 20; j++) {
      const sType = j <= 10 ? 'car' : j <= 15 ? 'bike' : 'EV';
      const slot = await prisma.parkingSlot.create({
        data: {
          Slot_number: `${i === 1 ? 'N' : 'S'}-${j}`,
          S_type: sType,
          Lot_id: lot.Lot_id,
        },
      });

      await prisma.sensor.create({
        data: {
          Sensor_type: 'Ultrasonic',
          Curr_state: 'free',
          Slot_id: slot.Slot_id,
        },
      });
    }
  }

  // 5. Sample Reservations
  await prisma.reservation.create({
    data: {
      R_status: 'ACTIVE',
      Start_time: new Date(),
      End_time: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours later
      DriverId: drivers[0].DriverId,
      V_id: vehicles[0].V_id,
      Slot_id: 1, // Assuming ID 1 exists
    },
  });

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
