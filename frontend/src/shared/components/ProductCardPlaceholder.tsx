import { Fish, Shell, CircleDot } from 'lucide-react';

const CATEGORY_CONFIG: Record<string, { icon: React.ComponentType<{ className?: string }>; gradient: string }> = {
  ustricy: { icon: Shell, gradient: 'from-amber-100 to-orange-200' },
  ryba: { icon: Fish, gradient: 'from-cyan-100 to-blue-200' },
  rakobraznye: { icon: Fish, gradient: 'from-rose-100 to-pink-200' },
  mollyuski: { icon: Shell, gradient: 'from-violet-100 to-purple-200' },
  'morskie-ezhi': { icon: CircleDot, gradient: 'from-emerald-100 to-teal-200' },
};

const defaultConfig = { icon: Fish, gradient: 'from-primary-50 to-primary-100' };

export function ProductCardPlaceholder({ categoryId }: { categoryId: string }) {
  const { icon: Icon, gradient } = CATEGORY_CONFIG[categoryId] ?? defaultConfig;

  return (
    <div
      className={`flex aspect-square w-full items-center justify-center bg-gradient-to-br ${gradient}`}
    >
      <Icon className="h-16 w-16 text-gray-400/80 md:h-20 md:w-20" />
    </div>
  );
}
