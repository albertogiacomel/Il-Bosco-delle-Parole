import test from 'node:test';
import assert from 'node:assert/strict';
import { recordAction, callbackCode } from './connect-dns.js';

test('DNS: crea solo in assenza, riusa il record corretto e rifiuta conflitti',()=>{
 const correct={name:'bosco.giacomel.info',type:'CNAME',content:'il-bosco-delle-parole.pages.dev',proxied:true};
 assert.equal(recordAction([]),'create');
 assert.equal(recordAction([correct]),'reuse');
 assert.equal(recordAction([{...correct,content:correct.content+'.'}]),'reuse');
 for(const records of [[{...correct,type:'A'}],[{...correct,content:'altro.example'}],[{...correct,proxied:false}],[correct,correct],null])assert.throws(()=>recordAction(records));
});
test('OAuth: richiede callback, stato e codice corretti e gestisce il rifiuto',()=>{
 assert.equal(callbackCode(new URL('http://localhost:8976/oauth/callback?state=expected&code=sample'),'expected'),'sample');
 for(const query of ['/oauth/callback?state=wrong&code=sample','/other?state=expected&code=sample','/oauth/callback?state=expected','/oauth/callback?state=expected&error=invalid_scope'])assert.throws(()=>callbackCode(new URL(query,'http://localhost:8976'),'expected'));
});
