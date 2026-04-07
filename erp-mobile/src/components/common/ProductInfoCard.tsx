import { Package } from 'lucide-react';

interface ProductInfoCardProps {
  name: string;
  barcode: string;
  sku?: string;
  unit?: string;
  expectedQty?: number;
  receivedQty?: number;
}

export function ProductInfoCard({ name, barcode, sku, unit = 'adet', expectedQty, receivedQty }: ProductInfoCardProps) {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm border border-slate-200">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100">
          <Package className="h-5 w-5 text-blue-700" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-900">{name}</h3>
          <p className="text-xs text-slate-500">Barkod: {barcode}</p>
          {sku && <p className="text-xs text-slate-500">SKU: {sku}</p>}
          {expectedQty !== undefined && (
            <div className="mt-2 flex items-center gap-4 text-sm">
              <span className="text-slate-600">
                Beklenen: <strong>{expectedQty} {unit}</strong>
              </span>
              {receivedQty !== undefined && (
                <span className={receivedQty >= expectedQty ? 'text-green-600' : 'text-orange-600'}>
                  Alınan: <strong>{receivedQty} {unit}</strong>
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
