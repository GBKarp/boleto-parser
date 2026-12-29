import type { Boleto, Convenio } from "@boleto-parser/core";

type Parte = "banco" | "moeda" | "verificador" | "vencimento" | "valor" | "livre";

const NOMES: Record<Parte, string> = {
  banco: "Banco",
  moeda: "Moeda (9 é real)",
  verificador: "Dígitos verificadores",
  vencimento: "Vencimento",
  valor: "Valor",
  livre: "Definido por quem emite",
};

/** Pinta cada dígito da linha digitável com o papel que ele tem. */
export function LinhaExplicada({ boleto }: { boleto: Boleto | Convenio }) {
  if (boleto.tipo === "convenio") {
    return <p className="linha">{boleto.linhaDigitavel.match(/.{12}/g)?.join(" ")}</p>;
  }
  const n = boleto.linhaDigitavel;
  const trechos: [Parte, string][] = [
    ["banco", n.slice(0, 3)],
    ["moeda", n.slice(3, 4)],
    ["livre", n.slice(4, 9)],
    ["verificador", n.slice(9, 10)],
    ["livre", n.slice(10, 20)],
    ["verificador", n.slice(20, 21)],
    ["livre", n.slice(21, 31)],
    ["verificador", n.slice(31, 32)],
    ["verificador", n.slice(32, 33)],
    ["vencimento", n.slice(33, 37)],
    ["valor", n.slice(37)],
  ];
  return (
    <>
      <p className="linha">
        {trechos.map(([parte, digitos], i) => (
          <span key={i} className={parte} title={NOMES[parte]}>
            {digitos}
          </span>
        ))}
      </p>
      <ul className="legenda">
        {(Object.keys(NOMES) as Parte[]).map((parte) => (
          <li key={parte}>
            <span className={parte} aria-hidden="true" />
            {NOMES[parte]}
          </li>
        ))}
      </ul>
    </>
  );
}
