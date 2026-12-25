export interface Column<Row> {
  header: string;
  value: (row: Row) => string | number;
}

/** Quotes every cell, and defuses text a spreadsheet would run as a formula. */
const cell = (value: string | number) => {
  const text = typeof value === "string" && /^[=+\-@\t\r]/.test(value) ? `'${value}` : String(value);
  return `"${text.replaceAll('"', '""')}"`;
};

export const toCsv = <Row,>(rows: Row[], columns: Column<Row>[]) =>
  [columns.map((column) => cell(column.header)), ...rows.map((row) => columns.map((column) => cell(column.value(row))))]
    .map((line) => line.join(","))
    .join("\r\n");
