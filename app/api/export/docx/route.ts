import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { resumeData } = body;

    // Return success - DOCX generation will be handled client-side
    return NextResponse.json({ 
      success: true,
      message: 'Ready for DOCX generation',
      data: resumeData 
    });
  } catch (error) {
    console.error('Error generating DOCX:', error);
    return NextResponse.json(
      { error: 'Failed to generate DOCX' },
      { status: 500 }
    );
  }
}
