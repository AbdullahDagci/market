import { useReactToPrint } from 'react-to-print';
import { Printer } from 'lucide-react';
import { Button } from '../ui/button';

interface PrintButtonProps {
  contentRef: React.RefObject<HTMLDivElement | null>;
  label?: string;
  documentTitle?: string;
}

export function PrintButton({ contentRef, label = 'Yazdır', documentTitle }: PrintButtonProps) {
  const handlePrint = useReactToPrint({
    contentRef,
    documentTitle,
  });

  return (
    <Button variant="outline" onClick={() => handlePrint()}>
      <Printer className="mr-2 h-4 w-4" />
      {label}
    </Button>
  );
}
