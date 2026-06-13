const PAGE_WIDTH = 595;
const PAGE_HEIGHT = 842;
const MARGIN = 40;

function escapePdfText(text) {
  return String(text)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, '');
}

function contentStream(commands) {
  const body = commands.join('\n');
  return `<< /Length ${body.length} >>\nstream\n${body}\nendstream`;
}

function textCommand(fontAlias, size, x, y, text) {
  return `BT /${fontAlias} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${escapePdfText(text)}) Tj ET`;
}

function lineCommand(x1, y1, x2, y2, width = 1) {
  return `${width} w ${x1} ${y1} m ${x2} ${y2} l S`;
}

function rectFill(x, y, width, height, r, g, b) {
  return `${r} ${g} ${b} rg ${x} ${y} ${width} ${height} re f`;
}

function rectStroke(x, y, width, height, r, g, b, lineWidth = 1) {
  return `${lineWidth} w ${r} ${g} ${b} RG ${x} ${y} ${width} ${height} re S`;
}

function drawKeyValue(commands, x, y, label, value, valueWidth = 230) {
  commands.push(textCommand('F2', 9, x, y, label.toUpperCase()));
  commands.push(textCommand('F1', 12, x, y - 16, value));
  commands.push(lineCommand(x, y - 24, x + valueWidth, y - 24, 0.5));
}

function addInvoicePage(invoice) {
  const commands = [];
  const pageTop = PAGE_HEIGHT - MARGIN;

  commands.push(rectFill(0, 0, PAGE_WIDTH, PAGE_HEIGHT, 0.97, 0.98, 0.95));
  commands.push(rectFill(MARGIN, pageTop - 95, PAGE_WIDTH - MARGIN * 2, 95, 0.07, 0.28, 0.16));
  commands.push(rectStroke(MARGIN, 48, PAGE_WIDTH - MARGIN * 2, PAGE_HEIGHT - 96, 0.8, 0.85, 0.8, 1));

  commands.push(textCommand('F2', 26, MARGIN + 24, pageTop - 38, 'FOOTBALL TICKET INVOICE'));
  commands.push(textCommand('F1', 12, MARGIN + 24, pageTop - 62, `${invoice.homeTeam} vs ${invoice.awayTeam}`));
  commands.push(textCommand('F1', 12, MARGIN + 24, pageTop - 80, `${invoice.stadium}, ${invoice.city}`));

  commands.push(textCommand('F2', 12, PAGE_WIDTH - 215, pageTop - 38, 'INVOICE NO.'));
  commands.push(textCommand('F1', 14, PAGE_WIDTH - 215, pageTop - 58, invoice.invoiceNumber));
  commands.push(textCommand('F2', 10, PAGE_WIDTH - 215, pageTop - 80, `Issued ${invoice.issueDate}`));

  const detailsTop = pageTop - 130;
  drawKeyValue(commands, MARGIN + 20, detailsTop, 'Customer', invoice.customerName);
  drawKeyValue(commands, MARGIN + 20, detailsTop - 60, 'Supporter ID', invoice.supporterId);
  drawKeyValue(commands, MARGIN + 20, detailsTop - 120, 'Order Reference', invoice.orderReference);

  drawKeyValue(commands, PAGE_WIDTH / 2 + 10, detailsTop, 'Match Date', invoice.matchDate);
  drawKeyValue(commands, PAGE_WIDTH / 2 + 10, detailsTop - 60, 'Kick-Off', invoice.kickOff);
  drawKeyValue(
    commands,
    PAGE_WIDTH / 2 + 10,
    detailsTop - 120,
    'Seat',
    `${invoice.block} / Row ${invoice.row} / Seat ${invoice.seat}`,
  );

  const tableTop = detailsTop - 190;
  commands.push(textCommand('F2', 12, MARGIN + 20, tableTop, 'LINE ITEMS'));
  commands.push(rectFill(MARGIN + 20, tableTop - 38, PAGE_WIDTH - 120, 28, 0.89, 0.93, 0.89));
  commands.push(rectStroke(MARGIN + 20, tableTop - 128, PAGE_WIDTH - 120, 118, 0.78, 0.84, 0.78, 0.8));

  commands.push(textCommand('F2', 10, MARGIN + 30, tableTop - 21, 'DESCRIPTION'));
  commands.push(textCommand('F2', 10, PAGE_WIDTH - 220, tableTop - 21, 'QTY'));
  commands.push(textCommand('F2', 10, PAGE_WIDTH - 175, tableTop - 21, 'UNIT'));
  commands.push(textCommand('F2', 10, PAGE_WIDTH - 105, tableTop - 21, 'TOTAL'));

  commands.push(
    textCommand(
      'F1',
      11,
      MARGIN + 30,
      tableTop - 60,
      `${invoice.ticketType} match ticket - ${invoice.homeTeam} vs ${invoice.awayTeam}`,
    ),
  );
  commands.push(textCommand('F1', 11, PAGE_WIDTH - 212, tableTop - 60, String(invoice.quantity)));
  commands.push(textCommand('F1', 11, PAGE_WIDTH - 180, tableTop - 60, `EUR ${invoice.ticketPrice.toFixed(2)}`));
  commands.push(textCommand('F1', 11, PAGE_WIDTH - 110, tableTop - 60, `EUR ${invoice.subtotal.toFixed(2)}`));

  commands.push(textCommand('F1', 11, MARGIN + 30, tableTop - 92, 'Booking and service fee'));
  commands.push(textCommand('F1', 11, PAGE_WIDTH - 212, tableTop - 92, String(invoice.quantity)));
  commands.push(textCommand('F1', 11, PAGE_WIDTH - 180, tableTop - 92, `EUR ${invoice.serviceFee.toFixed(2)}`));
  commands.push(textCommand('F1', 11, PAGE_WIDTH - 110, tableTop - 92, `EUR ${invoice.feeTotal.toFixed(2)}`));

  const totalsTop = tableTop - 175;
  commands.push(rectFill(PAGE_WIDTH - 225, totalsTop - 76, 165, 96, 1, 1, 1));
  commands.push(rectStroke(PAGE_WIDTH - 225, totalsTop - 76, 165, 96, 0.78, 0.84, 0.78, 0.8));

  commands.push(textCommand('F1', 11, PAGE_WIDTH - 210, totalsTop, 'Subtotal'));
  commands.push(textCommand('F1', 11, PAGE_WIDTH - 122, totalsTop, `EUR ${invoice.subtotal.toFixed(2)}`));
  commands.push(textCommand('F1', 11, PAGE_WIDTH - 210, totalsTop - 24, 'Fees'));
  commands.push(textCommand('F1', 11, PAGE_WIDTH - 122, totalsTop - 24, `EUR ${invoice.feeTotal.toFixed(2)}`));
  commands.push(textCommand('F1', 11, PAGE_WIDTH - 210, totalsTop - 48, `VAT ${(invoice.vatRate * 100).toFixed(0)}%`));
  commands.push(textCommand('F1', 11, PAGE_WIDTH - 122, totalsTop - 48, `EUR ${invoice.vatAmount.toFixed(2)}`));
  commands.push(textCommand('F2', 13, PAGE_WIDTH - 210, totalsTop - 72, 'Grand Total'));
  commands.push(textCommand('F2', 13, PAGE_WIDTH - 122, totalsTop - 72, `EUR ${invoice.total.toFixed(2)}`));

  const summaryTop = totalsTop - 130;
  commands.push(textCommand('F2', 12, MARGIN + 20, summaryTop, 'PAYMENT SUMMARY'));
  drawKeyValue(commands, MARGIN + 20, summaryTop - 22, 'Payment Method', invoice.paymentMethod, 200);
  drawKeyValue(commands, MARGIN + 20, summaryTop - 82, 'Invoice Notes', invoice.notes, 420);

  commands.push(textCommand('F1', 10, MARGIN + 20, 70, 'Generated by Football Ticket Invoice Studio'));
  commands.push(textCommand('F1', 10, PAGE_WIDTH - 180, 70, `Page ${invoice.pageNumber} of ${invoice.pageCount}`));

  return contentStream(commands);
}

