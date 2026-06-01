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
import { Plus, Search, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Pedido = {
  id: string;
  numero: number;
  nomeCliente: string;
  telefone: string | null;
  status: string;
  tipoEntrega: string;
  dataEntrega: Date | null;
  total: number;
  createdAt: Date;
};

const STATUS_LIST = [
  "todos",
  "pendente",
  "em_preparo",
  "pronto",
  "entregue",
  "cancelado",
];

export default function PedidosClient({
  pedidosIniciais,
}: {
  pedidosIniciais: Pedido[];
}) {
  const [pedidos, setPedidos] = useState<Pedido[]>(pedidosIniciais);
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("todos");

  async function alterarStatus(id: string, status: string) {
    try {
      await atualizarStatusPedido(id, status);
      setPedidos((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status } : p))
      );
      toast.success("Status atualizado!");
    } catch {
      toast.error("Erro ao atualizar status.");
    }
  }

  const filtrados = pedidos.filter((p) => {
    const matchBusca = p.nomeCliente
      .toLowerCase()
      .includes(busca.toLowerCase());
    const matchStatus =
      filtroStatus === "todos" || p.status === filtroStatus;
    return matchBusca && matchStatus;
  });

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-5 md:mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-[family-name:var(--font-playfair)] font-semibold text-[#2D6A4F]">
            Pedidos
          </h1>
          <p className="text-gray-500 mt-0.5 text-sm">{filtrados.length} pedido(s)</p>
        </div>
        <Link href="/pedidos/novo">
          <Button className="bg-[#2D6A4F] hover:bg-[#245a42] text-white gap-2 rounded-xl h-11 px-4">
            <Plus size={18} />
            <span className="hidden sm:inline">Novo Pedido</span>
          </Button>
        </Link>
      </div>

      {/* Search */}
      <div className="relative mb-3">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <Input
          placeholder="Buscar por cliente..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="pl-9 bg-white border-gray-200 rounded-xl h-11"
        />
      </div>

      {/* Status filter — horizontal scroll on mobile */}
      <div className="flex gap-2 mb-5 overflow-x-auto pb-1 -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap scrollbar-none">
        {STATUS_LIST.map((s) => (
          <button
            key={s}
            onClick={() => setFiltroStatus(s)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-all h-8 ${
              filtroStatus === s
                ? "bg-[#2D6A4F] text-white"
                : "bg-white text-gray-600 border border-gray-200"
            }`}
          >
            {s === "todos" ? "Todos" : STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      {/* List */}
      {filtrados.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg mb-2">Nenhum pedido encontrado</p>
          <Link href="/pedidos/novo">
            <Button
              variant="outline"
              className="mt-2 border-[#2D6A4F] text-[#2D6A4F] hover:bg-green-50 h-11"
            >
              Criar primeiro pedido
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtrados.map((pedido) => (
            <div
              key={pedido.id}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm active:shadow-none transition-shadow"
            >
              <div className="p-4 md:p-5">
                {/* Top row: numero + nome + seta */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center flex-shrink-0">
                      <span className="text-[#2D6A4F] font-bold text-xs">
                        {formatPedidoNumero(pedido.numero)}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-800 truncate">
                        {pedido.nomeCliente}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {formatDate(pedido.createdAt)} ·{" "}
                        {pedido.tipoEntrega === "entrega"
                          ? "Entrega"
                          : "Retirada"}
                      </p>
                    </div>
                  </div>
                  <Link href={`/pedidos/${pedido.id}`} className="flex-shrink-0 mt-1">
                    <div className="p-2 rounded-lg hover:bg-green-50 text-gray-400 hover:text-[#2D6A4F] transition-colors">
                      <ChevronRight size={18} />
                    </div>
                  </Link>
                </div>

                {/* Bottom row: total + status */}
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#2D6A4F] text-lg">
                    {formatCurrency(pedido.total)}
                  </span>
                  <Select
                    value={pedido.status}
                    onValueChange={(v) => alterarStatus(pedido.id, v)}
                  >
                    <SelectTrigger
                      className={cn(
                        "h-9 text-xs rounded-full border px-3 w-36",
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
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
