const API="https://vencimentos-api.thitelex1999.workers.dev";const $=id=>document.getElementById(id);let scannerControls=null,scannerReader=null,registros=[],expiredRecords=[],expiredCacheReady=false;
const brasilDay=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
let observedDay=brasilDay();
function checkDayChange(){
  const current=brasilDay();
  if(current!==observedDay){
    observedDay=current;
    const dialog=$("dayRefreshDialog");
    if(dialog&&!dialog.open)dialog.showModal();
  }
}
setInterval(checkDayChange,30000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkDayChange()});
window.addEventListener("focus",checkDayChange);
$("dayRefreshBtn").addEventListener("click",()=>location.reload());
$("dayRefreshDialog").addEventListener("cancel",e=>e.preventDefault());
$("dayRefreshDialog").addEventListener("click",e=>{if(e.target===$("dayRefreshDialog"))e.preventDefault()});
function notice(t){$("notice").textContent=t}
async function getPassword(){try{const r=await fetch("./config.json",{cache:"no-store"});if(!r.ok)throw Error();return String((await r.json()).senha)}catch(e){if(location.protocol==="file:")return "1833";throw e}}
function unlock(){ $("loginScreen").hidden=true;$("loginScreen").style.display="none";document.body.classList.remove("auth-locked");sessionStorage.setItem("vencimentos_login","1");load()}
$("loginForm").addEventListener("submit",async e=>{e.preventDefault();try{if($("loginPassword").value.trim()===await getPassword())unlock();else $("loginError").textContent="Senha incorreta."}catch{$("loginError").textContent="Falha ao ler config.json. Verifique se está na mesma pasta."}});
if(sessionStorage.getItem("vencimentos_login")==="1"){ $("loginScreen").hidden=true;$("loginScreen").style.display="none";document.body.classList.remove("auth-locked");load()}
["sector","status","search"].forEach(id=>$(id).addEventListener(id==="search"?"input":"change",load));
$("refreshPanelBtn").addEventListener("click",async()=>{
 const btn=$("refreshPanelBtn");btn.disabled=true;btn.classList.add("is-refreshing");
 try{await load(true);if($("expiredDialog").open)renderExpired();}
 finally{btn.disabled=false;btn.classList.remove("is-refreshing");}
});
async function load(forceExpiredRefresh=false){if(document.body.classList.contains("auth-locked"))return;try{
if(forceExpiredRefresh)expiredCacheReady=false;notice("Atualizando…");const p=new URLSearchParams();if($("sector").value)p.set("setor",$("sector").value);if($("search").value.trim())p.set("q",$("search").value.trim());const r=await fetch(`${API}/api/vencimentos?${p}`);const j=await r.json();if(!r.ok||!j.sucesso)throw Error();registros=j.dados||[];if(!expiredCacheReady){try{const allResponse=await fetch(`${API}/api/vencimentos`);const allData=await allResponse.json();if(!allResponse.ok||!allData.sucesso)throw Error();expiredRecords=(allData.dados||[]).filter(x=>Number(x.dias_restantes)<0);expiredCacheReady=true;}catch(cacheError){console.warn("Não foi possível preparar a lista de expirados:",cacheError);expiredRecords=[];}}render();notice(`${j.total} registro(s) encontrado(s).`)}catch{$("list").innerHTML='<div class="empty">Falha ao consultar a API. Verifique a publicação e o CORS.</div>';notice("Não foi possível atualizar os dados.")}}
function render(){const p=registros.filter(x=>x.tratado===0);$("total").textContent=p.length;$("expired").textContent=p.filter(x=>x.situacao==="vencido").length;$("attention").textContent=p.filter(x=>x.situacao==="atencao").length;if(!registros.length){$("list").innerHTML='<div class="empty">Nenhum registro encontrado.</div>';return}$("list").innerHTML=registros.map(x=>`<article class="item"><div><h3>${esc(x.descricao)}</h3><div class="meta">EAN/PLU: ${esc(x.plu_ean)} · ${esc(x.setor)} · Qtd.: ${x.quantidade}</div><div class="meta">Validade: ${x.validade.split("-").reverse().join("/")} · Responsável: ${esc(x.responsavel)}</div></div><div class="right"><span class="pill ${x.tratado?"":x.situacao}">${x.tratado?"TRATADO":label(x)}</span>${x.tratado?"":`<button class="primary" onclick="markTreated(${x.id})">Marcar tratado</button>`}</div></article>`).join("")}
function label(x){return x.situacao==="vencido"?`VENCIDO · ${Math.abs(x.dias_restantes)} dia(s)`:x.situacao==="atencao"?`${x.dias_restantes} dia(s) · ATENÇÃO`:`${x.dias_restantes} dias restantes`}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
window.markTreated=async id=>{if(!confirm("Marcar este registro como tratado?"))return;try{const r=await fetch(`${API}/api/vencimentos/${id}/tratado`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({tratado:1})});if(!r.ok)throw Error();expiredRecords=expiredRecords.map(x=>Number(x.id)===Number(id)?{...x,tratado:1}:x);await load();if(expiredEl("expiredDialog").open)renderExpired()}catch{notice("Falha ao atualizar tratativa.")}};
function openEditRecord(id){
 const item=registros.find(x=>Number(x.id)===Number(id))||expiredRecords.find(x=>Number(x.id)===Number(id));
 if(!item){notice("Não foi possível localizar este registro. Atualize o painel.");return}
 const form=$("editForm");
 form.elements.id.value=item.id;form.elements.descricao.value=item.descricao||"";form.elements.plu_ean.value=item.plu_ean||"";
 form.elements.validade.value=String(item.validade||"").slice(0,10);form.elements.quantidade.value=item.quantidade??0;
 form.elements.responsavel.value=item.responsavel||"";
 const setorRaw=String(item.setor||"MERCEARIA").trim().toLocaleUpperCase("pt-BR");
 form.elements.setor.value=(setorRaw==="PERECIVEIS"||setorRaw==="PERECÍVEIS")?"PERECÍVEIS":"MERCEARIA";
 $("editNotice").textContent="";$("editDialog").showModal();
}
window.openEditRecord=openEditRecord;
$("closeEditDialog").onclick=$("cancelEditBtn").onclick=()=>$("editDialog").close();
$("continueEditSuccessBtn").onclick=()=>$("editSuccessDialog").close();
$("editForm").addEventListener("submit",async e=>{
 e.preventDefault();const form=e.currentTarget,button=$("saveEditBtn"),raw=Object.fromEntries(new FormData(form));
 const body={descricao:String(raw.descricao||"").trim().toLocaleUpperCase("pt-BR"),plu_ean:String(raw.plu_ean||"").trim(),validade:String(raw.validade||"").trim(),quantidade:raw.quantidade===""?0:Number(raw.quantidade),responsavel:String(raw.responsavel||"").trim().toLocaleUpperCase("pt-BR"),setor:String(raw.setor||"").trim().toLocaleUpperCase("pt-BR")};
 if(!body.descricao||!body.plu_ean||!body.validade||!body.responsavel||!body.setor||!Number.isSafeInteger(body.quantidade)||body.quantidade<0){$("editNotice").textContent="Confira os campos preenchidos antes de salvar.";return;}
 button.disabled=true;button.innerHTML='<span class="material-symbols-rounded">progress_activity</span> Salvando…';$("editNotice").textContent="Atualizando registro…";
 try{const r=await fetch(`${API}/api/vencimentos/${Number(raw.id)}`,{method:"PUT",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(body)});const j=await r.json();if(!r.ok||!j.sucesso)throw Error(j.mensagem||`HTTP ${r.status}`);
 $("editDialog").close();
 await load(true);
 if($("expiredDialog").open)renderExpired();
 $("editSuccessDialog").showModal();
 }catch(err){$("editNotice").textContent=err.message||"Não foi possível atualizar o registro."}
 finally{button.disabled=false;button.innerHTML='<span class="material-symbols-rounded">save</span> Salvar alterações';}
});
$("newBtn").onclick=()=>$("formDialog").showModal();
$("closeDialog").onclick=()=>$("formDialog").close();
$("clearFormBtn").onclick=()=>$("clearFormDialog").showModal();
$("cancelClearForm").onclick=()=>$("clearFormDialog").close();
$("confirmClearForm").onclick=()=>{
  $("entryForm").reset();
  $("clearFormDialog").close();
  notice("Formulário limpo. Pronto para um novo lançamento.");
  $("entryForm").querySelector('[name="descricao"]').focus();
};
$("continueFormBtn").onclick=()=>{
  $("successFormDialog").close();
  $("entryForm").querySelector('[name="descricao"]').focus();
};
$("entryForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const form=e.currentTarget;
  const submitButton=form.querySelector('button[type="submit"]');
  const raw=Object.fromEntries(new FormData(form));

  // Normalização compatível com a estrutura atual do D1.
  const b={
    descricao:String(raw.descricao||"").trim().toLocaleUpperCase("pt-BR"),
    plu_ean:String(raw.plu_ean||"").trim(),
    validade:String(raw.validade||"").trim(), // input date envia YYYY-MM-DD
    quantidade:raw.quantidade===""?0:Number(raw.quantidade),
    responsavel:String(raw.responsavel||"").trim().toLocaleUpperCase("pt-BR"),
    setor:String(raw.setor||"").trim().toLocaleUpperCase("pt-BR")
  };

  // Validação explícita antes de chamar o Worker.
  const faltando=[];
  if(!b.descricao)faltando.push("Descrição");
  if(!b.plu_ean)faltando.push("PLU/EAN");
  if(!b.validade)faltando.push("Validade");
  if(!b.responsavel)faltando.push("Responsável");
  if(!b.setor)faltando.push("Setor");
  if(faltando.length){notice("Preencha: "+faltando.join(", ")+".");return}
  if(!Number.isSafeInteger(b.quantidade)||b.quantidade<0){
    notice("Quantidade deve ser um número inteiro igual ou maior que zero.");return;
  }
  if(!["MERCEARIA","PERECÍVEIS"].includes(b.setor)){
    notice("Selecione um setor válido.");return;
  }

  submitButton.disabled=true;
  submitButton.textContent="Salvando…";
  notice("Enviando cadastro…");
  try{
    const r=await fetch(`${API}/api/vencimentos`,{
      method:"POST",
      headers:{"Content-Type":"application/json","Accept":"application/json"},
      body:JSON.stringify(b)
    });
    const responseText=await r.text();
    let j={};
    try{j=responseText?JSON.parse(responseText):{}}catch{
      throw Error(`A API respondeu em formato inesperado (HTTP ${r.status}).`);
    }
    if(!r.ok||j.sucesso!==true){
      const detalhe=j.mensagem||j.erro||j.error||`HTTP ${r.status}`;
      throw Error(`Cadastro recusado pela API: ${detalhe}`);
    }
    const [ya,mo,da]=b.validade.split("-").map(Number);
    const todayParts=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:"America/Sao_Paulo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()).map(x=>[x.type,x.value]));
    const todayKey=`${todayParts.year}-${todayParts.month}-${todayParts.day}`;
    const daysLeft=Math.round((Date.UTC(ya,mo-1,da)-Date.parse(todayKey+"T00:00:00Z"))/86400000);
    if(daysLeft<0)expiredRecords.push({id:j.id,descricao:b.descricao,plu_ean:b.plu_ean,validade:b.validade,quantidade:b.quantidade,responsavel:b.responsavel,setor:b.setor,tratado:0,dias_restantes:daysLeft});
    form.reset();
    notice("Cadastro realizado com sucesso.");
    await load();
    $("successFormDialog").showModal();
  }catch(err){
    console.error("Erro ao cadastrar vencimento:",err);
    notice(err.message||"Falha ao cadastrar. Verifique a conexão com a API.");
  }finally{
    submitButton.disabled=false;
    submitButton.textContent="Cadastrar";
  }
});
$("openScanner").onclick=()=>startScanner("form");$("searchScanner").onclick=()=>startScanner("search");$("closeScanner").onclick=stopScanner;$("scannerDialog").addEventListener("cancel",stopScanner);
function playScanSound(){
  const audio=$("scanSound");
  if(audio){
    try{
      audio.pause();
      audio.currentTime=0;
      const playback=audio.play();
      if(playback&&typeof playback.catch==="function"){
        playback.catch(()=>playFallbackBeep());
      }
      return;
    }catch(e){/* usa o som de contingência abaixo */}
  }
  playFallbackBeep();
}
function playFallbackBeep(){
  try{
    const AudioCtx=window.AudioContext||window.webkitAudioContext;
    if(!AudioCtx)return;
    const ctx=new AudioCtx();
    const osc=ctx.createOscillator();
    const gain=ctx.createGain();
    osc.type="sine";
    osc.frequency.setValueAtTime(880,ctx.currentTime);
    gain.gain.setValueAtTime(0.0001,ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.15,ctx.currentTime+0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+0.16);
    osc.connect(gain);gain.connect(ctx.destination);
    osc.start();osc.stop(ctx.currentTime+0.17);
    osc.onended=()=>ctx.close();
  }catch(e){/* som complementar; não interrompe a leitura */}
}
async function startScanner(mode="form"){
  // Desbloqueia a reprodução de áudio após o toque do usuário (restrição comum em celulares).
  const scanAudio=$("scanSound");
  if(scanAudio){
    try{
      scanAudio.muted=true;
      await scanAudio.play();
      scanAudio.pause();
      scanAudio.currentTime=0;
      scanAudio.muted=false;
    }catch(e){scanAudio.muted=false}
  }
  if(!window.isSecureContext){$("scannerStatus").textContent="A câmera exige HTTPS. Abra o site pelo GitHub Pages.";return}if(!navigator.mediaDevices?.getUserMedia){$("scannerStatus").textContent="Este navegador não oferece acesso à câmera.";return}if(!window.ZXing?.BrowserMultiFormatReader){$("scannerStatus").textContent="Biblioteca de leitura não carregou. Verifique a internet e tente novamente.";return}
$("scannerDialog").showModal();$("scannerStatus").textContent="Solicitando acesso à câmera…";
try{scannerReader=new ZXing.BrowserMultiFormatReader();scannerControls=await scannerReader.decodeFromVideoDevice(undefined,$("scannerVideo"),(result,err,controls)=>{if(result){const code=result.getText();playScanSound();$("scannerStatus").textContent=`Código identificado: ${code}`;stopScanner();if(mode==="search"){$("search").value=code;currentPage=1;load();$("search").focus()}else if(mode==="expired-search"){expiredEl("expiredSearch").value=code;expiredPage=1;renderExpired();expiredEl("expiredSearch").focus()}else{$("eanInput").value=code;$("eanInput").focus()}}else if(err&&!(err instanceof ZXing.NotFoundException)){/* mantém a leitura ativa enquanto procura o código */}});$("scannerStatus").textContent="Câmera ativa. Centralize o código de barras na faixa."}catch(e){$("scannerStatus").textContent=e.name==="NotAllowedError"?"Acesso à câmera negado. Autorize nas configurações do navegador.":"Não foi possível iniciar a câmera. Verifique permissões e se ela está disponível."}}
function stopScanner(){try{scannerControls?.stop()}catch{}scannerControls=null;try{scannerReader?.reset()}catch{}scannerReader=null;if($("scannerDialog").open)$("scannerDialog").close()}

