import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { SESSION_TIMEOUT_MS, SESSION_WARNING_MS } from '../../lib/constants';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Button } from '../ui/button';

export function SessionTimeout() {
  const [showWarning, setShowWarning] = useState(false);
  const [remaining, setRemaining] = useState(0);
  const timeoutRef = useRef<number | undefined>(undefined);
  const warningRef = useRef<number | undefined>(undefined);
  const intervalRef = useRef<number | undefined>(undefined);
  const accessToken = useAuthStore((s) => s.accessToken);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  const resetTimers = useCallback(() => {
    if (!accessToken) return;

    clearTimeout(timeoutRef.current);
    clearTimeout(warningRef.current);
    clearInterval(intervalRef.current);
    setShowWarning(false);

    warningRef.current = window.setTimeout(() => {
      setShowWarning(true);
      setRemaining(SESSION_WARNING_MS / 1000);
      intervalRef.current = window.setInterval(() => {
        setRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }, SESSION_TIMEOUT_MS - SESSION_WARNING_MS);

    timeoutRef.current = window.setTimeout(() => {
      setShowWarning(false);
      logout();
      navigate('/login');
    }, SESSION_TIMEOUT_MS);
  }, [accessToken, logout, navigate]);

  useEffect(() => {
    if (!accessToken) return;

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((e) => document.addEventListener(e, resetTimers));
    resetTimers();

    return () => {
      events.forEach((e) => document.removeEventListener(e, resetTimers));
      clearTimeout(timeoutRef.current);
      clearTimeout(warningRef.current);
      clearInterval(intervalRef.current);
    };
  }, [accessToken, resetTimers]);

  if (!showWarning) return null;

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  return (
    <Dialog open={showWarning} onOpenChange={() => resetTimers()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Oturum Süresi Dolmak Üzere</DialogTitle>
          <DialogDescription>
            Hareketsizlik nedeniyle oturumunuz {minutes}:{seconds.toString().padStart(2, '0')} içinde
            sona erecek.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button onClick={resetTimers}>Oturumu Devam Ettir</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
