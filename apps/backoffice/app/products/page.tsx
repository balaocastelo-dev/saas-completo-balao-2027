"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard-shell";
import { apiFetch } from "@/lib/api";
import { formatBRL } from "@/lib/format";

type Category = { id: string; name: string };
type Brand = { id: string; name: string };
type Product = {
  id: string;
  name: string;
  kind: string;
  isSerialized: boolean;
  category: Category | null;
  brand: Brand | null;
  variants: Array<{
    id: string;
    sku: string;
    prices: Array<{ amountCents: number }>;
  }>;
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    sku: "",
    priceCents: "",
    categoryId: "",
    isSerialized: false,
  });

  async function load() {
    const [productList, categoryList] = await Promise.all([
      apiFetch<Product[]>("/catalog/products"),
      apiFetch<Category[]>("/catalog/categories"),
    ]);
    setProducts(productList);
    setCategories(categoryList);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await apiFetch("/catalog/products", {
        method: "POST",
        body: JSON.stringify({
          name: form.name,
          sku: form.sku,
          priceCents: Number(form.priceCents),
          categoryId: form.categoryId || undefined,
          isSerialized: form.isSerialized,
        }),
      });
      setForm({ name: "", sku: "", priceCents: "", categoryId: "", isSerialized: false });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardShell>
      <h1 className="mb-1 text-xl font-semibold text-white">Produtos</h1>
      <p className="mb-6 text-sm text-slate-400">
        Catálogo (Marco 2). Cada produto nasce com uma variante vendável (SKU).
      </p>

      <form
        onSubmit={handleCreate}
        className="mb-8 grid gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)] p-4 sm:grid-cols-5"
      >
        <input
          required
          placeholder="Nome do produto"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white sm:col-span-2"
        />
        <input
          required
          placeholder="SKU"
          value={form.sku}
          onChange={(e) => setForm({ ...form, sku: e.target.value })}
          className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
        />
        <select
          value={form.categoryId}
          onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
          className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
        >
          <option value="">Sem categoria</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          required
          type="number"
          min={0}
          placeholder="Preço (centavos)"
          value={form.priceCents}
          onChange={(e) => setForm({ ...form, priceCents: e.target.value })}
          className="rounded-md border border-[var(--color-border)] bg-black/30 px-3 py-2 text-sm text-white"
        />
        <label className="flex items-center gap-2 text-xs text-slate-300 sm:col-span-2">
          <input
            type="checkbox"
            checked={form.isSerialized}
            onChange={(e) => setForm({ ...form, isSerialized: e.target.checked })}
          />
          Produto serializado (controla por número de série)
        </label>
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60 sm:col-span-2"
        >
          {saving ? "Salvando..." : "Cadastrar produto"}
        </button>
        {error && <p className="text-xs text-red-400 sm:col-span-5">{error}</p>}
      </form>

      <div className="overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-panel)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--color-border)] text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-2">Produto</th>
              <th className="px-4 py-2">SKU</th>
              <th className="px-4 py-2">Categoria</th>
              <th className="px-4 py-2">Preço</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {products?.map((product) => {
              const variant = product.variants[0];
              const price = variant?.prices[0]?.amountCents;
              return (
                <tr key={product.id}>
                  <td className="px-4 py-2 text-slate-200">{product.name}</td>
                  <td className="px-4 py-2 text-slate-400">{variant?.sku}</td>
                  <td className="px-4 py-2 text-slate-400">
                    {product.category?.name ?? "—"}
                  </td>
                  <td className="px-4 py-2 text-slate-200">
                    {price !== undefined ? formatBRL(price) : "—"}
                  </td>
                  <td className="px-4 py-2 text-right">
                    <Link
                      href={`/products/${product.id}`}
                      className="text-xs text-brand hover:underline"
                    >
                      Ver / receber estoque
                    </Link>
                  </td>
                </tr>
              );
            })}
            {products?.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                  Nenhum produto cadastrado ainda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}
