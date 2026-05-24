type HintVariant = 'green' | 'amber';

const hintClass: Record<HintVariant, string> = {
  green: 'text-vf-green',
  amber: 'text-vf-amber-mid',
};

export default function StatCard({
  label,
  value,
  hint,
  hintVariant = 'green',
}: {
  label: string;
  value: string;
  hint?: string;
  hintVariant?: HintVariant;
}) {
  return (
    <div className='flex flex-col gap-1 items-center sm:items-start px-4 py-3 bg-vf-bg rounded-md'>
      <span className='text-2xl font-semibold'>{value}</span>
      <span className='text-xs text-vf-text3'>{label}</span>
      {hint && (
        <span className={`hidden sm:inline text-xs ${hintClass[hintVariant]}`}>{hint}</span>
      )}
    </div>
  );
}
