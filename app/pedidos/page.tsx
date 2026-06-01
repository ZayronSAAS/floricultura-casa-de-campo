import { getPedidos } from "@/lib/actions/pedidos";
import PedidosClient from "@/components/pedidos/PedidosClient";

export const dynamic = "force-dynamic";

export default async function PedidosPage() {
  const pedidos = await getPedidos();
  return <PedidosClient pedidosIniciais={pedidos as any} />;
}
