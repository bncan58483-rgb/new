# Robotics Lab Control System - Replit Setup

## Project Overview

This is a **Robotics Lab Access Control and Device Management System** built with Next.js 14, PostgreSQL, and MQTT for IoT integration. The system manages lab access using RFID cards and automatically controls devices (fans, lights) based on team member presence.

## Technology Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Radix UI
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Drizzle ORM
- **IoT**: MQTT protocol for ESP32 device communication
- **Package Manager**: npm

## Current Setup

### Installed Dependencies

- Next.js 14.1.0 with TypeScript
- Drizzle ORM with @neondatabase/serverless
- Radix UI components for UI
- MQTT client for IoT communication
- JWT (jose) for authentication
- Recharts for analytics
- Tailwind CSS with animations

### Project Structure

```
├── src/
│   ├── app/              # Next.js App Router
│   │   ├── api/          # API routes (health check implemented)
│   │   ├── layout.tsx    # Root layout with fonts
│   │   └── page.tsx      # Home page
│   ├── components/ui/    # UI components
│   ├── db/
│   │   └── schema.ts     # Complete database schema (8 tables)
│   ├── lib/
│   │   ├── db.ts         # Database connection
│   │   └── utils.ts      # Utility functions
│   └── types/            # TypeScript types
├── devdocs/              # Complete documentation and examples
├── drizzle.config.ts     # Drizzle ORM configuration
├── next.config.js        # Next.js config (Replit-ready)
└── .env.local            # Environment variables
```

### Database Schema

The system includes 8 interconnected tables:
- `teams` - Team information
- `members` - Lab members with RFID mappings
- `devices` - Physical devices (fans, lights)
- `device_states` - Real-time device states
- `lab_sessions` - Entry/exit tracking
- `device_logs` - Audit trail
- `system_health` - ESP32 monitoring
- `switch_states` - Manual switch positions

## Configuration

### Environment Variables

Located in `.env.local`:
- `DATABASE_URL` - PostgreSQL connection (needs to be set)
- `MQTT_BROKER_URL` - MQTT broker for ESP32 (optional)
- `JWT_SECRET` - For authentication
- `ESP32_API_KEY` - ESP32 authentication

### Development Server

The app runs on **port 5000** with:
- Host: `0.0.0.0` (for Replit access)
- No-cache headers (for development)
- Allowed origins: `*` (for server actions)

**Workflow**: "Server" runs `npm run dev`

## How to Use

### First Time Setup

1. **Database Setup** (when available):
   ```bash
   npm run db:generate  # Generate migrations
   npm run db:push      # Push to database
   npm run db:seed      # Seed with sample data
   ```

2. **Update .env.local** with your database connection

3. **Restart Workflow** to apply changes

### Development

- Server runs automatically via workflow
- Access at the Replit webview
- API health check: `/api/health`

### Available Scripts

- `npm run dev` - Development server
- `npm run build` - Production build
- `npm run db:generate` - Generate migrations
- `npm run db:push` - Push schema
- `npm run db:studio` - Database GUI

## Features Status

✅ **Implemented**:
- Next.js project structure
- Database schema (8 tables)
- Tailwind CSS styling
- Basic routing and layout
- Health check API
- Replit configuration

📋 **To Implement** (documented in /devdocs):
- Authentication system
- Dashboard UI
- Device control interface
- RFID scan API
- MQTT integration
- Member management
- Analytics

## Documentation

Comprehensive documentation is in `/devdocs`:
- `/devdocs/claude/` - Full architecture and examples
- `/devdocs/claude2/` - Team-based implementation
- `/devdocs/next/` - Feasibility analysis

## Hardware Integration

System designed for:
- ESP32-1: RFID reader (RC522)
- ESP32-2: Relay controller
- 8-channel relay module
- MQTT broker

Firmware code and wiring diagrams available in `/devdocs/claude2/`

## Notes

- Drizzle config uses v0.20 syntax (`driver: 'pg'`)
- Frontend configured for Replit proxy
- MQTT is optional for development
- Database connection required for full functionality

## User Preferences

None specified yet. Add preferences here as they emerge.

## Recent Changes

- **2025-09-30**: GitHub import completed and configured for Replit
  - Installed all npm dependencies (586 packages)
  - Configured port 5000 for frontend (changed from 5001)
  - Created PostgreSQL database with Neon
  - Pushed complete database schema (8 tables) to database
  - Fixed drizzle-kit command to use `push:pg` for v0.20
  - Created .env.local with database connection and secrets
  - Configured workflow to run on port 5000 with webview
  - Set up deployment configuration (autoscale with build & start)
  - Verified application working: frontend loads, health API responds
  - All systems operational and ready for development
