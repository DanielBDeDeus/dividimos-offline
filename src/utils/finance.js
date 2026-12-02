// Formata valores em reais (R$) sempre com centavos
export function formatarBRL(valor) {
  const numeroSeguro = paraNumero(valor);

  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numeroSeguro);
}

// Converte qualquer valor para número seguro (suporte completo pt-BR)
export function paraNumero(valor) {
  if (typeof valor === "number") return Number.isFinite(valor) ? valor : 0;

  if (!valor) return 0;

  let normalizado = String(valor).trim();

  // Remove espaços
  normalizado = normalizado.replace(/\s/g, "");

// Remove separadores de milhar apenas quando há vírgula (formato BR)
if (normalizado.includes(",")) {
  normalizado = normalizado.replace(/\./g, "");
}

  // Converte vírgula decimal brasileira para ponto
  normalizado = normalizado.replace(",", ".");

  // Remove qualquer caractere inválido (mantém só números e ponto)
  normalizado = normalizado.replace(/^R\$/, "");
  if (!/^-?\d+(?:\.\d+)?$/.test(normalizado)) return 0;

  const numero = Number(normalizado);

  return Number.isFinite(numero) ? numero : 0;
}

// Retorna a data de hoje no formato YYYY-MM-DD
export function hojeISO() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

// Extrai o mês no formato YYYY-MM
export function obterAnoMes(data) {
  return data?.slice(0, 7) || "";
}

// Extrai o dia do mês (número)
export function obterDiaDoMes(data) {
  return Number(data?.slice(8, 10) || 0);
}

// Define se o gasto entra na fatura atual ou próxima
export function classificarGastoCredito(dataGasto, diaFechamento) {
  return obterDiaDoMes(dataGasto) <= Number(diaFechamento)
    ? "atual"
    : "proxima";
}

// Calcula saldo disponível
export function calcularSaldoDisponivel(salario, gastoDebito, faturaAtual) {
  return somarBRL([salario, -paraNumero(gastoDebito), -paraNumero(faturaAtual)]);
}
// Apenas gastos de crédito pertencem à fatura. Ajustes de saldo nunca são crédito.
export function gastoEntraNaFaturaDoCiclo(gasto, cartoes, mesSelecionado, anoSelecionado) {
  if (!gasto || gasto.tipo !== "credito") return false;

  // Lançamentos legados de crédito sem data continuam visíveis.
  if (!gasto.data) return true;

  const cartao = cartoes.find(c => c.tipo === "credito" &&
    (gasto.cartaoId != null ? c.id === gasto.cartaoId : c.nome === gasto.cartaoNome));
  if (!cartao || !cartao.diaFechamento) return false;

  const dataGasto = new Date(gasto.data);
  const ano = Number(anoSelecionado);
  const mes = Number(mesSelecionado);
  const fechar = (mesBase) => {
    const ultimoDia = new Date(ano, mesBase + 1, 0).getDate();
    return new Date(ano, mesBase, Math.min(ultimoDia, Number(cartao.diaFechamento)) + 1);
  };
  return dataGasto >= fechar(mes - 2) && dataGasto < fechar(mes - 1);
}

// Entrada monetária do formulário. Mantém os números legados sob paraNumero.
export function lerValorBRL(texto, casas = 2) {
  const valor = String(texto).trim().replace(/^R\$\s*/, '');
  const padrao = new RegExp(`^(?:\\d+|\\d{1,3}(?:\\.\\d{3})+)(?:,\\d{1,${casas}})?$`);
  if (!padrao.test(valor)) return null;
  const numero = Number(valor.replaceAll('.', '').replace(',', '.'));
  return Number.isFinite(numero) && numero < 1e12 ? numero : null;
}

export function arredondarBRL(valor) {
  const n = paraNumero(valor);
  return Math.sign(n) * Math.round((Math.abs(n) + Number.EPSILON) * 100) / 100;
}

// Sum integer cents to avoid binary floating point drift in financial totals.
export function somarBRL(valores) {
  return valores.reduce((centavos,v) => centavos + Math.round(arredondarBRL(v)*100),0)/100;
}
