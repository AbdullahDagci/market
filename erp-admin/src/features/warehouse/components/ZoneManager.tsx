import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { FormField } from '../../../components/form/FormField';
import { SearchableSelect } from '../../../components/form/SearchableSelect';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { useCreateZone, useDeleteZone } from '../hooks/useWarehouses';
import { ZoneType } from '../types/warehouse';
import type { ZoneDto, CreateZoneRequest } from '../types/warehouse';

const zoneSchema = z.object({
  code: z.string().min(1, 'Kod zorunludur'),
  name: z.string().min(1, 'İsim zorunludur'),
  type: z.nativeEnum(ZoneType, { message: 'Tip zorunludur' }),
});

const zoneTypeOptions = [
  { value: ZoneType.Receiving, label: 'Kabul' },
  { value: ZoneType.Storage, label: 'Depolama' },
  { value: ZoneType.Shipping, label: 'Sevkiyat' },
  { value: ZoneType.Cold, label: 'Soğuk Hava' },
  { value: ZoneType.Frozen, label: 'Dondurucu' },
];

const zoneTypeColors: Record<ZoneType, string> = {
  [ZoneType.Receiving]: 'bg-blue-100 text-blue-800 border-blue-200',
  [ZoneType.Storage]: 'bg-green-100 text-green-800 border-green-200',
  [ZoneType.Shipping]: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  [ZoneType.Cold]: 'bg-cyan-100 text-cyan-800 border-cyan-200',
  [ZoneType.Frozen]: 'bg-purple-100 text-purple-800 border-purple-200',
};

const zoneTypeLabels: Record<ZoneType, string> = {
  [ZoneType.Receiving]: 'Kabul',
  [ZoneType.Storage]: 'Depolama',
  [ZoneType.Shipping]: 'Sevkiyat',
  [ZoneType.Cold]: 'Soğuk Hava',
  [ZoneType.Frozen]: 'Dondurucu',
};

interface ZoneManagerProps {
  warehouseId: string;
  zones: ZoneDto[];
  onZoneSelect?: (zone: ZoneDto) => void;
  selectedZoneId?: string;
}

export function ZoneManager({
  warehouseId,
  zones,
  onZoneSelect,
  selectedZoneId,
}: ZoneManagerProps) {
  const [showForm, setShowForm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ZoneDto | null>(null);

  const createZone = useCreateZone(warehouseId);
  const deleteZone = useDeleteZone(warehouseId);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<CreateZoneRequest>({
    resolver: zodResolver(zoneSchema),
    defaultValues: { code: '', name: '', type: ZoneType.Storage },
  });

  const onSubmit = (data: CreateZoneRequest) => {
    createZone.mutate(data, {
      onSuccess: () => {
        reset();
        setShowForm(false);
      },
    });
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteZone.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Bölgeler</CardTitle>
        <Button size="sm" variant="outline" onClick={() => setShowForm(!showForm)}>
          <Plus className="mr-1 h-4 w-4" />
          Bölge Ekle
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {showForm && (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-lg border p-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <FormField label="Bölge Kodu" required error={errors.code?.message}>
                <Input {...register('code')} placeholder="Örn: Z-01" />
              </FormField>
              <FormField label="Bölge Adı" required error={errors.name?.message}>
                <Input {...register('name')} placeholder="Bölge adı" />
              </FormField>
              <FormField label="Bölge Tipi" required error={errors.type?.message}>
                <Controller
                  name="type"
                  control={control}
                  render={({ field }) => (
                    <SearchableSelect
                      options={zoneTypeOptions}
                      value={zoneTypeOptions.find((o) => o.value === field.value) ?? null}
                      onChange={(opt) => field.onChange(opt?.value ?? ZoneType.Storage)}
                      placeholder="Tip seçiniz"
                      isClearable={false}
                    />
                  )}
                />
              </FormField>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setShowForm(false)}>
                İptal
              </Button>
              <Button type="submit" size="sm" disabled={createZone.isPending}>
                {createZone.isPending ? 'Ekleniyor...' : 'Ekle'}
              </Button>
            </div>
          </form>
        )}

        {zones.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            Henüz bölge eklenmemiş
          </p>
        ) : (
          <div className="space-y-2">
            {zones.map((zone) => (
              <div
                key={zone.id}
                className={`flex items-center justify-between rounded-lg border p-3 cursor-pointer transition-colors ${
                  selectedZoneId === zone.id
                    ? 'border-primary bg-primary/5'
                    : 'hover:bg-muted/50'
                }`}
                onClick={() => onZoneSelect?.(zone)}
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-medium">{zone.code}</span>
                  <span className="text-sm">{zone.name}</span>
                  <Badge variant="outline" className={zoneTypeColors[zone.type]}>
                    {zoneTypeLabels[zone.type]}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {zone.locationCount} lokasyon
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteTarget(zone);
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Bölgeyi Sil"
        description={`"${deleteTarget?.name}" bölgesini silmek istediğinize emin misiniz? Bu işlem geri alınamaz.`}
        confirmLabel="Sil"
        variant="destructive"
        onConfirm={handleDelete}
        isLoading={deleteZone.isPending}
      />
    </Card>
  );
}
