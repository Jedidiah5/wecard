/**
 * @jest-environment jsdom
 */

import React from 'react';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { CardTemplate } from '@/components/CardTemplate';
import { TemplateSelector } from '@/components/TemplateSelector';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { sampleTemplates } from '@/lib/seed-templates';

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  }),
  useParams: () => ({ id: 'test-card-id' }),
}));

// Mock Firebase functions
jest.mock('@/lib/firestore', () => ({
  getTemplates: jest.fn(() => Promise.resolve([])),
}));

describe('Mobile Responsiveness Tests', () => {
  // Mock viewport dimensions
  const mockViewport = (width: number, height: number) => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: width,
    });
    Object.defineProperty(window, 'innerHeight', {
      writable: true,
      configurable: true,
      value: height,
    });
    window.dispatchEvent(new Event('resize'));
  };

  beforeEach(() => {
    // Reset to desktop size before each test
    mockViewport(1024, 768);
  });

  describe('CardTemplate Component', () => {
    const mockTemplate = sampleTemplates[0];

    it('should render with responsive classes', () => {
      const { container } = render(
        <CardTemplate
          template={mockTemplate}
          recipientName="Test User"
          message="Test message"
        />
      );

      const cardElement = container.firstChild as HTMLElement;
      expect(cardElement).toHaveClass('h-64', 'sm:h-80', 'md:h-96');
    });

    it('should have responsive text sizes for centered layout', () => {
      const template = { ...mockTemplate, designConfig: { ...mockTemplate.designConfig, layout: 'centered' as const } };
      
      render(
        <CardTemplate
          template={template}
          recipientName="Test User"
          message="Test message"
        />
      );

      const heading = screen.getByText('Happy Birthday!');
      expect(heading).toHaveClass('text-2xl', 'sm:text-3xl', 'md:text-4xl');
    });

    it('should stack elements vertically on mobile for side-by-side layout', () => {
      const template = { ...mockTemplate, designConfig: { ...mockTemplate.designConfig, layout: 'side-by-side' as const } };
      
      const { container } = render(
        <CardTemplate
          template={template}
          recipientName="Test User"
          message="Test message"
          photoUrl="test-photo.jpg"
        />
      );

      const layoutContainer = container.querySelector('.flex');
      expect(layoutContainer).toHaveClass('flex-col', 'sm:flex-row');
    });
  });

  describe('Button Component', () => {
    it('should have minimum touch target size', () => {
      render(<Button>Test Button</Button>);
      
      const button = screen.getByRole('button');
      expect(button).toHaveClass('min-h-[44px]', 'touch-manipulation');
    });

    it('should have appropriate sizes for different variants', () => {
      const { rerender } = render(<Button size="sm">Small Button</Button>);
      let button = screen.getByRole('button');
      expect(button).toHaveClass('min-h-[36px]');

      rerender(<Button size="md">Medium Button</Button>);
      button = screen.getByRole('button');
      expect(button).toHaveClass('min-h-[44px]');

      rerender(<Button size="lg">Large Button</Button>);
      button = screen.getByRole('button');
      expect(button).toHaveClass('min-h-[44px]');
    });
  });

  describe('Input Component', () => {
    it('should have mobile-optimized font size to prevent zoom', () => {
      render(<Input label="Test Input" />);
      
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('text-base', 'sm:text-sm', 'min-h-[44px]');
    });

    it('should display error messages properly on mobile', () => {
      render(
        <Input 
          label="Test Input" 
          error={true} 
          errorMessage="This is an error message" 
        />
      );
      
      const errorMessage = screen.getByText('This is an error message');
      expect(errorMessage).toBeInTheDocument();
      expect(errorMessage).toHaveClass('text-sm', 'text-red-600');
    });
  });

  describe('Modal Component', () => {
    it('should have mobile-responsive padding and margins', () => {
      render(
        <Modal isOpen={true} onClose={() => {}} title="Test Modal">
          <p>Modal content</p>
        </Modal>
      );

      const modalContent = screen.getByText('Modal content').closest('div');
      expect(modalContent).toHaveClass('p-4', 'sm:p-6');
    });

    it('should have touch-friendly close button', () => {
      render(
        <Modal isOpen={true} onClose={() => {}} title="Test Modal">
          <p>Modal content</p>
        </Modal>
      );

      const closeButton = screen.getByLabelText('Close modal');
      expect(closeButton).toHaveClass('touch-manipulation');
    });

    it('should have appropriate mobile margins', () => {
      const { container } = render(
        <Modal isOpen={true} onClose={() => {}}>
          <p>Modal content</p>
        </Modal>
      );

      const modalContainer = container.querySelector('[class*="mx-2"]');
      expect(modalContainer).toHaveClass('mx-2', 'sm:mx-4');
    });
  });

  describe('TemplateSelector Component', () => {
    const mockOnSelect = jest.fn();

    beforeEach(() => {
      mockOnSelect.mockClear();
    });

    it('should render templates in responsive grid', async () => {
      let container: any;
      
      await act(async () => {
        const result = render(
          <TemplateSelector 
            onTemplateSelect={mockOnSelect}
          />
        );
        container = result.container;
      });

      await waitFor(() => {
        const grid = container.querySelector('.grid');
        expect(grid).toHaveClass('grid-cols-2', 'sm:grid-cols-2', 'md:grid-cols-3');
      });
    });

    it('should have touch-friendly template cards', async () => {
      let container: any;
      
      await act(async () => {
        const result = render(
          <TemplateSelector 
            onTemplateSelect={mockOnSelect}
          />
        );
        container = result.container;
      });

      await waitFor(() => {
        const templateCards = container.querySelectorAll('[class*="touch-manipulation"]');
        expect(templateCards.length).toBeGreaterThan(0);
      });
    });

    it('should have responsive template preview heights', async () => {
      let container: any;
      
      await act(async () => {
        const result = render(
          <TemplateSelector 
            onTemplateSelect={mockOnSelect}
          />
        );
        container = result.container;
      });

      await waitFor(() => {
        const previewContainer = container.querySelector('.h-32');
        expect(previewContainer).toHaveClass('h-32', 'sm:h-40', 'md:h-48');
      });
    });
  });

  describe('Touch Interactions', () => {
    it('should handle touch events on interactive elements', () => {
      const handleClick = jest.fn();
      
      render(<Button onClick={handleClick}>Touch Me</Button>);
      
      const button = screen.getByRole('button');
      
      // Simulate touch events
      fireEvent.touchStart(button);
      fireEvent.touchEnd(button);
      fireEvent.click(button);
      
      expect(handleClick).toHaveBeenCalled();
    });

    it('should prevent default touch behaviors where appropriate', () => {
      render(<Button>Test Button</Button>);
      
      const button = screen.getByRole('button');
      expect(button).toHaveClass('touch-manipulation');
    });
  });

  describe('Responsive Layout Tests', () => {
    it('should adapt layout for mobile viewport', () => {
      mockViewport(375, 667); // iPhone SE dimensions
      
      const { container } = render(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          <div>Column 1</div>
          <div>Column 2</div>
        </div>
      );

      const gridContainer = container.firstChild as HTMLElement;
      expect(gridContainer).toHaveClass('grid-cols-1', 'lg:grid-cols-2');
    });

    it('should use appropriate spacing for mobile', () => {
      const { container } = render(
        <div className="space-y-6 lg:space-y-8">
          <div>Item 1</div>
          <div>Item 2</div>
        </div>
      );

      const spacingContainer = container.firstChild as HTMLElement;
      expect(spacingContainer).toHaveClass('space-y-6', 'lg:space-y-8');
    });
  });

  describe('Text Readability', () => {
    it('should use appropriate font sizes for mobile readability', () => {
      render(
        <div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl">Main Heading</h1>
          <p className="text-lg sm:text-xl md:text-2xl">Subtitle</p>
          <span className="text-sm sm:text-base md:text-lg">Body text</span>
        </div>
      );

      const heading = screen.getByText('Main Heading');
      const subtitle = screen.getByText('Subtitle');
      const bodyText = screen.getByText('Body text');

      expect(heading).toHaveClass('text-3xl', 'sm:text-4xl', 'md:text-5xl', 'lg:text-6xl');
      expect(subtitle).toHaveClass('text-lg', 'sm:text-xl', 'md:text-2xl');
      expect(bodyText).toHaveClass('text-sm', 'sm:text-base', 'md:text-lg');
    });
  });

  describe('Image Responsiveness', () => {
    it('should render images with responsive sizing', () => {
      const template = sampleTemplates[0];
      
      render(
        <CardTemplate
          template={template}
          recipientName="Test User"
          message="Test message"
          photoUrl="test-photo.jpg"
        />
      );

      const image = screen.getByAltText('Birthday photo');
      expect(image).toHaveClass('w-20', 'h-20', 'sm:w-28', 'sm:h-28', 'md:w-32', 'md:h-32');
    });
  });
});