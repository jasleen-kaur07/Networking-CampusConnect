# Campus Connect

## Overview

Campus Connect is a full-stack social networking platform designed specifically for college students to showcase projects, form study groups, and build meaningful connections. The application serves as a comprehensive hub where students can collaborate on academic projects, organize study sessions, discover peers with similar interests, and engage in professional networking within their college community.

The platform facilitates three core activities: project collaboration (where students can showcase their work, find collaborators, and get feedback), study group formation (organizing subject-specific or exam-focused study sessions), and social networking (connecting with peers based on shared interests, academic programs, or career goals).

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built using React with TypeScript, leveraging a modern component-based architecture. The application uses Vite as the build tool for fast development and optimized production builds. Wouter handles client-side routing, providing lightweight navigation between pages like Home, Projects, Study Groups, Network, and Profile.

State management follows a server-state approach using TanStack Query (React Query), which handles data fetching, caching, and synchronization with the backend. This eliminates the need for complex local state management libraries while providing excellent user experience through optimistic updates and background refetching.

The UI component system is built on Radix UI primitives with shadcn/ui, providing accessible, customizable components styled with Tailwind CSS. This approach ensures consistent design patterns while maintaining flexibility for custom styling. The design system includes comprehensive components for forms, navigation, data display, and interactive elements.

### Backend Architecture
The server follows a REST API architecture built with Express.js and TypeScript. The application uses a traditional server-side rendering approach for the initial page load, then transitions to a single-page application experience through the client-side router.

The backend implements a layered architecture with clear separation of concerns:
- Route handlers manage HTTP requests and responses
- Storage layer abstracts database operations through a well-defined interface
- Database layer uses Drizzle ORM for type-safe database interactions
- Authentication middleware handles user session management

The storage pattern provides a clean abstraction over database operations, making the codebase maintainable and testable. All database schemas are defined using Drizzle with proper TypeScript types that are shared between frontend and backend.

### Authentication System
Authentication is handled through Replit's OAuth integration, providing seamless login for users in the Replit environment. The system uses session-based authentication with secure HTTP-only cookies, stored in a PostgreSQL session store for scalability and persistence.

User sessions are managed through express-session with connect-pg-simple for PostgreSQL storage. The authentication flow includes proper session lifecycle management, automatic session refresh, and secure logout functionality.

### Database Design
The database uses PostgreSQL with a well-structured relational schema designed for social networking features:

- Users table stores profile information including college details, skills, and bio
- Projects table manages project showcases with metadata like technologies, categories, and collaboration details
- Study Groups table handles group formation with scheduling and membership features
- Membership tables (project_members, study_group_members) manage many-to-many relationships
- Messages table supports direct messaging between users
- Additional tables for badges, comments, and user interactions

The schema uses proper foreign key relationships, indexes for performance, and JSON arrays for flexible data like skills and technologies. Database migrations are managed through Drizzle Kit for version control and deployment consistency.

### API Structure
The REST API follows RESTful conventions with clear resource-based endpoints:
- Authentication endpoints for user login/logout and session management
- User endpoints for profile management and user search
- Project endpoints for CRUD operations, membership management, and discovery
- Study group endpoints for group creation, joining, and scheduling
- Messaging endpoints for direct communication between users

Error handling is centralized with proper HTTP status codes and consistent error response formats. The API includes comprehensive validation using Zod schemas that are shared between frontend and backend for type safety.

### Real-time Features
While the current implementation focuses on REST APIs, the architecture is designed to easily accommodate real-time features like live messaging, notifications, and collaborative editing through WebSocket integration or Server-Sent Events.

## External Dependencies

### Database Service
- **Neon Database**: Serverless PostgreSQL database service providing scalable, managed database infrastructure
- **Connection Pooling**: Implemented through @neondatabase/serverless for efficient database connections in serverless environments

### Authentication Provider
- **Replit OAuth**: Integrated identity provider for seamless authentication within the Replit ecosystem
- **OpenID Connect**: Standard protocol implementation for secure authentication flows

### UI and Styling Framework
- **Radix UI**: Comprehensive component library providing accessible, unstyled UI primitives
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development and consistent design
- **shadcn/ui**: Pre-built component collection combining Radix UI with Tailwind CSS styling

### Development and Build Tools
- **Vite**: Modern build tool providing fast development server and optimized production builds
- **TypeScript**: Type-safe JavaScript development with comprehensive type checking
- **Drizzle ORM**: Type-safe database toolkit for PostgreSQL with automatic migration management
- **TanStack Query**: Powerful data fetching and state management library for server state

### Additional Libraries
- **React Hook Form**: Performant form library with validation support
- **Zod**: TypeScript-first schema validation library for runtime type safety
- **date-fns**: Modern date utility library for date manipulation and formatting
- **Lucide React**: Comprehensive icon library with React components