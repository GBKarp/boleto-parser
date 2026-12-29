import { BoletoInvalido, lerBoleto, type Boleto, type Convenio } from "@boleto-parser/core";
import { useMemo, useState } from "react";
import { CodigoDeBarras } from "./CodigoDeBarras.tsx";
import { LinhaExplicada } from "./LinhaExplicada.tsx";

const EXEMPLO = "00190.50095 40144.816069 06809.350314 3 37370000000100";
const MENOR_TAMANHO = 44;

type Leitura = { boleto: Boleto | Convenio } | { aviso: string } | { erro: string };

export function App() {
  const [entrada, setEntrada] = useState("");
  const [referencia, setReferencia] = useState("");
  const leitura = useMemo(() => ler(entrada, referencia), [entrada, referencia]);

  return (
    <main>
      <h1>Esse número de boleto está certo?</h1>
      <p className="intro">Cole a linha digitável ou o código de barras. A conferência é feita aqui no navegador.</p>

      <label className="numero">
        Número do boleto
        <textarea
          rows={2}
          inputMode="numeric"
          autoComplete="off"
          spellCheck={false}
          value={entrada}
          onChange={(e) => setEntrada(e.target.value)}
        />
      </label>
      <div className="extras">
        <button onClick={() => setEntrada(EXEMPLO)}>Usar um exemplo</button>
        <label>
          Boleto antigo? Data aproximada
          <input type="date" value={referencia} onChange={(e) => setReferencia(e.target.value)} />
        </label>
      </div>

      <div role="status">
        {leitura && "aviso" in leitura && <p className="aviso">{leitura.aviso}</p>}
        {leitura && "erro" in leitura && <p className="erro">{leitura.erro}. Confira o número e tente de novo.</p>}
        {leitura && "boleto" in leitura && <Resultado boleto={leitura.boleto} />}
      </div>
    </main>
  );
}

function Resultado({ boleto }: { boleto: Boleto | Convenio }) {
  const valor =
    boleto.valorCentavos === null
      ? "Não informado"
      : (boleto.valorCentavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  return (
    <section className="boleto" aria-label="Dados do boleto">
      <dl>
        {boleto.tipo === "banco" ? (
          <>
            <Dado nome="Banco" valor={boleto.banco.nome ?? `Código ${boleto.banco.codigo}`} />
            <Dado nome="Vencimento" valor={boleto.vencimento?.split("-").reverse().join("/") ?? "Não informado"} />
          </>
        ) : (
          <Dado nome="Tipo de conta" valor={boleto.segmento} />
        )}
        <Dado nome="Valor" valor={valor} />
      </dl>
      <LinhaExplicada boleto={boleto} />
      <CodigoDeBarras numero={boleto.codigoDeBarras} />
      <p className="nota">
        O número é bem formado. Isso não prova que o boleto é verdadeiro: confira o nome de quem recebe antes de pagar.
      </p>
    </section>
  );
}

function Dado({ nome, valor }: { nome: string; valor: string }) {
  return (
    <div>
      <dt>{nome}</dt>
      <dd>{valor}</dd>
    </div>
  );
}

function ler(entrada: string, referencia: string): Leitura | null {
  if (!entrada.trim()) return null;
  const digitos = entrada.replace(/\D/g, "").length;
  if (digitos < MENOR_TAMANHO && !/[^\d\s.\-]/.test(entrada)) {
    return { aviso: `${digitos} dígitos até agora. O número completo tem 44, 47 ou 48.` };
  }
  try {
    return { boleto: lerBoleto(entrada, referencia ? { referencia: new Date(referencia) } : {}) };
  } catch (erro) {
    if (erro instanceof BoletoInvalido) return { erro: erro.message };
    throw erro;
  }
}
