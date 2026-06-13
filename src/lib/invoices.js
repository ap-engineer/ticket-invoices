const clubs = [
  ['Arsenal', 'Chelsea'],
  ['Liverpool', 'Tottenham'],
  ['Barcelona', 'Atletico Madrid'],
  ['Juventus', 'Inter'],
  ['Bayern Munich', 'Borussia Dortmund'],
  ['AC Milan', 'Napoli'],
  ['PSG', 'Marseille'],
  ['Benfica', 'Porto'],
  ['Ajax', 'Feyenoord'],
  ['Celtic', 'Rangers'],
];

const stadiums = [
  ['Emirates Stadium', 'London'],
  ['Anfield', 'Liverpool'],
  ['Camp Nou', 'Barcelona'],
  ['Allianz Stadium', 'Turin'],
  ['Allianz Arena', 'Munich'],
  ['San Siro', 'Milan'],
  ['Parc des Princes', 'Paris'],
  ['Estadio da Luz', 'Lisbon'],
  ['Johan Cruyff Arena', 'Amsterdam'],
  ['Celtic Park', 'Glasgow'],
];

const ticketTiers = [
  { name: 'Standard', price: [49, 86] },
  { name: 'Premium', price: [92, 145] },
  { name: 'VIP', price: [180, 320] },
];

const paymentMethods = ['Card', 'Apple Pay', 'Google Pay', 'Bank Transfer'];
const firstNames = ['Luca', 'Emma', 'Noah', 'Sofia', 'Leo', 'Mia', 'Alex', 'Nora'];
const lastNames = ['Bennett', 'Rossi', 'Carter', 'Mills', 'Conti', 'Hughes', 'Stone', 'Marino'];
const blocks = ['North', 'South', 'East', 'West', 'Central'];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomChoice(items) {
  return items[randomInt(0, items.length - 1)];
}

function pad(value) {
  return String(value).padStart(2, '0');
}

function formatDate(date) {
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join('-');
}

function formatTime(date) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatMoney(value) {
  return new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
  }).format(value);
}

function createInvoice(index) {
  const fixtureIndex = randomInt(0, clubs.length - 1);
  const [homeTeam, awayTeam] = clubs[fixtureIndex];
  const [stadium, city] = stadiums[fixtureIndex];
  const tier = randomChoice(ticketTiers);
  const quantity = randomInt(1, 4);
  const ticketPrice = randomInt(tier.price[0], tier.price[1]);
  const serviceFee = randomInt(6, 18);
  const vatRate = 0.22;

  const issueDate = new Date();
  issueDate.setDate(issueDate.getDate() - randomInt(1, 18));

  const matchDate = new Date();
  matchDate.setDate(matchDate.getDate() + randomInt(4, 40));
  matchDate.setHours(randomChoice([18, 19, 20, 21]), randomChoice([0, 15, 30, 45]), 0, 0);

  const subtotal = ticketPrice * quantity;
  const feeTotal = serviceFee * quantity;
  const vatAmount = Number(((subtotal + feeTotal) * vatRate).toFixed(2));
  const total = Number((subtotal + feeTotal + vatAmount).toFixed(2));

  const customerName = `${randomChoice(firstNames)} ${randomChoice(lastNames)}`;
  const invoiceNumber = `FTI-${issueDate.getFullYear()}-${randomInt(100000, 999999)}`;
  const orderReference = `ORD-${randomInt(1000000, 9999999)}`;
  const supporterId = `SUP-${randomInt(10000, 99999)}`;

  return {
    id: `${invoiceNumber}-${index}`,
    invoiceNumber,
    orderReference,
    issueDate: formatDate(issueDate),
    matchDate: formatDate(matchDate),
    kickOff: formatTime(matchDate),
    homeTeam,
    awayTeam,
    stadium,
    city,
    block: `${randomChoice(blocks)} ${randomInt(1, 22)}`,
    row: randomInt(1, 30),
    seat: randomInt(1, 48),
    ticketType: tier.name,
    quantity,
    ticketPrice,
    serviceFee,
    subtotal,
    feeTotal,
    vatRate,
    vatAmount,
    total,
    paymentMethod: randomChoice(paymentMethods),
    customerName,
    supporterId,
    notes: 'This invoice is valid together with the corresponding digital match tickets.',
  };
}

export function generateInvoices(count) {
  return Array.from({ length: count }, (_, index) => createInvoice(index + 1));
}

export function formatCurrency(value) {
  return formatMoney(value);
}
