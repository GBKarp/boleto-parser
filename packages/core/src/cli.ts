#!/usr/bin/env node
import { BoletoInvalido, lerBoleto } from "./index.ts";

const entrada = process.argv.slice(2).join(" ");
if (!entrada) {
  console.error('Uso: node packages/core/src/cli.ts "<linha digitável ou código de barras>"');
  process.exit(2);
}

try {
  console.log(JSON.stringify(lerBoleto(entrada), null, 2));
} catch (erro) {
  if (!(erro instanceof BoletoInvalido)) throw erro;
  console.error(`Boleto inválido: ${erro.message}`);
  process.exit(1);
}
