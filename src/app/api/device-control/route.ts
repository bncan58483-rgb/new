import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { deviceLogs, deviceStates, devices, members, switchStates } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { publishMQTT } from '@/lib/mqtt';

const controlSchema = z.object({
  deviceName: z.string().min(1),
  action: z.enum(['on', 'off', 'toggle']),
  userId: z.number(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = controlSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({
        success: false,
        message: 'Invalid request',
        errors: validation.error.errors,
      }, { status: 400 });
    }

    const { deviceName, action, userId } = validation.data;

    const member = await db.query.members.findFirst({
      where: eq(members.id, userId),
      with: {
        team: true,
      },
    });

    if (!member) {
      return NextResponse.json({
        success: false,
        message: 'Unauthorized - Invalid user',
      }, { status: 401 });
    }

    const device = await db.query.devices.findFirst({
      where: eq(devices.name, deviceName),
      with: {
        state: true,
        team: true,
      },
    });

    if (!device) {
      return NextResponse.json({
        success: false,
        message: 'Device not found',
      }, { status: 404 });
    }

    if (member.role !== 'admin' && device.teamId !== member.teamId) {
      await db.insert(deviceLogs).values({
        deviceId: device.id,
        memberId: member.id,
        action: 'unauthorized_attempt',
        source: 'manual_app',
        success: false,
        metadata: {
          requestedDevice: deviceName,
          memberTeam: member.teamId,
          deviceTeam: device.teamId,
        },
      });

      return NextResponse.json({
        success: false,
        message: `Access denied. This device belongs to ${device.team?.name}.`,
      }, { status: 403 });
    }

    let finalAction = action;
    if (action === 'toggle') {
      finalAction = device.state?.state ? 'off' : 'on';
    }

    const newState = finalAction === 'on';

    publishMQTT('lab/relay/command', {
      device: deviceName,
      action: finalAction,
      triggeredBy: 'manual_app',
      userId: member.id,
      teamId: device.teamId,
    });

    await db.update(deviceStates)
      .set({
        state: newState,
        source: 'manual_app',
        lastChangedBy: member.id,
        lastChangedAt: new Date(),
      })
      .where(eq(deviceStates.deviceId, device.id));

    await db.insert(deviceLogs).values({
      deviceId: device.id,
      memberId: member.id,
      action: `manual_${finalAction}`,
      source: 'manual_app',
      state: newState,
      success: true,
      metadata: {
        deviceName,
        teamId: device.teamId,
      },
    });

    return NextResponse.json({
      success: true,
      message: `${device.name} turned ${finalAction}`,
      device: {
        name: device.name,
        type: device.type,
        state: newState,
        team: device.team?.name,
      },
    });

  } catch (error) {
    console.error('❌ Device control error:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to control device',
    }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const userId = searchParams.get('userId');
    
    if (!userId) {
      return NextResponse.json({
        error: 'Unauthorized - userId required',
      }, { status: 401 });
    }
    
    const member = await db.query.members.findFirst({
      where: eq(members.id, parseInt(userId)),
    });

    if (!member) {
      return NextResponse.json({
        error: 'Unauthorized - Invalid user',
      }, { status: 401 });
    }

    let allDevices;
    
    if (member.role === 'admin') {
      allDevices = await db.query.devices.findMany({
        with: {
          state: true,
          team: true,
          switchState: true,
        },
      });
    } else {
      allDevices = await db.query.devices.findMany({
        where: eq(devices.teamId, member.teamId),
        with: {
          state: true,
          team: true,
          switchState: true,
        },
      });
    }

    const grouped = {
      fans: allDevices
        .filter(d => d.type === 'fan')
        .map(d => ({
          id: d.id,
          name: d.name,
          state: d.state?.state || false,
          source: d.state?.source || 'unknown',
          team: d.team?.name,
          teamColor: d.team?.color,
          lastChanged: d.state?.lastChangedAt,
          physicalSwitch: d.switchState?.physicalState,
          relayPin: d.relayPin,
        })),
      lights: allDevices
        .filter(d => d.type === 'light')
        .map(d => ({
          id: d.id,
          name: d.name,
          state: d.state?.state || false,
          source: d.state?.source || 'unknown',
          team: d.team?.name,
          teamColor: d.team?.color,
          lastChanged: d.state?.lastChangedAt,
          physicalSwitch: d.switchState?.physicalState,
          relayPin: d.relayPin,
        })),
    };

    return NextResponse.json({
      devices: grouped,
      userRole: member.role,
      userTeam: member.teamId,
    });

  } catch (error) {
    console.error('❌ Error fetching device states:', error);
    return NextResponse.json({
      error: 'Failed to fetch device states',
    }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const apiKey = req.headers.get('x-api-key');
    const expectedKey = process.env.ESP32_API_KEY;

    if (!apiKey || apiKey !== expectedKey) {
      return NextResponse.json({
        error: 'Unauthorized - Invalid API key',
      }, { status: 401 });
    }

    const body = await req.json();
    
    const { deviceName, physicalState, source } = body;

    if (!deviceName || physicalState === undefined) {
      return NextResponse.json({
        error: 'Missing required fields',
      }, { status: 400 });
    }

    const device = await db.query.devices.findFirst({
      where: eq(devices.name, deviceName),
    });

    if (!device) {
      return NextResponse.json({
        error: 'Device not found',
      }, { status: 404 });
    }

    await db.update(deviceStates)
      .set({
        state: physicalState,
        source: source || 'manual_switch',
        lastChangedAt: new Date(),
      })
      .where(eq(deviceStates.deviceId, device.id));

    await db.update(switchStates)
      .set({
        physicalState: physicalState,
        lastSynced: new Date(),
        syncSource: source || 'esp32',
      })
      .where(eq(switchStates.deviceId, device.id));

    await db.insert(deviceLogs).values({
      deviceId: device.id,
      action: `switch_${physicalState ? 'on' : 'off'}`,
      source: 'manual_switch',
      state: physicalState,
      success: true,
      metadata: {
        syncedFrom: source || 'esp32',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Device state synced with physical switch',
    });

  } catch (error) {
    console.error('❌ Switch sync error:', error);
    return NextResponse.json({
      error: 'Failed to sync switch state',
    }, { status: 500 });
  }
}
