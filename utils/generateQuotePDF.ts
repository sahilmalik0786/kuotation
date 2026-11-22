import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';

export interface QuoteData {
  quoteNumber: string;
  date: string;
  clientName: string;
  clientEmail?: string;
  clientPhone?: string;
  clientAddress?: string;
  items: QuoteItem[];
  subtotal: number;
  tax?: number;
  total: number;
  notes?: string;
  companyName: string;
  companyEmail: string;
  companyPhone: string;
  companyAddress: string;
}

export interface QuoteItem {
  description: string;
  qty: number;
  rate: number;
  amount: number;
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

const generateHTML = (data: QuoteData): string => {
  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const itemsHTML = data.items
    .map(
      (item, index) => `
    <tr style="border-bottom: 1px solid #e5e7eb;">
      <td style="padding: 12px 8px; text-align: center;">${index + 1}</td>
      <td style="padding: 12px 8px;">${item.description}</td>
      <td style="padding: 12px 8px; text-align: center;">${item.qty}</td>
      <td style="padding: 12px 8px; text-align: right;">${formatCurrency(item.rate)}</td>
      <td style="padding: 12px 8px; text-align: right; font-weight: 600;">${formatCurrency(item.amount)}</td>
    </tr>
  `
    )
    .join('');

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      color: #1f2937;
      line-height: 1.5;
      background: #f9fafb;
    }
    .container {
      max-width: 800px;
      margin: 0 auto;
      padding: 40px 20px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 40px;
      padding-bottom: 20px;
      border-bottom: 2px solid #d04f99;
    }
    .company-info h1 {
      font-size: 28px;
      font-weight: 700;
      color: #d04f99;
      margin-bottom: 8px;
    }
    .company-info p {
      font-size: 14px;
      color: #6b7280;
      margin: 2px 0;
    }
    .quote-meta {
      text-align: right;
    }
    .quote-meta h2 {
      font-size: 24px;
      font-weight: 700;
      color: #1f2937;
      margin-bottom: 8px;
    }
    .quote-meta p {
      font-size: 14px;
      color: #6b7280;
      margin: 4px 0;
    }
    .section {
      margin-bottom: 30px;
    }
    .section-title {
      font-size: 14px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #6b7280;
      margin-bottom: 12px;
    }
    .client-info {
      background: #fff;
      padding: 20px;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
    }
    .client-info h3 {
      font-size: 16px;
      font-weight: 600;
      margin-bottom: 12px;
      color: #1f2937;
    }
    .client-info p {
      font-size: 14px;
      color: #4b5563;
      margin: 4px 0;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      background: #fff;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
    thead {
      background: #d04f99;
      color: white;
    }
    th {
      padding: 14px 8px;
      text-align: left;
      font-weight: 600;
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    th:nth-child(1), th:nth-child(3) {
      text-align: center;
    }
    th:nth-child(4), th:nth-child(5) {
      text-align: right;
    }
    tbody tr:last-child {
      border-bottom: none;
    }
    .totals {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
    .totals-table {
      width: 300px;
      background: #fff;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
    .totals-table tr {
      border-bottom: 1px solid #e5e7eb;
    }
    .totals-table tr:last-child {
      border-bottom: none;
      background: #fef3f8;
    }
    .totals-table td {
      padding: 12px 16px;
    }
    .totals-table .label {
      color: #6b7280;
      font-size: 14px;
    }
    .totals-table .value {
      text-align: right;
      font-weight: 600;
      font-size: 14px;
    }
    .totals-table .total-row .label,
    .totals-table .total-row .value {
      font-size: 18px;
      font-weight: 700;
      color: #d04f99;
    }
    .notes {
      margin-top: 30px;
      padding: 20px;
      background: #fef3f8;
      border-radius: 8px;
      border: 1px solid #fce7f3;
    }
    .notes h4 {
      font-size: 14px;
      font-weight: 600;
      color: #d04f99;
      margin-bottom: 8px;
    }
    .notes p {
      font-size: 14px;
      color: #4b5563;
    }
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #e5e7eb;
      text-align: center;
      font-size: 12px;
      color: #9ca3af;
    }
    @media print {
      body { background: white; }
      .container { padding: 0; }
    }
  </style>
</head>
<body>
  <div class="container">
    <!-- Header -->
    <div class="header">
      <div class="company-info">
        <h1>${data.companyName}</h1>
        <p>${data.companyAddress}</p>
        <p>Email: ${data.companyEmail} | Phone: ${data.companyPhone}</p>
      </div>
      <div class="quote-meta">
        <h2>QUOTATION</h2>
        <p><strong>Quote #:</strong> ${data.quoteNumber}</p>
        <p><strong>Date:</strong> ${data.date}</p>
      </div>
    </div>

    <!-- Client Info -->
    <div class="section">
      <div class="section-title">Bill To</div>
      <div class="client-info">
        <h3>${data.clientName}</h3>
        ${data.clientEmail ? `<p>Email: ${data.clientEmail}</p>` : ''}
        ${data.clientPhone ? `<p>Phone: ${data.clientPhone}</p>` : ''}
        ${data.clientAddress ? `<p>${data.clientAddress}</p>` : ''}
      </div>
    </div>

    <!-- Items Table -->
    <div class="section">
      <table>
        <thead>
          <tr>
            <th style="width: 50px; text-align: center;">#</th>
            <th style="width: 40%;">Description</th>
            <th style="width: 80px; text-align: center;">Qty</th>
            <th style="width: 120px; text-align: right;">Rate</th>
            <th style="width: 120px; text-align: right;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHTML}
        </tbody>
      </table>
    </div>

    <!-- Totals -->
    <div class="totals">
      <table class="totals-table">
        <tbody>
          <tr>
            <td class="label">Subtotal</td>
            <td class="value">${formatCurrency(data.subtotal)}</td>
          </tr>
          ${data.tax && data.tax > 0 ? `
          <tr>
            <td class="label">Tax (${((data.tax / data.subtotal) * 100).toFixed(0)}%)</td>
            <td class="value">${formatCurrency(data.tax)}</td>
          </tr>
          ` : ''}
          <tr class="total-row">
            <td class="label">Total</td>
            <td class="value">${formatCurrency(data.total)}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Notes -->
    ${data.notes ? `
    <div class="section notes">
      <h4>Notes</h4>
      <p>${data.notes}</p>
    </div>
    ` : ''}

    <!-- Footer -->
    <div class="footer">
      <p>Thank you for your business!</p>
      <p>This quotation is valid for 30 days from the date of issue.</p>
    </div>
  </div>
</body>
</html>
  `;
};

export const generateQuotePDF = async (data: QuoteData): Promise<string> => {
  const html = generateHTML(data);

  const { base64 } = await Print.printToFileAsync({
    html,
    base64: true,
  } as Print.FilePrintOptions);

  // Write base64 to document directory (works in Expo Go)
  const fileName = `Quote_${data.quoteNumber}_${Date.now()}.pdf`;
  const newUri = `${FileSystem.documentDirectory}${fileName}`;

  await FileSystem.writeAsStringAsync(newUri, base64 || '', {
    encoding: FileSystem.EncodingType.Base64,
  });

  return newUri;
};

export const saveAndShareQuotePDF = async (data: QuoteData): Promise<void> => {
  const pdfUri = await generateQuotePDF(data);

  // Share the PDF (already in document directory)
  await Sharing.shareAsync(pdfUri, {
    mimeType: 'application/pdf',
    dialogTitle: 'Share Quotation',
    UTI: 'com.adobe.pdf',
  });
};