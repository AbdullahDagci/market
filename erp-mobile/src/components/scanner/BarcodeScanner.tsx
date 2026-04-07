import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CameraOff } from 'lucide-react';

interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
  onError?: (error: string) => void;
  active?: boolean;
}

export function BarcodeScanner({ onScan, onError, active = true }: BarcodeScannerProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const containerRef = useRef<string>('barcode-scanner-' + Math.random().toString(36).slice(2));
  const [isScanning, setIsScanning] = useState(false);
  const [hasPermission, setHasPermission] = useState(true);
  const lastScanRef = useRef<string>('');
  const lastScanTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!active) return;

    const scanner = new Html5Qrcode(containerRef.current);
    scannerRef.current = scanner;

    const startScanner = async () => {
      try {
        await scanner.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 280, height: 150 },
            aspectRatio: 1.777,
          },
          (decodedText) => {
            const now = Date.now();
            if (decodedText === lastScanRef.current && now - lastScanTimeRef.current < 2000) {
              return;
            }
            lastScanRef.current = decodedText;
            lastScanTimeRef.current = now;
            onScan(decodedText);
          },
          () => {}
        );
        setIsScanning(true);
      } catch (err) {
        setHasPermission(false);
        onError?.('Kamera izni verilmedi');
      }
    };

    startScanner();

    return () => {
      if (scanner.isScanning) {
        scanner.stop().catch(() => {});
      }
    };
  }, [active]);

  if (!hasPermission) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl bg-slate-100 p-8 text-center">
        <CameraOff className="mb-3 h-12 w-12 text-slate-400" />
        <p className="text-sm font-medium text-slate-600">Kamera izni gerekli</p>
        <p className="mt-1 text-xs text-slate-500">
          Barkod taramak için kamera erişimine izin verin
        </p>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-xl bg-black">
      <div id={containerRef.current} className="w-full" />
      {!isScanning && (
        <div className="flex h-48 items-center justify-center">
          <div className="flex flex-col items-center gap-2 text-white">
            <Camera className="h-8 w-8 animate-pulse" />
            <span className="text-sm">Kamera başlatılıyor...</span>
          </div>
        </div>
      )}
    </div>
  );
}
