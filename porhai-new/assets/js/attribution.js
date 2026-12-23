/* Site form attribution, v20261124. Never synthesize advertising identifiers. */
(function (w) {
  'use strict';
  var KEY='porhay_attribution', FIRST_KEY='porhay_attribution_first_v1', TTL=90*86400000, memory={}, firstMemory={};
  var keys=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','yclid'];
  function read(store,key){try{return store.getItem(key)||'';}catch(e){return '';}}
  function storage(name){try{return w[name];}catch(e){return null;}}
  function put(store,key,value){try{store.setItem(key,value);}catch(e){}}
  function getFirst(){
    var value=firstMemory;
    try{var saved=JSON.parse(read(local,FIRST_KEY)||read(session,FIRST_KEY)||'null');if(saved)value=saved;}catch(e){}
    if(value.ts && Date.now()-value.ts>=0 && Date.now()-value.ts<=TTL)return value;
    return {};
  }
  function rememberFirst(value){
    if(getFirst().ts || !value.ts)return;
    var copy={};keys.concat(['referrer','ts']).forEach(function(k){if(value[k])copy[k]=value[k];});
    firstMemory=copy;put(local,FIRST_KEY,JSON.stringify(copy));put(session,FIRST_KEY,JSON.stringify(copy));
  }
  function formComment(){
    var a=getFirst(),parts=['Канал обращения: форма сайта'];
    if(a.ts){
      var source=String(a.utm_source||'');
      if(!source && a.referrer){try{source=new URL(a.referrer).hostname;}catch(e){}}
      function safe(v){return String(v||'').replace(/[\r\n\t]/g,' ').slice(0,65);}
      parts.push('Раннее сохранённое касание сайта (не источник знакомства): '+safe(source||'прямой/неизвестно'));
      if(a.utm_medium)parts.push('medium='+safe(a.utm_medium));
      if(a.utm_campaign)parts.push('campaign='+safe(a.utm_campaign));
      parts.push('Снимок UTC: '+new Date(Number(a.ts)).toISOString().slice(0,10));
    }
    return parts.join('; ').slice(0,450);
  }
  var local=storage('localStorage'), session=storage('sessionStorage');
  function get(){
    var value=memory;
    try{var saved=JSON.parse(read(local,KEY)||read(session,KEY)||'null');if(saved)value=saved;}catch(e){}
    if(value.ts && Date.now()-value.ts>=0 && Date.now()-value.ts<=TTL)return value;
    return {};
  }
  function capture(){
    var old=get(), data={}, params=new URLSearchParams(location.search), tagged=false;
    keys.forEach(function(k){var v=params.get(k);if(v){data[k]=v;tagged=true;}});
    var ref=document.referrer||'',external=false;
    try{external=!!ref && new URL(ref).origin!==location.origin;}catch(e){}
    if(!tagged && old.ts){memory=old;rememberFirst(old);return;}
    if(external)data.referrer=ref;
    if(!tagged && !external){
      try{var legacy=JSON.parse(read(session,'attribution')||'{}');keys.concat(['referrer']).forEach(function(k){if(legacy[k])data[k]=legacy[k];});}catch(e){}
    }
    data.ts=Date.now();memory=data;rememberFirst(old.ts?old:data);
    put(local,KEY,JSON.stringify(data));put(session,KEY,JSON.stringify(data));
  }
  function cookieId(){var m=document.cookie.match(/(?:^|;\s*)_ym_uid=([^;]+)/);return m?m[1]:'';}
  function clientId(callback){
    var done=false;
    function finish(id){
      if(id)put(local,'porhay_cid',String(id));
      if(done)return;done=true;callback(id||cookieId()||read(local,'porhay_cid')||'');
    }
    var cookie=cookieId();if(cookie){finish(cookie);return;}
    try{if(w.ym){w.ym(112256802,'getClientID',finish);setTimeout(function(){finish('');},1500);}else finish('');}catch(e){finish('');}
  }
  function messageTag(){
    var a=get(),source=String(a.utm_source||'').toLowerCase(),medium=String(a.utm_medium||'').toLowerCase();
    if(source==='yandex_business' && medium==='cpc')return ' [ПР:Б'+(a.utm_content==='mini_20261222'?'-М':'')+']';
    var paid=!!a.yclid || ((source==='ya'||source==='yandex') && (source==='ya'||medium==='cpc'));
    if(!paid)return '';
    var campaign=String(a.utm_campaign||''),ad=String(a.utm_content||'');
    var groups={'715153966':'Д1','716561662':'Д2','716562329':'Д3'};
    var ads={
      '1924740229495973293':['715153966','К'],
      '1926606224210003616':['715153966','А'],
      '1930505685148583930':['715153966','П'],
      '1930505685148583931':['715153966','З'],
      '1927724905349120547':['716561662','К'],
      '1930505685148583932':['716561662','ДР'],
      '1927727773314146136':['716562329','Б']
    };
    var code=groups[campaign],item=ads[ad];
    if(code && item && item[0]===campaign)code+='-'+item[1];
    return ' (Я)'+(code?' [ПР:'+code+']':'');
  }
  capture();w.PorhayAttribution={get:get,getFirst:getFirst,formComment:formComment,clientId:clientId,messageTag:messageTag};
})(window);
