import { test } from "node:test";
import assert from "node:assert/strict";
// @ts-ignore extensao .ts so para o runner do Node
import { CRIADOR, linkWhatsApp, rotaPermiteModal } from "./config.ts";

test("textos exatos do modal", () => {
  assert.equal(CRIADOR.titulo, "Criador do Gestão IA");
  assert.equal(CRIADOR.nome, "Fred Tomás");
  assert.equal(CRIADOR.whatsappExibido, "+244 957 319 936");
  assert.equal(
    CRIADOR.mensagem,
    "Parabéns por gerir a sua loja com organização. Tem uma ideia para melhorar o Gestão IA? Escreva diretamente ao criador pelo WhatsApp.",
  );
  assert.equal(CRIADOR.botaoPrincipal, "Falar no WhatsApp");
  assert.equal(CRIADOR.botaoSecundario, "Fechar");
});

test("link do WhatsApp tem o numero e a mensagem codificada", () => {
  const url = new URL(linkWhatsApp());
  assert.equal(url.origin, "https://wa.me");
  assert.equal(url.pathname, "/244957319936");
  assert.equal(url.searchParams.get("text"), "Olá Fred, sou utilizador do Gestão IA e tenho uma sugestão:");
  assert.ok(linkWhatsApp().includes("?text=Ol%C3%A1%20Fred"));
});

test("o numero do link corresponde ao numero mostrado", () => {
  assert.equal("+" + CRIADOR.whatsappNumero.replace(/^(\d{3})(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3 $4"), CRIADOR.whatsappExibido);
});

test("modal nao aparece em login, registo, recuperacao e acesso suspenso", () => {
  for (const r of ["/login", "/registo", "/acesso-suspenso", "/trocar-palavra-passe"]) assert.equal(rotaPermiteModal(r), false, r);
});

test("modal pode aparecer nos ecras da app", () => {
  for (const r of ["/", "/vendas", "/mercadorias", "/caixa", "/definicoes/utilizadores"]) assert.equal(rotaPermiteModal(r), true, r);
});

test("so tres cores, as do pedido", () => {
  assert.deepEqual(Object.values(CRIADOR.cores), ["#F5F0E8", "#1E1E1E", "#0E9A6B", "#E8E2D6"]);
});
