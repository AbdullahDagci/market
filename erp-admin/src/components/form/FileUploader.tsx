import { useCallback, useRef, useState, type DragEvent, type ChangeEvent } from 'react';
import { Upload, X, FileIcon } from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../../lib/utils/cn';

interface FileUploaderProps {
  accept?: string;
  maxSizeMB?: number;
  multiple?: boolean;
  value?: File[];
  onChange: (files: File[]) => void;
  onUpload?: (files: File[]) => Promise<string[]>;
  className?: string;
}

export function FileUploader({
  accept = 'image/*',
  maxSizeMB = 5,
  multiple = false,
  value = [],
  onChange,
  onUpload,
  className,
}: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const maxSizeBytes = maxSizeMB * 1024 * 1024;

  const validateFiles = useCallback(
    (files: File[]): File[] => {
      const valid: File[] = [];
      for (const file of files) {
        if (file.size > maxSizeBytes) {
          setError(`"${file.name}" dosyası çok büyük. Maksimum ${maxSizeMB}MB.`);
          continue;
        }
        valid.push(file);
      }
      return valid;
    },
    [maxSizeBytes, maxSizeMB]
  );

  const handleFiles = useCallback(
    async (fileList: FileList | null) => {
      if (!fileList) return;
      setError(null);

      const files = validateFiles(Array.from(fileList));
      if (files.length === 0) return;

      const newFiles = multiple ? [...value, ...files] : files;
      onChange(newFiles);

      if (onUpload) {
        setUploading(true);
        setProgress(0);
        try {
          // Simulate progress
          const interval = setInterval(() => {
            setProgress((p) => Math.min(p + 10, 90));
          }, 100);
          await onUpload(files);
          clearInterval(interval);
          setProgress(100);
        } catch {
          setError('Dosya yüklenirken hata oluştu.');
        } finally {
          setUploading(false);
          setTimeout(() => setProgress(0), 500);
        }
      }
    },
    [validateFiles, multiple, value, onChange, onUpload]
  );

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
    if (inputRef.current) inputRef.current.value = '';
  };

  const removeFile = (index: number) => {
    const updated = value.filter((_, i) => i !== index);
    onChange(updated);
  };

  const isImage = (file: File) => file.type.startsWith('image/');

  return (
    <div className={cn('space-y-3', className)}>
      {/* Drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={cn(
          'flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-colors',
          dragOver ? 'border-primary bg-primary/5' : 'border-muted-foreground/25',
          'cursor-pointer hover:border-primary/50'
        )}
        onClick={() => inputRef.current?.click()}
      >
        <Upload className="mb-2 h-8 w-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          Dosyaları sürükleyip bırakın veya{' '}
          <span className="font-medium text-primary">dosya seçin</span>
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Maksimum {maxSizeMB}MB
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleInputChange}
          className="hidden"
        />
      </div>

      {/* Progress bar */}
      {uploading && (
        <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full bg-primary transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Error */}
      {error && <p className="text-sm text-red-500">{error}</p>}

      {/* File list */}
      {value.length > 0 && (
        <ul className="space-y-2">
          {value.map((file, index) => (
            <li key={index} className="flex items-center gap-3 rounded-md border p-2">
              {isImage(file) ? (
                <img
                  src={URL.createObjectURL(file)}
                  alt={file.name}
                  className="h-10 w-10 rounded object-cover"
                />
              ) : (
                <FileIcon className="h-10 w-10 text-muted-foreground" />
              )}
              <div className="flex-1 overflow-hidden">
                <p className="truncate text-sm font-medium">{file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(file.size / 1024).toFixed(1)} KB
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={(e) => {
                  e.stopPropagation();
                  removeFile(index);
                }}
                className="h-8 w-8 shrink-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
