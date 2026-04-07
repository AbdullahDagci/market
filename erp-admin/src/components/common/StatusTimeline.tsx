import { Check } from 'lucide-react';
import { cn } from '../../lib/utils/cn';

interface TimelineStep {
  label: string;
  date?: string;
  user?: string;
  isActive: boolean;
  isCompleted: boolean;
}

interface StatusTimelineProps {
  steps: TimelineStep[];
}

export function StatusTimeline({ steps }: StatusTimelineProps) {
  return (
    <div className="flex items-start gap-0 overflow-x-auto">
      {steps.map((step, index) => (
        <div key={index} className="flex items-start">
          <div className="flex flex-col items-center">
            {/* Circle */}
            <div
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-medium',
                step.isCompleted &&
                  'border-green-500 bg-green-500 text-white',
                step.isActive &&
                  !step.isCompleted &&
                  'border-blue-500 bg-blue-500 text-white animate-pulse',
                !step.isActive &&
                  !step.isCompleted &&
                  'border-muted-foreground/30 bg-muted text-muted-foreground'
              )}
            >
              {step.isCompleted ? (
                <Check className="h-4 w-4" />
              ) : (
                <span>{index + 1}</span>
              )}
            </div>
            {/* Label + meta */}
            <div className="mt-2 flex flex-col items-center text-center">
              <span
                className={cn(
                  'text-xs font-medium whitespace-nowrap',
                  step.isActive || step.isCompleted
                    ? 'text-foreground'
                    : 'text-muted-foreground'
                )}
              >
                {step.label}
              </span>
              {step.date && (
                <span className="text-[10px] text-muted-foreground">
                  {step.date}
                </span>
              )}
              {step.user && (
                <span className="text-[10px] text-muted-foreground">
                  {step.user}
                </span>
              )}
            </div>
          </div>
          {/* Connector line */}
          {index < steps.length - 1 && (
            <div
              className={cn(
                'mt-3.5 h-0.5 w-12 shrink-0',
                step.isCompleted ? 'bg-green-500' : 'bg-muted-foreground/20'
              )}
            />
          )}
        </div>
      ))}
    </div>
  );
}
