import { useEffect } from 'react';
import { useBlocker } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Button } from '../ui/button';

interface UnsavedChangesGuardProps {
  isDirty: boolean;
  message?: string;
}

export function UnsavedChangesGuard({
  isDirty,
  message = 'Kaydedilmemiş değişiklikler var. Sayfadan ayrılmak istediğinize emin misiniz?',
}: UnsavedChangesGuardProps) {
  const blocker = useBlocker(isDirty);

  // Browser close / refresh
  useEffect(() => {
    if (!isDirty) return;

    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };

    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  if (blocker.state !== 'blocked') return null;

  return (
    <Dialog open onOpenChange={(open) => !open && blocker.reset?.()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Kaydedilmemiş Değişiklikler</DialogTitle>
          <DialogDescription>{message}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => blocker.reset?.()}>
            Sayfada Kal
          </Button>
          <Button variant="destructive" onClick={() => blocker.proceed?.()}>
            Sayfadan Ayrıl
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
