import { getProdutos } from "@/lib/actions/produtos";
import PedidoForm from "@/components/pedidos/PedidoForm";

export const dynamic = "force-dynamic";

export default async function NovoPedidoPage() {
  const produtos = await getProdutos();
  return (
    <div className="p-4 md:p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl md:text-3xl font-[family-name:var(--font-playfair)] font-semibold text-[#2D6A4F] mb-5 md:mb-8">
        Novo Pedido
      </h1>
      <PedidoForm produtos={produtos as any} />
    </div>
  );
}
