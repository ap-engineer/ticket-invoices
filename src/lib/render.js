const PAGE_WIDTH = 595;
const PAGE_HEIGHT = 842;
const MARGIN = 40;
const IMAGE_SCALE = 2;

function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function fillPageBackground(ctx, width, height) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, '#f8fbf0');
  gradient.addColorStop(0.45, '#edf6ec');
  gradient.addColorStop(1, '#ddeedc');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = 'rgba(11, 70, 37, 0.08)';
  ctx.beginPath();
  ctx.arc(width - 80, 100, 110, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(230, 173, 58, 0.12)';
  ctx.beginPath();
  ctx.arc(80, height - 90, 90, 0, Math.PI * 2);
  ctx.fill();
}

function drawLine(ctx, x1, y1, x2, y2, color = '#9ab099', width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function drawRect(ctx, x, y, width, height, fillStyle) {
  ctx.fillStyle = fillStyle;
  ctx.fillRect(x, y, width, height);
}

function drawText(ctx, {
  text,
  x,
  y,
  size = 12,
  weight = 400,
  color = '#173324',
  align = 'left',
  family = '"Avenir Next", "Segoe UI", sans-serif',
}) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
}

function drawWrappedText(ctx, {
  text,
  x,
  y,
  maxWidth,
  size = 12,
  lineHeight = 16,
  weight = 400,
  color = '#173324',
  family = '"Avenir Next", "Segoe UI", sans-serif',
  maxLines = 3,
}) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  const words = String(text).split(/\s+/);
  const lines = [];
  let currentLine = '';

  words.forEach((word) => {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !currentLine) {
      currentLine = candidate;
      return;
    }

    lines.push(currentLine);
    currentLine = word;
  });

  if (currentLine) {
    lines.push(currentLine);
  }

  lines.slice(0, maxLines).forEach((line, index) => {
    const safeLine =
      index === maxLines - 1 && lines.length > maxLines
        ? `${line.slice(0, Math.max(0, line.length - 3))}...`
        : line;
    ctx.fillText(safeLine, x, y + index * lineHeight);
  });
}

function drawKeyValue(ctx, x, y, label, value, width = 230) {
  drawText(ctx, {
    text: label.toUpperCase(),
    x,
    y,
    size: 9,
    weight: 700,
    color: '#50715c',
    family: '"Avenir Next Condensed", "Franklin Gothic Medium", "Arial Narrow", sans-serif',
  });

  drawText(ctx, {
    text: value,
    x,
    y: y + 18,
    size: 12,
    weight: 500,
    color: '#173324',
  });

  drawLine(ctx, x, y + 28, x + width, y + 28, '#acbcab', 0.8);
}

