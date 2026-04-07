import { useState } from 'react';
import { Save } from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { useSystemSettings, useUpdateSystemSetting } from '../hooks/useSystem';
import type { SystemSettingDto } from '../types/system';

function SettingRow({
  setting,
  editedValue,
  onValueChange,
  onSave,
  isSaving,
}: {
  setting: SystemSettingDto;
  editedValue: string | undefined;
  onValueChange: (key: string, value: string) => void;
  onSave: (setting: SystemSettingDto) => void;
  isSaving: boolean;
}) {
  const currentValue = editedValue ?? setting.value;
  const isDirty = editedValue !== undefined && editedValue !== setting.value;

  return (
    <div className="flex items-center gap-4 border-b px-4 py-3 last:border-b-0">
      <div className="w-1/4 shrink-0">
        <span className="text-sm font-medium text-muted-foreground">{setting.key}</span>
      </div>
      <div className="w-1/3 shrink-0">
        {setting.valueType === 'boolean' ? (
          <input
            type="checkbox"
            checked={currentValue === 'true'}
            onChange={(e) => onValueChange(setting.key, String(e.target.checked))}
            className="h-4 w-4 rounded border-gray-300"
          />
        ) : (
          <Input
            type={setting.valueType === 'number' ? 'number' : 'text'}
            value={currentValue}
            onChange={(e) => onValueChange(setting.key, e.target.value)}
            className="h-8"
          />
        )}
      </div>
      <div className="flex-1">
        <span className="text-sm text-muted-foreground">{setting.description}</span>
      </div>
      <div className="shrink-0">
        <Button
          size="sm"
          variant="outline"
          onClick={() => onSave(setting)}
          disabled={!isDirty || isSaving}
        >
          <Save className="mr-1 h-3 w-3" />
          Kaydet
        </Button>
      </div>
    </div>
  );
}

export default function SystemSettingsPage() {
  const [activeTab, setActiveTab] = useState<string>('general');
  const [editedValues, setEditedValues] = useState<Record<string, string>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);

  const { data: settings, isLoading } = useSystemSettings({ category: activeTab });
  const updateMutation = useUpdateSystemSetting(savingKey ?? '');

  const handleValueChange = (key: string, value: string) => {
    setEditedValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = (setting: SystemSettingDto) => {
    const value = editedValues[setting.key];
    if (value === undefined || value === setting.value) return;
    setSavingKey(setting.key);
    updateMutation.mutate(
      { value },
      {
        onSuccess: () => {
          setEditedValues((prev) => {
            const next = { ...prev };
            delete next[setting.key];
            return next;
          });
          setSavingKey(null);
        },
        onError: () => setSavingKey(null),
      },
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sistem Ayarları"
        description="Uygulama ayarlarını yapılandırın"
      />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="general">Genel</TabsTrigger>
          <TabsTrigger value="sales">Satış</TabsTrigger>
          <TabsTrigger value="inventory">Stok</TabsTrigger>
          <TabsTrigger value="finance">Finans</TabsTrigger>
        </TabsList>

        {['general', 'sales', 'inventory', 'finance'].map((tab) => (
          <TabsContent key={tab} value={tab}>
            <div className="rounded-md border">
              <div className="flex items-center gap-4 border-b bg-muted/50 px-4 py-2">
                <div className="w-1/4 shrink-0 text-sm font-medium">Anahtar</div>
                <div className="w-1/3 shrink-0 text-sm font-medium">Değer</div>
                <div className="flex-1 text-sm font-medium">Açıklama</div>
                <div className="shrink-0 w-[80px]" />
              </div>
              {isLoading ? (
                <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                  Yükleniyor...
                </div>
              ) : !settings || settings.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                  Bu kategoride ayar bulunamadı.
                </div>
              ) : (
                settings.map((setting) => (
                  <SettingRow
                    key={setting.key}
                    setting={setting}
                    editedValue={editedValues[setting.key]}
                    onValueChange={handleValueChange}
                    onSave={handleSave}
                    isSaving={savingKey === setting.key && updateMutation.isPending}
                  />
                ))
              )}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
