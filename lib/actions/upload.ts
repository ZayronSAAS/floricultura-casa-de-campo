"use server";

import { put } from "@vercel/blob";

export async function uploadImagemProduto(
  formData: FormData
): Promise<{ url: string } | { error: string }> {
  const file = formData.get("file") as File | null;

  if (!file || file.size === 0) {
    return { error: "Nenhum arquivo enviado." };
  }

  const MAX = 5 * 1024 * 1024; // 5 MB
  if (file.size > MAX) {
    return { error: "Imagem muito grande. Máximo 5 MB." };
  }

  const tipo = file.type;
  if (!["image/jpeg", "image/png", "image/webp"].includes(tipo)) {
    return { error: "Formato não suportado. Use JPG, PNG ou WebP." };
  }

  const ext = tipo.split("/")[1].replace("jpeg", "jpg");
  const nome = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  try {
    const blob = await put(`produtos/${nome}`, file, {
      access: "public",
    });
    return { url: blob.url };
  } catch {
    return { error: "Erro ao fazer upload da imagem." };
  }
}
