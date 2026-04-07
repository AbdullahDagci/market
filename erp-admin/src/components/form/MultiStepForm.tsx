import { useState, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../../lib/utils/cn';

interface Step {
  title: string;
  description?: string;
  content: ReactNode;
  validate?: () => Promise<boolean> | boolean;
}

interface MultiStepFormProps {
  steps: Step[];
  onComplete: () => void;
  onCancel?: () => void;
  completeButtonLabel?: string;
}

export function MultiStepForm({
  steps,
  onComplete,
  onCancel,
  completeButtonLabel = 'Tamamla',
}: MultiStepFormProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isValidating, setIsValidating] = useState(false);

  const isFirst = currentStep === 0;
  const isLast = currentStep === steps.length - 1;

  const goNext = async () => {
    const step = steps[currentStep];
    if (step.validate) {
      setIsValidating(true);
      try {
        const valid = await step.validate();
        if (!valid) return;
      } finally {
        setIsValidating(false);
      }
    }

    if (isLast) {
      onComplete();
    } else {
      setCurrentStep((s) => s + 1);
    }
  };

  const goBack = () => {
    setCurrentStep((s) => Math.max(0, s - 1));
  };

  return (
    <div className="space-y-6">
      {/* Step indicator */}
      <nav aria-label="İlerleme">
        <ol className="flex items-center gap-2">
          {steps.map((step, index) => {
            const isCompleted = index < currentStep;
            const isActive = index === currentStep;

            return (
              <li key={index} className="flex items-center gap-2">
                {index > 0 && (
                  <div
                    className={cn(
                      'h-px w-8 sm:w-12',
                      isCompleted ? 'bg-primary' : 'bg-border'
                    )}
                  />
                )}
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-medium',
                      isCompleted && 'border-primary bg-primary text-primary-foreground',
                      isActive && 'border-primary text-primary',
                      !isCompleted && !isActive && 'border-muted-foreground/30 text-muted-foreground'
                    )}
                  >
                    {isCompleted ? <Check className="h-4 w-4" /> : index + 1}
                  </div>
                  <div className="hidden sm:block">
                    <p
                      className={cn(
                        'text-sm font-medium',
                        isActive ? 'text-foreground' : 'text-muted-foreground'
                      )}
                    >
                      {step.title}
                    </p>
                    {step.description && (
                      <p className="text-xs text-muted-foreground">{step.description}</p>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Step content */}
      <div className="min-h-[200px]">{steps[currentStep].content}</div>

      {/* Actions */}
      <div className="flex items-center justify-between border-t pt-4">
        <div>
          {onCancel && (
            <Button type="button" variant="ghost" onClick={onCancel}>
              İptal
            </Button>
          )}
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={goBack}
            disabled={isFirst}
          >
            Geri
          </Button>
          <Button
            type="button"
            onClick={goNext}
            disabled={isValidating}
          >
            {isValidating ? 'Doğrulanıyor...' : isLast ? completeButtonLabel : 'İleri'}
          </Button>
        </div>
      </div>
    </div>
  );
}
