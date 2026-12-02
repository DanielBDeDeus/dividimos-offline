import { hojeISO, paraNumero } from "./finance";
export function validPayday(value) {
  return value !== "" && value != null && Number.isInteger(Number(value)) && Number(value) >= 1 && Number(value) <= 31;
}
export function paydayDate(person, today = hojeISO()) {
  const month = today.slice(0,7);
  const override = person.dataPagamentoOverride;
  if (person.pagamentoIrregular && typeof override === "string" && /^\d{4}-\d{2}-\d{2}$/.test(override) && override.slice(0,7) === month) return override;
  if (!validPayday(person.diaPagamento)) return null;
  const [year, m] = month.split("-").map(Number);
  const day = Math.min(Number(person.diaPagamento), new Date(year,m,0).getDate());
  return month + "-" + String(day).padStart(2,"0");
}
export function legacyAvailableBalance(person, today = hojeISO()) {
  const pending = person.pagamentoIrregular && person.dataPagamentoOverride && person.dataPagamentoOverride > today;
  return paraNumero(person.saldo) - (!person.saldoInicialIndependente && pending ? paraNumero(person.salario) : 0);
}
export function paydayLabel(person,today=hojeISO()) {
  if (paraNumero(person.salario)<=0) return "Sem salário informado";
  const date=paydayDate(person,today);
  if (!date) return "Sem dia fixo de recebimento";
  const formatted=date.split("-").reverse().join("/");
  return date>today ? "Recebimento previsto: "+formatted : "Data prevista: "+formatted+" (confirme o recebimento)";
}

export function paydayInfo(person, today = hojeISO()) {
  const amount = paraNumero(person.salario);
  const current = paydayDate(person, today);
  const elapsed = current && current < today ? current : null;
  const [year,month] = today.slice(0,7).split("-").map(Number);
  const nextMonth = new Date(Date.UTC(year,month,1)).toISOString().slice(0,10);
  const date = current && current >= today ? current : validPayday(person.diaPagamento) ? paydayDate({...person,pagamentoIrregular:false},nextMonth) : null;
  const days = date ? Math.round((Date.parse(date)-Date.parse(today))/86400000) : null;
  return { amount, date, days, elapsed };
}
