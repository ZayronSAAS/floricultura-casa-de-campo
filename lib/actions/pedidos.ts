"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

async function getNextNumeroPedido() {
  const last = await prisma.pedido.findFirst({ orderBy: { numero: "desc" } });
  return (last?.numero ?? 0) + 1;
}

export async function getPedidos(filtros?: {
  status?: string;
  busca?: string;
}) {
  return prisma.pedido.findMany({
    where: {
      ...(filtros?.status && filtros.status !== "todos"
        ? { status: filtros.status }
        : {}),
      ...(filtros?.busca
        ? {
            nomeCliente: {
              contains: filtros.busca,
            },
          }
        : {}),
    },
    include: { itens: { include: { produto: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function getPedidoById(id: string) {
  return prisma.pedido.findUnique({
    where: { id },
    include: { itens: { include: { produto: true } } },
  });
}

export async function criarPedido(data: {
  nomeCliente: string;
  telefone?: string;
  observacao?: string;
  tipoEntrega: string;
  enderecoEntrega?: string;
  dataEntrega?: string;
  itens: Array<{
    produtoId: string;
    quantidade: number;
    precoUnit: number;
    observacao?: string;
  }>;
}) {
  const numero = await getNextNumeroPedido();
  const total = data.itens.reduce(
    (acc, item) => acc + item.quantidade * item.precoUnit,
    0
  );

  const pedido = await prisma.pedido.create({
    data: {
      numero,
      nomeCliente: data.nomeCliente,
      telefone: data.telefone,
      observacao: data.observacao,
      tipoEntrega: data.tipoEntrega,
      enderecoEntrega: data.enderecoEntrega,
      dataEntrega: data.dataEntrega ? new Date(data.dataEntrega) : null,
      total,
      itens: {
        create: data.itens.map((item) => ({
          produtoId: item.produtoId,
          quantidade: item.quantidade,
          precoUnit: item.precoUnit,
          observacao: item.observacao,
        })),
      },
    },
    include: { itens: { include: { produto: true } } },
  });

  revalidatePath("/pedidos");
  return pedido;
}

export async function atualizarPedido(
  id: string,
  data: {
    nomeCliente?: string;
    telefone?: string;
    observacao?: string;
    tipoEntrega?: string;
    enderecoEntrega?: string;
    dataEntrega?: string;
    status?: string;
    itens?: Array<{
      produtoId: string;
      quantidade: number;
      precoUnit: number;
      observacao?: string;
    }>;
  }
) {
  const updateData: any = {
    ...(data.nomeCliente && { nomeCliente: data.nomeCliente }),
    ...(data.telefone !== undefined && { telefone: data.telefone }),
    ...(data.observacao !== undefined && { observacao: data.observacao }),
    ...(data.tipoEntrega && { tipoEntrega: data.tipoEntrega }),
    ...(data.enderecoEntrega !== undefined && {
      enderecoEntrega: data.enderecoEntrega,
    }),
    ...(data.dataEntrega !== undefined && {
      dataEntrega: data.dataEntrega ? new Date(data.dataEntrega) : null,
    }),
    ...(data.status && { status: data.status }),
  };

  if (data.itens) {
    const total = data.itens.reduce(
      (acc, item) => acc + item.quantidade * item.precoUnit,
      0
    );
    updateData.total = total;
    updateData.itens = {
      deleteMany: {},
      create: data.itens.map((item) => ({
        produtoId: item.produtoId,
        quantidade: item.quantidade,
        precoUnit: item.precoUnit,
        observacao: item.observacao,
      })),
    };
  }

  const pedido = await prisma.pedido.update({
    where: { id },
    data: updateData,
    include: { itens: { include: { produto: true } } },
  });

  revalidatePath("/pedidos");
  revalidatePath(`/pedidos/${id}`);
  return pedido;
}

export async function atualizarStatusPedido(id: string, status: string) {
  await prisma.pedido.update({ where: { id }, data: { status } });
  revalidatePath("/pedidos");
  revalidatePath(`/pedidos/${id}`);
}

export async function getDashboard() {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const amanha = new Date(hoje);
  amanha.setDate(amanha.getDate() + 1);

  const [pedidosHoje, pedidosPendentes, faturamentoHoje, porStatus] =
    await Promise.all([
      prisma.pedido.count({ where: { createdAt: { gte: hoje, lt: amanha } } }),
      prisma.pedido.count({
        where: { status: { in: ["pendente", "em_preparo"] } },
      }),
      prisma.pedido.aggregate({
        where: {
          createdAt: { gte: hoje, lt: amanha },
          status: { not: "cancelado" },
        },
        _sum: { total: true },
      }),
      prisma.pedido.groupBy({
        by: ["status"],
        _count: { status: true },
      }),
    ]);

  return {
    pedidosHoje,
    pedidosPendentes,
    faturamentoHoje: faturamentoHoje._sum.total ?? 0,
    porStatus: porStatus.map((s) => ({
      status: s.status,
      count: s._count.status,
    })),
  };
}
