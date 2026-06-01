"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { criarPedido, atualizarPedido } from "@/lib/actions/pedidos";
import { formatCurrency, formatPedidoNumero } from "@/lib/utils";
import { toast } from "sonner";
import Image from "next/image";
import { Plus, Trash2, Search, Printer, ImageOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import TicketImpressao from "@/components/ticket/TicketImpressao";

type Produto = {
  id: string;
  nome: string;
  categoria: string;
  preco: number;
  imagem?: string | null;
};

type ItemCarrinho = {
  produtoId: string;
  nome: string;
  categoria: string;
  quantidade: number;
  precoUnit: number;
  observacao: string;
  imagem?: string | null;
};

type PedidoExistente = {
  id: string;
  numero: number;
  nomeCliente: string;
  telefone: string | null;
  observacao: string | null;
  tipoEntrega: string;
  enderecoEntrega: string | null;
  dataEntrega: Date | null;
  status: string;
  itens: Array<{
    id: string;
    produtoId: string;
    quantidade: number;
    precoUnit: number;
    observacao: string | null;
    produto: Produto;
  }>;
};

type Props = {
  produtos: Produto[];
  pedido?: PedidoExistente;
};

export default function PedidoForm({ produtos, pedido }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showTicket, setShowTicket] = useState(false);
  const [pedidoSalvo, setPedidoSalvo] = useState<any>(null);

  const [nomeCliente, setNomeCliente] = useState(pedido?.nomeCliente ?? "");
  const [telefone, setTelefone] = useState(pedido?.telefone ?? "");
  const [observacao, setObservacao] = useState(pedido?.observacao ?? "");
  const [tipoEntrega, setTipoEntrega] = useState(
    pedido?.tipoEntrega ?? "retirada"
  );
  const [enderecoEntrega, setEnderecoEntrega] = useState(
    pedido?.enderecoEntrega ?? ""
  );
  const [dataEntrega, setDataEntrega] = useState(
    pedido?.dataEntrega
      ? new Date(pedido.dataEntrega).toISOString().slice(0, 16)
      : ""
  );

  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>(
    pedido?.itens.map((i) => ({
      produtoId: i.produtoId,
      nome: i.produto.nome,
      categoria: i.produto.categoria,
      quantidade: i.quantidade,
      precoUnit: i.precoUnit,
      observacao: i.observacao ?? "",
    })) ?? []
  );

  const [buscaProduto, setBuscaProduto] = useState("");

  const produtosFiltrados = produtos.filter(
    (p) =>
      p.nome.toLowerCase().includes(buscaProduto.toLowerCase()) ||
      p.categoria.toLowerCase().includes(buscaProduto.toLowerCase())
  );

  function adicionarProduto(produto: Produto) {
    const existente = carrinho.findIndex((i) => i.produtoId === produto.id);
    if (existente >= 0) {
      setCarrinho((prev) =>
        prev.map((i, idx) =>
          idx === existente ? { ...i, quantidade: i.quantidade + 1 } : i
        )
      );
    } else {
      setCarrinho((prev) => [
        ...prev,
        {
          produtoId: produto.id,
          nome: produto.nome,
          categoria: produto.categoria,
          quantidade: 1,
          precoUnit: produto.preco,
          observacao: "",
          imagem: produto.imagem,
        },
      ]);
    }
    setBuscaProduto("");
  }

  function removerItem(idx: number) {
    setCarrinho((prev) => prev.filter((_, i) => i !== idx));
  }

  function atualizarItem(
    idx: number,
    campo: keyof ItemCarrinho,
    valor: any
  ) {
    setCarrinho((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [campo]: valor } : item))
    );
  }

  const total = carrinho.reduce(
    (acc, i) => acc + i.quantidade * i.precoUnit,
    0
  );

  async function salvar(imprimir = false) {
    if (!nomeCliente.trim()) {
      toast.error("Informe o nome do cliente.");
      return;
    }
    if (carrinho.length === 0) {
      toast.error("Adicione ao menos um produto.");
      return;
    }
    if (tipoEntrega === "entrega" && !enderecoEntrega.trim()) {
      toast.error("Informe o endereço de entrega.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        nomeCliente: nomeCliente.trim(),
        telefone: telefone.trim() || undefined,
        observacao: observacao.trim() || undefined,
        tipoEntrega,
        enderecoEntrega:
          tipoEntrega === "entrega" ? enderecoEntrega.trim() : undefined,
        dataEntrega: dataEntrega || undefined,
        itens: carrinho.map((i) => ({
          produtoId: i.produtoId,
          quantidade: i.quantidade,
          precoUnit: i.precoUnit,
          observacao: i.observacao.trim() || undefined,
        })),
      };

      let resultado: any;
      if (pedido) {
        resultado = await atualizarPedido(pedido.id, payload);
        toast.success("Pedido atualizado!");
      } else {
        resultado = await criarPedido(payload);
        toast.success("Pedido criado!");
      }

      if (imprimir) {
        setPedidoSalvo({ ...resultado, carrinho });
        setShowTicket(true);
      } else {
        router.push("/pedidos");
      }
    } catch {
      toast.error("Erro ao salvar pedido.");
    } finally {
      setLoading(false);
    }
  }

  if (showTicket && pedidoSalvo) {
    return (
      <TicketImpressao
        pedido={pedidoSalvo}
        onFechar={() => {
          setShowTicket(false);
          router.push("/pedidos");
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Dados do cliente */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 md:p-6">
        <h2 className="font-semibold text-gray-700 mb-4">Dados do Cliente</h2>
        <div className="space-y-3">
          <div>
            <Label htmlFor="nome" className="text-sm">
              Nome do Cliente *
            </Label>
            <Input
              id="nome"
              value={nomeCliente}
              onChange={(e) => setNomeCliente(e.target.value)}
              placeholder="Nome completo"
              className="mt-1 h-11"
            />
          </div>
          <div>
            <Label htmlFor="tel" className="text-sm">
              Telefone
            </Label>
            <Input
              id="tel"
              type="tel"
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
              placeholder="(99) 99999-9999"
              className="mt-1 h-11"
            />
          </div>
          <div>
            <Label htmlFor="obs" className="text-sm">
              Observação Geral
            </Label>
            <Textarea
              id="obs"
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
              placeholder="Ex: Para presente, aniversário..."
              className="mt-1 resize-none"
              rows={2}
            />
          </div>
        </div>
      </section>

      {/* Entrega */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 md:p-6">
        <h2 className="font-semibold text-gray-700 mb-4">Entrega</h2>
        <div className="space-y-3">
          <div>
            <Label className="text-sm">Tipo de Entrega</Label>
            <div className="flex gap-2 mt-2">
              {["retirada", "entrega"].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTipoEntrega(t)}
                  className={`flex-1 py-3 rounded-xl text-sm font-medium border transition-all active:scale-95 ${
                    tipoEntrega === t
                      ? "bg-[#2D6A4F] text-white border-[#2D6A4F]"
                      : "bg-white text-gray-600 border-gray-200"
                  }`}
                >
                  {t === "retirada" ? "Retirada na loja" : "Entrega"}
                </button>
              ))}
            </div>
          </div>
          {tipoEntrega === "entrega" && (
            <div>
              <Label htmlFor="endereco" className="text-sm">
                Endereço de Entrega *
              </Label>
              <Input
                id="endereco"
                value={enderecoEntrega}
                onChange={(e) => setEnderecoEntrega(e.target.value)}
                placeholder="Rua, número, bairro..."
                className="mt-1 h-11"
              />
            </div>
          )}
          <div>
            <Label htmlFor="data" className="text-sm">
              Data e Hora Desejada
            </Label>
            <Input
              id="data"
              type="datetime-local"
              value={dataEntrega}
              onChange={(e) => setDataEntrega(e.target.value)}
              className="mt-1 h-11"
            />
          </div>
        </div>
      </section>

      {/* Produtos */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 md:p-6">
        <h2 className="font-semibold text-gray-700 mb-4">Produtos</h2>

        <div className="relative mb-3">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <Input
            value={buscaProduto}
            onChange={(e) => setBuscaProduto(e.target.value)}
            placeholder="Buscar produto..."
            className="pl-9 h-11"
          />
        </div>

        {buscaProduto && (
          <div className="border border-gray-100 rounded-xl mb-4 max-h-56 overflow-y-auto shadow-sm">
            {produtosFiltrados.length === 0 ? (
              <p className="text-sm text-gray-400 p-4 text-center">
                Nenhum produto encontrado
              </p>
            ) : (
              produtosFiltrados.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => adicionarProduto(p)}
                  className="w-full flex items-center gap-3 px-3 py-3 hover:bg-green-50 active:bg-green-100 transition-colors text-left border-b border-gray-50 last:border-0"
                >
                  <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100 flex items-center justify-center">
                    {p.imagem ? (
                      <Image
                        src={p.imagem}
                        alt={p.nome}
                        width={40}
                        height={40}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageOff size={14} className="text-gray-300" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{p.nome}</p>
                    <p className="text-xs text-gray-400">{p.categoria}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-sm text-[#2D6A4F] font-semibold">
                      {formatCurrency(p.preco)}
                    </span>
                    <div className="w-6 h-6 rounded-full bg-[#2D6A4F] flex items-center justify-center">
                      <Plus size={12} className="text-white" />
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        )}

        {carrinho.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">
            Busque e adicione produtos ao pedido
          </p>
        ) : (
          <div className="space-y-3">
            {carrinho.map((item, idx) => (
              <div key={idx} className="bg-gray-50 rounded-xl p-3">
                <div className="flex items-start gap-2 mb-2">
                  {/* miniatura */}
                  <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-gray-200 flex items-center justify-center">
                    {item.imagem ? (
                      <Image
                        src={item.imagem}
                        alt={item.nome}
                        width={40}
                        height={40}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageOff size={13} className="text-gray-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-gray-800 leading-tight">
                      {item.nome}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {formatCurrency(item.precoUnit)} / un
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removerItem(idx)}
                    className="p-2 rounded-lg hover:bg-red-50 active:bg-red-100 text-gray-300 hover:text-red-500 transition-colors flex-shrink-0"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        item.quantidade > 1
                          ? atualizarItem(idx, "quantidade", item.quantidade - 1)
                          : removerItem(idx)
                      }
                      className="w-9 h-9 rounded-xl bg-white border border-gray-200 text-gray-600 text-base font-bold flex items-center justify-center active:bg-gray-100"
                    >
                      −
                    </button>
                    <span className="w-10 text-center text-sm font-bold">
                      {item.quantidade}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        atualizarItem(idx, "quantidade", item.quantidade + 1)
                      }
                      className="w-9 h-9 rounded-xl bg-white border border-gray-200 text-gray-600 text-base font-bold flex items-center justify-center active:bg-green-50"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-sm font-bold text-[#2D6A4F]">
                    {formatCurrency(item.quantidade * item.precoUnit)}
                  </span>
                </div>

                <Input
                  value={item.observacao}
                  onChange={(e) =>
                    atualizarItem(idx, "observacao", e.target.value)
                  }
                  placeholder="Obs. (ex: sem espinhos)"
                  className="mt-2 h-9 text-xs bg-white"
                />
              </div>
            ))}
          </div>
        )}

        {carrinho.length > 0 && (
          <>
            <Separator className="my-4" />
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">Total</span>
              <span className="text-2xl font-bold text-[#2D6A4F]">
                {formatCurrency(total)}
              </span>
            </div>
          </>
        )}
      </section>

      {/* Ações */}
      <div className="grid grid-cols-2 gap-3 pb-2">
        <Button
          variant="outline"
          onClick={() => router.back()}
          className="h-12 border-gray-200 text-sm"
        >
          Cancelar
        </Button>
        <Button
          onClick={() => salvar(false)}
          disabled={loading}
          className="h-12 bg-[#2D6A4F] hover:bg-[#245a42] text-white text-sm"
        >
          {loading ? "Salvando..." : "Salvar Pedido"}
        </Button>
        <Button
          onClick={() => salvar(true)}
          disabled={loading}
          variant="outline"
          className="col-span-2 h-12 border-[#2D6A4F] text-[#2D6A4F] hover:bg-green-50 gap-2 text-sm"
        >
          <Printer size={16} />
          Salvar e Imprimir Ticket
        </Button>
      </div>
    </div>
  );
}
