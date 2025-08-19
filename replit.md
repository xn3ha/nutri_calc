# NutriPlan - Nutrition Planning Application

## Overview

NutriPlan is a full-stack nutrition planning and tracking application built with React, Express, and PostgreSQL. The application provides users with personalized nutrition calculations based on their physical characteristics and fitness goals, allowing them to track daily nutrition intake and monitor progress over time. The system calculates BMR (Basal Metabolic Rate), TDEE (Total Daily Energy Expenditure), and personalized macro targets to help users achieve their health and fitness objectives.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent design
- **State Management**: TanStack Query (React Query) for server state management and API caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **UI Components**: Extensive use of Radix UI primitives wrapped in custom components

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API endpoints for user profiles and nutrition entries
- **Validation**: Zod schemas shared between client and server for consistent validation
- **Build Process**: esbuild for production bundling with separate client/server builds

### Data Storage Solutions
- **Database**: PostgreSQL with Neon serverless database hosting
- **ORM**: Drizzle ORM for type-safe database operations and migrations
- **Schema Management**: Centralized schema definitions with automatic TypeScript type generation
- **Data Models**: Three main entities - users, user profiles, and nutrition entries with proper relationships

### Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple)
- **User Model**: Basic username/password authentication system
- **Security**: Password hashing and session-based authentication (implementation details not visible in current codebase)

### External Dependencies
- **Database Hosting**: Neon serverless PostgreSQL
- **Font Loading**: Google Fonts integration for typography
- **Development Tools**: Replit-specific plugins for development environment integration
- **Build Optimization**: Automatic code splitting and optimization through Vite

### Key Design Patterns
- **Shared Types**: Common TypeScript interfaces and Zod schemas between client and server
- **Component Composition**: Extensive use of compound components and composition patterns
- **Custom Hooks**: Reusable hooks for mobile detection and toast notifications
- **Error Handling**: Centralized error handling with user-friendly toast notifications
- **Progressive Enhancement**: Mobile-responsive design with touch-friendly interfaces

### Nutrition Calculation Engine
- **BMR Calculation**: Mifflin-St Jeor equation implementation
- **Activity Multipliers**: Configurable activity level adjustments for TDEE
- **Goal-based Adjustments**: Caloric adjustments based on weight loss, maintenance, or gain goals
- **Macro Distribution**: Calculated protein, carbohydrate, and fat targets based on established nutritional guidelines

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL client for Neon database
- **drizzle-orm**: Type-safe ORM for database operations
- **drizzle-kit**: Database migration and schema management tools
- **express**: Web application framework for Node.js
- **@tanstack/react-query**: Server state management and caching

### UI and Styling Dependencies
- **@radix-ui/react-***: Comprehensive set of accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Utility for creating variant-based component APIs
- **clsx**: Conditional className utility

### Form and Validation Dependencies
- **react-hook-form**: Performant forms library with minimal re-renders
- **@hookform/resolvers**: Validation resolvers for React Hook Form
- **zod**: TypeScript-first schema validation library
- **drizzle-zod**: Integration between Drizzle ORM and Zod validation

### Development and Build Dependencies
- **vite**: Fast build tool and development server
- **typescript**: Static type checking
- **@vitejs/plugin-react**: React support for Vite
- **esbuild**: Fast JavaScript bundler for production builds
- **tsx**: TypeScript execution environment for development

### Additional Utilities
- **date-fns**: Modern JavaScript date utility library
- **wouter**: Minimalist routing for React applications
- **nanoid**: URL-safe unique string ID generator
- **connect-pg-simple**: PostgreSQL session store for Express sessions