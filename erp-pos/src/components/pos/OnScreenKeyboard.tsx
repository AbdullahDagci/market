import React, { useState } from 'react';

interface OnScreenKeyboardProps {
  onKey: (key: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  onEnter: () => void;
}

const ROWS_LOWER = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'ı', 'o', 'p', 'ğ', 'ü'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ş', 'i'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', 'ö', 'ç'],
];

const ROWS_UPPER = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', 'Ğ', 'Ü'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ş', 'İ'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M', 'Ö', 'Ç'],
];

export const OnScreenKeyboard: React.FC<OnScreenKeyboardProps> = ({
  onKey,
  onBackspace,
  onClear,
  onEnter,
}) => {
  const [shifted, setShifted] = useState(false);
  const rows = shifted ? ROWS_UPPER : ROWS_LOWER;

  const btnClass =
    'min-h-[44px] min-w-[36px] px-2 bg-gray-600 hover:bg-gray-500 active:bg-gray-400 text-white rounded-md font-medium text-base transition-colors';
  const actionClass =
    'min-h-[44px] px-3 bg-gray-700 hover:bg-gray-600 active:bg-gray-500 text-white rounded-md font-medium text-sm transition-colors';

  return (
    <div className="space-y-1.5 select-none">
      {/* Number row */}
      <div className="flex gap-1 justify-center">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((k) => (
          <button key={k} className={btnClass} onClick={() => onKey(k)}>
            {k}
          </button>
        ))}
        <button className={actionClass} onClick={onBackspace}>
          ⌫
        </button>
      </div>

      {/* Letter rows */}
      {rows.map((row, ri) => (
        <div key={ri} className="flex gap-1 justify-center">
          {ri === 2 && (
            <button
              className={`${actionClass} ${shifted ? 'bg-blue-600' : ''}`}
              onClick={() => setShifted(!shifted)}
            >
              ⇧
            </button>
          )}
          {row.map((k) => (
            <button key={k} className={btnClass} onClick={() => { onKey(k); setShifted(false); }}>
              {k}
            </button>
          ))}
          {ri === 2 && (
            <button className={actionClass} onClick={onClear}>
              Temizle
            </button>
          )}
        </div>
      ))}

      {/* Bottom row */}
      <div className="flex gap-1 justify-center">
        <button
          className={`${btnClass} flex-1 max-w-[300px]`}
          onClick={() => onKey(' ')}
        >
          Boşluk
        </button>
        <button
          className="min-h-[44px] px-6 bg-blue-600 hover:bg-blue-500 active:bg-blue-400 text-white rounded-md font-bold text-base transition-colors"
          onClick={onEnter}
        >
          ARA
        </button>
      </div>
    </div>
  );
};
