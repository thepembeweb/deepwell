# Deepwell - AI-Powered Deep Learning Assistant

> A modern AI-powered learning companion that creates personalized, adaptive learning journeys using the Socratic method. Master any subject through guided discovery.

![GitHub](https://img.shields.io/github/license/mashape/apistatus.svg)

## AI Learning Platform

![Deepwell App Screenshot](assets/app-screenshot.png)

## Features

- **🧠 Adaptive Learning Engine**

  - Personalized curriculum that adjusts to your pace and comprehension level
  - Real-time difficulty adaptation based on learning signals
  - Intelligent concept prerequisite mapping
  - Custom learning roadmaps for every topic

- **💬 Socratic AI Tutor**

  - Interactive conversational learning powered by Claude AI
  - Context-aware responses that guide understanding through questions
  - Markdown rendering with syntax highlighting for code examples
  - Quick action buttons for common learning requests

- **📊 Progress Tracking & Analytics**

  - Visual progress tracking with animated statistics
  - Streak tracking to maintain learning momentum
  - Concept mastery levels with spaced repetition scheduling
  - Session history and time tracking

- **🎯 Learning Journey Management**

  - Create personalized learning journeys for any topic
  - Set goals and target completion dates
  - Track concepts mastered vs. total concepts
  - Pause, resume, or complete journeys at your pace

- **🔄 Spaced Repetition System**

  - Optimally timed reviews for long-term retention
  - Ease factor adjustment based on performance
  - Next review date calculation using SM-2 algorithm
  - Concept strength and improvement area tracking

- **💾 Robust Data Persistence**

  - Neon PostgreSQL serverless database for reliable storage
  - Prisma ORM for type-safe database operations
  - Structured schema for users, journeys, concepts, and progress
  - Secure session management with NextAuth.js

- **🎨 Modern UI/UX**

  - Responsive design built with Next.js 14 and TailwindCSS
  - Framer Motion animations for smooth interactions
  - Glassmorphism and gradient effects
  - Dark mode support
  - Mobile-first responsive design

- **⚡ High Performance**

  - Next.js 16 with Turbopack for ultra-fast development
  - React 19 with modern hooks and patterns
  - Optimized API routes with edge runtime support
  - Efficient database queries with Prisma

- **🔐 Secure Authentication**
  - NextAuth.js integration for secure sign-in
  - Credential-based authentication with bcrypt hashing
  - Protected routes and session management
  - User profile and preferences storage

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) or [pnpm](https://pnpm.io/)
- [Neon PostgreSQL](https://neon.tech/) account (or any PostgreSQL database)
- [Anthropic API key](https://console.anthropic.com/) for Claude AI

### Installation

1. **Clone the repository:**

   ```sh
   git clone https://github.com/thepembeweb/deepwell.git
   cd deepwell
   ```

2. **Install dependencies:**

   ```sh
   npm install
   ```

3. **Set up environment variables:**

   ```sh
   cp .env.example .env.local
   ```

   Edit the `.env.local` file:

   ```env
   # Database
   DATABASE_URL="postgresql://user:password@host/database?sslmode=require"

   # Authentication
   NEXTAUTH_SECRET="your-nextauth-secret-here"
   NEXTAUTH_URL="http://localhost:3000"

   # AI Provider
   ANTHROPIC_API_KEY="your-anthropic-api-key-here"
   ```

4. **Set up the database:**

   ```sh
   # Generate Prisma client
   npx prisma generate

   # Push schema to database
   npx prisma db push
   ```

5. **Start the development server:**

   ```sh
   npm run dev
   ```

6. **Access the application:**
   - Application: `http://localhost:3000`
   - Database Studio: `npx prisma studio`

## Project Structure

```
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API routes
│   │   │   ├── agent/         # AI agent endpoint
│   │   │   ├── auth/          # Authentication endpoints
│   │   │   ├── journey/       # Learning journey CRUD
│   │   │   └── progress/      # Progress tracking
│   │   ├── auth/              # Authentication pages
│   │   ├── dashboard/         # User dashboard
│   │   └── learn/             # Learning session pages
│   ├── components/            # React components
│   │   ├── chat/              # Chat interface components
│   │   ├── dashboard/         # Dashboard components
│   │   ├── providers/         # Context providers
│   │   └── ui/                # Base UI components
│   ├── lib/                   # Utilities and configuration
│   │   ├── agents/            # AI agent logic
│   │   ├── auth.ts            # NextAuth configuration
│   │   ├── prisma.ts          # Database client
│   │   └── utils.ts           # Helper functions
│   └── types/                 # TypeScript type definitions
├── prisma/
│   └── schema.prisma          # Database schema
└── public/                    # Static assets
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Create new user account
- `POST /api/auth/[...nextauth]` - NextAuth.js handlers

### Learning Journeys

- `GET /api/journey` - Fetch user's learning journeys
- `POST /api/journey` - Create a new learning journey
- `GET /api/journey/:id` - Get specific journey details

### AI Agent

- `POST /api/agent` - Send message to AI tutor

### Progress

- `GET /api/progress/:journeyId` - Get journey progress
- `PUT /api/progress/:journeyId` - Update progress data

## Built With

- **Frontend:**

  - [Next.js 16](https://nextjs.org/) - React framework
  - [React 19](https://react.dev/) - UI library
  - [TypeScript](https://www.typescriptlang.org/) - Type safety
  - [TailwindCSS](https://tailwindcss.com/) - Styling
  - [Framer Motion](https://www.framer.com/motion/) - Animations
  - [React Markdown](https://github.com/remarkjs/react-markdown) - Content rendering

- **Backend:**

  - [Next.js API Routes](https://nextjs.org/docs/api-routes/introduction) - API layer
  - [Prisma](https://www.prisma.io/) - Database ORM
  - [NextAuth.js](https://next-auth.js.org/) - Authentication
  - [Neon PostgreSQL](https://neon.tech/) - Serverless database

- **AI Integration:**

  - [Anthropic Claude](https://www.anthropic.com/) - AI model provider
  - [AI SDK](https://sdk.vercel.ai/) - AI utilities

- **Developer Tools:**
  - [ESLint](https://eslint.org/) - Code linting
  - [Prettier](https://prettier.io/) - Code formatting
  - [Turbopack](https://turbo.build/pack) - Fast bundler

## Authors

- **[Pemberai Sweto](https://github.com/thepembeweb)** - _Initial work_ - [Deepwell](https://github.com/thepembeweb/deepwell)

## License

[![License](http://img.shields.io/:license-mit-green.svg?style=flat-square)](http://badges.mit-license.org)

- This project is licensed under the MIT License - see the [LICENSE.md](LICENSE.md) file for details
- Copyright 2025 © [Pemberai Sweto](https://github.com/thepembeweb).
