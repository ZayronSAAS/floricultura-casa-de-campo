import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import path from "path";

const dbPath = path.join(process.cwd(), "dev.db");
const adapter = new PrismaBetterSqlite3({ url: dbPath });
const prisma = new PrismaClient({ adapter } as any);

async function main() {
  // Apaga e recria os produtos de exemplo
  await prisma.produto.deleteMany({});

  await prisma.produto.createMany({
    data: [
      { nome: "Buquê de Rosas Vermelhas", categoria: "Buquês", preco: 85.0, descricao: "12 rosas vermelhas frescas" },
      { nome: "Buquê de Girassóis", categoria: "Buquês", preco: 65.0, descricao: "10 girassóis frescos" },
      { nome: "Arranjo Primavera", categoria: "Arranjos", preco: 120.0, descricao: "Arranjo colorido com flores da estação" },
      { nome: "Arranjo Tropical", categoria: "Arranjos", preco: 150.0, descricao: "Flores tropicais exóticas" },
      { nome: "Vaso Cerâmica Médio", categoria: "Vasos", preco: 30.0, descricao: "Vaso de cerâmica artesanal" },
      { nome: "Orquídea Phalaenopsis", categoria: "Flores Naturais", preco: 95.0, descricao: "Orquídea branca em vaso" },
      { nome: "Cesta Café da Manhã Floral", categoria: "Cestas", preco: 180.0, descricao: "Cesta com flores e guloseimas" },
      { nome: "Rosa Avulsa", categoria: "Flores Naturais", preco: 8.0, descricao: "Unidade de rosa fresca" },
      { nome: "Flor Artificial Peônia", categoria: "Flores Artificiais", preco: 25.0, descricao: "Peônia artificial de alta qualidade" },
      { nome: "Fita Decorativa", categoria: "Acessórios", preco: 5.0, descricao: "Fita de cetim para embrulho" },
      { nome: "Arranjo Rústico Lavanda", categoria: "Arranjos", preco: 90.0, descricao: "Lavanda seca com flores do campo" },
      { nome: "Buquê Lilás", categoria: "Buquês", preco: 75.0, descricao: "Rosas e tulipas em tons lilás" },
    ],
  });

  console.log("Seed concluído com 12 produtos.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
