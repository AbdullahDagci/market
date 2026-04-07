import { useState } from 'react';
import { CheckCheck } from 'lucide-react';
import { PageHeader } from '../../../components/common/PageHeader';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Card, CardContent } from '../../../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import {
  useNotifications,
  useMarkNotificationAsRead,
  useMarkAllNotificationsAsRead,
  useNotificationPreferences,
  useUpdateNotificationPreference,
} from '../hooks/useSystem';
import { formatDateTime } from '../../../lib/utils/formatters';
import type { NotificationDto } from '../types/system';

const TYPE_BADGE_CLASSES: Record<NotificationDto['type'], string> = {
  info: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  warning: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  error: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  success: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
};

const TYPE_LABELS: Record<NotificationDto['type'], string> = {
  info: 'Bilgi',
  warning: 'Uyarı',
  error: 'Hata',
  success: 'Başarılı',
};

export default function NotificationsPage() {
  const [page, setPage] = useState(1);

  const { data: notificationsData, isLoading } = useNotifications({
    pageNumber: page,
    pageSize: 20,
  });
  const markAsRead = useMarkNotificationAsRead();
  const markAllAsRead = useMarkAllNotificationsAsRead();
  const { data: preferences, isLoading: prefsLoading } = useNotificationPreferences();
  const updatePreference = useUpdateNotificationPreference();

  const notifications = notificationsData?.items ?? [];
  const totalPages = notificationsData?.totalPages ?? 0;

  const handleNotificationClick = (notification: NotificationDto) => {
    if (!notification.isRead) {
      markAsRead.mutate(notification.id);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bildirimler"
        description="Bildirimlerinizi yönetin"
        actions={
          <Button
            variant="outline"
            onClick={() => markAllAsRead.mutate()}
            disabled={markAllAsRead.isPending}
          >
            <CheckCheck className="mr-2 h-4 w-4" />
            Tümünü Okundu İşaretle
          </Button>
        }
      />

      <Tabs defaultValue="notifications">
        <TabsList>
          <TabsTrigger value="notifications">Bildirimler</TabsTrigger>
          <TabsTrigger value="preferences">Tercihler</TabsTrigger>
        </TabsList>

        <TabsContent value="notifications">
          <div className="space-y-3">
            {isLoading ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                Yükleniyor...
              </div>
            ) : notifications.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                Bildirim bulunamadı.
              </div>
            ) : (
              <>
                {notifications.map((notification) => (
                  <Card
                    key={notification.id}
                    className={`cursor-pointer transition-colors hover:bg-muted/50 ${
                      !notification.isRead
                        ? 'bg-blue-50 dark:bg-blue-950/10'
                        : ''
                    }`}
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <CardContent className="flex items-start gap-4 p-4">
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-sm ${
                              !notification.isRead ? 'font-bold' : 'font-medium'
                            }`}
                          >
                            {notification.title}
                          </span>
                          <Badge
                            className={TYPE_BADGE_CLASSES[notification.type]}
                            variant="secondary"
                          >
                            {TYPE_LABELS[notification.type]}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {notification.message}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDateTime(notification.createdAt)}
                        </p>
                      </div>
                      {!notification.isRead && (
                        <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-500" />
                      )}
                    </CardContent>
                  </Card>
                ))}

                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-4">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page <= 1}
                    >
                      Önceki
                    </Button>
                    <span className="text-sm text-muted-foreground">
                      {page} / {totalPages}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page >= totalPages}
                    >
                      Sonraki
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </TabsContent>

        <TabsContent value="preferences">
          <div className="rounded-md border">
            {prefsLoading ? (
              <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                Yükleniyor...
              </div>
            ) : !preferences || preferences.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                Bildirim tercihi bulunamadı.
              </div>
            ) : (
              preferences.map((pref) => (
                <div
                  key={pref.key}
                  className="flex items-center justify-between border-b px-4 py-3 last:border-b-0"
                >
                  <span className="text-sm font-medium">{pref.label}</span>
                  <input
                    type="checkbox"
                    checked={pref.enabled}
                    onChange={(e) =>
                      updatePreference.mutate({
                        key: pref.key,
                        enabled: e.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded border-gray-300"
                  />
                </div>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
