'use client';

import { useRouter } from 'next/navigation';
import TemplateGallery from '@/components/TemplateGallery';

export default function HomePage() {
  const router = useRouter();

  const handleStartDesigning = () => {
    router.push('/design');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-12 sm:py-16">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-800 mb-4 sm:mb-6 leading-tight">
            Create a Birthday Card
          </h1>
          <p className="text-lg sm:text-xl md:text-2xl text-gray-600 mb-6 sm:mb-8 leading-relaxed px-2">
            Design beautiful, personalized birthday cards and share them with your loved ones.
            Choose from our stunning templates and make someone&apos;s day special.
          </p>
          <button 
            onClick={handleStartDesigning}
            className="btn-primary text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 touch-manipulation"
          >
            Start Designing
          </button>
        </div>
      </section>

      {/* Template Gallery Section */}
      <section className="container mx-auto px-4 py-12 sm:py-16">
        <TemplateGallery 
          className="max-w-6xl mx-auto"
          showTitle={true}
          maxTemplates={6}
        />
      </section>

      {/* Call to Action Section */}
      <section className="container mx-auto px-4 py-12 sm:py-16">
        <div className="text-center bg-white rounded-2xl shadow-lg p-6 sm:p-8 md:p-12 max-w-4xl mx-auto">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-4 leading-tight">
            Ready to Create Something Special?
          </h2>
          <p className="text-base sm:text-lg text-gray-600 mb-6 sm:mb-8 px-2">
            Join thousands of people who have already created memorable birthday cards
          </p>
          <button 
            onClick={handleStartDesigning}
            className="btn-primary text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 touch-manipulation"
          >
            Get Started Now
          </button>
        </div>
      </section>
    </div>
  );
}