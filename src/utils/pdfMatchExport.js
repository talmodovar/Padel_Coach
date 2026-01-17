import jsPDF from 'jspdf';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export const generateMatchPDF = (match) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Fonts
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("Rapport de Match - Padel Coach", pageWidth / 2, 20, { align: 'center' });

    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`${format(new Date(match.date), "d MMMM yyyy 'à' HH:mm", { locale: fr })}`, pageWidth / 2, 30, { align: 'center' });

    // --- Score Final ---
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.setFillColor(240, 240, 240);
    doc.rect(20, 40, pageWidth - 40, 30, 'F');

    // Team Names
    const t1Names = match.players.team1.map(p => `${p.lastname} ${p.firstname}`).join(' / ');
    const t2Names = match.players.team2.map(p => `${p.lastname} ${p.firstname}`).join(' / ');

    doc.setTextColor(0, 0, 0);
    doc.text(t1Names, 30, 50);
    doc.text(t2Names, 30, 65);

    // Scores
    let xOffset = 130;
    match.score.sets.forEach(set => {
        doc.text(`${set.t1}`, xOffset, 50);
        doc.text(`${set.t2}`, xOffset, 65);
        xOffset += 15;
    });

    // --- Statistiques ---
    let yPos = 90;
    doc.setFontSize(16);
    doc.text("Statistiques Détailées", 20, yPos);
    yPos += 10;

    // Helper for stats
    const getPlayerStats = (pid) => {
        const s = match.stats || [];
        return {
            winners: s.filter(i => i.playerId == pid && i.actionType === 'winner').length,
            directFaults: s.filter(i => i.playerId == pid && i.actionType === 'fault').length,
            returnFaults: s.filter(i => i.playerId == pid && i.actionType === 'return_fault').length,
            forcedFaults: s.filter(i => i.playerId == pid && i.actionType === 'forced_fault').length,
        };
    };

    const drawPlayerRow = (name, stats, y) => {
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text(name, 20, y);

        // Cols: Gagnants | F. Directes | F. Retours | F. Forcées
        doc.text(stats.winners.toString(), 90, y, { align: 'center' });
        doc.text(stats.directFaults.toString(), 120, y, { align: 'center' });
        doc.text(stats.returnFaults.toString(), 150, y, { align: 'center' });
        doc.text(stats.forcedFaults.toString(), 180, y, { align: 'center' });
    };

    // Headers
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Joueur", 20, yPos);
    doc.text("Gagnants", 90, yPos, { align: 'center' });
    doc.text("F. Directes", 120, yPos, { align: 'center' });
    doc.text("F. Retours", 150, yPos, { align: 'center' });
    doc.text("F. Forcées", 180, yPos, { align: 'center' });
    doc.line(20, yPos + 2, pageWidth - 20, yPos + 2);
    yPos += 10;

    // Team 1 Stats
    doc.setFont("helvetica", "bold");
    doc.text("Equipe 1", 20, yPos);
    yPos += 8;
    match.players.team1.forEach(p => {
        drawPlayerRow(`${p.lastname} ${p.firstname}`, getPlayerStats(p.id), yPos);
        yPos += 7;
    });

    yPos += 5;
    // Team 2 Stats
    doc.setFont("helvetica", "bold");
    doc.text("Equipe 2", 20, yPos);
    yPos += 8;
    match.players.team2.forEach(p => {
        drawPlayerRow(`${p.lastname} ${p.firstname}`, getPlayerStats(p.id), yPos);
        yPos += 7;
    });

    doc.save(`match-report-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
};
