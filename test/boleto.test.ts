import assert from "node:assert/strict";
import { test } from "node:test";
import { BoletoInvalido, lerBoleto } from "../src/index.ts";
import { vencimentoDoFator } from "../src/vencimento.ts";

const LINHA = "00190.50095 40144.816069 06809.350314 3 37370000000100";
const BARRAS = "00193373700000001000500940144816060680935031";
const CONVENIO = "836200000005 667800481000 180975657313 001589636081";

test("lê a linha digitável de um boleto bancário", () => {
  const b = lerBoleto(LINHA, { referencia: new Date("2008-01-01") });
  assert.deepEqual(b, {
    tipo: "banco",
    codigoDeBarras: BARRAS,
    linhaDigitavel: LINHA.replace(/\D/g, ""),
    banco: { codigo: "001", nome: "Banco do Brasil" },
    valorCentavos: 100,
    vencimento: "2007-12-31",
  });
});

test("código de barras e linha digitável dão o mesmo resultado", () => {
  assert.deepEqual(lerBoleto(BARRAS), lerBoleto(LINHA));
  const convenio = lerBoleto(CONVENIO);
  assert.deepEqual(lerBoleto(convenio.codigoDeBarras), convenio);
});

test("lê conta de convênio", () => {
  const c = lerBoleto(CONVENIO);
  assert.equal(c.tipo, "convenio");
  assert.equal(c.valorCentavos, 6678);
  assert.equal(c.tipo === "convenio" && c.segmento, "Energia elétrica e gás");
});

test("pega cada dígito trocado no boleto de exemplo", () => {
  const n = LINHA.replace(/\D/g, "");
  for (let i = 0; i < n.length; i++) {
    const trocado = n.slice(0, i) + ((Number(n[i]) + 1) % 10) + n.slice(i + 1);
    assert.throws(() => lerBoleto(trocado), BoletoInvalido, `posição ${i}`);
  }
});

test("rejeita tamanho errado e letras", () => {
  assert.throws(() => lerBoleto("123"), /recebi 3/);
  assert.throws(() => lerBoleto(LINHA + "x"), BoletoInvalido);
});

test("fator de vencimento atravessa a virada de 2025", () => {
  const ref = new Date("2025-02-20");
  assert.equal(vencimentoDoFator(9999, ref), "2025-02-21");
  assert.equal(vencimentoDoFator(1000, ref), "2025-02-22");
  assert.equal(vencimentoDoFator(1000, new Date("2000-07-01")), "2000-07-03");
  assert.equal(vencimentoDoFator(0, ref), null);
});

test("rejeita moeda que não é real e referência inválida", () => {
  assert.throws(() => lerBoleto("0010" + BARRAS.slice(4)), /moeda/);
  assert.throws(() => lerBoleto(LINHA, { referencia: new Date("x") }), /referência/);
});
