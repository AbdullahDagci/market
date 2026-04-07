import React, { useRef, useEffect, useCallback } from 'react';

interface BarcodeListenerProps {
  onScan: (barcode: string) => void;
  disabled?: boolean;
}

export const BarcodeListener: React.FC<BarcodeListenerProps> = ({ onScan, disabled = false }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const focusInput = useCallback(() => {
    if (!disabled && inputRef.current) {
      inputRef.current.focus();
    }
  }, [disabled]);

  useEffect(() => {
    focusInput();
    // Periyodik focus kontrolü - barkod okuyucunun her zaman çalışmasını sağlar
    const interval = setInterval(focusInput, 1000);
    return () => clearInterval(interval);
  }, [focusInput]);

  // Sayfa tıklamalarında tekrar focus
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      // Input/button gibi öğelere tıklandıysa focus etme
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'BUTTON' ||
        target.tagName === 'TEXTAREA' ||
        target.closest('button') ||
        target.closest('[role="dialog"]')
      ) {
        return;
      }
      setTimeout(focusInput, 100);
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, [focusInput]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.trim();
    if (!value) return;

    // USB HID barkod okuyucular hızlı giriş yapar - debounce ile yakalama
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      if (inputRef.current) {
        const barcode = inputRef.current.value.trim();
        if (barcode.length >= 3) {
          onScan(barcode);
        }
        inputRef.current.value = '';
      }
    }, 50);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (timerRef.current) clearTimeout(timerRef.current);
      const barcode = inputRef.current?.value.trim() || '';
      if (barcode.length >= 3) {
        onScan(barcode);
      }
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <input
      ref={inputRef}
      type="text"
      className="absolute opacity-0 w-0 h-0 overflow-hidden"
      tabIndex={-1}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      onBlur={focusInput}
      autoComplete="off"
      aria-hidden="true"
    />
  );
};
