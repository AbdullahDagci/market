import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Skeleton } from '../../../components/ui/skeleton';
import { PageHeader } from '../../../components/common/PageHeader';
import { SearchableSelect } from '../../../components/form/SearchableSelect';
import { FormField } from '../../../components/form/FormField';
import { OkcDeviceForm } from '../components/OkcDeviceForm';
import { ZReportHistory } from '../components/ZReportHistory';
import {
  useOkcDevice,
  useCreateOkcDevice,
  useUpdateOkcDevice,
  useChangeOkcStatus,
} from '../hooks/useOkcDevices';
import { OkcDeviceStatus, ConnectionType } from '../types/okcDevice';

const statusOptions = [
  { value: OkcDeviceStatus.Active, label: 'Aktif' },
  { value: OkcDeviceStatus.Inactive, label: 'Pasif' },
  { value: OkcDeviceStatus.Maintenance, label: 'Bakımda' },
  { value: OkcDeviceStatus.Disconnected, label: 'Bağlantı Kesildi' },
];

const statusColors: Record<OkcDeviceStatus, string> = {
  [OkcDeviceStatus.Active]: 'bg-green-100 text-green-800 border-green-200',
  [OkcDeviceStatus.Inactive]: 'bg-gray-100 text-gray-800 border-gray-200',
  [OkcDeviceStatus.Maintenance]: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  [OkcDeviceStatus.Disconnected]: 'bg-red-100 text-red-800 border-red-200',
};

const statusLabels: Record<OkcDeviceStatus, string> = {
  [OkcDeviceStatus.Active]: 'Aktif',
  [OkcDeviceStatus.Inactive]: 'Pasif',
  [OkcDeviceStatus.Maintenance]: 'Bakımda',
  [OkcDeviceStatus.Disconnected]: 'Bağlantı Kesildi',
};

const connectionLabels: Record<ConnectionType, string> = {
  [ConnectionType.TCP]: 'TCP/IP',
  [ConnectionType.Serial]: 'Seri Port',
  [ConnectionType.USB]: 'USB',
};

export default function OkcDeviceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(!id || id === 'new');

  const isNew = id === 'new';
  const { data: device, isLoading } = useOkcDevice(isNew ? '' : id!);
  const createDevice = useCreateOkcDevice();
  const updateDevice = useUpdateOkcDevice(id!);
  const changeStatus = useChangeOkcStatus(id!);

  if (isLoading && !isNew) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!device && !isNew) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-muted-foreground">Cihaz bulunamadı</p>
      </div>
    );
  }

  const handleSubmit = (data: Parameters<typeof updateDevice.mutate>[0]) => {
    if (isNew) {
      createDevice.mutate(data, {
        onSuccess: () => navigate('/locations/pos-devices'),
      });
    } else {
      updateDevice.mutate(data, {
        onSuccess: () => setIsEditing(false),
      });
    }
  };

  const handleStatusChange = (status: OkcDeviceStatus) => {
    changeStatus.mutate({ status });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={isNew ? 'Yeni ÖKC Cihazı' : `${device!.brand} ${device!.model}`}
        description={isNew ? 'Yeni ÖKC cihazı ekleyin' : `Seri No: ${device!.serialNumber}`}
        backTo="/locations/pos-devices"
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
              {isNew ? 'Cihaz Bilgileri' : 'Cihaz Düzenle'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <OkcDeviceForm
              defaultValues={
                isNew
                  ? undefined
                  : {
                      storeId: device!.storeId,
                      cashRegisterId: device!.cashRegisterId,
                      brand: device!.brand,
                      model: device!.model,
                      serialNumber: device!.serialNumber,
                      connectionType: device!.connectionType,
                      ipAddress: device!.ipAddress ?? undefined,
                      port: device!.port ?? undefined,
                    }
              }
              defaultStoreOption={
                device
                  ? { value: device.storeId, label: device.storeName }
                  : null
              }
              defaultCashRegisterOption={
                device
                  ? { value: device.cashRegisterId, label: device.cashRegisterName }
                  : null
              }
              onSubmit={handleSubmit}
              onCancel={() =>
                isNew ? navigate('/locations/pos-devices') : setIsEditing(false)
              }
              isLoading={isNew ? createDevice.isPending : updateDevice.isPending}
            />
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Info Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Cihaz Bilgileri</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <p className="text-sm text-muted-foreground">Mağaza</p>
                  <p className="font-medium">{device!.storeName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Kasa</p>
                  <p className="font-medium">{device!.cashRegisterName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Durum</p>
                  <Badge variant="outline" className={statusColors[device!.status]}>
                    {statusLabels[device!.status]}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Marka / Model</p>
                  <p className="font-medium">
                    {device!.brand} {device!.model}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Seri Numarası</p>
                  <p className="font-mono font-medium">{device!.serialNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Bağlantı Tipi</p>
                  <p className="font-medium">
                    {connectionLabels[device!.connectionType]}
                  </p>
                </div>
                {device!.connectionType === ConnectionType.TCP && (
                  <>
                    {device!.ipAddress && (
                      <div>
                        <p className="text-sm text-muted-foreground">IP Adresi</p>
                        <p className="font-mono font-medium">{device!.ipAddress}</p>
                      </div>
                    )}
                    {device!.port && (
                      <div>
                        <p className="text-sm text-muted-foreground">Port</p>
                        <p className="font-mono font-medium">{device!.port}</p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Status Change */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Durum Değiştir</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="max-w-xs">
                <FormField label="Yeni Durum">
                  <SearchableSelect
                    options={statusOptions}
                    value={statusOptions.find((o) => o.value === device!.status) ?? null}
                    onChange={(opt) => {
                      if (opt && opt.value !== device!.status) {
                        handleStatusChange(opt.value as OkcDeviceStatus);
                      }
                    }}
                    isClearable={false}
                    isDisabled={changeStatus.isPending}
                  />
                </FormField>
              </div>
            </CardContent>
          </Card>

          {/* Z-Report History */}
          <ZReportHistory deviceId={id!} />
        </>
      )}
    </div>
  );
}
