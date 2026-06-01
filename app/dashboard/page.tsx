import { getDashboard } from "@/lib/actions/pedidos";
import { formatCurrency, STATUS_LABELS, STATUS_COLORS } from "@/lib/utils";
import { ShoppingBag, Clock, DollarSign, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const data = await getDashboard();
  const nome = process.env.NEXT_PUBLIC_NOME_FLORICULTURA ?? "Floricultura";

  const cards = [
    {
      title: "Pedidos Hoje",
      value: data.pedidosHoje,
      icon: ShoppingBag,
      color: "text-[#2D6A4F]",
      bg: "bg-green-50",
    },
    {
      title: "Em Aberto",
      value: data.pedidosPendentes,
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "Faturamento Hoje",
      value: formatCurrency(data.faturamentoHoje),
      icon: DollarSign,
      color: "text-[#2D6A4F]",
      bg: "bg-green-50",
    },
  ];

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto">
      {/* Header — hidden on mobile since name is in bottom nav context */}
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-[family-name:var(--font-playfair)] font-semibold text-[#2D6A4F]">
          {nome}
        </h1>
        <p className="text-gray-500 mt-1 text-sm">Resumo do dia</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4 mb-6 md:mb-8">
        {cards.map((card) => (
          <div
            key={card.title}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6 flex items-center gap-4 sm:flex-col sm:items-start sm:gap-3"
          >
            <div className={cn("p-2.5 rounded-xl flex-shrink-0", card.bg)}>
              <card.icon size={20} className={card.color} />
            </div>
            <div>
              <span className="text-gray-500 text-xs font-medium">{card.title}</span>
              <p className={cn("text-2xl font-bold mt-0.5", card.color)}>{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6">
        <div className="flex items-center gap-2 mb-5">
          <TrendingUp size={18} className="text-[#2D6A4F]" />
          <h2 className="font-semibold text-gray-700">Pedidos por Status</h2>
        </div>
        {data.porStatus.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-6">
            Nenhum pedido registrado ainda.
          </p>
        ) : (
          <div className="space-y-3">
            {data.porStatus.map((item) => (
              <div key={item.status} className="flex items-center gap-3">
                <span
                  className={cn(
                    "inline-block px-3 py-1 rounded-full text-xs font-semibold border w-28 text-center flex-shrink-0",
                    STATUS_COLORS[item.status] ?? "bg-gray-100 text-gray-600"
                  )}
                >
                  {STATUS_LABELS[item.status] ?? item.status}
                </span>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-2 bg-[#2D6A4F] rounded-full"
                    style={{
                      width: `${Math.min(
                        100,
                        (item.count / Math.max(...data.porStatus.map((s) => s.count), 1)) * 100
                      )}%`,
                    }}
                  />
                </div>
                <span className="text-sm font-semibold text-gray-700 w-6 text-right">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
