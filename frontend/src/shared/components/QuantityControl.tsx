import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/shared/ui/button';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

interface QuantityControlProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  onRemove?: () => void;
  size?: 'sm' | 'default' | 'lg';
  className?: string;
}

export function QuantityControl({
  value,
  min = 1,
  max = 999,
  onChange,
  onRemove,
  size = 'default',
  className,
}: QuantityControlProps) {
  const [inputVal, setInputVal] = useState(String(value));
  const [lastValid, setLastValid] = useState(value);

  useEffect(() => {
    setInputVal(String(value));
    setLastValid(value);
  }, [value]);

  const sizeClass = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === '') {
      setInputVal('');
      return;
    }
    const num = parseInt(raw, 10);
    if (!Number.isNaN(num) && num >= 0) {
      setInputVal(raw);
      if (num >= min && num <= max) {
        setLastValid(num);
      }
    }
  };

  const handleBlur = () => {
    if (inputVal === '') {
      setInputVal(String(lastValid));
      onChange(lastValid);
      return;
    }
    const num = parseInt(inputVal, 10);
    if (Number.isNaN(num) || num < min) {
      setInputVal(String(lastValid));
      onChange(lastValid);
      return;
    }
    const clamped = Math.min(max, Math.max(min, num));
    setInputVal(String(clamped));
    setLastValid(clamped);
    onChange(clamped);
  };

  const handleDecrement = () => {
    const next = value - 1;
    if (next < min) {
      onRemove?.();
      return;
    }
    onChange(next);
  };

  const handleIncrement = () => {
    onChange(Math.min(max, value + 1));
  };

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 p-0.5',
        className
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(sizeClass, 'shrink-0 rounded-full')}
        onClick={handleDecrement}
        disabled={value <= min}
        aria-label="Уменьшить"
      >
        <Minus className="h-4 w-4" />
      </Button>
      <input
        type="text"
        inputMode="numeric"
        value={inputVal}
        onChange={handleInputChange}
        onBlur={handleBlur}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            (e.target as HTMLInputElement).blur();
          }
        }}
        className={cn(
          'min-w-[2rem] w-12 border-0 bg-transparent text-center font-medium tabular-nums outline-none focus:ring-0',
          size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-lg' : 'text-base'
        )}
        aria-label="Количество"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn(sizeClass, 'shrink-0 rounded-full')}
        onClick={handleIncrement}
        disabled={value >= max}
        aria-label="Увеличить"
      >
        <Plus className="h-4 w-4" />
      </Button>
      {onRemove && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={cn(sizeClass, 'shrink-0 rounded-full text-red-500 hover:bg-red-50 hover:text-red-600')}
          onClick={onRemove}
          aria-label="Удалить из корзины"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}

interface AddToCartBlockProps {
  productId: string;
  unit: string;
  price: number;
  stock: number;
  quantity: number;
  onAdd: (qty: number) => void;
  onUpdate: (qty: number) => void;
  onRemove: () => void;
  size?: 'sm' | 'default' | 'lg';
  className?: string;
}

export function AddToCartBlock({
  stock,
  quantity,
  onAdd,
  onUpdate,
  onRemove,
  size = 'default',
  className,
}: AddToCartBlockProps) {
  const inCart = quantity > 0;

  return (
    <div className={cn('flex items-center justify-center', className)}>
      <AnimatePresence mode="wait">
        {!inCart ? (
          <motion.div
            key="add"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="w-full"
          >
            <Button
              type="button"
              className="w-full rounded-full"
              size={size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'default'}
              disabled={stock === 0}
              onClick={() => onAdd(1)}
            >
              В корзину
            </Button>
          </motion.div>
        ) : (
          <motion.div
            key="qty"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="flex w-full items-center justify-center gap-2"
          >
            <QuantityControl
              value={quantity}
              min={1}
              max={stock || 999}
              onChange={(v) => (v === 0 ? onRemove() : onUpdate(v))}
              onRemove={onRemove}
              size={size}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