// ===== Área de produtos expirados (usa o conjunto carregado na abertura) =====
let expiredPage=1;
const EXPIRED_PAGE_SIZE=30;
const expiredEl=id=>document.getElementById(id);
expiredEl('expiredOpenBtn').addEventListener('click',()=>{expiredEl('expiredDialog').showModal();expiredPage=1;renderExpired()});
expiredEl('closeExpired').addEventListener('click',()=>expiredEl('expiredDialog').close());
expiredEl('expiredSearch').addEventListener('input',()=>{expiredPage=1;renderExpired()});
function getExpiredFiltered(){
  const q=expiredEl('expiredSearch').value.trim().toLocaleUpperCase('pt-BR');
  let data=expiredRecords.slice();
  if(q)data=data.filter(x=>String(x.descricao||'').toLocaleUpperCase('pt-BR').includes(q)||String(x.plu_ean||'').includes(q));
  data.sort((a,b)=>Number(b.dias_restantes)-Number(a.dias_restantes)||String(b.validade).localeCompare(String(a.validade))||Number(b.id)-Number(a.id));
  return data;
}
function renderExpired(){const data=getExpiredFiltered(),total=data.length,pages=Math.max(1,Math.ceil(total/EXPIRED_PAGE_SIZE));expiredPage=Math.min(expiredPage,pages);const visible=data.slice((expiredPage-1)*EXPIRED_PAGE_SIZE,expiredPage*EXPIRED_PAGE_SIZE);
  expiredEl('expiredNotice').textContent=`${total} produto(s) expirado(s) encontrado(s).`;
  if(!visible.length){expiredEl('expiredList').innerHTML='<div class="empty">Nenhum produto expirado encontrado.</div>';expiredEl('expiredPagination').innerHTML='';return}
  expiredEl('expiredList').innerHTML=visible.map(x=>{const elapsed=Math.abs(Number(x.dias_restantes));return `<article class="item expired-item"><div><h3>${esc(x.descricao)}</h3><div class="meta">EAN/PLU: ${esc(x.plu_ean)} · ${esc(x.setor)} · Qtd.: ${x.quantidade}</div><div class="meta">Validade: ${String(x.validade).split('-').reverse().join('/')} · Responsável: ${esc(x.responsavel)}</div></div><div class="right"><span class="pill expired-pill">EXPIRADO HÁ ${elapsed} ${elapsed===1?'DIA':'DIAS'}</span><span class="expired-treatment ${Number(x.tratado)===1?'done':'pending'}">${Number(x.tratado)===1?'TRATADO':'NÃO TRATADO'}</span></div></article>`}).join('');
  const start=Math.max(0,expiredPage-3),end=Math.min(pages,expiredPage+2);expiredEl('expiredPagination').innerHTML=`<span>${total} registro(s) · Página ${expiredPage}/${pages}</span><div class="page-actions"><button class="ghost" ${expiredPage===1?'disabled':''} onclick="goExpiredPage(${expiredPage-1})">Anterior</button>${Array.from({length:pages},(_,i)=>i+1).slice(start,end).map(n=>`<button class="page-number ${n===expiredPage?'active':''}" onclick="goExpiredPage(${n})">${n}</button>`).join('')}<button class="ghost" ${expiredPage===pages?'disabled':''} onclick="goExpiredPage(${expiredPage+1})">Próxima</button></div>`;
}
window.goExpiredPage=n=>{expiredPage=n;renderExpired();expiredEl('expiredList').scrollIntoView({behavior:'smooth',block:'start'})};
expiredEl('expiredPrintBtn').addEventListener('click',()=>{const data=getExpiredFiltered(),w=window.open('','_blank');if(!w){expiredEl('expiredNotice').textContent='Permita pop-ups para imprimir.';return}
  const rows=data.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.descricao)}</td><td>${esc(x.plu_ean)}</td><td>${String(x.validade).split('-').reverse().join('/')}</td><td>${Math.abs(Number(x.dias_restantes))}</td><td>${x.quantidade}</td><td>${esc(x.responsavel)}</td><td>${esc(x.setor)}</td><td>${Number(x.tratado)===1?'TRATADO':'NÃO TRATADO'}</td></tr>`).join('');
  w.document.write(`<html><meta charset="utf-8"><title>Relatório de produtos expirados</title><style>body{font:12px Arial;margin:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #aaa;padding:6px;text-align:left}h2{margin-bottom:4px}</style><h2>CONTROLE DE VENCIMENTOS — PRODUTOS EXPIRADOS</h2><p>Emitido: ${new Date().toLocaleString('pt-BR')} · Total: ${data.length}</p><table><thead><tr><th>#</th><th>Descrição</th><th>PLU/EAN</th><th>Validade</th><th>Expirado há (dias)</th><th>Qtd.</th><th>Responsável</th><th>Setor</th><th>Tratativa</th></tr></thead><tbody>${rows}</tbody></table><script>onload=()=>print()</script></html>`);w.document.close();});
expiredEl('expiredScannerBtn').addEventListener('click',()=>startScanner('expired-search'));

// ===== Sistema V1.8: importação CSV/XLSX, paginação, relatório e desfazer =====
const PAGE_SIZE=30;let currentPage=1,importRows=[];
const $v=id=>document.getElementById(id);
['sector','status'].forEach(id=>$v(id).addEventListener('change',()=>{currentPage=1;load()}));
$v('search').addEventListener('input',()=>{currentPage=1;load()});
$v('daysLimit').addEventListener('change',()=>{currentPage=1;render()});
const originalRender=render;
function withinDaysFilter(items){
 const active=items.filter(x=>Number(x.dias_restantes)>=0);
 const lim=$v('daysLimit').value;
 if(lim==='all')return active;
 return active.filter(x=>Number(x.dias_restantes)<=Number(lim));
}
render=function(){
 // Vencidos permanecem no D1, mas não participam do painel operacional.
 const operational=registros.filter(x=>Number(x.dias_restantes)>=0);
 const periodData=withinDaysFilter(operational);
 const treated=periodData.filter(x=>Number(x.tratado)===1).length;
 const pending=periodData.filter(x=>Number(x.tratado)===0).length;
 const total=periodData.length;
 $v('total').textContent=total;
 $v('expired').textContent=treated;
 $v('attention').textContent=pending;
 $v('chartTotal').textContent=`${total} ${total===1?'registro':'registros'}`;
 $v('treatedCount').textContent=treated;
 $v('pendingCount').textContent=pending;
 const treatedPct=total?Math.round(treated/total*100):0;
 const pendingPct=total?100-treatedPct:0;
 $v('treatedPercent').textContent=`${treatedPct}%`;
 $v('pendingPercent').textContent=`${pendingPct}%`;
 $v('treatedBar').style.width=`${total?treated/total*100:0}%`;
 $v('pendingBar').style.width=`${total?pending/total*100:0}%`;
 $v('treatedBar').setAttribute('aria-label',`Tratados: ${treatedPct}%`);
 $v('pendingBar').setAttribute('aria-label',`A tratar: ${pendingPct}%`);
 let data=periodData;
 if($v('status').value==='0')data=data.filter(x=>Number(x.tratado)===0);
 else if($v('status').value==='1')data=data.filter(x=>Number(x.tratado)===1);
 const pages=Math.max(1,Math.ceil(data.length/PAGE_SIZE));currentPage=Math.min(currentPage,pages);
 const shown=data.slice((currentPage-1)*PAGE_SIZE,currentPage*PAGE_SIZE);
 if(!shown.length){$v('list').innerHTML='<div class="empty">Nenhum registro encontrado no período selecionado.</div>';$v('pagination').innerHTML='';return}
 $v('list').innerHTML=shown.map(x=>`<article class="item"><div class="item-main"><h3>${esc(x.descricao)}</h3><div class="barcode-info">${barcodeSvg(x.plu_ean)}<strong>${esc(x.plu_ean)}</strong></div><div class="meta">${esc(x.setor)} · Qtd.: ${x.quantidade}</div><div class="meta">Validade: ${String(x.validade).split('-').reverse().join('/')} · Responsável: ${esc(x.responsavel)}</div></div><div class="right"><span class="pill ${urgencyClass(x)}">${x.tratado?'TRATADO':urgencyLabel(x)}</span><div class="item-actions"><button class="ghost edit-record-btn" type="button" onclick="openEditRecord(${x.id})" aria-label="Editar registro" title="Editar registro"><span class="material-symbols-rounded">edit</span></button>${Number(x.tratado)===1?`<button class="ghost" onclick="undoTreated(${x.id})">Desfazer</button>`:`<button class="primary" onclick="markTreated(${x.id})">Marcar tratado</button>`}</div></div></article>`).join('');
 $v('pagination').innerHTML=`<span>${data.length} registro(s) · Página ${currentPage}/${pages}</span><div class="page-actions"><button class="ghost" ${currentPage===1?'disabled':''} onclick="goPage(${currentPage-1})">Anterior</button>${Array.from({length:pages},(_,i)=>i+1).slice(Math.max(0,currentPage-3),currentPage+2).map(n=>`<button class="page-number ${n===currentPage?'active':''}" onclick="goPage(${n})">${n}</button>`).join('')}<button class="ghost" ${currentPage===pages?'disabled':''} onclick="goPage(${currentPage+1})">Próxima</button></div>`;
};
function barcodeSvg(value){
 const raw=String(value??'').trim();
 if(!raw)return '';
 // Code 128: C para sequências numéricas pares; B para PLU/texto e números ímpares.
 const numeric=/^\d+$/.test(raw);
 const useC=numeric&&raw.length>=2&&raw.length%2===0;
 const patterns=['212222','222122','222221','121223','121322','131222','122213','122312','132212','221213','221312','231212','112232','122132','122231','113222','123122','123221','223211','221132','221231','213212','223112','312131','311222','321122','321221','312212','322112','322211','212123','212321','232121','111323','131123','131321','112313','132113','132311','211313','231113','231311','112133','112331','132131','113123','113321','133121','313121','211331','231131','213113','213311','213131','311123','311321','331121','312113','312311','332111','314111','221411','431111','111224','111422','121124','121421','141122','141221','112214','112412','122114','122411','142112','142211','241211','221114','413111','241112','134111','111242','121142','121241','114212','124112','124211','411212','421112','421211','212141','214121','412121','111143','111341','131141','114113','114311','411113','411311','113141','114131','311141','411131','211412','211214','211232','2331112'];
 let values=[];
 if(useC){values=[105];for(let i=0;i<raw.length;i+=2)values.push(Number(raw.slice(i,i+2)));}
 else{values=[104];for(const ch of raw){const code=ch.charCodeAt(0);values.push(code>=32&&code<=126?code-32:31);}}
 let checksum=values[0];for(let i=1;i<values.length;i++)checksum+=values[i]*i;
 values.push(checksum%103,106);
 let x=10;const rects=[];const height=36;
 for(const v of values){const pattern=patterns[v];for(let j=0;j<pattern.length;j++){const w=Number(pattern[j]);if(j%2===0)rects.push(`<rect x="${x}" y="0" width="${w}" height="${height}"/>`);x+=w;}}
 const width=x+10;
 return `<svg class="ean-barcode" viewBox="0 0 ${width} ${height}" role="img" aria-label="Código de barras ${esc(raw)}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMinYMid meet"><g fill="currentColor">${rects.join('')}</g></svg>`;
}
function urgencyClass(x){
 const d=Number(x.dias_restantes);
 if(d<=3)return 'urgency-red';
 if(d<=10)return 'urgency-orange';
 if(d<=20)return 'urgency-yellow';
 if(d<=30)return 'urgency-blue';
 return 'urgency-gray';
}
function urgencyLabel(x){
 const d=Number(x.dias_restantes);
 if(d<=3)return `${d} ${d===1?'DIA':'DIAS'} · URGÊNCIA`;
 if(d<=10)return `${d} DIAS · URGENTE`;
 if(d<=20)return `${d} DIAS · ATENÇÃO`;
 if(d<=30)return `${d} DIAS · MONITORAMENTO`;
 return `${d} DIAS · FORA DO PERÍODO`;
}
window.goPage=n=>{currentPage=n;render();window.scrollTo({top:0,behavior:'smooth'})};
window.undoTreated=async id=>{if(!confirm('Desfazer a tratativa deste registro?'))return;try{const r=await fetch(`${API}/api/vencimentos/${id}/tratado`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({tratado:0})});const j=await r.json();if(!r.ok||!j.sucesso)throw Error(j.mensagem||'Falha ao desfazer');await load()}catch(e){notice(e.message)}};
$v('printBtn').onclick=()=>{let data=withinDaysFilter(registros);if($v('status').value==='0')data=data.filter(x=>Number(x.tratado)===0);else if($v('status').value==='1')data=data.filter(x=>Number(x.tratado)===1);const w=window.open('','_blank');if(!w){notice('Permita pop-ups para imprimir.');return}const rows=data.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.descricao)}</td><td>${esc(x.plu_ean)}</td><td>${String(x.validade).split('-').reverse().join('/')}</td><td>${x.quantidade}</td><td>${esc(x.responsavel)}</td><td>${esc(x.setor)}</td><td>${x.tratado?'TRATADO':'PENDENTE'}</td></tr>`).join('');w.document.write(`<html><meta charset="utf-8"><title>Relatório de vencimentos</title><style>body{font:12px Arial;margin:20px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #aaa;padding:6px;text-align:left}h2{margin-bottom:4px}</style><h2>CONTROLE DE VENCIMENTOS — V2.1</h2><p>Emitido: ${new Date().toLocaleString('pt-BR')} · Total: ${data.length}</p><table><thead><tr><th>#</th><th>Descrição</th><th>PLU/EAN</th><th>Validade</th><th>Qtd.</th><th>Responsável</th><th>Setor</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table><script>onload=()=>print()</script></html>`);w.document.close()};
function parseCSV(text){const rows=[];let row=[],cell='',quoted=false;for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++}else quoted=!quoted}else if(c===';'&&!quoted){row.push(cell);cell=''}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(v=>String(v).trim()!==''))rows.push(row);row=[];cell=''}else cell+=c}row.push(cell);if(row.some(v=>String(v).trim()!==''))rows.push(row);return rows}
function csvDate(value){if(value instanceof Date&&!Number.isNaN(value.getTime()))return `${value.getFullYear()}-${String(value.getMonth()+1).padStart(2,'0')}-${String(value.getDate()).padStart(2,'0')}`;const s=String(value??'').trim();let m=s.match(/^(\d{1,2})[/. -](\d{1,2})[/. -](\d{4})(?:\s+.*)?$/);if(m)return `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return `${m[1]}-${m[2]}-${m[3]}`;if(/^\d+(\.\d+)?$/.test(s)){const d=new Date(Date.UTC(1899,11,30)+Number(s)*86400000);return d.toISOString().slice(0,10)}return ''}
function validISO(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===s}
const IMPORT_HEADERS=['Data Reg.','Id Tarefa','Data de Validade','Descrição PLU','Quantidade Coletada','Depto.','EAN'];
function mapImportRows(matrix){if(!matrix||matrix.length<2)throw Error('O arquivo não contém linhas de dados.');const headers=(matrix[0]||[]).map(x=>String(x??'').replace(/^\uFEFF/,'').trim());const ix={};IMPORT_HEADERS.forEach(h=>ix[h]=headers.findIndex(v=>v.toLocaleLowerCase('pt-BR')===h.toLocaleLowerCase('pt-BR')));const missing=IMPORT_HEADERS.filter(h=>ix[h]<0);if(missing.length)throw Error('Cabeçalhos ausentes: '+missing.join(', '));importRows=matrix.slice(1).map((r,n)=>{const get=h=>String(r?.[ix[h]]??'').trim();const validade=csvDate(r?.[ix['Data de Validade']]);const data=csvDate(r?.[ix['Data Reg.']]);const qraw=get('Quantidade Coletada').replace(',','.');const qtd=qraw===''?0:Number(qraw);const depto=get('Depto.');const eanValue=r?.[ix['EAN']];const row={_key:n,descricao:get('Descrição PLU').toLocaleUpperCase('pt-BR'),plu_ean:String(eanValue??'').trim().replace(/\.0$/,''),validade,quantidade:Number.isFinite(qtd)&&Number.isInteger(qtd)&&qtd>=0?qtd:null,responsavel:('PRÓ-ATIVO ID '+get('Id Tarefa')).toLocaleUpperCase('pt-BR'),data_lancamento:data,setor:depto==='2'?'PERECÍVEIS':'MERCEARIA',_line:n+2};row._errors=[];if(!row.descricao)row._errors.push('Descrição PLU vazia');if(!row.plu_ean)row._errors.push('EAN vazio');if(!validISO(validade))row._errors.push('Data de validade inválida');if(!validISO(data))row._errors.push('Data Reg. inválida');if(row.quantidade===null)row._errors.push('Quantidade inválida');if(!get('Id Tarefa'))row._errors.push('Id Tarefa vazio');return row}).filter(x=>x.descricao||x.plu_ean||x.validade);if(!importRows.length)throw Error('Nenhum registro preenchido foi encontrado.');}
function matrixFromWorkbook(buffer){if(!window.XLSX)throw Error('A biblioteca de leitura Excel não carregou. Verifique sua conexão e tente novamente.');const book=XLSX.read(buffer,{type:'array',cellDates:false});const required=IMPORT_HEADERS.map(x=>x.toLocaleLowerCase('pt-BR'));let selected=null,selectedName='';const preferred=book.Sheets['Proativo'];const candidates=preferred?['Proativo',...book.SheetNames.filter(x=>x!=='Proativo')]:book.SheetNames;for(const name of candidates){const sheet=book.Sheets[name];const rows=XLSX.utils.sheet_to_json(sheet,{header:1,raw:true,defval:''});const headers=(rows[0]||[]).map(x=>String(x??'').trim().toLocaleLowerCase('pt-BR'));if(required.every(h=>headers.includes(h))){selected=rows;selectedName=name;break}}if(!selected)throw Error('Não encontrei uma aba com os sete cabeçalhos necessários: '+IMPORT_HEADERS.join(', '));return {rows:selected,sheet:selectedName}}
$v('importBtn').onclick=()=>$v('csvFile').click();$v('csvFile').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{let matrix;const isExcel=/\.xlsx$/i.test(file.name);if(isExcel){const buffer=await file.arrayBuffer();const parsed=matrixFromWorkbook(buffer);matrix=parsed.rows;$v('importSummary').textContent=`Planilha: ${file.name} · Aba: ${parsed.sheet}`;}else{let txt=await file.text();if(txt.charCodeAt(0)===0xFEFF)txt=txt.slice(1);matrix=parseCSV(txt);$v('importSummary').textContent=`Arquivo: ${file.name} · CSV separado por ponto e vírgula`; }mapImportRows(matrix);renderImportPreview();$v('importDialog').showModal();}catch(err){notice('Falha ao ler arquivo: '+err.message)}finally{e.target.value=''}};
function renderImportPreview(){const bad=importRows.filter(x=>x._errors.length).length;$v('importSummary').textContent=`${importRows.length} registro(s) identificados · ${bad} com pendência(s) de validação.`;$v('importErrors').textContent=bad?`Corrija o arquivo de origem ou exclua as linhas inválidas antes de importar. Linhas com erro: ${importRows.filter(x=>x._errors.length).map(x=>x._line).join(', ')}`:'';$v('importPreview').innerHTML=importRows.map((x,i)=>`<article class="import-card"><div><h3>${esc(x.descricao||'(sem descrição)')}</h3><p>EAN: ${esc(x.plu_ean)} · Validade: ${x.validade?x.validade.split('-').reverse().join('/'):'inválida'} · Quantidade: ${x.quantidade??'inválida'}</p><p>Responsável: ${esc(x.responsavel)} · Setor: <b>${x.setor}</b> · Data Reg.: ${x.data_lancamento||'inválida'}</p>${x._errors.length?`<p class="import-errors">Linha ${x._line}: ${esc(x._errors.join(' · '))}</p>`:''}</div><button class="remove-import" title="Excluir da importação" onclick="removeImportRow(${x._key})">✕</button></article>`).join('')||'<div class="empty">Nenhum registro selecionado.</div>';$v('finishImport').disabled=!importRows.length||bad>0;$v('finishImport').textContent=`Finalizar importação (${importRows.length})`}
window.removeImportRow=key=>{importRows=importRows.filter(x=>x._key!==key);renderImportPreview()};
$v('closeImport').onclick=$v('cancelImport').onclick=()=>{$v('importDialog').close();importRows=[]};
$v('finishImport').onclick=async()=>{if(!importRows.length)return;const btn=$v('finishImport');btn.disabled=true;$v('cancelImport').disabled=true;$v('closeImport').disabled=true;$v('importStatus').textContent='Importação em andamento…';$v('importProgressBar').style.width='0%';let ok=0,failed=[];for(let i=0;i<importRows.length;i++){const x=importRows[i];const payload={descricao:x.descricao,plu_ean:x.plu_ean,validade:x.validade,quantidade:x.quantidade,responsavel:x.responsavel,setor:x.setor,data_lancamento:x.data_lancamento};try{const r=await fetch(`${API}/api/vencimentos`,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(payload)});const j=await r.json();if(!r.ok||!j.sucesso)throw Error(j.mensagem||`HTTP ${r.status}`);ok++}catch(err){failed.push(`Linha ${x._line}: ${err.message}`)}$v('importProgressBar').style.width=`${Math.round((i+1)/importRows.length*100)}%`;$v('importStatus').textContent=`Processando ${i+1}/${importRows.length} · ${ok} concluído(s) · ${failed.length} falha(s)`} $v('importStatus').textContent=`Concluído: ${ok} importado(s), ${failed.length} falha(s).${failed.length?' Detalhes: '+failed.join(' | '):''}`;$v('importSummary').textContent='Processamento finalizado.';$v('cancelImport').disabled=false;$v('closeImport').disabled=false;btn.textContent='Fechar';btn.disabled=false;btn.onclick=()=>{$v('importDialog').close();btn.onclick=null;btn.textContent='Finalizar importação';importRows=[];expiredCacheReady=false;load()};};
