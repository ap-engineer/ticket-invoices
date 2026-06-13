import { startTransition, useState } from 'react';
import { formatCurrency, generateInvoices } from './lib/invoices.js';
import { createInvoicesPdf } from './lib/pdf.js';
import {
  createInvoicesImageBlob,
  createInvoicesVideoBlob,
} from './lib/render.js';

function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function App() {
  const [count, setCount] = useState(3);
  const [invoices, setInvoices] = useState(() => generateInvoices(3));
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeExport, setActiveExport] = useState('');
  const [statusMessage, setStatusMessage] = useState(
    'PDF сохраняет многостраничный документ, PNG/JPEG — общий длинный лист, видео — WebM-слайдшоу.',
  );

  const regenerateInvoices = (nextCount = count) => {
    setIsGenerating(true);

    startTransition(() => {
      setInvoices(generateInvoices(nextCount));
      setIsGenerating(false);
    });
  };

  const handleExportPdf = () => {
    const pdfBlob = createInvoicesPdf(invoices);
    const stamp = new Date().toISOString().slice(0, 19).replaceAll(':', '-');
    downloadBlob(pdfBlob, `football-ticket-invoices-${stamp}.pdf`);
  };

  const handleExport = async (format) => {
    const stamp = new Date().toISOString().slice(0, 19).replaceAll(':', '-');
    setActiveExport(format);

    try {
      if (format === 'pdf') {
        handleExportPdf();
        setStatusMessage('PDF-файл скачан.');
        return;
      }

      if (format === 'png') {
        const blob = await createInvoicesImageBlob(invoices, 'image/png');
        downloadBlob(blob, `football-ticket-invoices-${stamp}.png`);
        setStatusMessage('PNG-лист скачан.');
        return;
      }

      if (format === 'jpeg') {
        const blob = await createInvoicesImageBlob(invoices, 'image/jpeg');
        downloadBlob(blob, `football-ticket-invoices-${stamp}.jpg`);
        setStatusMessage('JPEG-лист скачан.');
        return;
      }

      if (format === 'video') {
        const blob = await createInvoicesVideoBlob(invoices);
        downloadBlob(blob, `football-ticket-invoices-${stamp}.webm`);
        setStatusMessage('Видео WebM скачано.');
      }
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : 'Export failed.');
    } finally {
      setActiveExport('');
    }
  };

  return (
    <main className="app-shell">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">React Single Page</p>
          <h1>Football ticket invoice generator</h1>
          <p className="hero-text">
            Сгенерируй от 1 до 10 случайных инвойсов на футбольные билеты и
            скачай их как PDF, PNG, JPEG или видео. Каждый документ содержит
            матч, стадион, места, стоимость, сборы и итоговую сумму.
          </p>
        </div>

        <div className="control-panel">
          <label className="control-label" htmlFor="invoice-count">
            Количество инвойсов
          </label>

          <div className="count-row">
            <input
              id="invoice-count"
              type="range"
              min="1"
              max="10"
              value={count}
              onChange={(event) => setCount(Number(event.target.value))}
            />
            <div className="count-badge">{count}</div>
          </div>

          <div className="button-row">
            <button
              className="primary-button"
              type="button"
              onClick={() => regenerateInvoices()}
              disabled={isGenerating || Boolean(activeExport)}
            >
              {isGenerating ? 'Generating...' : 'Generate invoices'}
            </button>
            <button
              className="secondary-button"
              type="button"
              onClick={() => handleExport('pdf')}
              disabled={Boolean(activeExport)}
            >
              Download PDF
            </button>
            <button
              className="secondary-button"
              type="button"
              onClick={() => handleExport('png')}
              disabled={Boolean(activeExport)}
            >
              {activeExport === 'png' ? 'Exporting PNG...' : 'Download PNG'}
            </button>
            <button
              className="secondary-button"
              type="button"
              onClick={() => handleExport('jpeg')}
              disabled={Boolean(activeExport)}
            >
              {activeExport === 'jpeg' ? 'Exporting JPEG...' : 'Download JPEG'}
            </button>
            <button
              className="secondary-button"
              type="button"
              onClick={() => handleExport('video')}
              disabled={Boolean(activeExport)}
            >
              {activeExport === 'video' ? 'Rendering video...' : 'Download Video'}
            </button>
          </div>

          <p className="panel-hint">
            Сейчас в наборе: <strong>{invoices.length}</strong> случайных
            документов.
          </p>
          <p className="status-banner">{statusMessage}</p>
        </div>
      </section>

      <section className="preview-section">
        <div className="section-heading">
          <h2>Preview</h2>
          <p>Каждая карточка показывает структуру будущей PDF-страницы.</p>
        </div>

        <div className="invoice-grid">
          {invoices.map((invoice) => (
            <article className="invoice-card" key={invoice.id}>
              <header className="invoice-card__header">
                <div>
                  <p className="invoice-card__label">Invoice</p>
                  <h3>{invoice.invoiceNumber}</h3>
                </div>
                <span className="invoice-card__tag">{invoice.ticketType}</span>
              </header>

              <div className="invoice-card__fixture">
                <span>{invoice.homeTeam}</span>
                <span className="divider">vs</span>
                <span>{invoice.awayTeam}</span>
              </div>

              <dl className="invoice-meta">
                <div>
                  <dt>Match date</dt>
                  <dd>{invoice.matchDate}</dd>
                </div>
                <div>
                  <dt>Kick-off</dt>
                  <dd>{invoice.kickOff}</dd>
                </div>
                <div>
                  <dt>Venue</dt>
                  <dd>
                    {invoice.stadium}, {invoice.city}
                  </dd>
                </div>
                <div>
                  <dt>Seat</dt>
                  <dd>
                    {invoice.block} / R{invoice.row} / S{invoice.seat}
                  </dd>
                </div>
                <div>
                  <dt>Buyer</dt>
                  <dd>{invoice.customerName}</dd>
                </div>
                <div>
                  <dt>Payment</dt>
                  <dd>{invoice.paymentMethod}</dd>
                </div>
              </dl>

              <footer className="invoice-card__footer">
                <div>
                  <span>Total</span>
                  <strong>{formatCurrency(invoice.total)}</strong>
                </div>
                <div>
                  <span>Qty</span>
                  <strong>{invoice.quantity}</strong>
                </div>
              </footer>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

export default App;
