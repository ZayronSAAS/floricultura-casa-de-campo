"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { formatCurrency, CATEGORIAS } from "@/lib/utils";
import {
  criarProduto,
  atualizarProduto,
  toggleProdutoAtivo,
} from "@/lib/actions/produtos";
import { uploadImagemProduto } from "@/lib/actions/upload";
import { toast } from "sonner";
import { Plus, Pencil, Power, Camera, X, ImageOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Produto = {
  id: string;
  nome: string;
  categoria: string;
  preco: number;
  descricao: string | null;
  imagem: string | null;
  ativo: boolean;
};

type Form = {
  nome: string;
  categoria: string;
  preco: string;
  descricao: string;
  imagem: string | null;
};

const emptyForm: Form = {
  nome: "",
  categoria: "",
  preco: "",
  descricao: "",
  imagem: null,
};

export default function ProdutosClient({
  produtos: inicial,
}: {
  produtos: Produto[];
}) {
  const [produtos, setProdutos] = useState<Produto[]>(inicial);
  const [open, setOpen] = useState(false);
  const [editando, setEditando] = useState<Produto | null>(null);
  const [form, setForm] = useState<Form>(emptyForm);
  const [loading, setLoading] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [filtro, setFiltro] = useState("todos");
  const fileRef = useRef<HTMLInputElement>(null);

  function abrirCriacao() {
    setEditando(null);
    setForm(emptyForm);
    setOpen(true);
  }

  function abrirEdicao(p: Produto) {
    setEditando(p);
    setForm({
      nome: p.nome,
      categoria: p.categoria,
      preco: String(p.preco),
      descricao: p.descricao ?? "",
      imagem: p.imagem,
    });
    setOpen(true);
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const result = await uploadImagemProduto(fd);
      if ("error" in result) {
        toast.error(result.error);
      } else {
        setForm((prev) => ({ ...prev, imagem: result.url }));
        toast.success("Imagem carregada!");
      }
    } catch {
      toast.error("Erro ao enviar imagem.");
    } finally {
      setUploadingImg(false);
      // reset input so same file can be re-selected
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function salvar() {
    if (!form.nome || !form.categoria || !form.preco) {
      toast.error("Preencha nome, categoria e preço.");
      return;
    }
    setLoading(true);
    try {
      if (editando) {
        const updated = await atualizarProduto(editando.id, {
          nome: form.nome,
          categoria: form.categoria,
          preco: parseFloat(form.preco),
          descricao: form.descricao || undefined,
          imagem: form.imagem,
        });
        setProdutos((prev) =>
          prev.map((p) => (p.id === editando.id ? { ...p, ...updated } : p))
        );
        toast.success("Produto atualizado!");
      } else {
        const novo = await criarProduto({
          nome: form.nome,
          categoria: form.categoria,
          preco: parseFloat(form.preco),
          descricao: form.descricao || undefined,
          imagem: form.imagem ?? undefined,
        });
        setProdutos((prev) => [...prev, novo as Produto]);
        toast.success("Produto criado!");
      }
      setOpen(false);
    } catch {
      toast.error("Erro ao salvar produto.");
    } finally {
      setLoading(false);
    }
  }

  async function toggleAtivo(id: string) {
    try {
      const updated = await toggleProdutoAtivo(id);
      setProdutos((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ativo: updated.ativo } : p))
      );
      toast.success(updated.ativo ? "Produto ativado." : "Produto desativado.");
    } catch {
      toast.error("Erro ao alterar status.");
    }
  }

  const filtrados =
    filtro === "todos"
      ? produtos
      : filtro === "ativos"
      ? produtos.filter((p) => p.ativo)
      : produtos.filter((p) => !p.ativo);

  const porCategoria = CATEGORIAS.map((cat) => ({
    cat,
    items: filtrados.filter((p) => p.categoria === cat),
  })).filter((g) => g.items.length > 0);

  const semCategoria = filtrados.filter(
    (p) => !CATEGORIAS.includes(p.categoria)
  );

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-5 md:mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-[family-name:var(--font-playfair)] font-semibold text-[#2D6A4F]">
            Produtos
          </h1>
          <p className="text-gray-500 mt-0.5 text-sm">
            {produtos.length} cadastrados
          </p>
        </div>
        <Button
          onClick={abrirCriacao}
          className="bg-[#2D6A4F] hover:bg-[#245a42] text-white gap-2 rounded-xl h-11 px-4"
        >
          <Plus size={18} />
          <span className="hidden sm:inline">Novo</span>
        </Button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-5">
        {["todos", "ativos", "inativos"].map((f) => (
          <button
            key={f}
            onClick={() => setFiltro(f)}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-full text-sm font-medium capitalize transition-all h-10 ${
              filtro === f
                ? "bg-[#2D6A4F] text-white"
                : "bg-white text-gray-600 border border-gray-200"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Product groups */}
      {porCategoria.map(({ cat, items }) => (
        <div key={cat} className="mb-5">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-[#2D6A4F] mb-2 px-1">
            {cat}
          </h2>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-50">
            {items.map((p) => (
              <div key={p.id} className="flex items-center gap-3 px-4 py-3">
                {/* Thumbnail */}
                <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100 flex items-center justify-center">
                  {p.imagem ? (
                    <Image
                      src={p.imagem}
                      alt={p.nome}
                      width={48}
                      height={48}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageOff size={18} className="text-gray-300" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-800 text-sm truncate">
                      {p.nome}
                    </span>
                    {!p.ativo && (
                      <Badge
                        variant="outline"
                        className="text-xs text-gray-400 border-gray-200 flex-shrink-0"
                      >
                        Inativo
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[#2D6A4F] font-semibold text-sm">
                      {formatCurrency(p.preco)}
                    </span>
                    {p.descricao && (
                      <span className="text-xs text-gray-400 truncate hidden sm:block">
                        · {p.descricao}
                      </span>
                    )}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() => abrirEdicao(p)}
                    className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-green-50 active:bg-green-100 text-gray-400 hover:text-[#2D6A4F] transition-colors"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => toggleAtivo(p.id)}
                    className={`w-10 h-10 flex items-center justify-center rounded-xl transition-colors ${
                      p.ativo
                        ? "hover:bg-red-50 active:bg-red-100 text-gray-400 hover:text-red-500"
                        : "hover:bg-green-50 active:bg-green-100 text-gray-400 hover:text-[#2D6A4F]"
                    }`}
                    title={p.ativo ? "Desativar" : "Ativar"}
                  >
                    <Power size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {semCategoria.length > 0 && (
        <div className="mb-5">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2 px-1">
            Outros
          </h2>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-50">
            {semCategoria.map((p) => (
              <div key={p.id} className="flex items-center gap-3 px-4 py-3">
                <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100 flex items-center justify-center">
                  {p.imagem ? (
                    <Image
                      src={p.imagem}
                      alt={p.nome}
                      width={48}
                      height={48}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageOff size={18} className="text-gray-300" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <span className="font-medium text-gray-800 text-sm">{p.nome}</span>
                  <p className="text-[#2D6A4F] font-semibold text-sm">{formatCurrency(p.preco)}</p>
                </div>
                <button
                  onClick={() => abrirEdicao(p)}
                  className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-green-50 text-gray-400 hover:text-[#2D6A4F]"
                >
                  <Pencil size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {filtrados.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <p>Nenhum produto encontrado.</p>
        </div>
      )}

      {/* Create/Edit dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md mx-4 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-[family-name:var(--font-playfair)] text-[#2D6A4F]">
              {editando ? "Editar Produto" : "Novo Produto"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Image upload */}
            <div>
              <Label className="text-sm mb-2 block">Foto do Produto</Label>
              <div className="flex items-center gap-3">
                {/* Preview */}
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-100 flex items-center justify-center flex-shrink-0 border-2 border-dashed border-gray-200">
                  {form.imagem ? (
                    <Image
                      src={form.imagem}
                      alt="preview"
                      width={80}
                      height={80}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageOff size={24} className="text-gray-300" />
                  )}
                </div>

                <div className="flex flex-col gap-2 flex-1">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={uploadingImg}
                    onClick={() => fileRef.current?.click()}
                    className="gap-2 h-10 border-[#2D6A4F] text-[#2D6A4F] hover:bg-green-50"
                  >
                    <Camera size={15} />
                    {uploadingImg ? "Enviando..." : "Escolher foto"}
                  </Button>
                  {form.imagem && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setForm((prev) => ({ ...prev, imagem: null }))}
                      className="gap-2 h-8 text-red-400 hover:text-red-600 hover:bg-red-50 text-xs"
                    >
                      <X size={13} /> Remover foto
                    </Button>
                  )}
                  <p className="text-xs text-gray-400">JPG, PNG ou WebP · máx. 5 MB</p>
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="p-nome">Nome *</Label>
              <Input
                id="p-nome"
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
                placeholder="Ex: Buquê de Rosas"
                className="mt-1 h-11"
              />
            </div>
            <div>
              <Label htmlFor="p-categoria">Categoria *</Label>
              <Select
                value={form.categoria}
                onValueChange={(v) => setForm({ ...form, categoria: v })}
              >
                <SelectTrigger className="mt-1 h-11">
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIAS.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="p-preco">Preço (R$) *</Label>
              <Input
                id="p-preco"
                type="number"
                step="0.01"
                min="0"
                inputMode="decimal"
                value={form.preco}
                onChange={(e) => setForm({ ...form, preco: e.target.value })}
                placeholder="0,00"
                className="mt-1 h-11"
              />
            </div>
            <div>
              <Label htmlFor="p-descricao">Descrição</Label>
              <Textarea
                id="p-descricao"
                value={form.descricao}
                onChange={(e) => setForm({ ...form, descricao: e.target.value })}
                placeholder="Descrição breve do produto"
                className="mt-1 resize-none"
                rows={2}
              />
            </div>
          </div>

          <DialogFooter className="flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1 h-11"
            >
              Cancelar
            </Button>
            <Button
              onClick={salvar}
              disabled={loading || uploadingImg}
              className="flex-1 h-11 bg-[#2D6A4F] hover:bg-[#245a42] text-white"
            >
              {loading ? "Salvando..." : "Salvar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
