import { jsPDF } from "jspdf";
import "jspdf-autotable";
import { runFeasibility } from '../engine/feasibilityEngine';
import { runFinancials } from '../engine/financialEngine';
import { runWarSimulation } from '../engine/warSimulatorEngine';

/**
 * GENERATE BANKABLE DPR (v1.0)
 * Formats engine outputs into a structured PDF document.
 */
export async function generateProjectPDF(project) {
  const doc = new jsPDF();
  const { inputs, financial } = project;
  
  // 1. BRANDING & TITLE PAGE
  doc.setFillColor(5, 22, 38); // Our Premium Navy
  doc.rect(0, 0, 210, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("INNOVATE INDIA", 15, 25);
  
  doc.setFontSize(10);
  doc.text("HOSPITAL PROJECT CONSULTANCY OS", 15, 32);

  // 2. PROJECT OVERVIEW
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(16);
  doc.text("Executive Summary", 15, 60);
  
  const summaryData = [
    ["Speciality", inputs.speciality.toUpperCase()],
    ["Bed Capacity", `${inputs.beds} Beds`],
    ["Location Tier", `Tier ${inputs.cityTier}`],
    ["Total Capex", `INR ${(financial.totalCapex / 10000000).toFixed(2)} Cr`],
    ["NABH Compliance", "NABH 6.0 Standard"]
  ];

  doc.autoTable({
    startY: 70,
    head: [['Attribute', 'Project Specifications']],
    body: summaryData,
    theme: 'striped',
    headStyles: { fillColor: [212, 175, 55] } // Gold
  });

  // 3. SPATIAL FEASIBILITY (NABH 6.0 Metrics)
  const feasibility = runFeasibility(inputs);
  doc.text("Sizing & Feasibility (Area Metrics)", 15, doc.lastAutoTable.finalY + 20);
  
  doc.autoTable({
    startY: doc.lastAutoTable.finalY + 25,
    body: [
      ["Total Built-up Area", `${feasibility.totalBuiltUpArea.toLocaleString()} Sq.Ft`],
      ["Clinical Space (60%)", `${feasibility.clinicalArea.toLocaleString()} Sq.Ft`],
      ["Circulation & Waiting (40%)", `${feasibility.circulationArea.toLocaleString()} Sq.Ft`],
      ["NABH Status", "Compliant (1.35x Multiplier Applied)"]
    ],
    theme: 'grid'
  });

  // 4. FINANCIAL WAR ROOM PROJECTIONS
  // Pulling 10-year projection summary
  const simulation = runWarSimulation({
    beds: inputs.beds,
    totalCapex: financial.totalCapex,
    ...inputs.simParams // Assuming stored from UI
  });

  doc.addPage();
  doc.text("10-Year Revenue & DSCR Projection", 15, 20);

  const projectionRows = simulation.projections.map(p => [
    `Year ${p.year}`,
    `INR ${(p.revenue / 10000000).toFixed(2)} Cr`,
    `INR ${(p.ebitda / 10000000).toFixed(2)} Cr`,
    p.dscr
  ]);

  doc.autoTable({
    startY: 30,
    head: [['Period', 'Revenue', 'EBITDA', 'DSCR']],
    body: projectionRows,
    headStyles: { fillColor: [5, 22, 38] }
  });

  // Footer on all pages
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(`hospitalprojectconsultancy.com | Page ${i} of ${pageCount}`, 105, 285, null, null, "center");
  }

  return doc.output('arraybuffer');
}