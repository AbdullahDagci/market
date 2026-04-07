import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2, ChevronRight, ChevronDown, MapPin } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { FormField } from '../../../components/form/FormField';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { useCreateLocation, useDeleteLocation } from '../hooks/useWarehouses';
import type { ZoneDto, LocationDto, CreateLocationRequest } from '../types/warehouse';

const locationSchema = z.object({
  code: z.string().min(1, 'Kod zorunludur'),
  aisle: z.string().min(1, 'Koridor zorunludur'),
  rack: z.string().min(1, 'Raf zorunludur'),
  shelf: z.string().min(1, 'Bölüm zorunludur'),
});

interface LocationTreeProps {
  warehouseId: string;
  zone: ZoneDto | null;
}

interface GroupedLocations {
  [aisle: string]: {
    [rack: string]: LocationDto[];
  };
}

function groupLocations(locations: LocationDto[]): GroupedLocations {
  const grouped: GroupedLocations = {};
  for (const loc of locations) {
    if (!grouped[loc.aisle]) grouped[loc.aisle] = {};
    if (!grouped[loc.aisle][loc.rack]) grouped[loc.aisle][loc.rack] = [];
    grouped[loc.aisle][loc.rack].push(loc);
  }
  return grouped;
}

export function LocationTree({ warehouseId, zone }: LocationTreeProps) {
  const [showForm, setShowForm] = useState(false);
  const [expandedAisles, setExpandedAisles] = useState<Set<string>>(new Set());
  const [expandedRacks, setExpandedRacks] = useState<Set<string>>(new Set());
  const [deleteTarget, setDeleteTarget] = useState<LocationDto | null>(null);

  const createLocation = useCreateLocation(warehouseId, zone?.id ?? '');
  const deleteLocation = useDeleteLocation(warehouseId, zone?.id ?? '');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateLocationRequest>({
    resolver: zodResolver(locationSchema),
    defaultValues: { code: '', aisle: '', rack: '', shelf: '' },
  });

  if (!zone) {
    return (
      <Card>
        <CardContent className="flex h-48 items-center justify-center">
          <p className="text-sm text-muted-foreground">
            Lokasyonları görmek için bir bölge seçin
          </p>
        </CardContent>
      </Card>
    );
  }

  const grouped = groupLocations(zone.locations ?? []);

  const toggleAisle = (aisle: string) => {
    setExpandedAisles((prev) => {
      const next = new Set(prev);
      if (next.has(aisle)) next.delete(aisle);
      else next.add(aisle);
      return next;
    });
  };

  const toggleRack = (key: string) => {
    setExpandedRacks((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const onSubmit = (data: CreateLocationRequest) => {
    createLocation.mutate(data, {
      onSuccess: () => {
        reset();
        setShowForm(false);
      },
    });
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteLocation.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">
          Lokasyonlar — {zone.name}
        </CardTitle>
        <Button size="sm" variant="outline" onClick={() => setShowForm(!showForm)}>
          <Plus className="mr-1 h-4 w-4" />
          Lokasyon Ekle
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {showForm && (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-lg border p-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <FormField label="Lokasyon Kodu" required error={errors.code?.message}>
                <Input {...register('code')} placeholder="Örn: A-01-R1-S1" />
              </FormField>
              <FormField label="Koridor" required error={errors.aisle?.message}>
                <Input {...register('aisle')} placeholder="Örn: A-01" />
              </FormField>
              <FormField label="Raf" required error={errors.rack?.message}>
                <Input {...register('rack')} placeholder="Örn: R1" />
              </FormField>
              <FormField label="Bölüm" required error={errors.shelf?.message}>
                <Input {...register('shelf')} placeholder="Örn: S1" />
              </FormField>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setShowForm(false)}>
                İptal
              </Button>
              <Button type="submit" size="sm" disabled={createLocation.isPending}>
                {createLocation.isPending ? 'Ekleniyor...' : 'Ekle'}
              </Button>
            </div>
          </form>
        )}

        {Object.keys(grouped).length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            Bu bölgede henüz lokasyon yok
          </p>
        ) : (
          <div className="space-y-1">
            {Object.entries(grouped)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([aisle, racks]) => (
                <div key={aisle}>
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-sm font-medium hover:bg-muted/50"
                    onClick={() => toggleAisle(aisle)}
                  >
                    {expandedAisles.has(aisle) ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                    Koridor: {aisle}
                    <span className="text-xs text-muted-foreground">
                      ({Object.values(racks).flat().length} lokasyon)
                    </span>
                  </button>

                  {expandedAisles.has(aisle) && (
                    <div className="ml-6 space-y-1">
                      {Object.entries(racks)
                        .sort(([a], [b]) => a.localeCompare(b))
                        .map(([rack, locations]) => {
                          const rackKey = `${aisle}-${rack}`;
                          return (
                            <div key={rackKey}>
                              <button
                                type="button"
                                className="flex w-full items-center gap-2 rounded px-2 py-1 text-sm hover:bg-muted/50"
                                onClick={() => toggleRack(rackKey)}
                              >
                                {expandedRacks.has(rackKey) ? (
                                  <ChevronDown className="h-3 w-3" />
                                ) : (
                                  <ChevronRight className="h-3 w-3" />
                                )}
                                Raf: {rack}
                                <span className="text-xs text-muted-foreground">
                                  ({locations.length})
                                </span>
                              </button>

                              {expandedRacks.has(rackKey) && (
                                <div className="ml-6 space-y-0.5">
                                  {locations
                                    .sort((a, b) => a.shelf.localeCompare(b.shelf))
                                    .map((loc) => (
                                      <div
                                        key={loc.id}
                                        className="flex items-center justify-between rounded px-2 py-1 text-sm hover:bg-muted/50"
                                      >
                                        <div className="flex items-center gap-2">
                                          <MapPin className="h-3 w-3 text-muted-foreground" />
                                          <span className="font-mono text-xs">{loc.code}</span>
                                          <span className="text-xs text-muted-foreground">
                                            Bölüm: {loc.shelf}
                                          </span>
                                        </div>
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          className="h-6 w-6 text-destructive hover:text-destructive"
                                          onClick={() => setDeleteTarget(loc)}
                                        >
                                          <Trash2 className="h-3 w-3" />
                                        </Button>
                                      </div>
                                    ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
              ))}
          </div>
        )}
      </CardContent>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Lokasyonu Sil"
        description={`"${deleteTarget?.code}" lokasyonunu silmek istediğinize emin misiniz?`}
        confirmLabel="Sil"
        variant="destructive"
        onConfirm={handleDelete}
        isLoading={deleteLocation.isPending}
      />
    </Card>
  );
}
