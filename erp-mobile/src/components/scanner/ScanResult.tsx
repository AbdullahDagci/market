import { Package, MapPin, Hash } from 'lucide-react';

interface ScanResultProps {
  productName: string;
  barcode: string;
  sku?: string;
  location?: string;
  stock?: number;
  unit?: string;
}

export function ScanResult({ productName, barcode, sku, location, stock, unit }: ScanResultProps) {
  return (
    <div className="rounded-xl border border-green-200 bg-green-50 p-4">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-100">
          <Package className="h-5 w-5 text-green-700" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-900 truncate">{productName}</h3>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
            <span className="flex items-center gap-1">
              <Hash className="h-3 w-3" />
              {barcode}
            </span>
            {sku && <span>SKU: {sku}</span>}
            {location && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {location}
              </span>
            )}
          </div>
          {stock !== undefined && (
            <p className="mt-1 text-sm font-medium text-green-700">
              Stok: {stock} {unit || 'adet'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
