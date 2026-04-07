import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Skeleton } from '../../../components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { PageHeader } from '../../../components/common/PageHeader';
import { StoreForm } from '../components/StoreForm';
import { CashRegisterManager } from '../components/CashRegisterManager';
import { SectionManager } from '../components/SectionManager';
import { useStore, useCreateStore, useUpdateStore } from '../hooks/useStores';

export default function StoreDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(!id || id === 'new');

  const isNew = id === 'new';
  const { data: store, isLoading } = useStore(isNew ? '' : id!);
  const createStore = useCreateStore();
  const updateStore = useUpdateStore(id!);

  if (isLoading && !isNew) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!store && !isNew) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-muted-foreground">Mağaza bulunamadı</p>
      </div>
    );
  }

  const handleSubmit = (data: Parameters<typeof updateStore.mutate>[0]) => {
    if (isNew) {
      createStore.mutate(data, {
        onSuccess: () => navigate('/locations/stores'),
      });
    } else {
      updateStore.mutate(data, {
        onSuccess: () => setIsEditing(false),
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={isNew ? 'Yeni Mağaza' : store!.name}
        description={isNew ? 'Yeni mağaza oluşturun' : `Kod: ${store!.code}`}
        backTo="/locations/stores"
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
              {isNew ? 'Mağaza Bilgileri' : 'Mağaza Düzenle'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <StoreForm
              defaultValues={
                isNew
                  ? undefined
                  : {
                      code: store!.code,
                      name: store!.name,
                      city: store!.city,
                      district: store!.district,
                      address: store!.address,
                      phone: store!.phone ?? undefined,
                    }
              }
              onSubmit={handleSubmit}
              onCancel={() => (isNew ? navigate('/locations/stores') : setIsEditing(false))}
              isLoading={isNew ? createStore.isPending : updateStore.isPending}
            />
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Info Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Mağaza Bilgileri</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <p className="text-sm text-muted-foreground">Kod</p>
                  <p className="font-mono font-medium">{store!.code}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Şehir / İlçe</p>
                  <p className="font-medium">
                    {store!.city} / {store!.district}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Durum</p>
                  <Badge
                    variant="outline"
                    className={
                      store!.isActive
                        ? 'bg-green-100 text-green-800 border-green-200'
                        : 'bg-gray-100 text-gray-800 border-gray-200'
                    }
                  >
                    {store!.isActive ? 'Aktif' : 'Pasif'}
                  </Badge>
                </div>
                {store!.phone && (
                  <div>
                    <p className="text-sm text-muted-foreground">Telefon</p>
                    <p className="font-medium">{store!.phone}</p>
                  </div>
                )}
                <div className="md:col-span-3">
                  <p className="text-sm text-muted-foreground">Adres</p>
                  <p className="font-medium">{store!.address}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tabs for Cash Registers and Sections */}
          <Tabs defaultValue="cashRegisters">
            <TabsList>
              <TabsTrigger value="cashRegisters">
                Kasalar ({store!.cashRegisterCount})
              </TabsTrigger>
              <TabsTrigger value="sections">
                Bölümler ({store!.sectionCount})
              </TabsTrigger>
            </TabsList>
            <TabsContent value="cashRegisters">
              <CashRegisterManager
                storeId={id!}
                cashRegisters={store!.cashRegisters ?? []}
              />
            </TabsContent>
            <TabsContent value="sections">
              <SectionManager storeId={id!} sections={store!.sections ?? []} />
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
}
