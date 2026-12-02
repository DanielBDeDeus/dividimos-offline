'use strict';
function demoState(now = new Date()) {
  const p = 'controle-financeiro:';
  const people = [
    {id:101,nome:'Ana (demo)',saldo:1000,salario:3500,diaPagamento:5,tema:'vista_glass'},
    {id:102,nome:'Bruno (demo)',saldo:1800,salario:4200,diaPagamento:21,tema:'midnight_terminal'},
    {id:103,nome:'Carla (demo)',saldo:700,salario:2500,diaPagamento:30,tema:'msn_bubblegum'}
  ].map(x=>({...x,saldoInicialIndependente:true,pagamentoIrregular:false,dataPagamentoOverride:null}));
  return {
    [p+'pessoas']:JSON.stringify(people),
    [p+'cartoes']:'[]',[p+'gastos']:'[]',[p+'contas']:'[]',[p+'transacoes']:'[]',
    [p+'perfil-ativo']:'household',[p+'gasto-debito']:'0',[p+'fatura-atual']:'0',[p+'reset-etapa']:'0',
    mesSelecionado:String(now.getMonth()+1).padStart(2,'0'),anoSelecionado:String(now.getFullYear())
  };
}
module.exports = { demoState };
