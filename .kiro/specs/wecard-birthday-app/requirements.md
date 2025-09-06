# Requirements Document

## Introduction

WeCard is a Next.js web application that allows users to create personalized birthday cards, process payments, and share unique card links with recipients. The application features a template-based card designer, Paystack payment integration, Firebase Firestore database storage, and animated card viewing with special effects.

## Requirements

### Requirement 1

**User Story:** As a visitor, I want to see an attractive homepage with card creation options, so that I can understand the service and start creating a birthday card.

#### Acceptance Criteria

1. WHEN a user visits the homepage THEN the system SHALL display a hero section with "Create a birthday card" heading
2. WHEN the homepage loads THEN the system SHALL show a prominent "Start Designing" button
3. WHEN the homepage loads THEN the system SHALL display a list of sample card templates
4. WHEN a user clicks the "Start Designing" button THEN the system SHALL navigate to the /design page
5. WHEN a user clicks on a sample template THEN the system SHALL navigate to the /design page with that template pre-selected

### Requirement 2

**User Story:** As a user, I want to design a personalized birthday card by selecting templates and adding custom content, so that I can create a unique card for the recipient.

#### Acceptance Criteria

1. WHEN a user accesses the /design page THEN the system SHALL display available card templates for selection
2. WHEN a user selects a template THEN the system SHALL show a card preview with that template
3. WHEN a user enters a recipient name THEN the system SHALL update the card preview with the recipient name
4. WHEN a user enters a personal message THEN the system SHALL update the card preview with the message
5. WHEN a user uploads a photo THEN the system SHALL display the photo in the card preview
6. IF a user does not upload a photo THEN the system SHALL display the card without a photo placeholder
7. WHEN a user clicks "Preview Card" THEN the system SHALL show a full-screen preview of the designed card
8. WHEN a user clicks "Proceed to Payment" THEN the system SHALL initiate the payment process

### Requirement 3

**User Story:** As a user, I want to pay for my card creation securely, so that I can generate a shareable link for my personalized birthday card.

#### Acceptance Criteria

1. WHEN a user clicks "Proceed to Payment" THEN the system SHALL integrate with Paystack payment gateway
2. WHEN payment is initiated THEN the system SHALL display Paystack payment interface
3. WHEN payment is successful THEN the system SHALL store the card data in Firebase Firestore
4. WHEN payment is successful THEN the system SHALL generate a unique card ID
5. WHEN payment is successful THEN the system SHALL create a unique shareable link (/card/[id])
6. WHEN payment is successful THEN the system SHALL redirect user to the card link
7. IF payment fails THEN the system SHALL display an error message and allow retry

### Requirement 4

**User Story:** As a recipient or card creator, I want to view the birthday card through a unique link with animations and effects, so that I can enjoy an engaging card viewing experience.

#### Acceptance Criteria

1. WHEN a user accesses /card/[id] THEN the system SHALL fetch card details from Firebase Firestore using the ID
2. WHEN card data is loaded THEN the system SHALL display the card with the selected template
3. WHEN card data is loaded THEN the system SHALL show the recipient name, personal message, and photo (if provided)
4. WHEN the card page loads THEN the system SHALL trigger a confetti animation effect
5. WHEN the card page loads THEN the system SHALL optionally play background music
6. IF the card ID does not exist THEN the system SHALL display a "Card not found" error page
7. IF the card has not been paid for THEN the system SHALL display an "Access denied" message

### Requirement 5

**User Story:** As the system, I want to store card data securely and efficiently, so that cards can be retrieved and displayed when accessed via their unique links.

#### Acceptance Criteria

1. WHEN a payment is successful THEN the system SHALL store card data in Firebase Firestore
2. WHEN storing card data THEN the system SHALL include template selection
3. WHEN storing card data THEN the system SHALL include recipient name
4. WHEN storing card data THEN the system SHALL include personal message
5. WHEN storing card data THEN the system SHALL include photo URL (if photo was uploaded)
6. WHEN storing card data THEN the system SHALL set paid status to true
7. WHEN storing card data THEN the system SHALL include the unique link ID
8. WHEN card data is requested THEN the system SHALL verify the card exists and is paid for

### Requirement 6

**User Story:** As a user, I want the application to have responsive and attractive styling, so that I can use it comfortably on different devices.

#### Acceptance Criteria

1. WHEN the application loads THEN the system SHALL use Tailwind CSS for all styling
2. WHEN viewed on mobile devices THEN the system SHALL display responsive layouts
3. WHEN viewed on desktop devices THEN the system SHALL display optimized layouts
4. WHEN displaying card templates THEN the system SHALL show visually appealing designs
5. WHEN showing the card preview THEN the system SHALL maintain proper aspect ratios and styling