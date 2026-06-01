"use client";

import { formatCurrency, formatDate, formatPedidoNumero } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Printer, X } from "lucide-react";

const NOME =
  process.env.NEXT_PUBLIC_NOME_FLORICULTURA ?? "Floricultura";

type Item = {
  quantidade: number;
  precoUnit: number;
  observacao?: string | null;
  produto?: { nome: string };
  nome?: string;
};

type Pedido = {
  numero: number;
  nomeCliente: string;
  telefone?: string | null;
  observacao?: string | null;
  tipoEntrega: string;
  enderecoEntrega?: string | null;
  dataEntrega?: Date | string | null;
  createdAt?: Date | string;
  total: number;
  itens: Item[];
};

export default function TicketImpressao({
  pedido,
  onFechar,
}: {
  pedido: Pedido;
  onFechar: () => void;
}) {
  function imprimir() {
    window.print();
  }

  const getNomeItem = (item: Item) =>
    item.produto?.nome ?? item.nome ?? "Produto";

  return (
    <>
      {/* Overlay com botões — oculto na impressão */}
      <div className="no-print min-h-screen bg-gray-50 flex flex-col">
        {/* Mobile header */}
        <div className="bg-[#2D6A4F] text-white px-4 py-4 flex items-center gap-3">
          <button
            onClick={onFechar}
            className="p-2 rounded-xl bg-white/10 active:bg-white/20"
          >
            <X size={18} />
          </button>
          <span className="font-medium">
            Ticket — {formatPedidoNumero(pedido.numero)}
          </span>
        </div>

        {/* Ticket preview */}
        <div className="flex-1 overflow-auto p-4 flex justify-center">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 w-full max-w-xs font-mono text-xs text-black leading-relaxed">
            <p className="text-center font-bold text-sm">============================</p>
            <p className="text-center font-bold">{NOME}</p>
            <p className="text-center font-bold text-sm">============================</p>

            <div className="mt-2">
              <p><strong>Pedido:</strong> {formatPedidoNumero(pedido.numero)}</p>
              <p><strong>Data:</strong> {formatDate(pedido.createdAt ?? new Date())}</p>
            </div>

            <p className="border-t border-dashed border-gray-300 my-2" />

            <div>
              <p><strong>CLIENTE:</strong> {pedido.nomeCliente}</p>
              {pedido.telefone && <p><strong>TEL:</strong> {pedido.telefone}</p>}
              <p>
                <strong>ENTREGA:</strong>{" "}
                {pedido.tipoEntrega === "entrega" ? "Entrega" : "Retirada na loja"}
              </p>
              {pedido.enderecoEntrega && (
                <p className="pl-2">{pedido.enderecoEntrega}</p>
              )}
              {pedido.dataEntrega && (
                <p><strong>DATA/HORA:</strong> {formatDate(pedido.dataEntrega)}</p>
              )}
            </div>

            <p className="border-t border-dashed border-gray-300 my-2" />

            <p className="font-bold mb-1">ITENS:</p>
            {pedido.itens.map((item, idx) => (
              <div key={idx} className="mb-2">
                <div className="flex justify-between">
                  <span>{item.quantidade}x {getNomeItem(item)}</span>
                  <span>{formatCurrency(item.quantidade * item.precoUnit)}</span>
                </div>
                {item.observacao && (
                  <p className="pl-2 italic text-gray-500">Obs: {item.observacao}</p>
                )}
              </div>
            ))}

            <p className="border-t border-dashed border-gray-300 my-2" />

            <div className="flex justify-between font-bold">
              <span>SUBTOTAL:</span>
              <span>{formatCurrency(pedido.total)}</span>
            </div>

            {pedido.observacao && (
              <>
                <p className="border-t border-dashed border-gray-300 my-2" />
                <p><strong>OBS:</strong> {pedido.observacao}</p>
              </>
            )}

            <p className="border-t-2 border-black mt-3 mb-1" />
            <p className="text-center text-xs">Obrigado pela preferência!</p>
            <p className="text-center font-bold">============================</p>
          </div>
        </div>

        {/* Bottom action buttons */}
        <div className="p-4 bg-white border-t border-gray-100 flex gap-3 no-print">
          <Button
            variant="outline"
            onClick={onFechar}
            className="flex-1 h-12 gap-2 text-gray-600"
          >
            <X size={16} /> Fechar
          </Button>
          <Button
            onClick={imprimir}
            className="flex-1 h-12 bg-[#2D6A4F] hover:bg-[#245a42] text-white gap-2"
          >
            <Printer size={16} /> Imprimir
          </Button>
        </div>
      </div>

      {/* Conteúdo real para impressão */}
      <div id="ticket-print">
        <style>{`
          @media print {
            @page { margin: 0; size: 80mm auto; }
            body { margin: 0 !important; background: white !important; }
            body > * { display: none !important; }
            #ticket-print { display: block !important; }
            .no-print { display: none !important; }
          }
          #ticket-print {
            display: none;
            font-family: 'Courier New', Courier, monospace;
            font-size: 11px;
            width: 80mm;
            max-width: 80mm;
            margin: 0 auto;
            padding: 4mm;
            color: #000;
            background: #fff;
          }
          .t-center { text-align: center; }
          .t-bold { font-weight: bold; }
          .t-line { border-top: 1px dashed #000; margin: 4px 0; }
          .t-row { display: flex; justify-content: space-between; }
          .t-indent { margin-left: 10px; }
          .t-obs { margin-left: 10px; font-style: italic; }
          .t-equals { border-top: 2px solid #000; margin: 4px 0; }
        `}</style>

        <div className="t-center t-bold" style={{ fontSize: 13 }}>============================</div>
        <div className="t-center t-bold" style={{ fontSize: 12 }}>{NOME}</div>
        <div className="t-center t-bold" style={{ fontSize: 13 }}>============================</div>
        <div style={{ marginTop: 6 }}>
          <div><span className="t-bold">Pedido: </span>{formatPedidoNumero(pedido.numero)}</div>
          <div><span className="t-bold">Data: </span>{formatDate(pedido.createdAt ?? new Date())}</div>
        </div>
        <div className="t-line" />
        <div>
          <div><span className="t-bold">CLIENTE: </span>{pedido.nomeCliente}</div>
          {pedido.telefone && <div><span className="t-bold">TEL: </span>{pedido.telefone}</div>}
          <div><span className="t-bold">ENTREGA: </span>{pedido.tipoEntrega === "entrega" ? "Entrega" : "Retirada na loja"}</div>
          {pedido.enderecoEntrega && <div className="t-indent">{pedido.enderecoEntrega}</div>}
          {pedido.dataEntrega && <div><span className="t-bold">DATA/HORA: </span>{formatDate(pedido.dataEntrega)}</div>}
        </div>
        <div className="t-line" />
        <div className="t-bold" style={{ marginBottom: 4 }}>ITENS:</div>
        {pedido.itens.map((item, idx) => (
          <div key={idx} style={{ marginBottom: 6 }}>
            <div className="t-row">
              <span>{item.quantidade}x {getNomeItem(item)}</span>
              <span>{formatCurrency(item.quantidade * item.precoUnit)}</span>
            </div>
            {item.observacao && <div className="t-obs">Obs: {item.observacao}</div>}
          </div>
        ))}
        <div className="t-line" />
        <div className="t-row t-bold" style={{ fontSize: 12 }}>
          <span>SUBTOTAL:</span>
          <span>{formatCurrency(pedido.total)}</span>
        </div>
        {pedido.observacao && (
          <>
            <div className="t-line" />
            <div><span className="t-bold">OBS: </span>{pedido.observacao}</div>
          </>
        )}
        <div className="t-equals" style={{ marginTop: 8 }} />
        <div className="t-center" style={{ marginTop: 4, fontSize: 10 }}>Obrigado pela preferência!</div>
        <div className="t-center t-bold">============================</div>
      </div>
    </>
  );
}
