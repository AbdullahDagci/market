import type { AgGridReact } from 'ag-grid-react';
import { Download } from 'lucide-react';
import { Button } from '../ui/button';
import * as XLSX from 'xlsx';

interface ExportButtonsProps {
  gridRef: React.RefObject<AgGridReact | null>;
  data?: Record<string, unknown>[];
  filename?: string;
}

export function ExportButtons({ gridRef, data, filename = 'export' }: ExportButtonsProps) {
  const handleCsvExport = () => {
    gridRef.current?.api?.exportDataAsCsv({
      fileName: `${filename}.csv`,
    });
  };

  const handleExcelExport = () => {
    const rowData: Record<string, unknown>[] = [];

    if (data && data.length > 0) {
      rowData.push(...data);
    } else {
      gridRef.current?.api?.forEachNodeAfterFilterAndSort((node) => {
        if (node.data) rowData.push(node.data);
      });
    }

    if (rowData.length === 0) return;

    const ws = XLSX.utils.json_to_sheet(rowData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Veri');
    XLSX.writeFile(wb, `${filename}.xlsx`);
  };

  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="sm" onClick={handleCsvExport}>
        <Download className="mr-1.5 h-4 w-4" />
        CSV
      </Button>
      <Button variant="outline" size="sm" onClick={handleExcelExport}>
        <Download className="mr-1.5 h-4 w-4" />
        Excel
      </Button>
    </div>
  );
}