function buildPdf(pages) {
  const objects = [];
  const pageRefs = [];

  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';
  objects[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>';

  pages.forEach((page, index) => {
    const contentRef = 5 + index * 2;
    const pageRef = 6 + index * 2;
    pageRefs.push(`${pageRef} 0 R`);
    objects[contentRef] = page;
    objects[pageRef] = [
      '<<',
      '/Type /Page',
      '/Parent 2 0 R',
      `/MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}]`,
      '/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >>',
      `/Contents ${contentRef} 0 R`,
      '>>',
    ].join('\n');
  });

  objects[2] = `<< /Type /Pages /Count ${pages.length} /Kids [${pageRefs.join(' ')}] >>`;

  let output = '%PDF-1.4\n';
  const offsets = [0];

  for (let index = 1; index < objects.length; index += 1) {
    offsets[index] = output.length;
    output += `${index} 0 obj\n${objects[index]}\nendobj\n`;
  }

  const xrefStart = output.length;
  output += `xref\n0 ${objects.length}\n`;
  output += '0000000000 65535 f \n';

  for (let index = 1; index < objects.length; index += 1) {
    output += `${String(offsets[index]).padStart(10, '0')} 00000 n \n`;
  }

  output += [
    'trailer',
    `<< /Size ${objects.length} /Root 1 0 R >>`,
    'startxref',
    String(xrefStart),
    '%%EOF',
  ].join('\n');

  return new Blob([output], { type: 'application/pdf' });
}

export function createInvoicesPdf(invoices) {
  const pages = invoices.map((invoice, index) =>
    addInvoicePage({
      ...invoice,
      pageNumber: index + 1,
      pageCount: invoices.length,
    }),
  );

  return buildPdf(pages);
}
