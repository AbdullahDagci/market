import React from 'react';
import { useNavigate } from 'react-router-dom';
import { TopStatusBar } from '../../../components/pos/TopStatusBar';
import { ActionBar } from '../../../components/pos/ActionBar';
import { TouchButton } from '../../../components/ui/TouchButton';
import { ReturnFlow } from '../components/ReturnFlow';
import { ArrowLeft } from 'lucide-react';

export const ReturnPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="h-screen flex flex-col bg-gray-900">
      <TopStatusBar />

      <div className="flex-1 overflow-auto">
        <ReturnFlow />
      </div>

      <ActionBar>
        <TouchButton
          variant="ghost"
          size="md"
          icon={<ArrowLeft size={18} />}
          onClick={() => navigate('/')}
        >
          SATIŞA DÖN
        </TouchButton>
      </ActionBar>
    </div>
  );
};
