import { Button } from '@/shared/ui/button';
import { cn } from '@/shared/lib/cn';
import { Minus, Plus } from 'lucide-react';

interface QuantityStepperProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  size?: 'sm' | 'default' | 'lg';
  className?: string;
}

export function QuantityStepper({
  value,
  min = 0,
  max = 999,
  onChange,
  size = 'default',
  className,
}: QuantityStepperProps) {
  const sizeClass = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  const textSize = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-lg' : 'text-base';

  return (
    <div className={cn('inline-flex items-center gap-1 rounded-xl border border-gray-200 bg-gray-50 p-0.5', className)}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(sizeClass, 'shrink-0 rounded-lg')}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Уменьшить"
      >
        <Minus className="h-4 w-4" />
      </Button>
      <span className={cn('min-w-[2rem] text-center font-medium tabular-nums', textSize)}>{value}</span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(sizeClass, 'shrink-0 rounded-lg')}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Увеличить"
      >
        <Plus className="h-4 w-4" />
      </Button>
    </div>
  );
}
