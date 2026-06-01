"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getProdutos(includeInativo = false) {
  return prisma.produto.findMany({
    where: includeInativo ? undefined : { ativo: true },
    orderBy: [{ categoria: "asc" }, { nome: "asc" }],
  });
}

export async function getProdutoById(id: string) {
  return prisma.produto.findUnique({ where: { id } });
}

export async function criarProduto(data: {
  nome: string;
  categoria: string;
  preco: number;
  descricao?: string;
  imagem?: string;
}) {
  const produto = await prisma.produto.create({ data });
  revalidatePath("/produtos");
  return produto;
}

export async function atualizarProduto(
  id: string,
  data: {
    nome?: string;
    categoria?: string;
    preco?: number;
    descricao?: string;
    imagem?: string | null;
    ativo?: boolean;
  }
) {
  const produto = await prisma.produto.update({ where: { id }, data });
  revalidatePath("/produtos");
  return produto;
}

export async function toggleProdutoAtivo(id: string) {
  const produto = await prisma.produto.findUnique({ where: { id } });
  if (!produto) throw new Error("Produto não encontrado");
  const updated = await prisma.produto.update({
    where: { id },
    data: { ativo: !produto.ativo },
  });
  revalidatePath("/produtos");
  return updated;
}
