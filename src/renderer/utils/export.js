import { jsPDF } from "jspdf";
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from "docx";

export async function exportToTxt(story) {
  const content = `${story.title}\nGenre: ${story.genre}\n\n` + 
    story.chapters.map((c, i) => `CHAPTER ${i + 1}\n\n${c}\n\n`).join('\n');
  
  return window.electron.exportFile({
    filename: `${story.title.replace(/\s+/g, '_')}.txt`,
    content,
    type: 'txt'
  });
}

export async function exportToPdf(story) {
  const doc = new jsPDF();
  const margin = 20;
  const pageWidth = doc.internal.pageSize.getWidth();
  let cursorY = 20;

  doc.setFontSize(24);
  doc.text(story.title, margin, cursorY);
  cursorY += 15;

  doc.setFontSize(12);
  doc.text(`Genre: ${story.genre}`, margin, cursorY);
  cursorY += 20;

  story.chapters.forEach((chapter, i) => {
    if (cursorY > 250) { doc.addPage(); cursorY = 20; }
    doc.setFontSize(16);
    doc.text(`Chapter ${i + 1}`, margin, cursorY);
    cursorY += 10;

    doc.setFontSize(11);
    const splitText = doc.splitTextToSize(chapter, pageWidth - (margin * 2));
    
    splitText.forEach(line => {
      if (cursorY > 280) { doc.addPage(); cursorY = 20; }
      doc.text(line, margin, cursorY);
      cursorY += 6;
    });
    
    cursorY += 15;
  });

  const pdfArrayBuffer = doc.output('arraybuffer');
  return window.electron.exportFile({
    filename: `${story.title.replace(/\s+/g, '_')}.pdf`,
    content: pdfArrayBuffer,
    type: 'pdf'
  });
}

export async function exportToDocx(story) {
  const sections = [
    new Paragraph({
      text: story.title,
      heading: HeadingLevel.TITLE,
    }),
    new Paragraph({
      text: `Genre: ${story.genre}`,
      heading: HeadingLevel.HEADING_2,
    }),
  ];

  story.chapters.forEach((chapter, i) => {
    sections.push(new Paragraph({
        text: `Chapter ${i + 1}`,
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 400, after: 200 }
    }));
    
    chapter.split('\n').forEach(para => {
        if (para.trim()) {
            sections.push(new Paragraph({
                children: [new TextRun(para)],
                spacing: { after: 200 }
            }));
        }
    });
  });

  const doc = new Document({
    sections: [{
      properties: {},
      children: sections,
    }],
  });

  const blob = await Packer.toBlob(doc);
  const buffer = await blob.arrayBuffer();

  return window.electron.exportFile({
    filename: `${story.title.replace(/\s+/g, '_')}.docx`,
    content: buffer,
    type: 'docx'
  });
}
