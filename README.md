# boleto-parser

Lê a linha digitável ou o código de barras de um boleto, confere os dígitos verificadores e devolve banco, valor e vencimento. TypeScript, sem dependências.

Pra quem recebe boleto colado em e-mail, planilha ou WhatsApp e precisa saber se o número está certo antes de pagar.

**[Testar no navegador](https://gbkarp.github.io/boleto-parser/)**

![Cada parte do número do boleto pintada com o papel que tem](docs/tela.png)

## Rodando

Precisa de Node 22.18 ou mais novo.

```sh
npm install
npm run dev
```

A tela confere tudo no próprio navegador. Também dá pra usar no terminal:

```console
$ node packages/core/src/cli.ts "00190.50095 40144.816069 06809.350314 3 37370000000100"
{
  "tipo": "banco",
  "codigoDeBarras": "00193373700000001000500940144816060680935031",
  "linhaDigitavel": "00190500954014481606906809350314337370000000100",
  "banco": {
    "codigo": "001",
    "nome": "Banco do Brasil"
  },
  "valorCentavos": 100,
  "vencimento": "2032-08-21"
}
```

No código:

```ts
import { lerBoleto } from "@boleto-parser/core";

const boleto = lerBoleto(linha, { referencia: new Date("2008-01-01") });
if (boleto.tipo === "banco") console.log(boleto.vencimento); // "2007-12-31"
```

Número errado lança `BoletoInvalido`, dizendo qual campo não confere.

## O que ele entende

| Entrada | Dígitos |
| --- | --- |
| Boleto bancário, linha digitável | 47 |
| Conta de consumo ou tributo, linha digitável | 48 |
| Código de barras de qualquer um dos dois | 44 |

## O detalhe do vencimento

O vencimento vem como um contador de dias com 4 dígitos. Ele chegou a 9999 em 21/02/2025 e voltou pra 1000 no dia seguinte, então o mesmo número hoje vale pra mais de uma data. É por isso que o exemplo acima dá 2032 ou 2007.

O parser escolhe a data mais perto da `referencia`, que por padrão é hoje. Pra ler boleto antigo, passe a data da época.

## Limites

- Confere se o número é **bem formado**, não se o boleto é verdadeiro. Boleto falso também pode ter dígito certo: confira o beneficiário no app do banco.
- A lista de nomes cobre só alguns bancos. Nos outros, vem o código e `nome: null`.
- Não lê vencimento de conta de convênio, porque a posição muda de empresa pra empresa.

## Estrutura

| Pasta | O que tem |
| --- | --- |
| `packages/core` | Leitura, validação, linha de comando e testes. Sem dependências |
| `apps/web` | Tela em React com Vite |

## Testes

```sh
npm run check
npm test
```
