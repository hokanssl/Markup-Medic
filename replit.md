# Overview

Markup Medic is a production-ready web application that validates HTML and CSS code using official W3C validators. The application accepts HTML and/or CSS input, validates it through the W3C HTML Nu Checker and CSS Jigsaw Validator, and provides plain-English explanations with specific fix suggestions. It features a clean, accessible interface with celebration animations for error-free code and respects user motion preferences.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern component patterns
- **Build Tool**: Vite for fast development and optimized production builds
- **Styling**: TailwindCSS with custom CSS variables for theming, supporting both light and dark modes
- **UI Components**: Radix UI primitives with shadcn/ui component system for accessibility and consistency
- **State Management**: TanStack Query for server state management and caching, local React state for UI interactions
- **Routing**: Wouter for lightweight client-side routing
- **Accessibility**: Built-in screen reader announcements, keyboard navigation, focus management, and reduced motion support

## Backend Architecture
- **Runtime**: Node.js 20+ with Express.js framework
- **Language**: TypeScript for type safety across the full stack
- **Validation Proxy**: Server-side proxy to W3C validators to avoid CORS issues and implement retry logic with exponential backoff
- **Rate Limiting**: Custom middleware limiting 30 requests per 5 minutes per IP address
- **Error Handling**: Comprehensive error handling for validation failures, timeouts, and API errors
- **Message Translation**: Custom translation engine converting W3C validator messages into user-friendly explanations

## Data Storage Solutions
- **Primary Storage**: In-memory storage using Map data structures for validation history
- **Client Storage**: localStorage for user preferences (theme, validation history)
- **Database Ready**: Drizzle ORM configured with PostgreSQL schema for future database integration
- **Session Management**: Express sessions with PostgreSQL store configuration (currently unused)

## Validation System
- **HTML Validation**: W3C Nu HTML Checker API integration with JSON output
- **CSS Validation**: W3C Jigsaw CSS Validator API with CSS3 SVG profile
- **Message Processing**: Custom translation maps converting technical validator messages into actionable advice
- **Error Consolidation**: Automatically groups related validation errors (e.g., multiple errors from one missing closing tag) into single issues with all W3C messages preserved
- **Contextual Fix Suggestions**: Uses actual code from user's input in fix suggestions rather than generic examples
- **Input Limits**: 200KB maximum input size per validation request
- **Retry Logic**: Exponential backoff for rate limits and server errors (3 attempts maximum)
- **Severity Filtering**: Filter buttons for errors, warnings, and info (info filter appears only when info-level issues exist)

## External Dependencies

### W3C Validation Services
- **HTML Nu Checker**: `POST https://validator.w3.org/nu/?out=json` for HTML validation
- **CSS Jigsaw Validator**: `GET https://jigsaw.w3.org/css-validator/validator` for CSS validation

### Frontend Libraries
- **React Ecosystem**: React 18, React DOM, React Hook Form with Zod validation
- **UI Framework**: Radix UI components for accessible primitives
- **Styling**: TailwindCSS with PostCSS, class-variance-authority for component variants
- **State/Data**: TanStack React Query for server state, date-fns for date formatting
- **Development**: Vite with React plugin, TypeScript compiler

### Backend Libraries
- **Core**: Express.js, Node.js built-in modules (crypto, http, fs, path)
- **Database**: Drizzle ORM with Neon Database serverless driver (configured but not actively used)
- **Session**: connect-pg-simple for PostgreSQL session storage (configured but not actively used)
- **Validation**: Zod for runtime type validation and API request parsing

### Build and Development Tools
- **Build**: esbuild for server bundling, Vite for client bundling
- **Development**: tsx for TypeScript execution, Replit integration plugins
- **Configuration**: TypeScript with strict mode, ESM modules throughout