# Kuotation - Professional Quotation App

A modern, professional quotation app built with React Native, Expo, and Supabase. Create, manage, and share professional quotes with clients.

## Features

- **Professional Quotes**: Create detailed quotes with line items, auto-calculated totals, and INR (₹) currency formatting
- **PDF Generation**: Generate professional PDF quotations with company branding
- **WhatsApp Sharing**: Share quotes directly via WhatsApp with PDF attachment
- **Client Management**: Add clients from device contacts, view client details and quote history
- **Draft & Sent Status**: Track quote status (draft/sent) with visual indicators
- **User Authentication**: Secure email/password auth with Supabase, magic link support
- **Real-time Updates**: Live data sync across devices with Supabase Realtime
- **Offline-First**: Optimistic updates with background sync
- **Cross Platform**: Works on iOS, Android, and Web via Expo

## Tech Stack

- **Framework**: Expo Router (file-based routing)
- **UI**: React Native + NativeWind (Tailwind CSS)
- **Backend**: Supabase (PostgreSQL, Auth, Realtime, RLS)
- **PDF**: expo-print + expo-sharing
- **Contacts**: expo-contacts (new class-based API)
- **Icons**: @react-native-vector-icons/ionicons
- **Storage**: expo-secure-store for auth tokens
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- Supabase account

### Installation

```bash
# Clone and install
cd Kuotation
npm install

# Configure Supabase
# 1. Create a project at https://supabase.com
# 2. Run the SQL schema from supabase-schema.sql in Supabase SQL Editor
# 3. Update lib/supabase.ts with your project URL and publishable key

# Start development server
npx expo start
```

### Supabase Setup

1. Create a new Supabase project
2. Go to SQL Editor and run the contents of `supabase-schema.sql`
3. Get your Project URL and Publishable Key from Settings > API
4. Update `lib/supabase.ts`:
   ```typescript
   const supabaseUrl = 'https://your-project.supabase.co';
   const supabasePublishableKey = 'your-publishable-key';
   ```

## Project Structure

```
app/
├── (tabs)/                 # Tab navigation screens
│   ├── index.tsx          # Dashboard with stats & recent quotes
│   ├── newQuote.tsx       # Quotes list with create/edit/delete
│   ├── clients.tsx        # Client management with contact picker
│   └── settings.tsx       # User settings & stats
├── auth/
│   └── login.tsx          # Authentication screen
├── client/[id].tsx        # Client detail screen with quote history
├── newQuoteEdit.tsx       # Full-screen quote editor
└── _layout.tsx            # Root layout with auth provider

components/
├── ActivityCard.tsx       # Quote preview card for dashboard
├── BigCard.tsx            # Stat card for dashboard
├── ClientCard.tsx         # Client list item with navigation
├── ContactPicker.tsx      # Device contacts picker modal
├── LineItem.tsx           # Editable quote line item
├── NewQuoteEdit.tsx       # Main quote editor component
├── Navbar.tsx             # Top navigation bar

lib/
└── supabase.ts            # Supabase client & helpers

utils/
├── formatters.ts          # Currency, date formatting
├── generateQuotePDF.ts    # PDF generation & sharing
├── quoteStorage.ts        # Quote CRUD (Supabase-backed)
└── clientStorage.ts       # Client CRUD (Supabase-backed)

context/
└── AuthContext.tsx        # Auth state management
```

## Key Features Implementation

### PDF Generation
- HTML template with professional styling
- INR currency formatting (₹)
- Base64 encoding for Expo Go compatibility
- System share sheet for WhatsApp attachment

### Client-Quote Relationship
- Clients stored in Supabase with RLS policies
- Quotes linked via `client_id` foreign key
- Client detail screen shows Draft/Sent tabs
- Real-time subscriptions for live updates

### Authentication Flow
- Email/password signup/signin
- Magic link (OTP) authentication
- Secure token storage with expo-secure-store
- Protected routes with conditional rendering

### Contact Integration
- New expo-contacts class-based API (`Contact.getAll`)
- Async getters for name, phones, emails, images
- Modal picker with search and permission handling

## Available Scripts

```bash
npx expo start          # Start development server
npx expo start --android # Start on Android emulator
npx expo start --ios     # Start on iOS simulator
npx expo start --web     # Start web version
npx tsc --noEmit        # Type-check without emitting
```

## Environment

- **Expo SDK**: 54.x
- **React Native**: 0.79.x
- **Supabase JS**: 2.x
- **TypeScript**: 5.x

## License

MIT# kuotation
