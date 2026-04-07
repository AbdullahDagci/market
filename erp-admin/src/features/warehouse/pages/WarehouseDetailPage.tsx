import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Skeleton } from '../../../components/ui/skeleton';
import { PageHeader } from '../../../components/common/PageHeader';
import { WarehouseForm } from '../components/WarehouseForm';
import { ZoneManager } from '../components/ZoneManager';
import { LocationTree } from '../components/LocationTree';
import { useWarehouse, useCreateWarehouse, useUpdateWarehouse } from '../hooks/useWarehouses';
import type { ZoneDto } from '../types/warehouse';

export default function WarehouseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(!id || id === 'new');
  const [selectedZone, setSelectedZone] = useState<ZoneDto | null>(null);

  const isNew = id === 'new';
  const { data: warehouse, isLoading } = useWarehouse(isNew ? '' : id!);
  const createWarehouse = useCreateWarehouse();
  const updateWarehouse = useUpdateWarehouse(id!);

  if (isLoading && !isNew) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!warehouse && !isNew) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-muted-foreground">Depo bulunamadı</p>
      </div>
    );
  }

  const handleSubmit = (data: Parameters<typeof updateWarehouse.mutate>[0]) => {
    if (isNew) {
      createWarehouse.mutate(data, {
        onSuccess: () => navigate('/locations/warehouses'),
      });
    } else {
      updateWarehouse.mutate(data, {
        onSuccess: () => setIsEditing(false),
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={isNew ? 'Yeni Depo' : warehouse!.name}
        description={isNew ? 'Yeni depo oluşturun' : `Kod: ${warehouse!.code}`}
        backTo="/locations/warehouses"
        actions={
          !isNew &&
          !isEditing && (
            <Button variant="outline" onClick={() => setIsEditing(true)}>
              <Pencil className="mr-2 h-4 w-4" />
              Düzenle
            </Button>
          )
        }
      />

      {isEditing ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {isNew ? 'Depo Bilgileri' : 'Depo Düzenle'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <WarehouseForm
              defaultValues={
                isNew
                  ? undefined
                  : {
                      code: warehouse!.code,
                      name: warehouse!.name,
                      city: warehouse!.city,
                      district: warehouse!.district,
                      address: warehouse!.address,
                      isDefault: warehouse!.isDefault,
                    }
              }
              onSubmit={handleSubmit}
              onCancel={() => (isNew ? navigate('/locations/warehouses') : setIsEditing(false))}
              isLoading={isNew ? createWarehouse.isPending : updateWarehouse.isPending}
            />
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Info Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Depo Bilgileri</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <p className="text-sm text-muted-foreground">Kod</p>
                  <p className="font-mono font-medium">{warehouse!.code}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Şehir / İlçe</p>
                  <p className="font-medium">
                    {warehouse!.city} / {warehouse!.district}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Durum</p>
                  <div className="flex items-center gap-2">
                    {warehouse!.isDefault && (
                      <Badge
                        variant="outline"
                        className="bg-green-100 text-green-800 border-green-200"
                      >
                        Varsayılan
                      </Badge>
                    )}
                    <Badge
                      variant="outline"
                      className={
                        warehouse!.isActive
                          ? 'bg-green-100 text-green-800 border-green-200'
                          : 'bg-gray-100 text-gray-800 border-gray-200'
                      }
                    >
                      {warehouse!.isActive ? 'Aktif' : 'Pasif'}
                    </Badge>
                  </div>
                </div>
                <div className="md:col-span-3">
                  <p className="text-sm text-muted-foreground">Adres</p>
                  <p className="font-medium">{warehouse!.address}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Zone Manager */}
          <ZoneManager
            warehouseId={id!}
            zones={warehouse!.zones ?? []}
            onZoneSelect={setSelectedZone}
            selectedZoneId={selectedZone?.id}
          />

          {/* Location Tree */}
          <LocationTree warehouseId={id!} zone={selectedZone} />
        </>
      )}
    </div>
  );
}
