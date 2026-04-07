import React, { useState, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { TouchButton } from '../../../components/ui/TouchButton';
import { OnScreenKeyboard } from '../../../components/pos/OnScreenKeyboard';
import { saleApi } from '../api/saleApi';
import type { ProductLookupResult } from '../types/sale';
import { formatCurrency } from '../../../lib/utils/formatters';

interface ProductSearchProps {
  onSelect: (product: ProductLookupResult) => void;
  onClose: () => void;
}

export const ProductSearch: React.FC<ProductSearchProps> = ({ onSelect, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ProductLookupResult[]>([]);
  const [loading, setLoading] = useState(false);
  const queryRef = useRef(query);
  queryRef.current = query;

  const handleSearch = async () => {
    const q = queryRef.current;
    if (q.length < 2) return;
    setLoading(true);
    try {
      const data = await saleApi.searchProducts(q);
      console.log('Search results:', q, data);
      setResults(data);
    } catch (err) {
      console.error('Search error:', err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 mb-4">
        <div className="flex-1 relative">
          <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            className="w-full bg-gray-700 text-white rounded-lg pl-10 pr-4 py-3 text-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
            placeholder="Ürün adı veya barkod..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            autoFocus
          />
        </div>
        <TouchButton variant="primary" size="md" onClick={handleSearch} loading={loading}>
          ARA
        </TouchButton>
        <TouchButton variant="ghost" size="md" onClick={onClose}>
          <X size={20} />
        </TouchButton>
      </div>

      <div className="flex-1 overflow-auto min-h-0">
        {results.length === 0 && !loading && query.length >= 2 && (
          <div className="text-center text-gray-400 py-8">Sonuç bulunamadı</div>
        )}
        <div className="space-y-2">
          {results.map((product) => (
            <button
              key={product.id}
              className="w-full bg-gray-700 hover:bg-gray-600 rounded-lg p-4 flex items-center justify-between text-left transition-colors"
              onClick={() => onSelect(product)}
            >
              <div>
                <div className="text-white font-medium">{product.name}</div>
                <div className="text-gray-400 text-sm">
                  {product.barcode} • {product.categoryName}
                </div>
              </div>
              <div className="text-right">
                <div className="text-green-400 font-bold">
                  {formatCurrency(product.unitPrice)}
                </div>
                <div className="text-gray-400 text-sm">
                  Stok: {product.stockQuantity} {product.unitName}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-gray-700">
        <OnScreenKeyboard
          onKey={(key) => setQuery((prev) => prev + key)}
          onBackspace={() => setQuery((prev) => prev.slice(0, -1))}
          onClear={() => { setQuery(''); setResults([]); }}
          onEnter={handleSearch}
        />
      </div>
    </div>
  );
};
