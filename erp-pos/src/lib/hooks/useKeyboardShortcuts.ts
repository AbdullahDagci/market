import { useEffect } from 'react';

interface ShortcutMap {
  [key: string]: () => void;
}

export function useKeyboardShortcuts(shortcuts: ShortcutMap) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Input/textarea içindeyse kısayol çalışmasın (F tuşları hariç)
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';

      const key = e.key;

      // F tuşları ve ESC her zaman çalışsın
      const isFunctionKey = key.startsWith('F') && key.length <= 3;
      const isEscape = key === 'Escape';
      const isDelete = key === 'Delete';

      if (isInput && !isFunctionKey && !isEscape && !isDelete) return;

      const callback = shortcuts[key];
      if (callback) {
        e.preventDefault();
        callback();
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [shortcuts]);
}
