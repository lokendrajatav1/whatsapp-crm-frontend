import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

interface PDFInvoiceData {
  id: string;
  createdAt: string;
  dueDate: string;
  status: string;
  amount: number;
  project: {
    name: string;
    lead: {
      name: string;
    };
  };
}

export const generateInvoicePDF = (invoice: PDFInvoiceData) => {
  const doc = new jsPDF();
  const invNumber = `INV-${invoice.id.split('-')[0].toUpperCase()}`;
  
  // Header
  doc.setFontSize(22);
  doc.setTextColor(40, 40, 40);
  doc.text('INVOICE', 14, 22);
  
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Reference: ${invNumber}`, 14, 30);
  doc.text(`Date: ${new Date(invoice.createdAt).toLocaleDateString()}`, 14, 36);
  doc.text(`Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}`, 14, 42);
  doc.text(`Status: ${invoice.status}`, 140, 30);
  
  // Bill To
  doc.setFontSize(12);
  doc.setTextColor(40, 40, 40);
  doc.text('Bill To:', 14, 55);
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(invoice.project?.lead?.name || 'N/A', 14, 62);
  doc.text(`Project: ${invoice.project?.name || 'N/A'}`, 14, 68);
  
  // Table
  autoTable(doc, {
    startY: 85,
    head: [['Description', 'Amount']],
    body: [
      [`Services rendered for project: ${invoice.project?.name || 'N/A'}`, `Rs. ${invoice.amount.toLocaleString()}`]
    ],
    theme: 'grid',
    headStyles: { fillColor: [168, 85, 247] } // Purple-500
  });
  
  // Total
  const finalY = (doc as any).lastAutoTable?.finalY || 110;
  doc.setFontSize(14);
  doc.setTextColor(40, 40, 40);
  doc.text(`Total Due: Rs. ${invoice.amount.toLocaleString()}`, 14, finalY + 20);
  
  doc.save(`${invNumber}.pdf`);
  return true;
};
