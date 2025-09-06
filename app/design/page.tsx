'use client';

import React, { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Template } from '@/types';
import { TemplateSelector } from '@/components/TemplateSelector';
import { CardTemplate } from '@/components/CardTemplate';
import { PaymentButton } from '@/components/PaymentButton';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Loading } from '@/components/ui/Loading';
import { uploadCardPhoto } from '@/lib/storage';
import { ProcessedImage } from '@/lib/image-utils';
import { PhotoUpload } from '@/components/PhotoUpload';
import { useFormValidation, ValidationRules } from '@/lib/hooks/useFormValidation';
import { useRetry } from '@/lib/hooks/useRetry';

interface FormData {
  recipientName: string;
  message: string;
  processedImage: ProcessedImage | null;
  photoUrl: string;
  email: string;
}

// Form validation rules
const validationRules: ValidationRules = {
  recipientName: {
    required: true,
    minLength: 2,
    maxLength: 50,
    custom: (value: string) => {
      if (value.trim() && !/^[a-zA-Z\s'-]+$/.test(value.trim())) {
        return 'Recipient name can only contain letters, spaces, hyphens, and apostrophes';
      }
      return null;
    }
  },
  message: {
    required: true,
    minLength: 10,
    maxLength: 500,
    custom: (value: string) => {
      if (value.trim() && value.trim().length < 10) {
        return 'Message should be at least 10 characters long';
      }
      return null;
    }
  },
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    custom: (value: string) => {
      if (value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
        return 'Please enter a valid email address';
      }
      return null;
    }
  }
};

