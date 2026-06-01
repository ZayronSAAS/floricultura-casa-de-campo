import { getPedidoById } from "@/lib/actions/pedidos";
import { getProdutos } from "@/lib/actions/produtos";
import PedidoDetalhe from "@/components/pedidos/PedidoDetalhe";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function PedidoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [pedido, produtos] = await Promise.all([getPedidoById(id), getProdutos()]);
  if (!pedido) notFound();
  return <PedidoDetalhe pedido={pedido as any} produtos={produtos as any} />;
}
