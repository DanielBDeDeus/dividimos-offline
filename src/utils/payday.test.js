import {expect,it} from "vitest";
import {paydayDate,validPayday,legacyAvailableBalance,paydayLabel,paydayInfo} from "./payday";
it("supports distinct recurring days and missing schedule",()=>{
 expect(paydayDate({diaPagamento:21},"2026-12-02")).toBe("2026-12-21");
 expect(paydayDate({diaPagamento:5},"2026-12-02")).toBe("2026-12-05");
 expect(paydayDate({},"2026-12-02")).toBeNull();
});
it("clamps 31 to last day including leap year",()=>{
 expect(paydayDate({diaPagamento:31},"2026-02-01")).toBe("2026-02-28");
 expect(paydayDate({diaPagamento:31},"2028-02-01")).toBe("2028-02-29");
 expect(validPayday(32)).toBe(false);
 expect(validPayday("")).toBe(false);
});
it("uses override only in its month",()=>{
 const p={diaPagamento:21,pagamentoIrregular:true,dataPagamentoOverride:"2026-12-18"};
 expect(paydayDate(p,"2026-12-01")).toBe("2026-12-18");
 expect(paydayDate(p,"2027-01-01")).toBe("2027-01-21");
});
it("scheduled pay never changes independent cash balance",()=>{
 const p={saldo:950,salario:3500,saldoInicialIndependente:true,diaPagamento:21};
 expect(legacyAvailableBalance(p,"2026-12-02")).toBe(950);
 expect(legacyAvailableBalance(p,"2026-12-22")).toBe(950);
 expect(paydayLabel(p,"2026-12-22")).toContain("confirme");
});

it("counts calendar days and rolls into the next month without crediting salary",()=>{
 const p={salario:4200,diaPagamento:21,saldo:1800,saldoInicialIndependente:true};
 expect(paydayInfo(p,"2026-12-02")).toEqual({amount:4200,date:"2026-12-21",days:19,elapsed:null});
 expect(paydayInfo(p,"2026-12-21").days).toBe(0);
 expect(paydayInfo(p,"2026-12-22")).toEqual({amount:4200,date:"2027-01-21",days:30,elapsed:"2026-12-21"});
 expect(legacyAvailableBalance(p,"2027-01-21")).toBe(1800);
 expect(paydayInfo({salario:100},"2026-12-02").date).toBeNull();
});
