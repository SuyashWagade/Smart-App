import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create Wards
  const icu = await prisma.ward.upsert({
    where: { code: 'ICU' },
    update: {},
    create: {
      name: 'Intensive Care Unit',
      code: 'ICU',
      floor: '3',
      building: 'Main Block',
      description: 'Critical care patients ward',
    },
  });

  const emergency = await prisma.ward.upsert({
    where: { code: 'EM' },
    update: {},
    create: {
      name: 'Emergency Department',
      code: 'EM',
      floor: '1',
      building: 'Main Block',
      description: 'Emergency treatment ward',
    },
  });

  const general = await prisma.ward.upsert({
    where: { code: 'GEN' },
    update: {},
    create: {
      name: 'General Ward',
      code: 'GEN',
      floor: '2',
      building: 'Main Block',
      description: 'General patient care ward',
    },
  });

  console.log('✅ Wards created: ICU, Emergency, General');

  // Create Bins - CPCB BMW Rules 2016 categories
  // ICU bins
  await prisma.bin.upsert({
    where: { binCode: 'ICU-YEL-01' },
    update: {},
    create: {
      binCode: 'ICU-YEL-01',
      category: 'Yellow',
      wardId: icu.id,
      location: 'ICU Nurse Station',
      fillLevel: 35,
      capacity: 60,
    },
  });

  await prisma.bin.upsert({
    where: { binCode: 'ICU-RED-01' },
    update: {},
    create: {
      binCode: 'ICU-RED-01',
      category: 'Red',
      wardId: icu.id,
      location: 'ICU Treatment Room',
      fillLevel: 72,
      capacity: 60,
    },
  });

  // Emergency bins
  await prisma.bin.upsert({
    where: { binCode: 'EM-WHT-01' },
    update: {},
    create: {
      binCode: 'EM-WHT-01',
      category: 'White',
      wardId: emergency.id,
      location: 'Emergency Reception',
      fillLevel: 55,
      capacity: 60,
    },
  });

  await prisma.bin.upsert({
    where: { binCode: 'EM-BLU-01' },
    update: {},
    create: {
      binCode: 'EM-BLU-01',
      category: 'Blue',
      wardId: emergency.id,
      location: 'Emergency Pharmacy',
      fillLevel: 20,
      capacity: 60,
    },
  });

  // General ward bins
  await prisma.bin.upsert({
    where: { binCode: 'GEN-YEL-01' },
    update: {},
    create: {
      binCode: 'GEN-YEL-01',
      category: 'Yellow',
      wardId: general.id,
      location: 'General Ward A',
      fillLevel: 88,
      capacity: 60,
    },
  });

  await prisma.bin.upsert({
    where: { binCode: 'GEN-RED-01' },
    update: {},
    create: {
      binCode: 'GEN-RED-01',
      category: 'Red',
      wardId: general.id,
      location: 'General Ward B',
      fillLevel: 10,
      capacity: 60,
    },
  });

  // Mobile bins (attached to vehicles)
  await prisma.bin.upsert({
    where: { binCode: 'MOB-YEL-01' },
    update: {},
    create: {
      binCode: 'MOB-YEL-01',
      category: 'Yellow',
      isMobile: true,
      location: 'Mobile Collection',
      fillLevel: 0,
      capacity: 100,
      lat: 28.6139,
      lng: 77.2090,
    },
  });

  await prisma.bin.upsert({
    where: { binCode: 'MOB-RED-01' },
    update: {},
    create: {
      binCode: 'MOB-RED-01',
      category: 'Red',
      isMobile: true,
      location: 'Mobile Collection',
      fillLevel: 0,
      capacity: 100,
      lat: 28.6139,
      lng: 77.2090,
    },
  });

  console.log('✅ Bins created: 8 bins across ICU, Emergency, General + 2 mobile');

  // Create Vehicles
  const vehicle1 = await prisma.vehicle.upsert({
    where: { vehicleCode: 'MED-BOT-01' },
    update: {},
    create: {
      vehicleCode: 'MED-BOT-01',
      model: 'AutoBot X1 Medical',
      batteryLevel: 85,
      status: 'idle',
      lat: 28.6139,
      lng: 77.2090,
    },
  });

  const vehicle2 = await prisma.vehicle.upsert({
    where: { vehicleCode: 'MED-BOT-02' },
    update: {},
    create: {
      vehicleCode: 'MED-BOT-02',
      model: 'AutoBot X2 Medical',
      batteryLevel: 60,
      status: 'charging',
      lat: 28.6145,
      lng: 77.2095,
    },
  });

  console.log('✅ Vehicles created: MED-BOT-01, MED-BOT-02');

  // Create Devices for vehicles
  await prisma.device.upsert({
    where: { deviceCode: 'DEV-BOT01-SENSOR' },
    update: {},
    create: {
      deviceCode: 'DEV-BOT01-SENSOR',
      type: 'sensor',
      vehicleId: vehicle1.id,
      firmwareVer: '1.2.0',
      status: 'online',
    },
  });

  await prisma.device.upsert({
    where: { deviceCode: 'DEV-BOT01-CAM' },
    update: {},
    create: {
      deviceCode: 'DEV-BOT01-CAM',
      type: 'camera',
      vehicleId: vehicle1.id,
      firmwareVer: '2.1.0',
      status: 'online',
    },
  });

  await prisma.device.upsert({
    where: { deviceCode: 'DEV-BOT02-SENSOR' },
    update: {},
    create: {
      deviceCode: 'DEV-BOT02-SENSOR',
      type: 'sensor',
      vehicleId: vehicle2.id,
      firmwareVer: '1.2.0',
      status: 'online',
    },
  });

  await prisma.device.upsert({
    where: { deviceCode: 'DEV-BOT02-CAM' },
    update: {},
    create: {
      deviceCode: 'DEV-BOT02-CAM',
      type: 'camera',
      vehicleId: vehicle2.id,
      firmwareVer: '2.1.0',
      status: 'offline',
    },
  });

  console.log('✅ Devices created: 4 devices (2 per vehicle)');

  // Create Users
  const hashedAdmin = await bcrypt.hash('admin123', 12);
  const hashedSuper = await bcrypt.hash('super123', 12);
  const hashedHandler = await bcrypt.hash('hand123', 12);
  const hashedAuditor = await bcrypt.hash('audit123', 12);

  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@medwaste.local',
      passwordHash: hashedAdmin,
      role: 'Admin',
      fullName: 'System Administrator',
      phone: '+91-9800000001',
    },
  });

  await prisma.user.upsert({
    where: { username: 'supervisor' },
    update: {},
    create: {
      username: 'supervisor',
      email: 'supervisor@medwaste.local',
      passwordHash: hashedSuper,
      role: 'Supervisor',
      fullName: 'Ward Supervisor',
      phone: '+91-9800000002',
    },
  });

  await prisma.user.upsert({
    where: { username: 'handler' },
    update: {},
    create: {
      username: 'handler',
      email: 'handler@medwaste.local',
      passwordHash: hashedHandler,
      role: 'Handler',
      fullName: 'Waste Handler',
      phone: '+91-9800000003',
    },
  });

  await prisma.user.upsert({
    where: { username: 'auditor' },
    update: {},
    create: {
      username: 'auditor',
      email: 'auditor@medwaste.local',
      passwordHash: hashedAuditor,
      role: 'Auditor',
      fullName: 'Compliance Auditor',
      phone: '+91-9800000004',
    },
  });

  console.log('✅ Users created: admin, supervisor, handler, auditor');

  // Create a sample alert for GEN-YEL-01 (88% full)
  const gelBin = await prisma.bin.findUnique({ where: { binCode: 'GEN-YEL-01' } });
  if (gelBin) {
    await prisma.alert.upsert({
      where: { id: 'seed-alert-001' },
      update: {},
      create: {
        id: 'seed-alert-001',
        type: 'bin_full',
        severity: 'high',
        status: 'open',
        message: `Bin GEN-YEL-01 fill level at 88% - immediate collection required`,
        binId: gelBin.id,
      },
    });
    console.log('✅ Sample alert created for GEN-YEL-01 (88% full)');
  }

  console.log('\n🎉 Seeding complete!\n');
  console.log('Default credentials:');
  console.log('  admin    / admin123  (Admin)');
  console.log('  supervisor / super123 (Supervisor)');
  console.log('  handler  / hand123   (Handler)');
  console.log('  auditor  / audit123  (Auditor)');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

