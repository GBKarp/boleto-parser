import { BANCOS } from "./bancos.ts";
import { mod10, mod11Banco, mod11Convenio } from "./digitos.ts";
import { vencimentoDoFator } from "./vencimento.ts";

export type Boleto = {
  tipo: "banco";
  codigoDeBarras: string;
  linhaDigitavel: string;
  banco: { codigo: string; nome: string | null };
  /** Em centavos. `null` quando o boleto não traz valor. */
  valorCentavos: number | null;
  /** AAAA-MM-DD. `null` quando o boleto não traz vencimento. */
  vencimento: string | null;
};

export type Convenio = {
  tipo: "convenio";
  codigoDeBarras: string;
  linhaDigitavel: string;
  segmento: string;
  /** Em centavos. `null` quando o campo é uma quantidade de referência, não reais. */
  valorCentavos: number | null;
};

export type Opcoes = {
  /** Desempata o fator de vencimento, que recomeçou em 22/02/2025. Padrão: hoje. */
  referencia?: Date;
};

export class BoletoInvalido extends Error {
  override name = "BoletoInvalido";
}

const SEGMENTOS: Record<string, string> = {
  "1": "Prefeitura",
  "2": "Saneamento",
  "3": "Energia elétrica e gás",
  "4": "Telecomunicações",
  "5": "Órgão governamental",
  "6": "Carnê e assemelhados",
  "7": "Multa de trânsito",
  "9": "Uso exclusivo do banco",
};

/** Lê uma linha digitável (47 ou 48 dígitos) ou um código de barras (44). */
export function lerBoleto(entrada: string, opcoes: Opcoes = {}): Boleto | Convenio {
  if (/[^\d\s.\-]/.test(entrada)) throw new BoletoInvalido("Só pode ter números, pontos, traços e espaços");
  const n = entrada.replace(/\D/g, "");
  const referencia = opcoes.referencia ?? new Date();
  if (Number.isNaN(referencia.getTime())) throw new TypeError("A data de referência é inválida");

  switch (n.length) {
    case 44:
      return n[0] === "8" ? lerConvenio(n) : lerBanco(n, referencia);
    case 47:
      return lerBanco(linhaParaBarrasBanco(n), referencia);
    case 48:
      return lerConvenio(linhaParaBarrasConvenio(n));
    default:
      throw new BoletoInvalido(`Esperava 44, 47 ou 48 dígitos e recebi ${n.length}`);
  }
}

function linhaParaBarrasBanco(n: string): string {
  const campos = [n.slice(0, 10), n.slice(10, 21), n.slice(21, 32)];
  campos.forEach((campo, i) => {
    if (mod10(campo.slice(0, -1)) !== Number(campo.at(-1))) {
      throw new BoletoInvalido(`Dígito verificador do campo ${i + 1} não confere`);
    }
  });
  const livre = n.slice(4, 9) + n.slice(10, 20) + n.slice(21, 31);
  return n.slice(0, 4) + n.slice(32) + livre;
}

function barrasParaLinhaBanco(b: string): string {
  const livre = b.slice(19);
  const campos = [b.slice(0, 4) + livre.slice(0, 5), livre.slice(5, 15), livre.slice(15)];
  return campos.map((c) => c + mod10(c)).join("") + b.slice(4, 19);
}

function lerBanco(b: string, referencia: Date): Boleto {
  if (b[3] !== "9") throw new BoletoInvalido("Código de moeda precisa ser 9 (real)");
  if (mod11Banco(b.slice(0, 4) + b.slice(5)) !== Number(b[4])) {
    throw new BoletoInvalido("Dígito verificador geral não confere");
  }
  const codigo = b.slice(0, 3);
  return {
    tipo: "banco",
    codigoDeBarras: b,
    linhaDigitavel: barrasParaLinhaBanco(b),
    banco: { codigo, nome: BANCOS[codigo] ?? null },
    valorCentavos: Number(b.slice(9, 19)) || null,
    vencimento: vencimentoDoFator(Number(b.slice(5, 9)), referencia),
  };
}

/** O 3º dígito diz qual módulo usar e se o campo de valor está em reais. */
function moduloDoConvenio(b: string): (numero: string) => number {
  if (b[0] !== "8") throw new BoletoInvalido("Conta de convênio precisa começar com 8");
  if (b[2] === "6" || b[2] === "7") return mod10;
  if (b[2] === "8" || b[2] === "9") return mod11Convenio;
  throw new BoletoInvalido("Identificador de valor desconhecido");
}

function linhaParaBarrasConvenio(n: string): string {
  const modulo = moduloDoConvenio(n);
  const blocos = [0, 12, 24, 36].map((i) => n.slice(i, i + 12));
  blocos.forEach((bloco, i) => {
    if (modulo(bloco.slice(0, 11)) !== Number(bloco[11])) {
      throw new BoletoInvalido(`Dígito verificador do bloco ${i + 1} não confere`);
    }
  });
  return blocos.map((bloco) => bloco.slice(0, 11)).join("");
}

function lerConvenio(b: string): Convenio {
  const modulo = moduloDoConvenio(b);
  if (modulo(b.slice(0, 3) + b.slice(4)) !== Number(b[3])) {
    throw new BoletoInvalido("Dígito verificador geral não confere");
  }
  const emReais = b[2] === "6" || b[2] === "8";
  const blocos = [0, 11, 22, 33].map((i) => b.slice(i, i + 11));
  return {
    tipo: "convenio",
    codigoDeBarras: b,
    linhaDigitavel: blocos.map((bloco) => bloco + modulo(bloco)).join(""),
    segmento: SEGMENTOS[b[1]!] ?? "Desconhecido",
    valorCentavos: emReais ? Number(b.slice(4, 15)) || null : null,
  };
}
