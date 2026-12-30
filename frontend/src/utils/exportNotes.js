import jsPDF from "jspdf";

// Export notes as PDF
export const exportNotesAsPDF = (notes) => {
  const doc = new jsPDF();

  let y = 20;

  doc.setFontSize(18);
  doc.text("Smart Notes Organizer", 20, y);

  y += 15;

  notes.forEach((note, index) => {
    if (y > 260) {
      doc.addPage();
      y = 20;
    }

    doc.setFontSize(14);
    doc.text(`${index + 1}. ${note.title || "Untitled Note"}`, 20, y);

    y += 8;

    doc.setFontSize(10);

    const description = doc.splitTextToSize(note.description || "", 170);

    description.forEach((line) => {
      if (y > 275) {
        doc.addPage();
        y = 20;
      }

      doc.text(line, 20, y);
      y += 6;
    });

    y += 10;
  });

  doc.save("SmartNotes.pdf");
};

// Export notes as TXT
export const exportNotesAsTXT = (notes) => {
  const content = notes
    .map((note, index) => {
      return `${index + 1}. ${note.title || "Untitled Note"}\n\n${
        note.description || ""
      }\n\n------------------------------\n\n`;
    })
    .join("");

  const blob = new Blob([content], {
    type: "text/plain;charset=utf-8",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "SmartNotes.txt";

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
};
