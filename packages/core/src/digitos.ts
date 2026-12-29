/** Módulo 10: pesos 2,1,2,1... da direita pra esquerda, somando os algarismos de cada produto. */
export function mod10(numero: string): number {
  let soma = 0;
  let peso = 2;
  for (let i = numero.length - 1; i >= 0; i--) {
    const produto = Number(numero[i]) * peso;
    soma += produto > 9 ? produto - 9 : produto;
    peso = peso === 2 ? 1 : 2;
  }
  return (10 - (soma % 10)) % 10;
}

/** Resto do módulo 11 com pesos 2 a 9, da direita pra esquerda. */
function resto11(numero: string): number {
  let soma = 0;
  let peso = 2;
  for (let i = numero.length - 1; i >= 0; i--) {
    soma += Number(numero[i]) * peso;
    peso = peso === 9 ? 2 : peso + 1;
  }
  return soma % 11;
}

/** Boleto bancário: resultados 0, 10 e 11 viram 1. */
export function mod11Banco(numero: string): number {
  const dv = 11 - resto11(numero);
  return dv === 0 || dv >= 10 ? 1 : dv;
}

/** Conta de consumo/tributo: restos 0 e 1 viram 0. */
export function mod11Convenio(numero: string): number {
  const resto = resto11(numero);
  return resto <= 1 ? 0 : 11 - resto;
}