function drawInvoiceContent(ctx, invoice, pageNumber, pageCount) {
  const headerTop = 40;
  const headerHeight = 95;
  const borderTop = 48;
  const detailsTop = 180;
  const tableTop = 392;
  const totalsTop = 584;
  const summaryTop = 694;

  fillPageBackground(ctx, PAGE_WIDTH, PAGE_HEIGHT);
  drawRect(ctx, MARGIN, headerTop, PAGE_WIDTH - MARGIN * 2, headerHeight, '#12492a');

  ctx.strokeStyle = '#b8c9b7';
  ctx.lineWidth = 1;
  ctx.strokeRect(MARGIN, borderTop, PAGE_WIDTH - MARGIN * 2, PAGE_HEIGHT - 96);

  drawText(ctx, {
    text: 'FOOTBALL TICKET INVOICE',
    x: MARGIN + 24,
    y: 78,
    size: 26,
    weight: 800,
    color: '#f7fff8',
    family: '"Avenir Next Condensed", "Franklin Gothic Medium", "Arial Narrow", sans-serif',
  });
  drawText(ctx, {
    text: `${invoice.homeTeam} vs ${invoice.awayTeam}`,
    x: MARGIN + 24,
    y: 102,
    size: 12,
    weight: 500,
    color: '#ecf7ee',
  });
  drawText(ctx, {
    text: `${invoice.stadium}, ${invoice.city}`,
    x: MARGIN + 24,
    y: 120,
    size: 12,
    weight: 500,
    color: '#dbeedd',
  });

  drawText(ctx, {
    text: 'INVOICE NO.',
    x: PAGE_WIDTH - 215,
    y: 78,
    size: 12,
    weight: 700,
    color: '#f6fce7',
    family: '"Avenir Next Condensed", "Franklin Gothic Medium", "Arial Narrow", sans-serif',
  });
  drawText(ctx, {
    text: invoice.invoiceNumber,
    x: PAGE_WIDTH - 215,
    y: 98,
    size: 14,
    weight: 700,
    color: '#ffffff',
  });
  drawText(ctx, {
    text: `Issued ${invoice.issueDate}`,
    x: PAGE_WIDTH - 215,
    y: 120,
    size: 10,
    weight: 500,
    color: '#d5e7d4',
  });

  drawKeyValue(ctx, MARGIN + 20, detailsTop, 'Customer', invoice.customerName);
  drawKeyValue(ctx, MARGIN + 20, detailsTop + 74, 'Supporter ID', invoice.supporterId);
  drawKeyValue(ctx, MARGIN + 20, detailsTop + 148, 'Order Reference', invoice.orderReference);

  drawKeyValue(ctx, PAGE_WIDTH / 2 + 10, detailsTop, 'Match Date', invoice.matchDate);
  drawKeyValue(ctx, PAGE_WIDTH / 2 + 10, detailsTop + 74, 'Kick-Off', invoice.kickOff);
  drawKeyValue(
    ctx,
    PAGE_WIDTH / 2 + 10,
    detailsTop + 148,
    'Seat',
    `${invoice.block} / Row ${invoice.row} / Seat ${invoice.seat}`,
  );

  drawText(ctx, {
    text: 'LINE ITEMS',
    x: MARGIN + 20,
    y: tableTop,
    size: 12,
    weight: 700,
    color: '#21412f',
    family: '"Avenir Next Condensed", "Franklin Gothic Medium", "Arial Narrow", sans-serif',
  });
  drawRect(ctx, MARGIN + 20, tableTop + 12, PAGE_WIDTH - 120, 28, '#e4efe3');
  ctx.strokeStyle = '#b5c6b4';
  ctx.lineWidth = 0.8;
  ctx.strokeRect(MARGIN + 20, tableTop + 12, PAGE_WIDTH - 120, 118);

  drawText(ctx, { text: 'DESCRIPTION', x: MARGIN + 30, y: tableTop + 31, size: 10, weight: 700, color: '#4c6754' });
  drawText(ctx, { text: 'QTY', x: PAGE_WIDTH - 220, y: tableTop + 31, size: 10, weight: 700, color: '#4c6754' });
  drawText(ctx, { text: 'UNIT', x: PAGE_WIDTH - 175, y: tableTop + 31, size: 10, weight: 700, color: '#4c6754' });
  drawText(ctx, { text: 'TOTAL', x: PAGE_WIDTH - 105, y: tableTop + 31, size: 10, weight: 700, color: '#4c6754' });

  drawWrappedText(ctx, {
    text: `${invoice.ticketType} match ticket - ${invoice.homeTeam} vs ${invoice.awayTeam}`,
    x: MARGIN + 30,
    y: tableTop + 70,
    maxWidth: 280,
    size: 11,
    weight: 500,
    color: '#173324',
    lineHeight: 14,
    maxLines: 2,
  });
  drawText(ctx, { text: String(invoice.quantity), x: PAGE_WIDTH - 212, y: tableTop + 70, size: 11, weight: 500 });
  drawText(ctx, {
    text: `EUR ${invoice.ticketPrice.toFixed(2)}`,
    x: PAGE_WIDTH - 180,
    y: tableTop + 70,
    size: 11,
    weight: 500,
  });
  drawText(ctx, {
    text: `EUR ${invoice.subtotal.toFixed(2)}`,
    x: PAGE_WIDTH - 110,
    y: tableTop + 70,
    size: 11,
    weight: 500,
  });

  drawText(ctx, {
    text: 'Booking and service fee',
    x: MARGIN + 30,
    y: tableTop + 102,
    size: 11,
    weight: 500,
  });
  drawText(ctx, { text: String(invoice.quantity), x: PAGE_WIDTH - 212, y: tableTop + 102, size: 11, weight: 500 });
  drawText(ctx, {
    text: `EUR ${invoice.serviceFee.toFixed(2)}`,
    x: PAGE_WIDTH - 180,
    y: tableTop + 102,
    size: 11,
    weight: 500,
  });
  drawText(ctx, {
    text: `EUR ${invoice.feeTotal.toFixed(2)}`,
    x: PAGE_WIDTH - 110,
    y: tableTop + 102,
    size: 11,
    weight: 500,
  });

  drawRect(ctx, PAGE_WIDTH - 225, totalsTop - 76, 165, 96, '#ffffff');
  ctx.strokeStyle = '#b5c6b4';
  ctx.lineWidth = 0.8;
  ctx.strokeRect(PAGE_WIDTH - 225, totalsTop - 76, 165, 96);

  drawText(ctx, { text: 'Subtotal', x: PAGE_WIDTH - 210, y: totalsTop, size: 11, weight: 500 });
  drawText(ctx, { text: `EUR ${invoice.subtotal.toFixed(2)}`, x: PAGE_WIDTH - 122, y: totalsTop, size: 11, weight: 500 });
  drawText(ctx, { text: 'Fees', x: PAGE_WIDTH - 210, y: totalsTop + 24, size: 11, weight: 500 });
  drawText(ctx, { text: `EUR ${invoice.feeTotal.toFixed(2)}`, x: PAGE_WIDTH - 122, y: totalsTop + 24, size: 11, weight: 500 });
  drawText(ctx, { text: `VAT ${(invoice.vatRate * 100).toFixed(0)}%`, x: PAGE_WIDTH - 210, y: totalsTop + 48, size: 11, weight: 500 });
  drawText(ctx, { text: `EUR ${invoice.vatAmount.toFixed(2)}`, x: PAGE_WIDTH - 122, y: totalsTop + 48, size: 11, weight: 500 });
  drawText(ctx, {
    text: 'Grand Total',
    x: PAGE_WIDTH - 210,
    y: totalsTop + 72,
    size: 13,
    weight: 800,
    family: '"Avenir Next Condensed", "Franklin Gothic Medium", "Arial Narrow", sans-serif',
  });
  drawText(ctx, {
    text: `EUR ${invoice.total.toFixed(2)}`,
    x: PAGE_WIDTH - 122,
    y: totalsTop + 72,
    size: 13,
    weight: 800,
    family: '"Avenir Next Condensed", "Franklin Gothic Medium", "Arial Narrow", sans-serif',
  });

  drawText(ctx, {
    text: 'PAYMENT SUMMARY',
    x: MARGIN + 20,
    y: summaryTop,
    size: 12,
    weight: 700,
    color: '#21412f',
    family: '"Avenir Next Condensed", "Franklin Gothic Medium", "Arial Narrow", sans-serif',
  });
  drawKeyValue(ctx, MARGIN + 20, summaryTop + 24, 'Payment Method', invoice.paymentMethod, 200);
  drawWrappedText(ctx, {
    text: `Invoice Notes: ${invoice.notes}`,
    x: MARGIN + 20,
    y: summaryTop + 84,
    maxWidth: 420,
    size: 12,
    lineHeight: 16,
    weight: 500,
    color: '#173324',
    maxLines: 2,
  });
  drawLine(ctx, MARGIN + 20, summaryTop + 102, MARGIN + 440, summaryTop + 102, '#acbcab', 0.8);

  drawText(ctx, {
    text: 'Generated by Football Ticket Invoice Studio',
    x: MARGIN + 20,
    y: 794,
    size: 10,
    weight: 500,
    color: '#446051',
  });
  drawText(ctx, {
    text: `Page ${pageNumber} of ${pageCount}`,
    x: PAGE_WIDTH - 180,
    y: 794,
    size: 10,
    weight: 500,
    color: '#446051',
  });
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Failed to create export blob.'));
        return;
      }

      resolve(blob);
    }, type, quality);
  });
}

