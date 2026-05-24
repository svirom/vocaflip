import StatCard from '@/components/shared/StatCard';

export default function DecksPage() {
  return (
    <div className="p-6">
      <h1 className="text-xl font-bold">Мої деки</h1>
      {/* Мобілка — 3 картки */}
      <div className="grid grid-cols-3 gap-2 sm:hidden mt-4">
        <StatCard value="47" label="сьогодні" />
        <StatCard value="12" label="вивчено" />
        <StatCard value="7🔥" label="серія" />
      </div>

      {/* Десктоп — 4 картки */}
      <div className="hidden sm:grid grid-cols-4 gap-3 mt-4">
        <StatCard label="Всього карток" value="10" hint="↑ +12 сьогодні" />
        <StatCard
          label="До повторення"
          value="47"
          hint="⚡ зараз"
          hintVariant="amber"
        />
        <StatCard label="Середній прогрес" value="68%" hint="↑ +3% сьогодні" />
        <StatCard
          label="Днів поспіль"
          value="7"
          hint="🔥 серія"
          hintVariant="amber"
        />
      </div>
    </div>
  );
}
