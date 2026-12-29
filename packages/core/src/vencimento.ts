const DIA = 86_400_000;
const BASE = Date.UTC(1997, 9, 7); // 07/10/1997
const CICLO = 9000; // o fator vai de 1000 a 9999 e recomeça

/**
 * Converte o fator de vencimento em data ISO.
 *
 * O fator tem 4 dígitos e estourou: 9999 caiu em 21/02/2025 e, no dia seguinte,
 * a contagem voltou pra 1000. O mesmo fator, então, vale pra mais de uma data.
 * Aqui fica a que estiver mais perto da data de referência.
 */
export function vencimentoDoFator(fator: number, referencia: Date): string | null {
  if (fator < 1000) return null; // boleto sem vencimento
  const primeira = BASE + fator * DIA;
  const ciclos = Math.max(0, Math.round((referencia.getTime() - primeira) / (CICLO * DIA)));
  return new Date(primeira + ciclos * CICLO * DIA).toISOString().slice(0, 10);
}
