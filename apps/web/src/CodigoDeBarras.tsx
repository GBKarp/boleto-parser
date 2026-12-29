// Intercalado 2 de 5: em cada par, um dígito vira barras e o outro vira os espaços entre elas.
const LARGURAS = ["11331", "31113", "13113", "33111", "11313", "31311", "13311", "11133", "31131", "13131"];

export function CodigoDeBarras({ numero }: { numero: string }) {
  const larguras = [1, 1, 1, 1]; // início
  for (let i = 0; i < numero.length; i += 2) {
    const barras = LARGURAS[Number(numero[i])]!;
    const espacos = LARGURAS[Number(numero[i + 1])]!;
    for (let j = 0; j < 5; j++) larguras.push(Number(barras[j]), Number(espacos[j]));
  }
  larguras.push(3, 1, 1); // fim

  let x = 0;
  const retangulos = larguras.map((largura, i) => {
    const barra = i % 2 === 0 ? <rect key={i} x={x} width={largura} height={50} /> : null;
    x += largura;
    return barra;
  });
  return (
    <svg className="barras" viewBox={`0 0 ${x} 50`} preserveAspectRatio="none" role="img" aria-label="Código de barras">
      {retangulos}
    </svg>
  );
}
