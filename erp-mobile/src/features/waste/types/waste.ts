export interface WasteReason {
  value: string;
  label: string;
}

export const WASTE_REASONS: WasteReason[] = [
  { value: 'expired', label: 'Son kullanma tarihi geçmiş' },
  { value: 'damaged', label: 'Hasarlı / kırık' },
  { value: 'spoiled', label: 'Bozulmuş / çürümüş' },
  { value: 'pest', label: 'Haşere / böcek' },
  { value: 'wrong_storage', label: 'Yanlış depolama' },
  { value: 'quality', label: 'Kalite sorunu' },
  { value: 'other', label: 'Diğer' },
];

export interface WasteRecordRequest {
  productId: string;
  barcode: string;
  quantity: number;
  reason: string;
  photo?: string;
  notes?: string;
}
