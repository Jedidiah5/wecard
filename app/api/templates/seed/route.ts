import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    // Only allow seeding in development environment
    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json(
        { success: false, error: 'Template seeding not allowed in production' },
        { status: 403 }
      );
    }

    // Dynamic import to avoid build-time Firebase initialization
    const { seedTemplates } = await import('@/lib/seed-templates');
    await seedTemplates();
    
    return NextResponse.json({
      success: true,
      message: 'Templates seeded successfully'
    });
  } catch (error) {
    console.error('Error seeding templates:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to seed templates',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Use POST method to seed templates',
    note: 'Only available in development environment'
  });
}