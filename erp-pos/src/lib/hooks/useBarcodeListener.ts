import { useCallback } from 'react';
import { parseWeightedBarcode, isWeightedBarcode } from '../utils/barcodeParser';

export interface BarcodeResult {
  barcode: string;
  isWeighted: boolean;
  productCode?: string;
  weight?: number;
}

export function useBarcodeListener() {
  const parseBarcode = useCallback((rawBarcode: string): BarcodeResult => {
    const barcode = rawBarcode.trim();

    if (isWeightedBarcode(barcode)) {
      const parsed = parseWeightedBarcode(barcode);
      if (parsed) {
        return {
          barcode,
          isWeighted: true,
          productCode: parsed.productCode,
          weight: parsed.weight,
        };
      }
    }

    return {
      barcode,
      isWeighted: false,
    };
  }, []);

  return { parseBarcode };
}
