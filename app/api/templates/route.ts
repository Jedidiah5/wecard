import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Dynamic import to avoid build-time Firebase initialization
    const { ensureTemplatesExist } = await import('@/lib/seed-templates');
    
    // Ensure templates exist, seed if necessary
    const templates = await ensureTemplatesExist();
    
    return NextResponse.json({
      success: true,
      data: templates
    });
  } catch (error) {
    console.error('Error fetching templates:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch templates',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}