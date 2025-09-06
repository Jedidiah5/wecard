# Design Document

## Overview

WeCard is a Next.js application that provides a complete birthday card creation and sharing platform. The system consists of three main user-facing pages (homepage, design page, and card viewing page), integrated with Paystack for payments and Firebase Firestore for data persistence. The application uses server-side rendering for optimal performance and SEO, with client-side interactivity for the card design experience.

## Architecture

### Technology Stack
- **Frontend Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS
- **Database**: Firebase Firestore
- **Payment Gateway**: Paystack
- **File Storage**: Firebase Storage (for photo uploads)
- **Animations**: Framer Motion + react-confetti
- **Audio**: HTML5 Audio API

### Application Structure
```
/
├── app/
│   ├── page.tsx (Homepage)
│   ├── design/
│   │   └── page.tsx (Design Page)
│   ├── card/
│   │   └── [id]/
│   │       └── page.tsx (Card View Page)
│   ├── api/
│   │   ├── payment/
│   │   │   └── route.ts (Payment processing)
│   │   └── cards/
│   │       └── route.ts (Card CRUD operations)
│   └── layout.tsx
├── components/
│   ├── ui/ (Reusable UI components)
│   ├── CardTemplate.tsx
│   ├── CardPreview.tsx
│   ├── PaymentButton.tsx
│   └── ConfettiEffect.tsx
├── lib/
│   ├── firebase.ts
│   ├── paystack.ts
│   └── utils.ts
└── types/
    └── index.ts
```

## Components and Interfaces

### Core Data Types
```typescript
interface Card {
  id: string;
  template: string;
  recipientName: string;
  message: string;
  photoUrl?: string;
  paid: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface Template {
  id: string;
  name: string;
  previewUrl: string;
  designConfig: {
    backgroundColor: string;
    textColor: string;
    fontFamily: string;
    layout: 'centered' | 'side-by-side' | 'overlay';
  };
}

interface PaymentData {
  amount: number;
  email: string;
  cardData: Omit<Card, 'id' | 'paid' | 'createdAt' | 'updatedAt'>;
}
```

### Component Architecture

#### Homepage Components
- **HeroSection**: Main banner with call-to-action
- **TemplateGallery**: Grid display of sample templates
- **StartDesignButton**: Navigation to design page

#### Design Page Components
- **TemplateSelector**: Template selection interface
- **CardEditor**: Form for recipient name, message, and photo upload
- **CardPreview**: Real-time preview of the card design
- **PaymentButton**: Paystack integration component

#### Card View Page Components
- **CardDisplay**: Renders the final card with animations
- **ConfettiEffect**: Celebration animation
- **AudioPlayer**: Background music controller

### Firebase Integration
- **Firestore Collections**:
  - `cards`: Stores card data with document ID as unique link identifier
  - `templates`: Stores template configurations
- **Storage**: Handles photo uploads with automatic resizing
- **Security Rules**: Ensures only paid cards are accessible

### Paystack Integration
- **Payment Flow**:
  1. User clicks "Proceed to Payment"
  2. Card data is temporarily stored (unpaid)
  3. Paystack popup initiated with card reference
  4. On successful payment, card status updated to paid
  5. User redirected to card view page

## Data Models

### Firestore Schema

#### Cards Collection
```javascript
{
  id: "auto-generated-id",
  template: "template-001",
  recipientName: "John Doe",
  message: "Happy Birthday! Hope your day is amazing!",
  photoUrl: "https://firebasestorage.googleapis.com/...",
  paid: true,
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

#### Templates Collection
```javascript
{
  id: "template-001",
  name: "Classic Birthday",
  previewUrl: "/templates/classic-preview.jpg",
  designConfig: {
    backgroundColor: "#FFE4E1",
    textColor: "#8B4513",
    fontFamily: "Georgia",
    layout: "centered"
  }
}
```

### File Storage Structure
```
/cards/
  /{cardId}/
    /photo.jpg (user uploaded photo)
/templates/
  /{templateId}/
    /preview.jpg
    /background.jpg
```

## Error Handling

### Client-Side Error Handling
- **Form Validation**: Real-time validation for required fields
- **Image Upload**: File type and size validation
- **Payment Errors**: User-friendly error messages for payment failures
- **Network Errors**: Retry mechanisms and offline indicators

### Server-Side Error Handling
- **API Routes**: Structured error responses with appropriate HTTP status codes
- **Database Errors**: Graceful handling of Firestore connection issues
- **Payment Webhook**: Secure verification of Paystack webhooks
- **File Upload**: Error handling for storage quota and file corruption

### Error Response Format
```typescript
interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
  };
}
```

## Testing Strategy

### Unit Testing
- **Components**: Test rendering and user interactions
- **Utilities**: Test helper functions and data transformations
- **API Routes**: Test request/response handling

### Integration Testing
- **Payment Flow**: End-to-end payment process testing
- **Database Operations**: Firestore read/write operations
- **File Upload**: Storage integration testing

### E2E Testing
- **User Journey**: Complete card creation and viewing flow
- **Cross-Browser**: Ensure compatibility across major browsers
- **Mobile Responsiveness**: Test on various device sizes

### Testing Tools
- **Jest**: Unit and integration testing
- **React Testing Library**: Component testing
- **Cypress**: End-to-end testing
- **Firebase Emulator**: Local testing environment

## Security Considerations

### Data Protection
- **Input Sanitization**: Prevent XSS attacks on user-generated content
- **File Upload Security**: Validate file types and scan for malicious content
- **Database Rules**: Firestore security rules to protect card data

### Payment Security
- **Paystack Integration**: Use secure payment popup, never handle card details directly
- **Webhook Verification**: Verify payment webhooks using Paystack signatures
- **HTTPS Only**: Enforce secure connections for all payment-related operations

### Access Control
- **Card Access**: Only allow access to paid cards
- **Rate Limiting**: Prevent abuse of API endpoints
- **CORS Configuration**: Restrict cross-origin requests appropriately