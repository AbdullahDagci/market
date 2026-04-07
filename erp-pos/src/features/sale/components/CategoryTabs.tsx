import React from 'react';
import { cn } from '../../../lib/utils/cn';
import { useCategories } from '../hooks/useSale';

interface CategoryTabsProps {
  selectedId: string | undefined;
  onSelect: (categoryId: string | undefined) => void;
}

export const CategoryTabs: React.FC<CategoryTabsProps> = ({ selectedId, onSelect }) => {
  const { data: categories = [] } = useCategories();

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      <button
        className={cn(
          'min-h-[48px] min-w-[48px] px-4 rounded-lg font-medium text-sm whitespace-nowrap transition-colors',
          !selectedId
            ? 'bg-blue-600 text-white'
            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
        )}
        onClick={() => onSelect(undefined)}
      >
        Tümü
      </button>
      {categories.map((cat) => (
        <button
          key={cat.id}
          className={cn(
            'min-h-[48px] min-w-[48px] px-4 rounded-lg font-medium text-sm whitespace-nowrap transition-colors',
            selectedId === cat.id
              ? 'bg-blue-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          )}
          onClick={() => onSelect(cat.id)}
        >
          {cat.name}
        </button>
      ))}
    </div>
  );
};
