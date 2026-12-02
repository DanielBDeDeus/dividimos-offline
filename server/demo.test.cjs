const {test}=require('node:test');
const assert=require('node:assert/strict');
const {demoState}=require('../desktop/demo.cjs');
const {validateState}=require('./storage.cjs');
test('demo seed has three independent fictional profiles and valid state',()=>{
 const state=validateState(demoState(new Date(2026,11,2)));
 const people=JSON.parse(state['controle-financeiro:pessoas']);
 assert.equal(people.length,3);
 assert.equal(new Set(people.map(p=>p.tema)).size,3);
 assert.equal(people.reduce((n,p)=>n+p.saldo,0),3500);
 assert.equal(state.mesSelecionado,'12');
 assert.equal(state['controle-financeiro:perfil-ativo'],'household');
});
