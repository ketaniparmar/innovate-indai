import { NextResponse } from 'next/server';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

export async function POST(req) {
  try {
    const body = await req.json();
    const projectId = body.projectId || 'DEMO-1234';

    // 1. Initialize a new PDF Document
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595.28, 841.89]); // Standard A4 Size
    const { width, height } = page.getSize();
    
    // 2. Embed Standard Fonts
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

    // Innovate India Gold Color (#D4AF37 -> RGB: 212, 175, 55 -> 0.83, 0.68, 0.21)
    const goldColor = rgb(0.83, 0.68, 0.21);
    const darkColor = rgb(0.02, 0.09, 0.15); // #051626

    // 3. Draw Header & Branding
    page.drawRectangle({
      x: 0, y: height - 100, width: width, height: 100,
      color: darkColor,
    });

    page.drawText('INNOVATE INDIA', {
      x: 50, y: height - 45, size: 24, font: fontBold, color: goldColor,
    });
    
    page.drawText('BANKABLE DETAILED PROJECT REPORT (DPR)', {
      x: 50, y: height - 70, size: 10, font: fontRegular, color: rgb(1, 1, 1),
    });

    // 4. Draw Project Meta Data
    page.drawText(`Project Reference: ${projectId}`, {
      x: 50, y: height - 140, size: 12, font: fontBold, color: darkColor,
    });
    
    page.drawText(`Generated on: ${new Date().toLocaleDateString()}`, {
      x: 50, y: height - 160, size: 10, font: fontRegular, color: rgb(0.4, 0.4, 0.4),
    });

    // 5. Draw Placeholder for Financials (We will inject real Zustand data here later)
    page.drawText('Executive Financial Summary', {
      x: 50, y: height - 220, size: 16, font: fontBold, color: goldColor,
    });

    page.drawText('This document certifies the mathematical feasibility and debt-service \ncoverage ratios for the proposed healthcare infrastructure project.', {
      x: 50, y: height - 250, size: 11, font: fontRegular, color: darkColor, lineHeight: 16,
    });

    // 6. Serialize the PDF Document to bytes (a Uint8Array)
    const pdfBytes = await pdfDoc.save();

    // 7. Return as a downloadable file stream
    return new NextResponse(pdfBytes, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="Innovate_India_DPR_${projectId}.pdf"`,
      },
    });

  } catch (error) {
    console.error("[PDF_GENERATION_ERROR]:", error);
    return NextResponse.json(
      { error: { message: "Failed to compile PDF report." } }, 
      { status: 500 }
    );
  }
}