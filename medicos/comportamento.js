(function(){
if(location.pathname.indexOf('fotos-para-medicos')<0)return;
var LIVE=true;
var on=LIVE||/[?&]pv_med=1/.test(location.search);
if(!on)return;
document.documentElement.classList.add('pvm-on');
var st=document.createElement('style');
st.textContent='#SITE_HEADER,#SITE_HEADER-placeholder,header#comp-mvmf4auf,#comp-mvo7f7lm{display:none!important}'+
'#comp-mvmf4auk{position:fixed!important;top:0!important;left:0!important;width:1px!important;height:1px!important;min-height:0!important;overflow:hidden!important;opacity:0!important;pointer-events:none!important;z-index:-1!important;margin:0!important;padding:0!important}'+
'#comp-mvmf4auk *{min-height:0!important}';
document.head.appendChild(st);
var FORM_ID='a03a6405-675e-412c-8f51-17779ca3603a';
var ready=false,q=[];
function fw(){var f=document.querySelector('#comp-mvmf4auz iframe');return f&&f.contentWindow}
function pvSend(m){var w=fw();if(ready&&w){w.postMessage({__pv:'toVelo',payload:m},'*')}else{q.push(m)}}
function pvFromVelo(e){var w=fw();if(!w||e.source!==w)return null;var d=e.data;return d&&d.__pv==='fromVelo'?d.data:null}
addEventListener('message',function(e){var w=fw();if(!w||e.source!==w)return;if(e.data&&e.data.__pv==='bridgeReady'&&!ready){ready=true;q.splice(0).forEach(pvSend)}});
var pi=setInterval(function(){if(ready){clearInterval(pi);return}var w=fw();if(w){try{w.postMessage({__pv:'ping'},'*')}catch(x){}}},600);
function init(){
var form=document.getElementById('medicosForm');if(!form)return;
var btn=document.getElementById('submitButton'),box=document.getElementById('status');
var LABEL='Solicitar proposta <span>↗</span>';
function clean(v,n){return String(v==null?'':v).trim().slice(0,n||3000)}
function val(id){var el=document.getElementById(id);return el?el.value:''}
function show(m,t){box.textContent=m;box.className='pvm-status'+(t?' '+t:'')}
function busy(b){btn.disabled=b;btn.innerHTML=b?'Enviando...':LABEL}
form.addEventListener('submit',function(ev){
ev.preventDefault();show('');
var parts=clean(val('fullName'),240).split(/\s+/).filter(Boolean);
var first=parts.shift()||'',last=parts.join(' ');
var p={
first_name_medicos:clean(first,120),
last_name_medicos:clean(last||'-',120),
clinica_medicos:clean(val('office'),180),
email_medicos:clean(val('email'),180),
phone_medicos:clean(val('phone'),60),
especialidade_medicos:clean(val('specialty'),160),
tipo_producao_medicos:clean(val('productionType'),180),
numero_pessoas_medicos:clean(val('peopleCount'),180),
local_preferido_medicos:(function(l){return l==='Estúdio da Preview'?'Estúdio Preview':(l||'A definir')})(clean(val('preferredLocation'),120)),
prazo_medicos:clean(val('deadline'),180),
objetivo_medicos:clean(val('objective'),3000),
consentimento_medicos:document.getElementById('consent').checked
};
if(!p.first_name_medicos||!p.clinica_medicos||!p.email_medicos||!p.phone_medicos||!p.tipo_producao_medicos||!p.objetivo_medicos){show('Preencha todos os campos obrigatórios.','error');return}
if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email_medicos)){show('Informe um e-mail válido.','error');return}
if(!p.consentimento_medicos){show('É necessário autorizar o contato para enviar a solicitação.','error');return}
busy(true);
pvSend({type:'preview:medicosSubmit',formId:FORM_ID,payload:p});
});
addEventListener('message',function(e){
var m=pvFromVelo(e);
if(!m||typeof m!=='object'||m.type!=='preview:medicosResult')return;
if(m.success===true){
btn.disabled=true;btn.textContent='Solicitação enviada ✓';
show('Solicitação enviada. Nossa equipe entrará em contato em horário comercial.','success');
pvSend({type:'preview:leadOk',form:'medicos'});
try{if(!window.__pvMedLead){window.__pvMedLead=1;(window.dataLayer=window.dataLayer||[]).push({event:'lead',formName:'Fotos para Médicos',origin:'site-medicos'})}}catch(x){}
return}
busy(false);show(m.message||'Não foi possível enviar sua solicitação agora. Tente novamente.','error');
});
pvSend({type:'preview:medicosReady'});
document.addEventListener('click',function(e){
var a=e.target.closest&&e.target.closest('a[href^="#"]');
if(!a||!a.closest('.pvm'))return;
var el=document.querySelector(a.getAttribute('href'));if(!el)return;
e.preventDefault();el.scrollIntoView({behavior:'smooth',block:'start'});
});
document.addEventListener('click',function(e){
var a=e.target.closest&&e.target.closest('a[href*="wa.me"]');
if(a&&a.closest('.pvm')){try{pvSend({type:'preview:waClick',href:String(a.href).slice(0,200)})}catch(x){}}
},true);
var faq=document.getElementById('faqList');
if(faq){var items=[].slice.call(faq.querySelectorAll('details'));items.forEach(function(d){d.addEventListener('toggle',function(){if(d.open)items.forEach(function(o){if(o!==d)o.open=false})})})}
var figs=[].slice.call(document.querySelectorAll('.pvm .portrait-gallery figure'));
var lb=null,idx=0;
function big(i){var s=figs[i].querySelector('img').src;return s.replace(/\/v1\/fill\/[^/]+/,'/v1/fit/w_1600,h_1600,q_85,enc_auto')}
function render(){var img=figs[idx].querySelector('img');var i=lb.querySelector('img');i.src=big(idx);i.alt=img.alt;lb.querySelector('figcaption').innerHTML='<span>'+String(idx+1).padStart(2,'0')+'</span>'+img.alt}
function key(e){if(e.key==='Escape')close();else if(e.key==='ArrowRight'){idx=(idx+1)%figs.length;render()}else if(e.key==='ArrowLeft'){idx=(idx-1+figs.length)%figs.length;render()}}
function close(){if(!lb)return;lb.remove();lb=null;document.removeEventListener('keydown',key)}
function open(i){close();idx=i;lb=document.createElement('div');lb.className='pvm-lightbox';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');
lb.innerHTML='<button class="pvm-lb-close" type="button" aria-label="Fechar foto">Fechar ×</button><button class="pvm-lb-prev" type="button" aria-label="Foto anterior">←</button><figure><img alt=""><figcaption></figcaption></figure><button class="pvm-lb-next" type="button" aria-label="Próxima foto">→</button>';
lb.addEventListener('click',function(e){if(e.target.closest('.pvm-lb-close')||e.target===lb)close();else if(e.target.closest('.pvm-lb-prev')){idx=(idx-1+figs.length)%figs.length;render()}else if(e.target.closest('.pvm-lb-next')){idx=(idx+1)%figs.length;render()}});
document.getElementById('pvm-1').appendChild(lb);render();document.addEventListener('keydown',key);lb.querySelector('.pvm-lb-close').focus({preventScroll:true})}
figs.forEach(function(f,i){var b=f.querySelector('button');if(b)b.addEventListener('click',function(){open(i)})});
var vid=document.querySelector('.pvm video.medx-video-media');var vs=vid&&vid.querySelector('source[data-src]');
function vgo(){if(!vs||vs.src)return;var u=vs.getAttribute('data-src');if(innerWidth<=900)u=u.replace('hd_1920_1080','sd_960_540');vs.src=u;vid.load();var pp=vid.play();if(pp&&pp.catch)pp.catch(function(){})}
if(vs){if('IntersectionObserver' in window){var vio=new IntersectionObserver(function(en){if(en.some(function(x){return x.isIntersecting})){vio.disconnect();vgo()}},{rootMargin:'400px 0px'});vio.observe(vid)}else vgo()}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
