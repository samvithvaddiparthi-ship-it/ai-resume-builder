import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { resumeData } = body;

    // Return success - PDF generation will be handled client-side using jsPDF
    return NextResponse.json({ 
      success: true,
      message: 'Ready for PDF generation',
      data: resumeData 
    });
  } catch (error) {
    console.error('Error generating PDF:', error);
    return NextResponse.json(
      { error: 'Failed to generate PDF' },
      { status: 500 }
    );
  }
}
