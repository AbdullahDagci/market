import { Link } from 'react-router-dom';
import { ShieldOff } from 'lucide-react';
import { Button } from '../components/ui/button';

export default function ForbiddenPage() {
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-4">
      <ShieldOff className="h-16 w-16 text-muted-foreground" />
      <h1 className="text-4xl font-bold">403</h1>
      <p className="text-lg text-muted-foreground">Bu sayfaya erisim yetkiniz yok</p>
      <Button asChild>
        <Link to="/">Ana Sayfaya Don</Link>
      </Button>
    </div>
  );
}
