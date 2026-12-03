import type { StockItem } from './constants';

// Lists longer than this are split into two side-by-side columns so they fit on one A4 page.
const SINGLE_COLUMN_MAX_ROWS = 45;

interface PrintSheetProps {
  title: string;
  items: StockItem[];
}

function splitIntoColumns(items: StockItem[]): StockItem[][] {
  if (items.length <= SINGLE_COLUMN_MAX_ROWS) return [items];
  let mid = Math.ceil(items.length / 2);
  // Don't start the second column on a divider
  while (mid < items.length && items[mid].isDivider) mid++;
  return [items.slice(0, mid), items.slice(mid)];
}

function SheetTable({ items }: { items: StockItem[] }) {
  let row = 0; // counts item rows only, so dividers don't break the stripe pattern
  return (
    <table className="print-table">
      <thead>
        <tr>
          <th className="col-item">Item</th>
          <th className="col-unit">Unit</th>
          <th className="col-box">On Hand</th>
          <th className="col-box">Order</th>
        </tr>
      </thead>
      <tbody>
        {items.map(item =>
          item.isDivider ? (
            <tr key={item.id} className="divider-row">
              <td colSpan={4}></td>
            </tr>
          ) : (
            <tr key={item.id} className={row++ % 2 === 1 ? 'alt-row' : undefined}>
              <td className="col-item">{item.name}</td>
              <td className="col-unit">{item.units ? item.units.join(' / ') : item.unit}</td>
              <td className="col-box"></td>
              <td className="col-box"></td>
            </tr>
          )
        )}
      </tbody>
    </table>
  );
}

export default function PrintSheet({ title, items }: PrintSheetProps) {
  const columns = splitIntoColumns(items);
  const compact = columns.length > 1;

  return (
    <div className={`print-page${compact ? ' compact' : ''}`}>
      <div className="print-header">
        <div>
          <div className="print-brand">Tamrab Thai Taringa · Stock Check</div>
          <div className="print-title">{title}</div>
        </div>
        <div className="print-fields">
          <div>Date: ____________________</div>
          <div>Checked by: ______________</div>
        </div>
      </div>
      <div className="print-columns">
        {columns.map((col, i) => (
          <SheetTable key={i} items={col} />
        ))}
      </div>
    </div>
  );
}

export const PRINT_STYLES = `
  @page { size: A4 portrait; margin: 8mm; }
  @media print {
    html, body { background: #fff !important; }
    .print-page { break-after: page; page-break-after: always; }
    .print-page:last-child { break-after: auto; page-break-after: auto; }
  }
  .print-page {
    color: #000;
    font-family: Arial, Helvetica, sans-serif;
    width: 194mm;
    box-sizing: border-box;
    padding-left: 20px;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .print-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    border-bottom: 2px solid #000;
    padding-bottom: 2mm;
    margin-bottom: 3mm;
  }
  .print-brand { font-size: 9pt; text-transform: uppercase; letter-spacing: 0.1em; }
  .print-title { font-size: 16pt; font-weight: bold; }
  .print-fields { font-size: 9pt; line-height: 1.8; text-align: right; }
  .print-columns { display: flex; gap: 4mm; align-items: flex-start; }
  .print-table {
    flex: 1;
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    font-size: 10pt;
  }
  .print-table th, .print-table td {
    border: 1px solid #000;
    padding: 0 1.5mm;
    height: 6mm;
    vertical-align: middle;
  }
  .print-table th { background: #d0d0d0; font-size: 8pt; text-transform: uppercase; text-align: left; }
  .print-table .col-unit { width: 16mm; font-size: 8pt; text-align: center; }
  .print-table .col-box { width: 17mm; text-align: center; }
  .print-table td.col-item { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .print-table .alt-row td { background: #ececec; }
  .print-table .divider-row td { height: 1.5mm; background: #9e9e9e; padding: 0; }
  .print-page.compact .print-table { font-size: 7.5pt; }
  .print-page.compact .print-table th, .print-page.compact .print-table td { height: 5.3mm; padding: 0 1mm; }
  .print-page.compact .print-table th { font-size: 6.5pt; }
  .print-page.compact .print-table .col-unit { width: 11mm; font-size: 6.5pt; }
  .print-page.compact .print-table .col-box { width: 12mm; }
  .print-page.compact .print-table .divider-row td { height: 1.2mm; }
`;
