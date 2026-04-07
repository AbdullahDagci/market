import { useState } from 'react';
import { ChevronRight, ChevronDown, Plus, Pencil, Trash2, GripVertical } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { cn } from '../../../lib/utils/cn';
import type { CategoryDto } from '../types/category';
import { useCreateCategory, useUpdateCategory, useDeleteCategory } from '../hooks/useCategories';

interface CategoryTreeProps {
  categories: CategoryDto[];
}

export function CategoryTree({ categories }: CategoryTreeProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [addingParentId, setAddingParentId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<CategoryDto | null>(null);

  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const startEdit = (cat: CategoryDto) => {
    setEditingId(cat.id);
    setEditValue(cat.name);
    setAddingParentId(null);
  };

  const saveEdit = (id: string) => {
    if (!editValue.trim()) return;
    updateMutation.mutate(
      { id, data: { name: editValue.trim() } },
      { onSuccess: () => setEditingId(null) }
    );
  };

  const startAdd = (parentId: string | null) => {
    setAddingParentId(parentId);
    setNewName('');
    setEditingId(null);
    if (parentId) {
      setExpandedIds((prev) => new Set(prev).add(parentId));
    }
  };

  const saveNew = () => {
    if (!newName.trim()) return;
    createMutation.mutate(
      { name: newName.trim(), parentCategoryId: addingParentId },
      { onSuccess: () => setAddingParentId(null) }
    );
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  const renderNode = (cat: CategoryDto, level: number) => {
    const hasChildren = cat.children && cat.children.length > 0;
    const isExpanded = expandedIds.has(cat.id);
    const isEditing = editingId === cat.id;

    return (
      <div key={cat.id}>
        <div
          className={cn(
            'group flex items-center gap-1 rounded-md px-2 py-1.5 hover:bg-muted/50',
          )}
          style={{ paddingLeft: `${level * 24 + 8}px` }}
        >
          <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-muted-foreground opacity-0 group-hover:opacity-100" />

          {hasChildren ? (
            <button
              type="button"
              onClick={() => toggleExpand(cat.id)}
              className="shrink-0 rounded p-0.5 hover:bg-muted"
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>
          ) : (
            <span className="w-5" />
          )}

          {isEditing ? (
            <div className="flex flex-1 items-center gap-2">
              <Input
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') saveEdit(cat.id);
                  if (e.key === 'Escape') setEditingId(null);
                }}
                className="h-7 text-sm"
                autoFocus
              />
              <Button size="sm" variant="ghost" onClick={() => saveEdit(cat.id)} disabled={updateMutation.isPending}>
                Kaydet
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                İptal
              </Button>
            </div>
          ) : (
            <>
              <span className="flex-1 text-sm">{cat.name}</span>
              <span className="text-xs text-muted-foreground">{cat.productCount} ürün</span>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => startAdd(cat.id)}>
                  <Plus className="h-3.5 w-3.5" />
                </Button>
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => startEdit(cat)}>
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                  onClick={() => setDeleteTarget(cat)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </>
          )}
        </div>

        {isExpanded && hasChildren && cat.children.map((child) => renderNode(child, level + 1))}

        {addingParentId === cat.id && (
          <div
            className="flex items-center gap-2 px-2 py-1.5"
            style={{ paddingLeft: `${(level + 1) * 24 + 8 + 20}px` }}
          >
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') saveNew();
                if (e.key === 'Escape') setAddingParentId(null);
              }}
              placeholder="Yeni kategori adı"
              className="h-7 text-sm"
              autoFocus
            />
            <Button size="sm" variant="ghost" onClick={saveNew} disabled={createMutation.isPending}>
              Ekle
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setAddingParentId(null)}>
              İptal
            </Button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-2">
      <div className="rounded-lg border">
        {categories.length === 0 ? (
          <p className="p-4 text-center text-sm text-muted-foreground">Henüz kategori eklenmemiş.</p>
        ) : (
          categories.map((cat) => renderNode(cat, 0))
        )}
      </div>

      {addingParentId === null && (
        <div className="flex items-center gap-2 px-2">
          {addingParentId === null && newName !== undefined ? null : null}
        </div>
      )}

      {addingParentId === 'root' && (
        <div className="flex items-center gap-2 px-2 py-1.5">
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                if (!newName.trim()) return;
                createMutation.mutate(
                  { name: newName.trim(), parentCategoryId: null },
                  { onSuccess: () => setAddingParentId(null) }
                );
              }
              if (e.key === 'Escape') setAddingParentId(null);
            }}
            placeholder="Yeni ana kategori adı"
            className="h-7 max-w-xs text-sm"
            autoFocus
          />
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              if (!newName.trim()) return;
              createMutation.mutate(
                { name: newName.trim(), parentCategoryId: null },
                { onSuccess: () => setAddingParentId(null) }
              );
            }}
            disabled={createMutation.isPending}
          >
            Ekle
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setAddingParentId(null)}>
            İptal
          </Button>
        </div>
      )}

      {addingParentId !== 'root' && (
        <Button variant="outline" size="sm" onClick={() => startAdd('root')}>
          <Plus className="mr-2 h-4 w-4" />
          Ana Kategori Ekle
        </Button>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Kategoriyi Sil"
        description={`"${deleteTarget?.name}" kategorisini silmek istediğinize emin misiniz? Alt kategorileri veya bağlı ürünleri varsa silinemez.`}
        onConfirm={handleDelete}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
