import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';

export default function NotFoundPage() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4">
      <h1 className="text-6xl font-bold text-muted-foreground">404</h1>
      <p className="text-lg text-muted-foreground">Sayfa bulunamadı</p>
      <Button asChild>
        <Link to="/">Ana Sayfaya Dön</Link>
      </Button>
    </div>
  );
}
