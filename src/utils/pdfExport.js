import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const exportToPDF = async (exercise, courtRef) => {
    if (!courtRef || !courtRef.current) {
        console.error("Court ref is null");
        return;
    }

    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();

    // Page 1 : Infos générales
    pdf.setFontSize(24);
    pdf.text(exercise.name, 20, 20);

    pdf.setFontSize(14);
    pdf.text(`Thème: ${exercise.theme}`, 20, 35);
    pdf.text(`Niveau: ${exercise.level}`, 20, 45);

    // Tags
    if (exercise.tags && exercise.tags.length > 0) {
        pdf.setFontSize(10);
        pdf.text(`Tags: ${exercise.tags.join(', ')}`, 20, 55);
    }

    pdf.setFontSize(12);
    const splitComment = pdf.splitTextToSize(`Commentaire: ${exercise.globalComment || 'Aucun'}`, 170);
    pdf.text(splitComment, 20, 65);

    // Légende des couleurs
    let legendY = 85;
    pdf.setFontSize(10);

    pdf.setFillColor(59, 130, 246); // Bleu équipe 1
    pdf.circle(20, legendY, 3, 'F');
    pdf.text('Équipe 1', 27, legendY + 1);

    pdf.setFillColor(239, 68, 68); // Rouge équipe 2
    pdf.circle(60, legendY, 3, 'F');
    pdf.text('Équipe 2', 67, legendY + 1);

    pdf.setFillColor(245, 158, 11); // Orange coach
    pdf.circle(110, legendY, 3, 'F');
    pdf.text('Coach', 117, legendY + 1);

    pdf.setFillColor(234, 179, 8); // Jaune balle
    pdf.circle(145, legendY, 2, 'F');
    pdf.text('Balle', 150, legendY + 1);

    // IMPORTANT: For handling multiple sequences, in a real app we'd need to render each sequence 
    // to the canvas hiddenly and capture it. 
    // For MVP, we will capture the CURRENT view of the canvas.
    // Ideally, the user selects "Export PDF" while viewing the sequence they want, 
    // OR we loop through sequences, updating the canvas state, waiting for render, and capturing.
    // Since we are decoupling the PDF Logic, we'll assume the USER wants the current visible state 
    // or pass a list of images (dataURLs) pre-generated.

    // Checking if we caught the canvas
    // Note: Konva stage canvas is usually nested. 
    const canvasElement = courtRef.current.querySelector('canvas');
    if (canvasElement) {
        const imgData = canvasElement.toDataURL('image/png');
        const imgProps = pdf.getImageProperties(imgData);
        const pdfImgWidth = 170;
        const pdfImgHeight = (imgProps.height * pdfImgWidth) / imgProps.width;

        pdf.addImage(imgData, 'PNG', 20, 100, pdfImgWidth, pdfImgHeight);

        // Sequence info if available for current view
        // This is a simplification. 
    }

    pdf.save(`${exercise.name}.pdf`);
};
