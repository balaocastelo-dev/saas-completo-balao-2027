"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { formatBRL } from "@/lib/demo-products";

const WHATSAPP_NUMBER = "5519987510267";

export default function CheckoutPage() {
  const { items, totalCents, clear } = useCart();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [fulfillment, setFulfillment] = useState<"pickup" | "delivery">("pickup");
  const [sent, setSent] = useState(false);

  if (items.length === 0 && !sent) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="mb-2 text-xl font-semibold text-white">Carrinho vazio</h1>
        <Link href="/" className="text-brand hover:underline">
          Voltar à loja
        </Link>
      </div>
    );
  }

  function buildWhatsAppMessage() {
    const lines = items.map(
      (i) => `• ${i.quantity}x ${i.product.name} — ${formatBRL(i.product.price * i.quantity)}`
    );
    const fulfillmentLabel = fulfillment === "pickup" ? "Retirada na loja" : "Entrega";
    return [
      `Olá! Quero fechar este pedido (site Balão da Informática):`,
      ...lines,
      `Total: ${formatBRL(totalCents)}`,
      `Nome: ${name || "-"}`,
      `Modalidade: ${fulfillmentLabel}`,
    ].join("\n");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const message = encodeURIComponent(buildWhatsAppMessage());
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, "_blank");
    setSent(true);
    clear();
  }

  if (sent) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="mb-2 text-xl font-semibold text-white">Pedido enviado pelo WhatsApp</h1>
        <p className="mb-6 text-sm text-muted">
          Um vendedor vai confirmar estoque, pagamento (Pix/cartão/dinheiro) e retirada/entrega
          diretamente pelo WhatsApp. Nenhum pagamento foi processado neste site (checkout em modo
          manual/sandbox).
        </p>
        <Link href="/" className="text-brand hover:underline">
          Voltar à loja
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-1 text-xl font-semibold text-white">Checkout</h1>
      <p className="mb-6 text-sm text-muted">
        Ambiente de demonstração: o pedido é confirmado manualmente com um vendedor pelo
        WhatsApp (Pix/pagamento online integrado entra em uma próxima etapa).
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-xs text-muted">Seu nome</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-panel-border bg-black/30 px-3 py-2 text-sm text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted">WhatsApp para contato</label>
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="(19) 90000-0000"
            className="w-full rounded-md border border-panel-border bg-black/30 px-3 py-2 text-sm text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted">Como prefere receber?</label>
          <div className="flex gap-4 text-sm text-slate-200">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                checked={fulfillment === "pickup"}
                onChange={() => setFulfillment("pickup")}
              />
              Retirar na loja (Cambuí)
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                checked={fulfillment === "delivery"}
                onChange={() => setFulfillment("delivery")}
              />
              Entrega
            </label>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-panel-border bg-panel p-4">
          <span className="text-sm text-muted">Total do pedido</span>
          <span className="text-lg font-bold text-white">{formatBRL(totalCents)}</span>
        </div>

        <button
          type="submit"
          className="w-full rounded-md bg-brand py-3 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          Finalizar pelo WhatsApp
        </button>
      </form>
    </div>
  );
}
