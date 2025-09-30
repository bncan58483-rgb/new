# Robotics Lab Control System

A team-based access control and device management system built with Next.js, PostgreSQL, and MQTT for IoT device integration.

## Overview

This system manages robotics lab access using RFID cards and controls devices (fans, lights) based on team occupancy. It features:

- **Team-based access control**: RFID authentication with team assignment
- **Automated device control**: Devices turn on/off based on team member presence
- **Manual override**: Physical switches and web dashboard control
- **Real-time monitoring**: MQTT integration with ESP32 devices
- **Activity logging**: Complete audit trail of all actions

## Technology Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Drizzle ORM
- **IoT**: MQTT protocol for ESP32 devices
- **UI Components**: Radix UI, shadcn/ui

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL database
- MQTT broker (optional, for hardware integration)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration:
```env
DATABASE_URL=postgresql://user:password@host:5432/database
MQTT_BROKER_URL=mqtt://broker.example.com:1883
MQTT_USERNAME=your_username
MQTT_PASSWORD=your_password
JWT_SECRET=your-secret-key
ESP32_API_KEY=your-esp32-api-key
```

3. Set up the database:
```bash
# Generate migration files
npm run db:generate

# Push schema to database
npm run db:push

# (Optional) Seed with sample data
npm run db:seed
```

4. Run the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5000`

## Project Structure

```
├── src/
│   ├── app/              # Next.js App Router
│   │   ├── api/          # API routes
│   │   ├── layout.tsx    # Root layout
│   │   └── page.tsx      # Home page
│   ├── components/       # React components
│   │   └── ui/           # UI components
│   ├── db/
│   │   ├── schema.ts     # Database schema
│   │   └── migrations/   # Migration files
│   ├── lib/
│   │   ├── db.ts         # Database connection
│   │   └── utils.ts      # Utilities
│   └── types/            # TypeScript types
├── devdocs/              # Documentation and examples
├── drizzle.config.ts     # Drizzle ORM config
├── next.config.js        # Next.js config
└── tailwind.config.ts    # Tailwind CSS config
```

## Database Schema

### Core Tables

- **teams**: Team information and settings
- **members**: Lab members with RFID card mappings
- **devices**: Physical devices (fans, lights) assigned to teams
- **device_states**: Real-time device states
- **lab_sessions**: Entry/exit tracking
- **device_logs**: Audit trail of all device actions
- **system_health**: ESP32 device health monitoring
- **switch_states**: Physical switch positions

## API Routes

- `GET /api/health` - Health check endpoint
- Additional routes for RFID scanning, device control, and monitoring (to be implemented)

## Hardware Integration

The system is designed to work with:

- **ESP32-1**: RFID reader (RC522)
- **ESP32-2**: Relay controller for devices
- **8-channel relay module**: Controls fans and lights
- **MQTT broker**: Facilitates communication

See `/devdocs` for detailed hardware setup guides and ESP32 firmware code.

## Development

### Available Scripts

- `npm run dev` - Start development server (port 5000)
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run db:generate` - Generate database migrations
- `npm run db:push` - Push schema to database
- `npm run db:studio` - Open Drizzle Studio

### Environment Configuration

The app is configured to work in Replit with:
- Port 5000 binding
- 0.0.0.0 host for external access
- No-cache headers for development
- Allowed origins for server actions

## Features to Implement

Based on the documentation in `/devdocs`, the following features can be added:

1. **Authentication System**: JWT-based login for admin/team leads
2. **Dashboard**: Team activity monitoring and analytics
3. **Device Control**: Manual device management interface
4. **Member Management**: Add/edit/remove members and RFID cards
5. **Analytics**: Usage charts and reports
6. **MQTT Integration**: Real-time ESP32 communication
7. **Mobile App**: PWA for member access

## Documentation

Detailed documentation is available in the `/devdocs` folder:
- `/devdocs/claude/` - Complete system architecture and code examples
- `/devdocs/claude2/` - Team-based implementation guides
- `/devdocs/next/` - Feasibility analysis and considerations

## License

Private project
