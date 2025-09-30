import { db } from '@/lib/db';
import { teams, members, devices, deviceStates, switchStates } from '@/db/schema';
import crypto from 'crypto';

function hashRFID(uid: string): string {
  return crypto.createHash('sha256').update(uid).digest('hex');
}

async function seed() {
  console.log('🌱 Starting database seed...\n');

  try {
    console.log('📋 Creating teams...');
    
    const teamData = [
      { name: 'Robotics Team', description: 'Autonomous robots & AI', color: '#3B82F6' },
      { name: 'IoT Team', description: 'Smart devices & sensors', color: '#10B981' },
      { name: 'Drone Team', description: 'UAV development', color: '#F59E0B' },
      { name: 'Automation Team', description: 'Industrial automation', color: '#EF4444' },
    ];

    const insertedTeams = await db.insert(teams).values(teamData).returning();
    console.log(`✅ Created ${insertedTeams.length} teams\n`);

    console.log('🔌 Creating devices...');
    
    const deviceData = [];
    const relayPinMap = {
      'fan_1': 13,
      'light_1': 12,
      'fan_2': 14,
      'light_2': 27,
      'fan_3': 26,
      'light_3': 25,
      'fan_4': 33,
      'light_4': 32,
    };

    for (let i = 0; i < insertedTeams.length; i++) {
      const team = insertedTeams[i];
      const teamNum = i + 1;
      
      deviceData.push({
        name: `fan_${teamNum}`,
        type: 'fan',
        teamId: team.id,
        relayPin: relayPinMap[`fan_${teamNum}` as keyof typeof relayPinMap],
        description: `${team.name} desk fan`,
      });
      
      deviceData.push({
        name: `light_${teamNum}`,
        type: 'light',
        teamId: team.id,
        relayPin: relayPinMap[`light_${teamNum}` as keyof typeof relayPinMap],
        description: `${team.name} desk light`,
      });
    }

    const insertedDevices = await db.insert(devices).values(deviceData).returning();
    console.log(`✅ Created ${insertedDevices.length} devices\n`);

    console.log('⚡ Initializing device states...');
    
    const stateData = insertedDevices.map(device => ({
      deviceId: device.id,
      state: false,
      source: 'auto' as const,
      autoMode: true,
    }));

    await db.insert(deviceStates).values(stateData);
    
    const switchData = insertedDevices.map(device => ({
      deviceId: device.id,
      physicalState: false,
      syncSource: 'esp32' as const,
    }));
    
    await db.insert(switchStates).values(switchData);
    console.log(`✅ Initialized ${stateData.length} device states\n`);

    console.log('👥 Creating members...');
    
    const memberData = [
      { name: 'Rajesh Kumar', email: 'rajesh@lab.com', rfid: 'A1B2C3D4', teamId: insertedTeams[0].id, role: 'team_lead' },
      { name: 'Priya Sharma', email: 'priya@lab.com', rfid: '11223344', teamId: insertedTeams[0].id },
      { name: 'Amit Patel', email: 'amit@lab.com', rfid: 'AABBCCDD', teamId: insertedTeams[0].id },
      { name: 'Neha Singh', email: 'neha@lab.com', rfid: '55667788', teamId: insertedTeams[0].id },
      
      { name: 'Rohit Verma', email: 'rohit@lab.com', rfid: 'FEDCBA09', teamId: insertedTeams[1].id, role: 'team_lead' },
      { name: 'Sneha Reddy', email: 'sneha@lab.com', rfid: '99887766', teamId: insertedTeams[1].id },
      { name: 'Karan Mehta', email: 'karan@lab.com', rfid: 'AABBCC11', teamId: insertedTeams[1].id },
      { name: 'Pooja Gupta', email: 'pooja@lab.com', rfid: '12345678', teamId: insertedTeams[1].id },
      { name: 'Vikram Joshi', email: 'vikram@lab.com', rfid: '87654321', teamId: insertedTeams[1].id },
      
      { name: 'Arjun Iyer', email: 'arjun@lab.com', rfid: 'DEADBEEF', teamId: insertedTeams[2].id, role: 'team_lead' },
      { name: 'Divya Nair', email: 'divya@lab.com', rfid: 'CAFEBABE', teamId: insertedTeams[2].id },
      { name: 'Sanjay Desai', email: 'sanjay@lab.com', rfid: 'FACADE00', teamId: insertedTeams[2].id },
      { name: 'Ananya Pillai', email: 'ananya@lab.com', rfid: 'BADDCAFE', teamId: insertedTeams[2].id },
      
      { name: 'Rahul Rao', email: 'rahul@lab.com', rfid: '00112233', teamId: insertedTeams[3].id, role: 'team_lead' },
      { name: 'Kavya Menon', email: 'kavya@lab.com', rfid: '44556677', teamId: insertedTeams[3].id },
      { name: 'Aditya Bhat', email: 'aditya@lab.com', rfid: '8899AABB', teamId: insertedTeams[3].id },
      { name: 'Riya Shetty', email: 'riya@lab.com', rfid: 'CCDDEEFF', teamId: insertedTeams[3].id },
      { name: 'Nikhil Kamath', email: 'nikhil@lab.com', rfid: 'FF00FF00', teamId: insertedTeams[3].id },
    ];

    const adminData = {
      name: 'Admin User',
      email: 'admin@lab.com',
      rfid: 'FFFFFFFF',
      teamId: insertedTeams[0].id,
      role: 'admin',
    };

    const allMembers = [...memberData, adminData];
    
    const insertedMembers = await db.insert(members).values(
      allMembers.map(m => ({
        ...m,
        rfidUid: hashRFID(m.rfid),
      }))
    ).returning();

    console.log(`✅ Created ${insertedMembers.length} members (including 1 admin)\n`);

    console.log('\n📊 SEED SUMMARY');
    console.log('=====================================');
    console.log(`Teams:        ${insertedTeams.length}`);
    console.log(`Devices:      ${insertedDevices.length} (${insertedDevices.filter(d => d.type === 'fan').length} fans, ${insertedDevices.filter(d => d.type === 'light').length} lights)`);
    console.log(`Members:      ${insertedMembers.length} (${insertedMembers.filter(m => m.role === 'admin').length} admin, ${insertedMembers.filter(m => m.role === 'team_lead').length} leads)`);
    console.log('=====================================\n');

    console.log('🔑 RFID MAPPING (for testing)');
    console.log('=====================================');
    allMembers.forEach((m, idx) => {
      const teamNum = memberData.findIndex(md => md.email === m.email);
      const teamLabel = teamNum >= 0 ? Math.floor(teamNum / 4) + 1 : 'Admin';
      console.log(`${m.name.padEnd(20)} | ${m.rfid.padEnd(10)} | Team ${teamLabel}`);
    });
    console.log('=====================================\n');

    console.log('⚡ RELAY PIN MAPPING');
    console.log('=====================================');
    Object.entries(relayPinMap).forEach(([device, pin]) => {
      console.log(`${device.padEnd(10)} → GPIO ${pin}`);
    });
    console.log('=====================================\n');

    console.log('✅ Seed completed successfully!');

  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
