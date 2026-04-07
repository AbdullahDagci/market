import { PageHeader } from '../../../components/common/PageHeader';
import { Card, CardContent } from '../../../components/ui/card';
import { CategoryTree } from '../components/CategoryTree';
import { useCategoryTree } from '../hooks/useCategories';

export default function CategoryListPage() {
  const { data: categories = [], isLoading } = useCategoryTree();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kategoriler"
        description="Ürün kategorileri ağaç görünümü"
      />
      <Card>
        <CardContent className="pt-6">
          {isLoading ? (
            <div className="animate-pulse space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-8 rounded bg-muted" />
              ))}
            </div>
          ) : (
            <CategoryTree categories={categories} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