function wait(duration) {
  return new Promise((resolve) => window.setTimeout(resolve, duration));
}

function animateFrames(callback, duration) {
  return new Promise((resolve) => {
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      callback(progress);

      if (progress < 1) {
        requestAnimationFrame(step);
        return;
      }

      resolve();
    }

    requestAnimationFrame(step);
  });
}

function getSupportedVideoMimeType() {
  const types = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];

  return types.find((type) => MediaRecorder.isTypeSupported(type)) ?? '';
}

export function createInvoiceCanvas(invoice, pageNumber, pageCount, scale = IMAGE_SCALE) {
  const canvas = createCanvas(PAGE_WIDTH * scale, PAGE_HEIGHT * scale);
  const ctx = canvas.getContext('2d');

  ctx.scale(scale, scale);
  drawInvoiceContent(ctx, invoice, pageNumber, pageCount);

  return canvas;
}

export async function createInvoicesImageBlob(invoices, type) {
  const renderedPages = invoices.map((invoice, index) =>
    createInvoiceCanvas(invoice, index + 1, invoices.length),
  );
  const padding = 28;
  const gap = 18;
  const sheetWidth = renderedPages[0].width + padding * 2;
  const sheetHeight =
    renderedPages.reduce((sum, canvas) => sum + canvas.height, 0) +
    padding * 2 +
    gap * (renderedPages.length - 1);
  const sheet = createCanvas(sheetWidth, sheetHeight);
  const ctx = sheet.getContext('2d');

  fillPageBackground(ctx, sheetWidth, sheetHeight);

  let offsetY = padding;
  renderedPages.forEach((page) => {
    ctx.save();
    ctx.shadowColor = 'rgba(15, 38, 25, 0.18)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 16;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(padding, offsetY, page.width, page.height);
    ctx.restore();

    ctx.drawImage(page, padding, offsetY);
    offsetY += page.height + gap;
  });

  const quality = type === 'image/jpeg' ? 0.92 : undefined;
  return canvasToBlob(sheet, type, quality);
}

