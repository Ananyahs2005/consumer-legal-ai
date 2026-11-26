import { jsPDF } from 'jspdf';
import { Document, Packer, Paragraph, TextRun } from 'docx';

/**
 * The backend persists letter subject/content as text
 * (GeneratedLetterResponse) but exposes no PDF/DOCX rendering
 * endpoint. These helpers generate downloadable files client-side
 * from that real, already-fetched content — nothing here is mocked,
 * it's just a different renderer for genuine backend data.
 */

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function safeFilename(subject, extension) {
  const base = (subject || 'complaint-letter').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  return `${base || 'complaint-letter'}.${extension}`;
}

/** Downloads a generated letter as a simple, readable PDF. */
export function downloadLetterAsPdf({ subject, letter_content: content }) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const marginX = 56;
  let cursorY = 72;
  const pageWidth = doc.internal.pageSize.getWidth() - marginX * 2;
  const pageHeight = doc.internal.pageSize.getHeight() - 72;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  const subjectLines = doc.splitTextToSize(subject || 'Complaint Letter', pageWidth);
  doc.text(subjectLines, marginX, cursorY);
  cursorY += subjectLines.length * 18 + 12;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  const bodyLines = doc.splitTextToSize(content || '', pageWidth);

  bodyLines.forEach((line) => {
    if (cursorY > pageHeight) {
      doc.addPage();
      cursorY = 72;
    }
    doc.text(line, marginX, cursorY);
    cursorY += 16;
  });

  doc.save(safeFilename(subject, 'pdf'));
}

/** Downloads a generated letter as a .docx document. */
export async function downloadLetterAsDocx({ subject, letter_content: content }) {
  const bodyParagraphs = (content || '')
    .split(/\n+/)
    .map((line) => new Paragraph({ children: [new TextRun(line)], spacing: { after: 200 } }));

  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            children: [new TextRun({ text: subject || 'Complaint Letter', bold: true, size: 28 })],
            spacing: { after: 300 },
          }),
          ...bodyParagraphs,
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  triggerDownload(blob, safeFilename(subject, 'docx'));
}
