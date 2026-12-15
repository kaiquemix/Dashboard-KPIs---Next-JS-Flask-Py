const inteiro = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });

export const brl = (valor) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(valor ?? 0);

export const brlCompacto = (valor) => {
  if (Math.abs(valor) >= 1_000_000)
    return `R$ ${(valor / 1_000_000).toFixed(1).replace(".", ",")} mi`;
  if (Math.abs(valor) >= 1_000)
    return `R$ ${(valor / 1_000).toFixed(0)} mil`;
  return brl(valor);
};

export const numero = (valor) => inteiro.format(valor ?? 0);

export const pct = (valor, casas = 1) =>
  `${((valor ?? 0) * 100).toFixed(casas).replace(".", ",")}%`;
