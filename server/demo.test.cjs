const {test}=require('node:test');
const assert=require('node:assert/strict');
const {demoState}=require('../desktop/demo.cjs');
const {validateState}=require('./storage.cjs');
const read=(s,k)=>JSON.parse(s['controle-financeiro:'+k]);
for(const now of [new Date(2026,11,2),new Date(2027,0,1),new Date(2028,1,29)])test('rich demo: '+now.toDateString(),()=>{
 const state=validateState(demoState(now));
 const people=read(state,'pessoas'),cards=read(state,'cartoes'),expenses=read(state,'gastos'),bills=read(state,'contas'),history=read(state,'transacoes');
 assert.equal(people.length,3);
 assert.equal(new Set(people.map(p=>p.tema)).size,3);
 assert.equal(people.reduce((n,p)=>n+p.saldo,0),3500);
 assert.equal(cards.length,6);assert.equal(bills.length,9);assert.equal(expenses.length,15);assert.equal(history.length,18);
 assert.equal(new Set([...cards,...expenses,...bills,...history].map(x=>x.id)).size,48);
 assert.equal(state['controle-financeiro:perfil-ativo'],'household');
 const cents=x=>Math.round(x*100);
 const iso=br=>br.split('/').reverse().join('-');
 const today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
 for(const p of people){
  const cs=cards.filter(c=>c.pessoaId===p.id), es=expenses.filter(e=>e.pessoaId===p.id), bs=bills.filter(b=>b.quemPagouId===p.id);
  assert.deepEqual(cs.map(c=>c.tipo),['credito','debito']);
  assert.equal(bs.filter(b=>b.pago).length,1);
  assert.equal(bs.filter(b=>!b.pago&&iso(b.dataVencimento)<today).length,1);
  assert.equal(bs.filter(b=>!b.pago&&iso(b.dataVencimento)>=today).length,1);
  const cr=cs[0];
  assert.equal(cents(cr.limiteUsado),es.reduce((n,e)=>n+(e.tipo==='credito'?cents(e.valor):e.tipo==='pagamento_fatura'?-cents(e.valor):0),0));
  assert.ok(cr.limite>cr.limiteUsado);
  assert.ok(es.some(e=>e.formaPagamento==='saldo'));
  assert.ok(es.some(e=>e.formaPagamento==='debito'));
  assert.ok(es.some(e=>e.tipo==='entrada'));
  for(const e of es)assert.equal(history.filter(h=>h.gastoId===e.id).length,1);
  assert.equal(history.filter(h=>h.pessoaId===p.id&&h.tipo==='conta_paga').length,1);
 }
});