export default function DesignPage() {
  const router = useRouter();
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [formData, setFormData] = useState<FormData>({
    recipientName: '',
    message: '',
    processedImage: null,
    photoUrl: '',
    email: ''
  });
  
  // Use form validation hook
  const { errors: formErrors, validateField, validateForm, clearError } = useFormValidation(validationRules);
  
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string>('');
  const [paymentError, setPaymentError] = useState<string>('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  
  // Retry hook for payment processing
  const paymentRetry = useRetry(
    async () => {
      // This will be set dynamically when payment is initiated
      throw new Error('Payment function not set');
    },
    { maxAttempts: 3, delay: 2000, backoff: true }
  );

  // Handle template selection
  const handleTemplateSelect = useCallback((template: Template) => {
    setSelectedTemplate(template);
  }, []);

  // Handle form field changes with real-time validation
  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (formErrors[field]) {
      clearError(field);
    }
    
    // Real-time validation for better UX
    if (value.trim()) {
      const error = validateField(field, value);
      if (!error) {
        clearError(field);
      }
    }
  };

  // Handle photo selection from PhotoUpload component
  const handlePhotoSelect = useCallback((processedImage: ProcessedImage) => {
    setFormData(prev => ({
      ...prev,
      processedImage,
      photoUrl: processedImage.dataUrl
    }));
    setUploadError('');
    clearError('photo');
  }, [clearError]);

  // Handle photo removal
  const handlePhotoRemove = useCallback(() => {
    setFormData(prev => ({
      ...prev,
      processedImage: null,
      photoUrl: ''
    }));
    setUploadError('');
  }, []);

  // Validate form using the validation hook
  const isFormValid = (includeEmail: boolean = false): boolean => {
    const dataToValidate: Record<string, string> = {
      recipientName: formData.recipientName,
      message: formData.message,
    };
    
    if (includeEmail) {
      dataToValidate.email = formData.email;
    }
    
    return validateForm(dataToValidate);
  };

  // Handle preview modal
  const handlePreviewCard = () => {
    if (isFormValid()) {
      setIsPreviewModalOpen(true);
    }
  };

  // Handle payment success with retry functionality
  const handlePaymentSuccess = async (reference: string, cardData: any) => {
    setIsProcessingPayment(true);
    setPaymentError('');

    const processPayment = async () => {
      // Process payment and store card data first
      const response = await fetch('/api/payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reference,
          cardData: {
            template: selectedTemplate?.id,
            recipientName: formData.recipientName,
            message: formData.message,
            photoUrl: null // Will be updated after upload
          },
          hasPhoto: !!formData.processedImage
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error.message || 'Failed to process payment');
      }

      return result;
    };

    try {
      const result = await processPayment();
      const cardId = result.data.cardId;
      
      // Upload photo if exists and update card
      if (formData.processedImage) {
        setIsUploading(true);
        try {
          const photoUrl = await uploadCardPhoto(cardId, formData.processedImage);
          
          // Update card with photo URL
          await fetch('/api/payment', {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              cardId,
              photoUrl
            }),
          });
        } catch (photoError) {
          console.error('Photo upload error:', photoError);
          // Continue without photo - card is already created and paid for
        } finally {
          setIsUploading(false);
        }
      }
      
      // Redirect to the card view page
      router.push(result.data.cardUrl);
    } catch (error) {
      console.error('Payment processing error:', error);
      const errorMessage = error instanceof Error ? error.message : 'An error occurred while processing your payment.';
      setPaymentError(`${errorMessage} You can try again.`);
    } finally {
      setIsProcessingPayment(false);
    }
  };

  // Handle payment error
  const handlePaymentError = (error: string) => {
    setPaymentError(`${error} You can try again.`);
    setIsProcessingPayment(false);
  };

  // Retry payment function
  const retryPayment = () => {
    setPaymentError('');
    // The PaymentButton component will handle the retry
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-8">
          Design Your Card
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Left Column - Template Selector and Form */}
          <div className="space-y-6 lg:space-y-8">
            {/* Template Selector */}
            <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
              <TemplateSelector
                selectedTemplate={selectedTemplate || undefined}
                onTemplateSelect={handleTemplateSelect}
              />
            </div>

            {/* Card Editor Form */}
            <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
              <h3 className="text-lg font-semibold mb-6">Customize Your Card</h3>
              
              <div className="space-y-6">
                {/* Recipient Name */}
                <Input
                  label="Recipient Name"
                  placeholder="Enter the birthday person's name"
                  value={formData.recipientName}
                  onChange={(e) => handleInputChange('recipientName', e.target.value)}
                  error={!!formErrors.recipientName}
                  errorMessage={formErrors.recipientName}
                  required
                />

                {/* Personal Message */}
                <Textarea
                  label="Personal Message"
                  placeholder="Write your birthday message here..."
                  value={formData.message}
                  onChange={(e) => handleInputChange('message', e.target.value)}
                  error={!!formErrors.message}
                  errorMessage={formErrors.message}
                  rows={4}
                  required
                />

                {/* Email Address */}
                <Input
                  label="Your Email Address"
                  type="email"
                  placeholder="Enter your email for payment"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  error={!!formErrors.email}
                  errorMessage={formErrors.email}
                  required
                />

                {/* Photo Upload */}
                <PhotoUpload
                  onPhotoSelect={handlePhotoSelect}
                  onPhotoRemove={handlePhotoRemove}
                  currentPhotoUrl={formData.photoUrl}
                  disabled={isUploading || isProcessingPayment}
                />
              </div>
            </div>
          </div>

          {/* Right Column - Card Preview */}
          <div className="space-y-6 order-first lg:order-last">
            <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
              <h3 className="text-lg font-semibold mb-4">Card Preview</h3>
              
              {selectedTemplate ? (
                <div className="space-y-4">
                  <CardTemplate
                    template={selectedTemplate}
                    recipientName={formData.recipientName || 'Recipient Name'}
                    message={formData.message || 'Your personal message will appear here...'}
                    photoUrl={formData.photoUrl || undefined}
                  />
                  
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button
                      onClick={handlePreviewCard}
                      variant="secondary"
                      className="flex-1"
                    >
                      Preview Card
                    </Button>
                    
                    {isFormValid(true) && selectedTemplate ? (
                      <PaymentButton
                        cardData={{
                          template: selectedTemplate,
                          recipientName: formData.recipientName,
                          message: formData.message,
                          photoUrl: formData.photoUrl
                        }}
                        email={formData.email}
                        amount={500} // ₦500 for card creation
                        onPaymentSuccess={handlePaymentSuccess}
                        onPaymentError={handlePaymentError}
                        disabled={isProcessingPayment || isUploading}
                        className="flex-1"
                      />
                    ) : (
                      <Button
                        disabled
                        className="flex-1 opacity-50 cursor-not-allowed"
                      >
                        Complete Form to Pay
                      </Button>
                    )}
                  </div>

                  {/* Payment Error Display with Retry */}
                  {paymentError && (
                    <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                      <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0">
                          <svg className="w-5 h-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div className="flex-1">
                          <p className="text-sm text-red-600">{paymentError}</p>
                          <Button
                            onClick={retryPayment}
                            variant="secondary"
                            size="sm"
                            className="mt-2 text-red-600 border-red-300 hover:bg-red-50"
                          >
                            Try Payment Again
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Processing Status */}
                  {isProcessingPayment && (
                    <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <Loading size="sm" text="Processing your payment and creating your card..." />
                    </div>
                  )}

                  {/* Upload Status */}
                  {isUploading && (
                    <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <Loading size="sm" text="Uploading your photo..." />
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  Select a template to see your card preview
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-Screen Preview Modal */}
        <Modal
          isOpen={isPreviewModalOpen}
          onClose={() => setIsPreviewModalOpen(false)}
          className="max-w-4xl"
          title="Card Preview"
        >
          {selectedTemplate && (
            <div className="space-y-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <CardTemplate
                  template={selectedTemplate}
                  recipientName={formData.recipientName || 'Recipient Name'}
                  message={formData.message || 'Your personal message will appear here...'}
                  photoUrl={formData.photoUrl || undefined}
                  className="h-96 lg:h-[500px]"
                />
              </div>
              
              <div className="flex justify-end space-x-3">
                <Button
                  onClick={() => setIsPreviewModalOpen(false)}
                  variant="secondary"
                >
                  Close Preview
                </Button>
                {isFormValid(true) && selectedTemplate ? (
                  <PaymentButton
                    cardData={{
                      template: selectedTemplate,
                      recipientName: formData.recipientName,
                      message: formData.message,
                      photoUrl: formData.photoUrl
                    }}
                    email={formData.email}
                    amount={500} // ₦500 for card creation
                    onPaymentSuccess={(reference, cardData) => {
                      setIsPreviewModalOpen(false);
                      handlePaymentSuccess(reference, cardData);
                    }}
                    onPaymentError={handlePaymentError}
                    disabled={isProcessingPayment || isUploading}
                  />
                ) : (
                  <Button disabled className="opacity-50 cursor-not-allowed">
                    Complete Form to Pay
                  </Button>
                )}
              </div>
            </div>
          )}
        </Modal>
      </div>
    </div>
  );
}