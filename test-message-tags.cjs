const fs=require('fs'),vm=require('vm'),assert=require('assert');
const code=fs.readFileSync('porhai-new/assets/js/attribution.js','utf8');
function context(query,blocked=false,local){
 const map=local||{};const storage={getItem:k=>map[k],setItem:(k,v)=>map[k]=v};
 const c={URL,URLSearchParams,Date,location:{search:query,origin:'https://порхай.рф'},document:{referrer:'',cookie:''},setTimeout:f=>f()};c.window=c;c.localStorage=storage;c.sessionStorage=storage;
 if(blocked){Object.defineProperty(c,'localStorage',{get(){throw Error('denied')}});Object.defineProperty(c,'sessionStorage',{get(){throw Error('denied')}});}
 vm.runInNewContext(code,c);return c;
}
const cases=[
 ['?utm_source=yandex&utm_medium=cpc&utm_campaign=715153966&utm_content=1926606224210003616',' (Я) [ПР:Д1-А]'],
 ['?utm_source=yandex&utm_medium=cpc&utm_campaign=715153966&utm_content=1930505685148583931',' (Я) [ПР:Д1-З]'],
 ['?utm_source=ya&utm_medium=cpc&utm_campaign=716561662&utm_content=1930505685148583932',' (Я) [ПР:Д2-ДР]'],
 ['?utm_source=yandex_business&utm_medium=cpc&utm_campaign=subscription&utm_content=mini_20261222',' [ПР:Б-М]'],
 ['?utm_source=yandex_business&utm_medium=cpc&utm_campaign=subscription',' [ПР:Б]'],
 ['?utm_source=yandex_maps&utm_medium=referral',''],
 ['?utm_source=telegram&utm_medium=cpc',''],
 ['?utm_source=yandex&utm_medium=organic',''],
 ['?yclid=123',' (Я)'],
 ['?utm_source=yandex&utm_medium=cpc&utm_campaign=715153966&utm_content=1930505685148583932',' (Я) [ПР:Д1]'],
 ['','']];
for(const [query,result] of cases){assert.equal(context(query).PorhayAttribution.messageTag(),result);assert.equal(context(query,true).PorhayAttribution.messageTag(),result);}
const saved={};let c=context(cases[0][0],false,saved);c=context('',false,saved);assert.equal(c.PorhayAttribution.messageTag(),cases[0][1]);c=context('?utm_source=telegram',false,saved);assert.equal(c.PorhayAttribution.messageTag(),'');
let calls=0;c.PorhayAttribution.clientId(id=>{calls++;assert.equal(id,'')});assert.equal(calls,1);
const html=fs.readFileSync('porhai-new/denrozhdeniya.html','utf8');assert(html.includes('text+=window.PorhayAttribution.messageTag()'));assert(html.includes('/assets/js/attribution.js?v=20261223'));
console.log('Passed: 11 source/ad combinations, blocked storage, return visit, new source, no counter, birthday integration.');

const history={};let initial=context('?utm_source=yandex&utm_medium=cpc&utm_campaign=715153966',false,history);
let newer=context('?utm_source=telegram&utm_medium=referral',false,history);
assert.equal(newer.PorhayAttribution.getFirst().utm_source,'yandex');
assert.equal(newer.PorhayAttribution.get().utm_source,'telegram');
assert(newer.PorhayAttribution.formComment().includes('campaign=715153966'));
assert(!newer.PorhayAttribution.formComment().includes('yclid'));
assert.equal(newer.PorhayAttribution.messageTag(),'');
assert.equal(context('?utm_source=yandex',true).PorhayAttribution.getFirst().utm_source,'yandex');
const legacy={porhay_attribution:JSON.stringify({utm_source:'ya',utm_campaign:'715153966',ts:Date.now()})};
assert.equal(context('?utm_source=telegram',false,legacy).PorhayAttribution.getFirst().utm_source,'ya');
const expired={porhay_attribution_first_v1:JSON.stringify({utm_source:'expired',ts:Date.now()-91*86400000})};
assert.equal(context('?utm_source=yandex',false,expired).PorhayAttribution.getFirst().utm_source,'yandex');
assert(html.includes('comment: window.PorhayAttribution.formComment()'));
console.log('Passed: distinct early/current touch, legacy snapshot, blocked storage, expiry, no IDs in comment, form integration.');