export async function createInvoicesVideoBlob(invoices) {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('Video export is not supported in this browser.');
  }

  const mimeType = getSupportedVideoMimeType();
  if (!mimeType) {
    throw new Error('This browser does not support WebM video export.');
  }

  const renderedPages = invoices.map((invoice, index) =>
    createInvoiceCanvas(invoice, index + 1, invoices.length),
  );
  const stage = createCanvas(renderedPages[0].width, renderedPages[0].height);
  const ctx = stage.getContext('2d');
  const stream = stage.captureStream(30);
  const chunks = [];

  const recorder = new MediaRecorder(stream, { mimeType });
  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) {
      chunks.push(event.data);
    }
  };

  const stopPromise = new Promise((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
  });

  const drawStage = (page, opacity = 1, previousPage = null) => {
    ctx.clearRect(0, 0, stage.width, stage.height);
    ctx.fillStyle = '#ddeedc';
    ctx.fillRect(0, 0, stage.width, stage.height);

    if (previousPage) {
      ctx.globalAlpha = 1 - opacity;
      ctx.drawImage(previousPage, 0, 0);
    }

    ctx.globalAlpha = opacity;
    ctx.drawImage(page, 0, 0);
    ctx.globalAlpha = 1;
  };

  recorder.start();

  drawStage(renderedPages[0]);
  await wait(900);

  for (let index = 0; index < renderedPages.length; index += 1) {
    if (index > 0) {
      await animateFrames((progress) => {
        drawStage(renderedPages[index], progress, renderedPages[index - 1]);
      }, 420);
    } else {
      drawStage(renderedPages[index]);
    }

    await wait(1600);
  }

  await wait(300);
  recorder.stop();
  stream.getTracks().forEach((track) => track.stop());

  return stopPromise;
}

export const exportPageSize = {
  width: PAGE_WIDTH,
  height: PAGE_HEIGHT,
};
