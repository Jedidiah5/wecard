'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Card, Template } from '@/types';
import { getCard, getTemplate } from '@/lib/firestore';
import CardDisplay from '@/components/CardDisplay';
import ConfettiEffect from '@/components/ConfettiEffect';
import { Loading } from '@/components/ui/Loading';

export default function CardViewPage() {
  const params = useParams();
  const cardId = params.id as string;
  
  const [card, setCard] = useState<Card | null>(null);
  const [template, setTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCardData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch card data
        const cardData = await getCard(cardId);
        
        if (!cardData) {
          setError('Card not found');
          return;
        }

        if (!cardData.paid) {
          setError('Access denied - Card payment not completed');
          return;
        }

        // Fetch template data
        const templateData = await getTemplate(cardData.template);
        
        if (!templateData) {
          setError('Template not found');
          return;
        }

        setCard(cardData);
        setTemplate(templateData);
      } catch (err) {
        console.error('Error fetching card data:', err);
        setError('Failed to load card');
      } finally {
        setLoading(false);
      }
    };

    if (cardId) {
      fetchCardData();
    }
  }, [cardId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <Loading size="lg" text="Loading your birthday card..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="text-6xl mb-4">😔</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-4">
            {error === 'Card not found' ? 'Card Not Found' : 
             error === 'Access denied - Card payment not completed' ? 'Access Denied' : 
             'Something Went Wrong'}
          </h1>
          <p className="text-gray-600 mb-6">
            {error === 'Card not found' 
              ? 'The card you\'re looking for doesn\'t exist or may have been removed.'
              : error === 'Access denied - Card payment not completed'
              ? 'This card hasn\'t been paid for yet and cannot be viewed.'
              : 'We encountered an error while loading the card. Please try again later.'}
          </p>
          <button 
            onClick={() => window.location.href = '/'}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors"
          >
            Go to Homepage
          </button>
        </div>
      </div>
    );
  }

  if (!card || !template) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <ConfettiEffect />
      <div className="container mx-auto px-4 py-8">
        <div className="animate-fade-in">
          <CardDisplay 
            card={card} 
            template={template} 
          />
        </div>
      </div>
    </div>
  );
}