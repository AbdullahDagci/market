import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { PageHeader } from '../../../components/common/PageHeader';
import { PageSkeleton } from '../../../components/feedback/LoadingSkeleton';
import { SupplierForm } from '../components/SupplierForm';
import { ContactManager } from '../components/ContactManager';
import { AddressManager } from '../components/AddressManager';
import { PaymentTermManager } from '../components/PaymentTermManager';
import { PerformanceTab } from '../components/PerformanceTab';
import { useSupplier, useUpdateSupplier } from '../hooks/useSuppliers';

export default function SupplierDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: supplier, isLoading } = useSupplier(id!);
  const updateMutation = useUpdateSupplier(id!);

  if (isLoading) return <PageSkeleton />;

  if (!supplier) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Tedarikçi bulunamadı.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={supplier.name}
        description={`Kod: ${supplier.code}`}
        backTo="/suppliers"
        actions={
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className={
                supplier.isActive
                  ? 'bg-green-100 text-green-800 border-green-200'
                  : 'bg-gray-100 text-gray-800 border-gray-200'
              }
            >
              {supplier.isActive ? 'Aktif' : 'Pasif'}
            </Badge>
          </div>
        }
      />

      <Tabs defaultValue="bilgi">
        <TabsList>
          <TabsTrigger value="bilgi">Bilgi</TabsTrigger>
          <TabsTrigger value="iletisim">İletişim</TabsTrigger>
          <TabsTrigger value="adresler">Adresler</TabsTrigger>
          <TabsTrigger value="odeme">Ödeme Koşulları</TabsTrigger>
          <TabsTrigger value="performans">Performans</TabsTrigger>
        </TabsList>

        <TabsContent value="bilgi" className="mt-6">
          <Card>
            <CardContent className="pt-6">
              <SupplierForm
                defaultValues={{
                  code: supplier.code,
                  name: supplier.name,
                  taxNumber: supplier.taxNumber ?? undefined,
                  taxOffice: supplier.taxOffice ?? undefined,
                  email: supplier.email ?? undefined,
                  phone: supplier.phone ?? undefined,
                  website: supplier.website ?? undefined,
                  notes: supplier.notes ?? undefined,
                }}
                onSubmit={(data) => updateMutation.mutate(data)}
                onCancel={() => navigate('/suppliers')}
                isLoading={updateMutation.isPending}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="iletisim" className="mt-6">
          <ContactManager supplierId={id!} contacts={supplier.contacts ?? []} />
        </TabsContent>

        <TabsContent value="adresler" className="mt-6">
          <AddressManager supplierId={id!} addresses={supplier.addresses ?? []} />
        </TabsContent>

        <TabsContent value="odeme" className="mt-6">
          <PaymentTermManager supplierId={id!} paymentTerms={supplier.paymentTerms ?? []} />
        </TabsContent>

        <TabsContent value="performans" className="mt-6">
          <PerformanceTab supplierId={id!} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
