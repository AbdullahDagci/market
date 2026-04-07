import { useRef, useState } from 'react';
import { Camera, X } from 'lucide-react';

interface PhotoCaptureProps {
  onCapture: (dataUrl: string) => void;
  label?: string;
  maxPhotos?: number;
}

export function PhotoCapture({ onCapture, label = 'Fotoğraf Çek', maxPhotos = 3 }: PhotoCaptureProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState<string[]>([]);

  const handleCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      if (dataUrl) {
        setPhotos((prev) => [...prev, dataUrl]);
        onCapture(dataUrl);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div>
      {label && (
        <label className="mb-2 block text-sm font-medium text-slate-700">{label}</label>
      )}

      {photos.length > 0 && (
        <div className="mb-3 flex gap-2 overflow-x-auto pb-2">
          {photos.map((photo, i) => (
            <div key={i} className="relative shrink-0">
              <img
                src={photo}
                alt={`Fotoğraf ${i + 1}`}
                className="h-20 w-20 rounded-lg object-cover"
              />
              <button
                onClick={() => removePhoto(i)}
                className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {photos.length < maxPhotos && (
        <>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleCapture}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-white px-4 py-4 text-slate-600 active:bg-slate-50"
          >
            <Camera className="h-5 w-5" />
            <span className="font-medium">{label}</span>
          </button>
        </>
      )}
    </div>
  );
}
