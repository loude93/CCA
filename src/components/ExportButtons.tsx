import React from 'react';
import { CalculationResult, MonthlyAccrual, GlobalMetrics } from '../types';
import { FileSpreadsheet, FileText } from 'lucide-react';
import { formatCurrency, formatDate } from '../utils/calculations';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface ExportButtonsProps {
  results: CalculationResult[];
  monthlyAccruals: MonthlyAccrual[];
  metrics: GlobalMetrics;
}

export const ExportButtons: React.FC<ExportButtonsProps> = ({
  results,
  monthlyAccruals,
  metrics
}) => {
  const exportToPDF = () => {
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(20);
    doc.text('Rapport de Simulation CCA', 14, 20);
    doc.setFontSize(12);
    doc.text(`MADE BY MAISSINE - ${new Date().toLocaleDateString('fr-MA')}`, 14, 30);
    
    // Metrics
    doc.setFontSize(14);
    doc.text('Métriques Globales', 14, 45);
    doc.setFontSize(10);
    
    const metricsData = [
      ['Capital Total', formatCurrency(metrics.totalCapital)],
      ['Intérêts HT', formatCurrency(metrics.totalInterestsHT)],
      ['TVA', formatCurrency(metrics.totalTVA)],
      ['RAS Totale', formatCurrency(metrics.totalRAS)],
      ['Net Final', formatCurrency(metrics.totalNet)],
      ['Total à rembourser', formatCurrency(metrics.totalToReimburse)]
    ];
    
    autoTable(doc, {
      head: [['Métrique', 'Montant']],
      body: metricsData,
      startY: 55,
      theme: 'grid',
      styles: { fontSize: 9 }
    });
    
    // Detailed results
    const finalY = (doc as any).lastAutoTable.finalY || 120;
    doc.setFontSize(14);
    doc.text('Détail des Calculs', 14, finalY + 10);
    
    const detailData = results.map((result, index) => [
      index + 1,
      formatDate(result.injection.date),
      formatCurrency(result.injection.amount),
      result.duration.toString(),
      formatCurrency(result.interestsHT),
      formatCurrency(result.tva),
      formatCurrency(result.rasA),
      formatCurrency(result.rasB),
      formatCurrency(result.netA),
      formatCurrency(result.netB),
      formatCurrency(result.totalNet)
    ]);
    
    autoTable(doc, {
      head: [['#', 'Date', 'Capital', 'Durée', 'Intérêts HT', 'TVA', 'RAS A', 'RAS B', 'Net A', 'Net B', 'Total Net']],
      body: detailData,
      startY: finalY + 20,
      theme: 'grid',
      styles: { fontSize: 8 },
      columnStyles: { 0: { cellWidth: 10 } }
    });
    
    doc.save('rapport-cca.pdf');
  };

  const exportToExcel = () => {
    // Create workbook
    const wb = XLSX.utils.book_new();
    
    // Summary sheet
    const summaryData = [
      ['Métrique', 'Montant'],
      ['Capital Total', metrics.totalCapital],
      ['Intérêts HT', metrics.totalInterestsHT],
      ['TVA', metrics.totalTVA],
      ['RAS Totale', metrics.totalRAS],
      ['Net Final', metrics.totalNet],
      ['Total à rembourser', metrics.totalToReimburse]
    ];
    
    const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
    
    // Add formulas to summary sheet
    summaryWs['B2'] = { t: 'n', v: metrics.totalCapital, f: undefined };
    summaryWs['B3'] = { t: 'n', v: metrics.totalInterestsHT, f: undefined };
    summaryWs['B4'] = { t: 'n', v: metrics.totalTVA, f: 'B3*0.1' }; // Example TVA formula
    summaryWs['B5'] = { t: 'n', v: metrics.totalRAS, f: undefined };
    summaryWs['B6'] = { t: 'n', v: metrics.totalNet, f: 'B3+B4-B5' };
    summaryWs['B7'] = { t: 'n', v: metrics.totalToReimburse, f: 'B2+B6' };
    
    XLSX.utils.book_append_sheet(wb, summaryWs, 'Résumé');
    
    // Detail sheet with formulas
    const detailData: any[][] = [
      ['Date', 'Capital', 'Durée', 'Taux Intérêt', 'Intérêts HT', 'TVA', 'RAS A', 'RAS B', 'Net A', 'Net B', 'Total Net']
    ];
    
    results.forEach((result, index) => {
      const row: any[] = [
        result.injection.date,
        result.injection.amount,
        result.duration,
        '8%', // Example rate
        { t: 'n', v: result.interestsHT, f: `B${index + 2}*D${index + 2}*C${index + 2}/36000` },
        { t: 'n', v: result.tva, f: `E${index + 2}*0.1` },
        { t: 'n', v: result.rasA, f: `E${index + 2}*0.5*0.3` }, // Example RAS formula
        { t: 'n', v: result.rasB, f: `E${index + 2}*0.5*0.15` }, // Example RAS formula
        { t: 'n', v: result.netA, f: `E${index + 2}+F${index + 2}-G${index + 2}` },
        { t: 'n', v: result.netB, f: `E${index + 2}+F${index + 2}-H${index + 2}` },
        { t: 'n', v: result.totalNet, f: `I${index + 2}+J${index + 2}` }
      ];
      detailData.push(row);
    });
    
    const detailWs = XLSX.utils.aoa_to_sheet(detailData);
    XLSX.utils.book_append_sheet(wb, detailWs, 'Détail');
    
    // Monthly accrual sheet
    const accrualData = [
      ['Mois', 'Intérêts HT', 'TVA', 'RAS Totale', 'Net Mensuel']
    ];
    
    monthlyAccruals.forEach(accrual => {
      accrualData.push([
        accrual.month,
        accrual.totalInterestsHT.toString(),
        accrual.totalTVA.toString(),
        accrual.totalRAS.toString(),
        accrual.totalNet.toString()
      ]);
    });
    
    const accrualWs = XLSX.utils.aoa_to_sheet(accrualData);
    XLSX.utils.book_append_sheet(wb, accrualWs, 'Accrue Mensuelle');
    
    // Save file
    XLSX.writeFile(wb, 'simulation-cca.xlsx');
  };

  return (
    <div className="flex space-x-4 mb-6">
      <button
        onClick={exportToPDF}
        className="flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
      >
        <FileText className="w-4 h-4 mr-2" />
        Exporter PDF
      </button>
      <button
        onClick={exportToExcel}
        className="flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
      >
        <FileSpreadsheet className="w-4 h-4 mr-2" />
        Exporter Excel
      </button>
    </div>
  );
};
