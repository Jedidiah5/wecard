/**
 * @jest-environment jsdom
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { CardDisplay } from '@/components/CardDisplay';
import { Card, Template } from '@/types';

// Mock AudioPlayer component
jest.mock('@/components/AudioPlayer', () => {
  return function MockAudioPlayer() {
    return <div data-testid="audio-player">Audio Player</div>;
  };
});

// Mock CardTemplate component
jest.mock('@/components/CardTemplate', () => {
  return {
    CardTemplate: function MockCardTemplate({ template, recipientName, message, photoUrl, className }: any) {
      return (
        <div data-testid="card-template" className={className}>
          <div>Template: {template.name}</div>
          <div>Recipient: {recipientName}</div>
          <div>Message: {message}</div>
          {photoUrl && <div>Photo: {photoUrl}</div>}
        </div>
      );
    }
  };
});

// Mock navigator.share and navigator.clipboard
const mockShare = jest.fn();
const mockWriteText = jest.fn();

Object.defineProperty(navigator, 'share', {
  writable: true,
  value: mockShare
});

Object.defineProperty(navigator, 'clipboard', {
  writable: true,
  value: {
    writeText: mockWriteText
  }
});

// Mock window.alert
window.alert = jest.fn();

describe('CardDisplay Component', () => {
  const mockTemplate: Template = {
    id: 'template-1',
    name: 'Classic Birthday',
    previewUrl: '/templates/classic.jpg',
    designConfig: {
      backgroundColor: '#FFE4E1',
      textColor: '#8B4513',
      fontFamily: 'Georgia',
      layout: 'centered'
    }
  };

  const mockCard: Card = {
    id: 'card-123',
    template: 'template-1',
    recipientName: 'John Doe',
    message: 'Happy Birthday!',
    photoUrl: 'https://example.com/photo.jpg',
    paid: true,
    createdAt: new Date('2023-01-01'),
    updatedAt: new Date('2023-01-01')
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders card display with all components', () => {
    render(<CardDisplay card={mockCard} template={mockTemplate} />);

    expect(screen.getByTestId('audio-player')).toBeInTheDocument();
    expect(screen.getByTestId('card-template')).toBeInTheDocument();
    expect(screen.getByText('View Fullscreen')).toBeInTheDocument();
    expect(screen.getByText('Share Card')).toBeInTheDocument();
  });

  it('displays card details correctly', () => {
    render(<CardDisplay card={mockCard} template={mockTemplate} />);

    expect(screen.getByText('Card Details')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Classic Birthday')).toBeInTheDocument();
    expect(screen.getByText('card-123')).toBeInTheDocument();
    expect(screen.getByText('1/1/2023')).toBeInTheDocument();
  });

  it('opens fullscreen modal when fullscreen button is clicked', () => {
    render(<CardDisplay card={mockCard} template={mockTemplate} />);

    const fullscreenButton = screen.getByText('View Fullscreen');
    fireEvent.click(fullscreenButton);

    // Should show fullscreen modal
    const modal = screen.getByRole('button', { name: /close/i });
    expect(modal).toBeInTheDocument();
  });

  it('closes fullscreen modal when close button is clicked', () => {
    render(<CardDisplay card={mockCard} template={mockTemplate} />);

    // Open modal
    const fullscreenButton = screen.getByText('View Fullscreen');
    fireEvent.click(fullscreenButton);

    // Close modal
    const closeButton = screen.getByRole('button', { name: /close/i });
    fireEvent.click(closeButton);

    // Modal should be closed
    expect(screen.queryByRole('button', { name: /close/i })).not.toBeInTheDocument();
  });

  it('uses native share API when available', async () => {
    mockShare.mockResolvedValue(undefined);

    render(<CardDisplay card={mockCard} template={mockTemplate} />);

    const shareButton = screen.getByText('Share Card');
    fireEvent.click(shareButton);

    await waitFor(() => {
      expect(mockShare).toHaveBeenCalledWith({
        title: 'Birthday Card for John Doe',
        text: 'Check out this beautiful birthday card!',
        url: window.location.href,
      });
    });
  });

  it('falls back to clipboard when share API is not available', async () => {
    // Remove share API
    Object.defineProperty(navigator, 'share', {
      writable: true,
      value: undefined
    });

    mockWriteText.mockResolvedValue(undefined);

    render(<CardDisplay card={mockCard} template={mockTemplate} />);

    const shareButton = screen.getByText('Share Card');
    fireEvent.click(shareButton);

    await waitFor(() => {
      expect(mockWriteText).toHaveBeenCalledWith(window.location.href);
      expect(window.alert).toHaveBeenCalledWith('Card link copied to clipboard!');
    });
  });

  it('handles Date object for createdAt', () => {
    const cardWithDateObject = {
      ...mockCard,
      createdAt: new Date('2023-06-15')
    };

    render(<CardDisplay card={cardWithDateObject} template={mockTemplate} />);

    expect(screen.getByText('6/15/2023')).toBeInTheDocument();
  });

  it('handles string date for createdAt', () => {
    const cardWithStringDate = {
      ...mockCard,
      createdAt: '2023-06-15T10:00:00Z' as any
    };

    render(<CardDisplay card={cardWithStringDate} template={mockTemplate} />);

    expect(screen.getByText('6/15/2023')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(
      <CardDisplay card={mockCard} template={mockTemplate} className="custom-class" />
    );

    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('renders without photo URL', () => {
    const cardWithoutPhoto = {
      ...mockCard,
      photoUrl: undefined
    };

    render(<CardDisplay card={cardWithoutPhoto} template={mockTemplate} />);

    expect(screen.getByTestId('card-template')).toBeInTheDocument();
    expect(screen.queryByText('Photo:')).not.toBeInTheDocument();
  });

  it('has proper responsive classes', () => {
    const { container } = render(<CardDisplay card={mockCard} template={mockTemplate} />);

    const cardContainer = container.querySelector('.max-w-4xl');
    expect(cardContainer).toBeInTheDocument();

    const actionButtons = container.querySelector('.flex-col.sm\\:flex-row');
    expect(actionButtons).toBeInTheDocument();
  });

  it('has touch-friendly button sizes', () => {
    render(<CardDisplay card={mockCard} template={mockTemplate} />);

    const buttons = screen.getAllByRole('button');
    buttons.forEach(button => {
      expect(button).toHaveClass('touch-manipulation');
    });
  });
});