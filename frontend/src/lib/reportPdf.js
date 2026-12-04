import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  DELIVERY_STAGES,
  detectTrackingStatus,
  formatDisplayDateTime,
  highestReachedStage,
  sortEventsAscending,
} from './tracking';

export function downloadTrackingReport({ barcode, events, nickname = '' }) {
  const sorted = sortEventsAscending(events);
  const status = detectTrackingStatus(events);
  const reached = highestReachedStage(events);
  const first = sorted[0];
  const latest = sorted[sorted.length - 1];
  const generatedAt = new Date().toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 16;
  let y = 18;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(127, 29, 29);
  doc.text('LankaTrack', margin, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text('Sri Lanka Post Tracking Report', margin, y + 6);

  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(`Generated ${generatedAt}`, pageWidth - margin, y, { align: 'right' });

  y += 14;
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.4);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('TRACKING NUMBER', margin, y);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text(String(barcode || '—'), margin, y + 7);

  if (nickname) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(180, 83, 9);
    doc.text(`Nickname: ${nickname}`, margin, y + 13);
    y += 18;
  } else {
    y += 14;
  }

  const summaryRows = [
    ['Current status', status.label || '—'],
    ['Status detail', status.subtitle || '—'],
    ['Latest scan', status.eventDescription || '—'],
    ['Current location', status.location || '—'],
    ['Latest update', status.formattedDateTime || '—'],
    ['Origin / first scan', first?.location || '—'],
    ['Latest known office', latest?.location || '—'],
    ['Recorded scans', String(sorted.length)],
    [
      'Delivery progress',
      reached < 0
        ? 'Not started'
        : `${DELIVERY_STAGES[reached]?.label || '—'} (stage ${reached + 1} of ${DELIVERY_STAGES.length})`,
    ],
  ];

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'plain',
    styles: {
      font: 'helvetica',
      fontSize: 9,
      cellPadding: { top: 2.2, bottom: 2.2, left: 0, right: 4 },
      textColor: [51, 65, 85],
      overflow: 'linebreak',
    },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 48, textColor: [100, 116, 139] },
      1: { cellWidth: 'auto', textColor: [15, 23, 42] },
    },
    body: summaryRows,
  });

  y = doc.lastAutoTable.finalY + 10;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('Shipment timeline', margin, y);
  y += 2;

  const timelineBody = sorted.map((event, index) => {
    const isLatest = index === sorted.length - 1;
    const isFirst = index === 0;
    const marker = isLatest ? 'Current' : isFirst ? 'Start' : String(index + 1);

    return [
      marker,
      formatDisplayDateTime(event.dateTime),
      event.event || '—',
      event.location || 'Unknown location',
    ];
  });

  autoTable(doc, {
    startY: y + 2,
    margin: { left: margin, right: margin },
    head: [['#', 'Date / time', 'Event', 'Location']],
    body: timelineBody.length
      ? timelineBody
      : [['—', '—', 'No tracking events recorded', '—']],
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8,
      cellPadding: 2.4,
      textColor: [51, 65, 85],
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
      overflow: 'linebreak',
      valign: 'top',
    },
    headStyles: {
      fillColor: [127, 29, 29],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: {
      0: { cellWidth: 18, fontStyle: 'bold' },
      1: { cellWidth: 38 },
      2: { cellWidth: 70 },
      3: { cellWidth: 'auto' },
    },
    didParseCell(data) {
      if (data.section !== 'body') return;
      const marker = String(data.row.raw?.[0] || '');
      if (marker === 'Current') {
        data.cell.styles.fillColor = [255, 251, 235];
        data.cell.styles.textColor = [120, 53, 15];
        data.cell.styles.fontStyle = 'bold';
      } else if (marker === 'Start') {
        data.cell.styles.fillColor = [236, 253, 245];
        data.cell.styles.textColor = [6, 95, 70];
      }
    },
  });

  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    const height = doc.internal.pageSize.getHeight();
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(
      'Data sourced from Sri Lanka Post tracking. LankaTrack does not store parcel history on a server.',
      margin,
      height - 10
    );
    doc.text(`Page ${page} of ${pageCount}`, pageWidth - margin, height - 10, {
      align: 'right',
    });
  }

  const safeName = String(barcode || 'parcel')
    .replace(/[^A-Z0-9]/gi, '')
    .slice(0, 13);
  doc.save(`LankaTrack-${safeName || 'report'}.pdf`);
}
