"use client";

import { useState } from "react";
import Link from "next/link";
import {
  formatCurrency,
  formatDate,
  formatPedidoNumero,
  STATUS_LABELS,
  STATUS_COLORS,
} from "@/lib/utils";
import { atualizarStatusPedido } from "@/lib/actions/pedidos";
import { toast } from "sonner";
import { ArrowLeft, Pencil, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import PedidoForm from "./PedidoForm";
import TicketImpressao from "@/components/ticket/TicketImpressao";

type Produto = {
  id: string;
  nome: string;
  categoria: string;
  preco: number;
};

type ItemPedido = {
  id: string;
  produtoId: string;
  quantidade: number;
  precoUnit: number;
  observacao: string | null;
  produto: Produto;
};

type Pedido = {
  id: string;
  numero: number;
  nomeCliente: string;
  telefone: string | null;
  observacao: string | null;
  tipoEntrega: string;
  enderecoEntrega: string | null;
  dataEntrega: Date | null;
  status: string;
  total: number;
  createdAt: Date;
  itens: ItemPedido[];
};

export default function PedidoDetalhe({
  pedido: inicial,
  produtos,
}: {
  pedido: Pedido;
  produtos: Produto[];
}) {
  const [pedido, setPedido] = useState(inicial);
  const [editando, setEditando] = useState(false);
  const [showTicket, setShowTicket] = useState(false);

  async function alterarStatus(status: string) {
    try {
      await atualizarStatusPedido(pedido.id, status);
      setPedido((prev) => ({ ...prev, status }));
      toast.success("Status atualizado!");
    } catch {
      toast.error("Erro ao atualizar status.");
    }
  }

  if (editando) {
    return (
      <div className="p-4 md:p-8 max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => setEditando(false)}
            className="p-2.5 rounded-xl hover:bg-gray-100 active:bg-gray-200 text-gray-500"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-2xl font-[family-name:var(--font-playfair)] font-semibold text-[#2D6A4F]">
            Editar {formatPedidoNumero(pedido.numero)}
          </h1>
        </div>
        <PedidoForm produtos={produtos} pedido={pedido} />
      </div>
    );
  }

  if (showTicket) {
    return (
      <TicketImpressao
        pedido={pedido}
        onFechar={() => setShowTicket(false)}
      />
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <Link
          href="/pedidos"
          className="p-2.5 rounded-xl hover:bg-gray-100 active:bg-gray-200 text-gray-500"
        >
          <ArrowLeft size={20} />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl md:text-2xl font-[family-name:var(--font-playfair)] font-semibold text-[#2D6A4F]">
            Pedido {formatPedidoNumero(pedido.numero)}
          </h1>
          <p className="text-gray-400 text-xs mt-0.5">{formatDate(pedido.createdAt)}</p>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-2 mb-4">
        <Button
          variant="outline"
          onClick={() => setShowTicket(true)}
          className="flex-1 h-11 gap-2 border-[#2D6A4F] text-[#2D6A4F] hover:bg-green-50 text-sm"
        >
          <Printer size={16} /> Imprimir
        </Button>
        <Button
          onClick={() => setEditando(true)}
          className="flex-1 h-11 gap-2 bg-[#2D6A4F] hover:bg-[#245a42] text-white text-sm"
        >
          <Pencil size={16} /> Editar
        </Button>
      </div>

      <div className="space-y-4">
        {/* Client card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 md:p-6">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="min-w-0">
              <h2 className="font-semibold text-gray-800 text-lg truncate">
                {pedido.nomeCliente}
              </h2>
              {pedido.telefone && (
                <a
                  href={`tel:${pedido.telefone}`}
                  className="text-[#2D6A4F] text-sm mt-0.5 block"
                >
                  {pedido.telefone}
                </a>
              )}
              {pedido.observacao && (
                <p className="text-gray-500 text-sm mt-2 italic">
                  "{pedido.observacao}"
                </p>
              )}
            </div>
            <Select value={pedido.status} onValueChange={alterarStatus}>
              <SelectTrigger
                className={cn(
                  "h-9 text-xs rounded-full border px-3 w-36 flex-shrink-0",
                  STATUS_COLORS[pedido.status]
                )}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(STATUS_LABELS).map(([val, label]) => (
                  <SelectItem key={val} value={val} className="text-xs">
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-50">
            <div>
              <span className="text-gray-400 text-xs">Entrega</span>
              <p className="font-medium text-gray-700 text-sm mt-0.5">
                {pedido.tipoEntrega === "entrega" ? "Entrega" : "Retirada na loja"}
              </p>
              {pedido.enderecoEntrega && (
                <p className="text-gray-500 text-xs mt-0.5">
                  {pedido.enderecoEntrega}
                </p>
              )}
            </div>
            {pedido.dataEntrega && (
              <div>
                <span className="text-gray-400 text-xs">Data/Hora</span>
                <p className="font-medium text-gray-700 text-sm mt-0.5">
                  {formatDate(pedido.dataEntrega)}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Items card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 md:p-6">
          <h3 className="font-semibold text-gray-700 mb-4">Itens do Pedido</h3>
          <div className="space-y-3">
            {pedido.itens.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800">
                    {item.quantidade}× {item.produto.nome}
                  </p>
                  {item.observacao && (
                    <p className="text-xs text-gray-400 italic mt-0.5">
                      Obs: {item.observacao}
                    </p>
                  )}
                </div>
                <span className="text-sm font-semibold text-[#2D6A4F] flex-shrink-0">
                  {formatCurrency(item.quantidade * item.precoUnit)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
            <span className="font-medium text-gray-600">Total</span>
            <span className="text-2xl font-bold text-[#2D6A4F]">
              {formatCurrency(pedido.total)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
