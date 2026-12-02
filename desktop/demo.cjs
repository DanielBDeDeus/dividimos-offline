'use strict';
// All sample amounts are integer cents until written to the normal state schema.
function demoState(now = new Date()) {
  const p = 'controle-financeiro:';
  const month = now.getMonth(), year = now.getFullYear();
  const day = now.getDate(), last = new Date(year,month+1,0).getDate();
  const pad = n => String(n).padStart(2,'0');
  const br = d => pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear();
  const date = n => new Date(year,month,n,12);
  const stamp = date(day).toISOString();
  const people = [
    {id:101,nome:'Ana (demo)',saldo:1000,salario:3500,diaPagamento:5,tema:'vista_glass'},
    {id:102,nome:'Bruno (demo)',saldo:1800,salario:4200,diaPagamento:21,tema:'midnight_terminal'},
    {id:103,nome:'Carla (demo)',saldo:700,salario:2500,diaPagamento:30,tema:'msn_bubblegum'}
  ].map(x=>({...x,saldoInicialIndependente:true,pagamentoIrregular:false,dataPagamentoOverride:null}));
  const cards=[], expenses=[], bills=[], history=[];
  const scenarios=[
    {bank:'Banco Horizonte',credit:23590,fee:210,payment:8000,debit:8790,pix:3250,income:25000,paid:6990,overdue:12490,pending:15990,limit:450000},
    {bank:'Banco Atlas',credit:34990,fee:510,payment:12000,debit:12540,pix:4590,income:35000,paid:8990,overdue:17990,pending:20990,limit:600000},
    {bank:'Banco Aurora',credit:15990,fee:110,payment:5000,debit:6490,pix:2250,income:15000,paid:4990,overdue:7490,pending:9990,limit:300000}
  ];
  for (let i=0;i<people.length;i++){
    const person=people[i], s=scenarios[i], key='demo-'+person.id+'-';
    const credit={id:person.id*10+1,nome:s.bank+' Credito',tipo:'credito',pessoaId:person.id,diaFechamento:last,diaVencimento:10,mesFechamento:pad(month+1),mesVencimento:pad((month+1)%12+1),limite:s.limit/100,limiteUsado:(s.credit+s.fee-s.payment)/100};
    const debit={id:person.id*10+2,nome:s.bank+' Debito',tipo:'debito',pessoaId:person.id,diaFechamento:null,diaVencimento:null,mesFechamento:null,mesVencimento:null,limite:null,limiteUsado:0};
    cards.push(credit,debit);
    function move(id,nome,tipo,valor,extra={}){
      const item={id:key+id,nome,tipo,valor:valor/100,valorBase:valor/100,tarifa:0,data:stamp,pessoaId:person.id,pessoaNome:person.nome,cartaoId:null,cartaoNome:'Saldo / Pix',cartaoFaturaId:null,cartaoFaturaNome:'',...extra};
      expenses.push(item);history.push({...item,id:key+'hist-'+id,gastoId:item.id,origem:item.origem||'gasto',observacao:item.observacao||''});
    }
    move('credit','Compra online','credito',s.credit+s.fee,{nome:'Compra online',formaPagamento:'credito',cartaoId:credit.id,cartaoNome:credit.nome,valorBase:s.credit/100,tarifa:s.fee/100});
    move('invoice','Pagamento parcial de fatura','pagamento_fatura',s.payment,{formaPagamento:'pagamento_fatura',cartaoFaturaId:credit.id,cartaoFaturaNome:credit.nome});
    move('debit','Supermercado','debito',s.debit,{formaPagamento:'debito',cartaoId:debit.id,cartaoNome:debit.nome});
    move('pix','Transporte / Pix','debito',s.pix,{formaPagamento:'saldo'});
    move('income','Entrada extra (freelance)','entrada',s.income,{origem:'ajuste_manual',cartaoNome:'Ajuste manual',observacao:'Recebimento ficticio'});
    const rows=[
      ['late','Energia eletrica',s.overdue,date(day-1),false],
      ['paid','Internet residencial',s.paid,date(day),true],
      ['pending','Agua e saneamento',s.pending,date(Math.min(last,day+7)),false]
    ];
    for(const [id,nome,cents,due,paid] of rows){
      bills.push({id:key+id,nome,valor:cents/100,dataVencimento:br(due),pago:paid,quemPagouId:person.id,quemPagouNome:person.nome});
      if(paid)history.push({id:key+'hist-'+id,tipo:'conta_paga',origem:'boleto',nome,valor:cents/100,pessoaId:person.id,pessoaNome:person.nome,cartaoNome:null,data:stamp,observacao:'Pagamento de conta'});
    }
    // Derive the current balance from a clear opening balance and actual movements.
    const opening=person.saldo*100+s.payment+s.debit+s.pix+s.paid-s.income;
    person.saldo=(opening+s.income-s.payment-s.debit-s.pix-s.paid)/100;
  }
  const total=(items)=>items.reduce((n,x)=>n+Math.round(x.valor*100),0)/100;
  return {
    [p+'pessoas']:JSON.stringify(people),[p+'cartoes']:JSON.stringify(cards),[p+'gastos']:JSON.stringify(expenses),[p+'contas']:JSON.stringify(bills),[p+'transacoes']:JSON.stringify(history),
    [p+'perfil-ativo']:'household',[p+'gasto-debito']:String(total(expenses.filter(x=>x.tipo==='debito'))),[p+'fatura-atual']:String(cards.reduce((n,x)=>n+Math.round(x.limiteUsado*100),0)/100),[p+'reset-etapa']:'0',
    mesSelecionado:pad(month+1),anoSelecionado:String(year)
  };
}
module.exports = { demoState };
