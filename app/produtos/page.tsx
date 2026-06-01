import { getProdutos } from "@/lib/actions/produtos";
import ProdutosClient from "@/components/produtos/ProdutosClient";

export const dynamic = "force-dynamic";

export default async function ProdutosPage() {
  const produtos = await getProdutos(true);
  return <ProdutosClient produtos={produtos} />;
}
