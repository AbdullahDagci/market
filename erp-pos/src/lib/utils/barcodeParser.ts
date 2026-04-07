export interface WeightedBarcodeResult {
  productCode: string;
  weight: number;
}

/**
 * Tartılı barkod parse (EAN-13 format: 2PPPPPWWWWWC)
 * P = ürün kodu (5 hane)
 * W = ağırlık (5 hane, son 3 ondalık)
 * C = checksum
 */
export function parseWeightedBarcode(barcode: string): WeightedBarcodeResult | null {
  if (!barcode || barcode.length !== 13) return null;
  if (!barcode.startsWith('2')) return null;

  // İlk hane 2 olmalı (tartılı ürün prefix)
  const productCode = barcode.substring(1, 6);
  const weightRaw = barcode.substring(6, 11);
  const weight = parseInt(weightRaw, 10) / 1000;

  if (isNaN(weight) || weight <= 0) return null;

  return { productCode, weight };
}

export function isWeightedBarcode(barcode: string): boolean {
  return barcode.length === 13 && barcode.startsWith('2');
}
