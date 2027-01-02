/* v18: autenticação por config.json */
let authConfig=null;
const AUTH_SESSION_KEY="a7_authenticated";
function lockApp(){document.body.classList.add("auth-locked");$("loginScreen").style.display="flex";setTimeout(()=>$("loginPassword")?.focus(),50)}
function unlockApp(){document.body.classList.remove("auth-locked");$("loginScreen").style.display="none";sessionStorage.setItem(AUTH_SESSION_KEY,"1")}
async function loadAuthConfig(){
  try{
    // Resolve o config.json a partir do próprio app.js. Isso evita problemas
    // quando o projeto está publicado em uma subpasta (ex.: GitHub Pages).
    const scriptEl=document.currentScript || [...document.scripts].find(x=>(x.src||'').endsWith('/app.js'));
    const configUrl=scriptEl?.src ? new URL('config.json', scriptEl.src).href : new URL('config.json', document.baseURI).href;
    const res=await fetch(configUrl,{cache:'no-store'});
    if(!res.ok) throw new Error(`config.json HTTP ${res.status}`);
    const data=await res.json();
    if(!data || typeof data.senha!=='string') throw new Error('config.json inválido');
    authConfig={senha:data.senha.trim()};
  }catch(err){
    console.error('Falha ao carregar config.json:',err);
    authConfig=null;
    const error=$('loginError');
    if(error) error.textContent='Não foi possível carregar a configuração da senha.';
  }
}
function initLogin(){
  lockApp();
  if(sessionStorage.getItem(AUTH_SESSION_KEY)==="1") unlockApp();
  $("loginForm").addEventListener("submit",async e=>{
    e.preventDefault();
    const btn=$("loginBtn"), input=$("loginPassword"), error=$("loginError");
    error.textContent="";
    btn.disabled=true;
    if(!authConfig) await loadAuthConfig();
    if(authConfig && input.value.trim()===authConfig.senha){unlockApp();input.value="";return}
    error.textContent="Senha incorreta.";
    input.select();btn.disabled=false;
  });
}
let rows=[], carts=[], mode="padrao", currentPage=1, source="Result", selectedFile=null, printMode="current", workflowUnlocked=false, printFormat="A7";
const CARTS_PER_PAGE=()=>printFormat==="A6"?4:(printFormat==="A4"||printFormat==="BOLSA")?1:8;
const dynamics={10:"REGULAR",12:"OFERTA",13:"PRÓXIMO AO VENCIMENTO",15:"MARKDOWN",16:"FORA DE LINHA SEM PROMOÇÃO",19:"OFERTA 2 UNID",20:"FIDELIDADE CLUBE EXTRA",23:"A PARTIR DE",24:"LEVE / PAGUE",25:"OFERTA SEM PROMOÇÃO DE"};
const descDyn={10:"APROVEITE",12:"OFERTA",13:"PRÓXIMO AO VENCIMENTO",15:"ÚLTIMAS UNIDADES",16:"APROVEITE",20:"EXCLUSIVO CLUBE EXTRA",25:"APROVEITE"};

const $=id=>document.getElementById(id);

// Versão exibida no rodapé: manter version.json sincronizado com a primeira linha do README.md.
async function loadVersionMetadata(){
  try{
    const scriptEl=[...document.scripts].find(x=>(x.src||'').includes('/app.js'));
    const versionUrl=scriptEl?.src ? new URL('version.json', scriptEl.src).href : new URL('version.json', document.baseURI).href;
    const res=await fetch(versionUrl,{cache:'no-store'});
    if(!res.ok) throw new Error(`version.json HTTP ${res.status}`);
    const data=await res.json();
    if(typeof data.readmeTitle!=='string' || !data.readmeTitle.trim()) throw new Error('version.json inválido');
    const target=document.getElementById('footerVersion');
    if(target) target.textContent=data.readmeTitle.trim();
  }catch(err){
    console.warn('Não foi possível carregar a versão do rodapé:',err);
  }
}
loadVersionMetadata();
initLogin();
function canAccessPage(p){return p==="entrada" || workflowUnlocked}
function syncStepLock(){
  document.querySelectorAll(".step").forEach((b,i)=>{
    const locked=!workflowUnlocked && i>0;
    b.disabled=locked;
    b.setAttribute("aria-disabled",String(locked));
    b.classList.toggle("locked",locked);
  });
}
document.querySelectorAll(".step").forEach(b=>b.onclick=()=>{if(canAccessPage(b.dataset.page))showPage(b.dataset.page)});
document.querySelectorAll(".page-nav button[data-prev], .page-nav button[data-next]").forEach(b=>b.onclick=()=>showPage(b.dataset.prev||b.dataset.next));
$("treatmentScrollTop").onclick=()=>window.scrollTo({top:0,behavior:"smooth"});
$("treatmentScrollBottom").onclick=()=>window.scrollTo({top:Math.max(document.body.scrollHeight,document.documentElement.scrollHeight),behavior:"smooth"});
function showPage(p){
  if(!canAccessPage(p)) return;
  document.querySelectorAll(".page").forEach(x=>x.classList.remove("active"));
  $(p).classList.add("active");
  document.querySelectorAll(".step").forEach(x=>x.classList.toggle("active",x.dataset.page===p));
  if(p==="impressao")renderPrint();
  if(p==="cod")renderCOD();
  window.scrollTo({top:0,behavior:"smooth"});
}
syncStepLock();
function syncModeControls(){
  const percent=mode==="percentual";
  $("percentOptions").classList.toggle("hidden",!percent);
  $("discountLabel").classList.toggle("hidden",!percent);
  $("percentTextLabel").classList.toggle("hidden",!percent || percentType()!=="personalizado");
  $("packQtyLabel").classList.toggle("hidden",mode!=="pack");
  $("installmentsLabel").classList.toggle("hidden",mode!=="parcela");
} 
function percentType(){return document.querySelector('input[name="percentType"]:checked')?.value||"personalizado";}
function suggestedPercentText(){return `${Math.min(100,Math.max(0,num($("discount").value)||0))}% DE DESCONTO`;}
let lastSuggestedPercentText=suggestedPercentText();
function refreshSuggestedPercentText(){
  const input=$("percentText"), next=suggestedPercentText(), current=input.value.trim();
  if(!current || current===lastSuggestedPercentText) input.value=next;
  lastSuggestedPercentText=next;
}
function updateModeAvailability(){
  const restricted=["PBi","Zebrinha"].includes(source);
  document.querySelectorAll(".mode").forEach(btn=>{
    const disabled=restricted && btn.dataset.mode!=="padrao";
    btn.disabled=disabled;
    btn.classList.toggle("mode-disabled",disabled);
    btn.setAttribute("aria-disabled",String(disabled));
  });
  if(restricted){
    mode="padrao";
    document.querySelectorAll(".mode").forEach(x=>x.classList.toggle("active",x.dataset.mode==="padrao"));
  }
}
updateModeAvailability();
syncModeControls();
function syncSourceUI(){
  const isZebra=source==="Zebrinha", isForm=source==="Formulario";
  $("fileInputArea").classList.toggle("hidden",isZebra||isForm);
  $("zebrinhaInputArea").classList.toggle("hidden",!isZebra);
  $("processBtn").textContent=isForm?"Preencher formulário":(isZebra?"Processar texto":"Processar arquivo");
  $("processBtn").disabled=isForm?false:(isZebra ? !$("zebrinhaText").value.trim() : !selectedFile);
  $("manualProductForm").classList.toggle("hidden",!isForm);
  $("processQaBtn").classList.toggle("hidden",source!=="Result");
  $("processQaBtn").disabled=source!=="Result" || !selectedFile;
  $("resultLink").classList.toggle("hidden",source!=="Result");
  $("pbiLink").classList.toggle("hidden",source!=="PBi");
  $("outlookLink").classList.toggle("hidden",!isZebra);
  $("clearAllQty").classList.toggle("hidden",isForm);
  $("clearRegularQty").classList.toggle("hidden",isForm);
}
document.querySelectorAll(".source-card").forEach(c=>c.onclick=()=>{
  document.querySelectorAll(".source-card").forEach(x=>x.classList.remove("selected"));
  c.classList.add("selected");
  source=c.querySelector("input").value;
  updateModeAvailability();
  if(selectedFile) updateFileCard();
  syncSourceUI();
});
syncSourceUI();
$("zebrinhaText").addEventListener("input",()=>{if(source==="Zebrinha") $("processBtn").disabled=!$("zebrinhaText").value.trim()});
const drop=$("drop"), fileInput=$("file");
drop.onclick=(e)=>{if(e.target!==fileInput) fileInput.click()};
drop.ondragover=e=>{e.preventDefault();drop.classList.add("drag")};
drop.ondragleave=()=>drop.classList.remove("drag");
drop.ondrop=e=>{
  e.preventDefault();drop.classList.remove("drag");
  const f=e.dataTransfer?.files?.[0];
  if(f) setSelectedFile(f);
};
fileInput.onchange=()=>{const f=fileInput.files?.[0];if(f)setSelectedFile(f)};
$("clearFile").onclick=clearSelectedFile;
function setSelectedFile(file){
  selectedFile=file;
  updateFileCard();
  $("processBtn").disabled=false;
  $("processQaBtn").disabled=source!=="Result";
  $("dropHint").textContent=`Arquivo pronto para processar: ${file.name}`;
}
function updateFileCard(){
  if(!selectedFile){$("fileCard").classList.add("hidden");drop.classList.remove("has-file");return}
  const f=selectedFile;
  const ext=(f.name.split(".").pop()||"arquivo").toUpperCase();
  $("fileIcon").textContent=ext==="XLSX"||ext==="XLS"?"XLS":ext.slice(0,4);
  $("fileName").textContent=f.name;
  $("fileType").textContent=`Tipo: ${f.type||ext}`;
  $("fileSize").textContent=`Tamanho: ${formatBytes(f.size)}`;
  $("fileDate").textContent=`Data: ${new Date(f.lastModified||Date.now()).toLocaleString("pt-BR")}`;
  $("fileDesc").textContent=`Fonte selecionada: ${source} • pronto para tratamento`;
  $("fileCard").classList.remove("hidden");
  drop.classList.add("has-file");
}
function formatBytes(bytes){
  if(bytes<1024) return `${bytes} B`;
  if(bytes<1024*1024) return `${(bytes/1024).toFixed(1)} KB`;
  return `${(bytes/1024/1024).toFixed(2)} MB`;
}
function clearSelectedFile(){
  selectedFile=null;
  fileInput.value="";
  workflowUnlocked=false;
  rows=[]; carts=[]; currentPage=1;
  syncStepLock();
  showPage("entrada");
  $("processBtn").disabled=true;
  $("processQaBtn").disabled=true;
  $("fileCard").classList.add("hidden");
  drop.classList.remove("has-file");
  $("dropHint").textContent="Nenhum arquivo selecionado.";
  $("status").textContent="Aguardando arquivo";
}
$("processBtn").onclick=()=>{
  if(source==="Formulario"){
    rows=[];carts=[];mode="padrao";updateModeAvailability();
    workflowUnlocked=true;syncStepLock();renderTable();populateDyn();updateStats();renderCOD();
    $("manualProductForm").classList.remove("hidden");
    showPage("tratamento");$("status").textContent="FORMULÁRIO • aguardando inclusão de produtos";
    return;
  }
  processFile(false);
};
$("processQaBtn").onclick=()=>processFile(true);
function centsMask(value){const digits=String(value||"").replace(/\D/g,"").slice(0,11);if(!digits)return "";return (Number(digits)/100).toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2});}
document.querySelectorAll(".money-digit-input").forEach(input=>input.addEventListener("input",()=>{input.value=centsMask(input.value);input.setSelectionRange(input.value.length,input.value.length)}));
document.querySelectorAll('input[name="manualOffer"]').forEach(r=>r.addEventListener("change",()=>$("manualOfferFields").classList.toggle("hidden",document.querySelector('input[name="manualOffer"]:checked')?.value!=="sim")));
function parseMoneyMask(v){return Number(String(v||"").replace(/\./g,"").replace(",","."))||0}
$("manualCode").addEventListener("input",e=>{e.target.value=e.target.value.replace(/\D/g,"").slice(0,13)});
$("manualInclude").onclick=()=>{
 const desc=$("manualDesc").value.trim(), code=$("manualCode").value.trim(), de=parseMoneyMask($("manualDe").value);
 const offer=document.querySelector('input[name="manualOffer"]:checked')?.value==="sim";
 const dynamic=$("manualDynamic").value.trim(), por=parseMoneyMask($("manualPor").value), validity=$("manualValidity").value, unit=$("manualMeasureUnit").value;
 const errors=[];
 if(!desc)errors.push("Descrição do produto");if(!/^\d{1,13}$/.test(code))errors.push("PLU/EAN (1 a 13 números)");if(!$("manualDe").value)errors.push("Preço de");
 if(offer){if(!dynamic)errors.push("Descrição da dinâmica");if(!$("manualPor").value)errors.push("Preço por");if(!validity)errors.push("Validade da oferta")}
 if(errors.length){$("manualFormFeedback").textContent="Preencha: "+errors.join(", ")+".";return}
 rows.push({raw:{},category:"FORMULÁRIO",plu:code,desc,qtd:1,cartazQty:1,dyn:offer?12:10,dynName:offer?dynamic:"REGULAR",dynDesc:offer?dynamic:"REGULAR",formDynamicDescription:offer?dynamic:"",formValidity:offer?validity:"",de,por:offer?por:de,fide:0,ean:"",depto:"",measureUnit:unit});
 buildCarts();renderTable();populateDyn();updateStats();renderCOD();
 $("manualDesc").value="";$("manualCode").value="";$("manualDe").value="";$("manualMeasureUnit").value="cada";$("manualDynamic").value="";$("manualPor").value="";$("manualValidity").value="";
 $("manualFormFeedback").textContent=`Produto incluído. ${rows.length} produto(s) cadastrado(s).`;
};
$("search").oninput=()=>{renderTable();refreshTreatmentSelection();};
$("deptFilter").onchange=()=>{renderTable();refreshTreatmentSelection();};
$("dynFilter").onchange=()=>{renderTable();refreshTreatmentSelection();};
$("clearAllQty").onclick=()=>clearCartazQuantities(()=>true);
$("clearRegularQty").onclick=()=>clearCartazQuantities(r=>[10,17].includes(Number(r.dyn))||["regular","regular 100g"].includes(keyNorm(r.dynName)));
$("resetTreatmentFilters").onclick=()=>{
 $("search").value="";
 $("deptFilter").value="";
 $("dynFilter").value="";
 rows.forEach(r=>{r.cartazQty=1;});
 renderTable();
 refreshTreatmentSelection();
};
document.querySelectorAll(".mode").forEach(b=>b.onclick=()=>{if(b.disabled)return;document.querySelectorAll(".mode").forEach(x=>x.classList.remove("active"));b.classList.add("active");mode=b.dataset.mode;syncModeControls();if(mode==="percentual")refreshSuggestedPercentText();buildCarts();renderPrint();updateStats();});
$("rebuild").onclick=()=>{buildCarts();showPage("impressao")};
$("discount").addEventListener("input",()=>{if(mode==="percentual"){refreshSuggestedPercentText();buildCarts();renderPrint();updateStats()}});
$("percentText").addEventListener("input",()=>{if(mode==="percentual"){buildCarts();renderPrint()}});
document.querySelectorAll('input[name="percentType"]').forEach(input=>input.addEventListener("change",()=>{syncModeControls();if(mode==="percentual"){if(percentType()==="personalizado")refreshSuggestedPercentText();buildCarts();renderPrint();updateStats()}}));
$("printBtn").onclick=()=>printSection("impressao");
$("printAllBtn").onclick=printAllSections;
$("prevPage").onclick=()=>changePage(-1);
$("nextPage").onclick=()=>changePage(1);
document.querySelectorAll(".format-choice").forEach(btn=>btn.onclick=()=>{printFormat=btn.dataset.format;currentPage=1;document.body.classList.toggle("format-a6",printFormat==="A6");document.body.classList.toggle("format-a4",printFormat==="A4");document.body.classList.toggle("format-bolsa",printFormat==="BOLSA");document.querySelectorAll(".format-choice").forEach(b=>{const active=b===btn;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active))});$("printFormatDescription").textContent=printFormat==="BOLSA"?"BOLSÃO personalizado • 2000 × 800 px • 1 cartaz por folha.":printFormat==="A4"?"Cartaz A4 • 1 cartaz por folha, orientação horizontal.":printFormat==="A6"?"A4 vertical • 4 cartazes A6 por página.":"A4 horizontal • 8 cartazes A7 por página.";renderPrint();updateStats()});
$("codPrint").onclick=()=>printSection("cod");
window.addEventListener("afterprint",()=>{document.body.classList.remove("printing-cod","printing-all","printing-a6","printing-a7","printing-a4","printing-bolsa");document.documentElement.classList.remove("printing-cod","printing-a6","printing-a7","printing-a4","printing-bolsa");["printArea","printAllArea"].forEach(id=>$(id).style.removeProperty("display"));$("printAllArea").innerHTML="";printMode="current"});
function applyPrintPageRule(){
  let style=document.getElementById("dynamicPrintPageRule");
  if(!style){style=document.createElement("style");style.id="dynamicPrintPageRule";document.head.appendChild(style)}
  style.textContent=`@media print{
    @page a6 { size: 210mm 297mm; margin: 0 }
    @page a7 { size: 297mm 210mm; margin: 0 }
    @page a4poster { size: 297mm 210mm; margin: 0 }
    @page bolsa { size: 529.167mm 211.667mm; margin: 0 }
    body.printing-a4 { page: a4poster }
    body.printing-a6 { page: a6 }
    body.printing-a7 { page: a7 }
    body.printing-bolsa { page: bolsa }
  }`;
}
function printSection(section){
  applyPrintPageRule();
  printMode="current";
  // Isola explicitamente a origem da impressão. Regras antigas de formato
  // podiam voltar a exibir #printArea mesmo durante a impressão em lote.
  $("printArea").style.setProperty("display",section==="impressao"?"block":"none","important");
  $("printAllArea").style.setProperty("display","none","important");
  document.body.classList.remove("printing-all");
  document.body.classList.toggle("printing-cod",section==="cod");
  document.documentElement.classList.toggle("printing-cod",section==="cod");
  document.body.classList.toggle("printing-a6",section==="impressao" && printFormat==="A6");
  document.body.classList.toggle("printing-a7",section==="impressao" && printFormat==="A7");
  document.body.classList.toggle("printing-a4",section==="impressao" && printFormat==="A4");
  document.body.classList.toggle("printing-bolsa",section==="impressao" && printFormat==="BOLSA");
  document.documentElement.classList.toggle("printing-a6",section==="impressao" && printFormat==="A6");
  document.documentElement.classList.toggle("printing-a7",section==="impressao" && printFormat==="A7");
  document.documentElement.classList.toggle("printing-a4",section==="impressao" && printFormat==="A4");
  document.documentElement.classList.toggle("printing-bolsa",section==="impressao" && printFormat==="BOLSA");
  window.print();
}
async function processFile(qaOnly=false){
  if(source==="Zebrinha"){
    try{const parsed=parseZebrinhaText($("zebrinhaText").value); if(!parsed.length) throw new Error("Não encontrei linhas de produtos. Cole a tabela com o cabeçalho e os dados separados por tabulações."); rows=parsed; normalize(); finish(); $("status").textContent=`Texto ZEBRINHA • ${rows.length} produtos`; }catch(err){alert(`Não foi possível processar o texto da ZEBRINHA.\n\n${err.message||err}`)} return;
  }
  const f=selectedFile;
  if(!f){alert("Selecione ou solte um arquivo primeiro.");return}
  const ext=(f.name.toLowerCase().split(".").pop()||"");
  $("processBtn").disabled=true;
  $("processBtn").textContent="Processando...";
  try{
    if(ext==="csv"){
      const text=await f.text();
      rows=parseCSV(text);
      if(qaOnly){ rows=rows.filter(r=>/^QA\s/i.test(String(val(r,["Descrição PLU","Descricao PLU","Descrição","DESCRIÇÃO"])).trim())); if(!rows.length){alert("Nenhum produto com Descrição PLU iniciando com \"QA \" foi encontrado no arquivo."); return;} }
      normalize();
      finish();
    }else{
      if(qaOnly){alert("O filtro QA está disponível apenas para arquivos CSV da fonte RESULT.");return;}
      const data=await f.arrayBuffer();
      const wb=XLSX.read(data,{type:"array",cellDates:false,raw:true});
      const wanted=source==="Result"?"Result":source;
      const ws=wb.Sheets[wanted]||wb.Sheets[wb.SheetNames[0]];
      rows=XLSX.utils.sheet_to_json(ws,{defval:"",raw:true});
      normalize();
      finish();
    }
    $("status").textContent=`${f.name} • ${rows.length} registros`;
  }catch(err){
    console.error(err);
    alert(`Não foi possível processar o arquivo.\\n\\n${err.message||err}`);
    $("status").textContent="Erro ao processar arquivo";
  }finally{
    $("processBtn").disabled=source==="Zebrinha" ? !$("zebrinhaText").value.trim() : !selectedFile;
    $("processBtn").textContent="Processar arquivo";
    $("processQaBtn").disabled=source!=="Result" || !selectedFile;
  }
}
function parseCSV(text){
  text=String(text||"").replace(/^\uFEFF/,"");
  const lines=text.split(/\r?\n/).filter(line=>line.trim().length);
  if(!lines.length)return [];
  const first=lines[0];
  const sep=detectSeparator(first);
  const headers=parseCSVLine(first,sep).map(h=>String(h).replace(/^\uFEFF/,"").trim());
  const out=[];
  for(let i=1;i<lines.length;i++){
    const a=parseCSVLine(lines[i],sep), r={};
    headers.forEach((h,j)=>r[h]=(a[j]??"").trim());
    if(Object.values(r).some(v=>v!==""))out.push(r);
  }
  return out;
}
function detectSeparator(line){
  const candidates=[";","\t",","];
  let best=";", max=-1;
  for(const sep of candidates){
    const n=parseCSVLine(line,sep).length;
    if(n>max){max=n;best=sep}
  }
  return best;
}
function parseCSVLine(line,sep){
  const a=[];let cur="",q=false;
  for(let i=0;i<line.length;i++){
    const c=line[i];
    if(c==='"'){
      if(q&&line[i+1]==='"'){cur+='"';i++}else q=!q;
    }else if(c===sep&&!q){a.push(cur);cur=""}
    else cur+=c;
  }
  a.push(cur);return a;
}
function finish(){workflowUnlocked=true;syncStepLock();buildCarts();renderTable();populateDyn();updateStats();renderCOD();$("status").textContent=`${rows.length} registros • ${source}`;showPage("tratamento")}
function keyNorm(v){return String(v??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim().toLowerCase()}
function val(r,names){
  const keys=Object.keys(r||{}), wanted=names.map(keyNorm);
  for(const n of names){if(r[n]!==undefined&&String(r[n]).trim()!=="")return r[n]}
  for(const k of keys){const nk=keyNorm(k);if(wanted.includes(nk)&&String(r[k]).trim()!=="")return r[k]}
  return ""
}
function excelColNum(raw, index){
 const vals=Object.keys(raw||{}).map(k=>raw[k]);
 return num(vals[index]);
}
function calcDeResult(raw,dyn){
  // Regras fixas do Result por NOME DA COLUNA (não por posição do CSV).
  // DE: 12/15 = Preço De; 19/20/23/24 = Preço Venda; demais = sem DE.
  if([12,13,15].includes(dyn)) return num(val(raw,["Preço De","PREÇO DE","Preco De"]));
  if([19,20,23,24].includes(dyn)) return num(val(raw,["Preço Venda","PREÇO VENDA","Preco Venda"]));
  return 0;
}
function parsePercent(v){
  if(v===null||v===undefined||v==="") return 0;
  let s=String(v).trim().replace(/\s/g,"").replace(",",".");
  if(s.endsWith("%")) return num(s.slice(0,-1))/100;
  const n=Number(s);
  // Msg 1 normalmente vem como percentual (ex.: 20 ou 20%).
  return Number.isFinite(n) ? (Math.abs(n)>1 ? n/100 : n) : 0;
}
function calcPorResult(raw,dyn){
  // POR das dinâmicas 10/12/13/15/16/25 vem sempre de Preço Venda.
  if([10,12,13,15,16,17,25].includes(dyn)) return num(val(raw,["Preço Venda","PREÇO VENDA","Preco Venda"]));
  if([20,23,24].includes(dyn)) return num(val(raw,["Preço Fide/Promo","PREÇO FIDE/PROMO","Preco Fide/Promo"]));
  if(dyn===19){
    const unit=num(val(raw,["Preço Unitário","PREÇO UNITÁRIO","Preco Unitario","Preço Venda","PREÇO VENDA","Preco Venda"]));
    const pct=parsePercent(val(raw,["Msg 1","MSG 1","Msg1","MSG1"]));
    const precoComDesconto=unit*(1-pct);
    return +((precoComDesconto+unit)/2).toFixed(2);
  }
  return 0;
}
function parsePBiDynamic(dynName,de,promo){
  const s=String(dynName||"").trim();
  const up=s.toUpperCase();
  if(/^A PARTIR DE\s+\d+\s+PAGUE\s+/i.test(s)){
    const m=s.match(/^A PARTIR DE\s+(\d+)\s+PAGUE\s+([0-9]+(?:[.,][0-9]{1,2})?)/i);
    const qtd=m?m[1]:"";
    const price=m?num(m[2]):promo;
    return {code:23,type:"a_partir",line:qtd?`A PARTIR DE ${qtd} UN.`:"A PARTIR DE UN.",por:price};
  }
  if(/^LEVE\s+\d+\s+PAGUE\s+\d+/i.test(s)){
    const m=s.match(/^LEVE\s+(\d+)\s+PAGUE\s+(\d+)/i);
    const leve=m?Number(m[1]):0, pague=m?Number(m[2]):0;
    const price=(leve>0&&pague>0)?+((de*pague)/leve).toFixed(2):promo;
    return {code:24,type:"leve_pague",line:m?`LEVE ${leve} PAGUE ${pague}`:s,por:price};
  }
  if(/^\d+(?:[.,]\d+)?%\s+DE\s+DESCONTO/i.test(s)){
    const m=s.match(/^(\d+(?:[.,]\d+)?)%\s+DE\s+DESCONTO/i);
    return {code:19,type:"percentual",line:m?`${m[1].replace(",",".")}% DE DESCONTO`:s,por:promo};
  }
  return {code:12,type:"normal",line:"OFERTA",por:promo};
}
function pbiValidityPhrase(r){
  const ini=formatDateBR(r.dataInicioOferta), fim=formatDateBR(r.dataFimOferta);
  if(!ini && !fim) return "";
  return `Oferta válida de ${ini} a ${fim} ou enquanto durar nossos estoques`;
}
function parseZebrinhaText(text){
  const lines=String(text||"").replace(/^\uFEFF/,"").split(/\r?\n/).filter(x=>x.trim());
  if(lines.length<2) return [];
  const sep="\t";
  const headers=lines[0].split(sep).map(x=>x.trim().replace(/^"|"$/g,""));
  const required=["PLU virtual","Descrição","Quantidade","Validade da Oferta","Preço Original","Novo Preço Arredondado"];
  const norm=s=>keyNorm(s).replace(/%/g,"%");
  const headerNorm=headers.map(norm);
  const missing=required.filter(x=>!headerNorm.includes(norm(x)));
  if(missing.length) throw new Error("Cabeçalho não reconhecido. Colunas ausentes: "+missing.join(", "));
  return lines.slice(1).map(line=>{const cells=line.split(sep);const obj={};headers.forEach((h,i)=>obj[h]=(cells[i]??"").trim().replace(/^"|"$/g,""));return obj}).filter(r=>Object.values(r).some(v=>String(v).trim()));
}
function zebrinhaValidityPhrase(r){
  const end=formatDateBR(r.zebraEndDate); if(!end) return "";
  const now=new Date(); const today=`${String(now.getDate()).padStart(2,"0")}/${String(now.getMonth()+1).padStart(2,"0")}/${now.getFullYear()}`;
  return `Oferta válida de ${today} a ${end} ou enquanto durar nossos estoques`;
}
function normalize(){
 if(source==="Formulario"){ return; }
 if(source==="Result"){rows=rows.map(r=>{const dyn=Number(val(r,["Cod. Dinâmica","COD DINAMICA","Código Dinâmica"]))||10; const deResult=calcDeResult(r,dyn); const porResult=calcPorResult(r,dyn); return {raw:r,category:val(r,["Nome Subcateg.","Nome Subcategoria","NOME SUBCATEG.","NOM_SUBCATEG","Nome Subcateg","Subcategoria","SUBCATEGORIA"]),depto:val(r,["Depto.","Depto","DEPTO.","Departamento"]),deptName:val(r,["Nome Depto.","Nome Depto","NOME DEPTO.","Nome Departamento"]),plu:val(r,["PLU","Plu","plu"]),desc:val(r,["Descrição PLU","Descricao PLU","Descrição","DESCRIÇÃO"]),qtd:Number(val(r,["Quantidade Coletada","Quantidade","QTD"]))||1,cartazQty:Number(val(r,["Quantidade Coletada","Quantidade","QTD"]))||1,dyn,dynName:val(r,["Dinâmica","DINAMICA"]),de:deResult,por:porResult,fide:num(val(r,["Preço Fide/Promo","Preço Fidelidade","POR FIDE"])),ean:val(r,["EAN","Código EAN","CODIGO EAN"]),mensagemEtiqueta:val(r,["Mensagem Etiqueta","MENSAGEM ETIQUETA","Mensagem etiqueta"]),dataInicioFidePromo:val(r,["Data Inicio Fide/Promo","DATA INICIO FIDE/PROMO","Data Início Fide/Promo"]),dataFimFidePromo:val(r,["Data Fim Fide/Promo","DATA FIM FIDE/PROMO","Data Fim Fide/Promo"])} }).filter(r=>r.plu||r.desc)}
 else if(source==="PBi"){
   rows=rows.map(r=>{
     const dynName=String(val(r,["DINÂMICA","DINAMICA","Dinâmica"])||"").trim();
     const tipoCliente=String(val(r,["TIPO_CLIENTE","TIPO CLIENTE","Tipo Cliente"])||"").trim();
     const de=num(val(r,["Preço De (R$)","Preço De","PREÇO DE","DE"]));
     const promoRaw=val(r,["Preço Promo (R$)","Preço Promo","PREÇO PROMO","POR"]);
     const promo=num(promoRaw);
     const dynInfo=parsePBiDynamic(dynName,de,promo);
     return {
       raw:r,
       category:val(r,["NOM_SUBCATEG","Nome Subcateg.","Nome Subcategoria","DEPTO_NOVO","NOM_GRUPO"]),
       depto:val(r,["DEPTO_NOVO"]),
       plu:val(r,["COD_PLU","PLU","Plu"]),
       desc:val(r,["NOM_PROD","DESCRICAO","Descrição","DESCRIÇÃO"]),
       qtd:1,cartazQty:1,
       dyn:dynInfo.code,dynName,
       pbiDynamicType:dynInfo.type,
       pbiDynamicLine:dynInfo.line,
       pbiExclusive:tipoCliente==="Fidelidade (Clube Extra / PA+)",
       tipoCliente,
       de,
       por:dynInfo.por,
       fide:promo,
       ean:val(r,["EAN"]),
       estoque:val(r,["ESTOQUE","ESTOQUE (UN.)","ESTOQUE (QTD)"]),
       dataInicioOferta:val(r,["DAT_INICIO_OFERTA","DATA INICIO OFERTA"]),
       dataFimOferta:val(r,["DAT_FIM_OFERTA","DATA FIM OFERTA"]),
       desconto:val(r,["Desconto","DESCONTO"])
     };
   }).filter(r=>(r.plu||r.desc) && num(r.estoque)>0)
 }
 else {rows=rows.map(r=>{const endDate=val(r,["Validade da Oferta"]); return {raw:r,category:"ZEBRINHA",plu:String(val(r,["PLU virtual","PLU VIRTUAL"] )||"").trim(),desc:val(r,["Descrição","DESCRICAO"]),qtd:Math.max(0,Math.floor(num(val(r,["Quantidade"]))||0)),cartazQty:Math.max(0,Math.floor(num(val(r,["Quantidade"]))||0)),dyn:13,dynName:"PRÓXIMO AO VENCIMENTO",dynDesc:"PRÓXIMO AO VENCIMENTO",de:num(val(r,["Preço Original","Preço De"])),por:num(val(r,["Novo Preço Arredondado","Novo Preço","POR"])),fide:0,ean:"",zebraEndDate:endDate};}).filter(r=>(r.plu||r.desc)&&r.de>=0&&r.por>=0)}
}
function num(v){
 if(v===null||v===undefined||v==="") return 0;
 if(typeof v==="number") return Number.isFinite(v)?v:0;
 let s=String(v).trim().replace(/R\$\s*/gi,"").replace(/\s/g,"");
 if(!s) return 0;
 if(s.includes(",")) s=s.replace(/\\./g,"").replace(",",".");
 const n=Number(s);
 return Number.isFinite(n)?n:0;
}
function demo(){return [
{PLU:1065864,"Descrição PLU":"BATATA OND YOKITOS SAL/CEB 45G","Quantidade Coletada":6,"Cod. Dinâmica":10,"Dinâmica":"REGULAR","Preço De":7.99,"Preço Venda":6.29},
{PLU:3372920,"Descrição PLU":"CAFÉ PILÃO 500G","Quantidade Coletada":4,"Cod. Dinâmica":12,"Dinâmica":"OFERTA","Preço De":29.99,"Preço Venda":24.99},
{PLU:3373033,"Descrição PLU":"REFRIGERANTE COCA COLA 2L","Quantidade Coletada":8,"Cod. Dinâmica":20,"Dinâmica":"FIDELIDADE CLUBE EXTRA","Preço De":10.99,"Preço Venda":8.99},
{PLU:1415081,"Descrição PLU":"BISCOITO BAUDUCCO 350G","Quantidade Coletada":3,"Cod. Dinâmica":19,"Dinâmica":"OFERTA 2 UNID","Preço De":8.99,"Preço Venda":6.99},
{PLU:1415079,"Descrição PLU":"MASSA PARA TAPIOCA 500G","Quantidade Coletada":5,"Cod. Dinâmica":23,"Dinâmica":"A PARTIR DE","Preço Venda":7.99}
]}
function formatDateBR(v){
  if(v===null||v===undefined||String(v).trim()==="") return "";
  if(v instanceof Date && !Number.isNaN(v.getTime())){
    return `${String(v.getDate()).padStart(2,"0")}/${String(v.getMonth()+1).padStart(2,"0")}/${v.getFullYear()}`;
  }
  if(typeof v === "number" && Number.isFinite(v) && v>20000 && v<80000){
    // Datas do Excel chegam como número serial quando o XLSX é lido com cellDates:false.
    const ms=Math.round((v-25569)*86400000);
    const d=new Date(ms);
    if(!Number.isNaN(d.getTime())){
      return `${String(d.getUTCDate()).padStart(2,"0")}/${String(d.getUTCMonth()+1).padStart(2,"0")}/${d.getUTCFullYear()}`;
    }
  }
  const x=String(v).trim();
  let m=x.match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/);
  if(m) return `${m[3].padStart(2,"0")}/${m[2].padStart(2,"0")}/${m[1]}`;
  m=x.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/);
  if(m) return `${m[1].padStart(2,"0")}/${m[2].padStart(2,"0")}/${m[3]}`;
  return x;
}
const dePorValidity=[12,13,15,19,20,23,24,25];
function validityPhrase(r){
  if(!dePorValidity.includes(Number(r.dyn))) return "";
  const ini=formatDateBR(r.dataInicioFidePromo), fim=formatDateBR(r.dataFimFidePromo);
  if(!ini && !fim) return "";
  return `Ofertas válidas de ${ini} a ${fim} ou enquanto durar nossos estoques.`;
}
function measureUnit(r){
  if(source==="Formulario") return r.measureUnit||"cada";
  // ZEBRINHA: todos os produtos são vendidos por unidade.
  if(source==="Zebrinha") return "cada";

  // Dinâmica 17: preço por 100g, regra prioritária já existente.
  const dyn = Number(r.dyn)||0;
  if(dyn===17) return "100g";

  // Departamento 2 (Perecíveis): somente descrições terminadas
  // exatamente em KG recebem unidade kg. Qualquer outro final = cada.
  const depto = String(r.depto ?? "").trim();
  if(depto==="2"){
    const desc = String(r.desc ?? "").trim().toUpperCase();
    return /KG$/.test(desc) ? "kg" : "cada";
  }

  // Nos demais departamentos, o padrão é produto vendido por unidade.
  return "cada";
}
function buildCarts(){let out=[];getTreatmentFilteredRows().forEach(r=>{r.measureUnit=measureUnit(r);let n=Math.max(0,Math.floor(Number(r.cartazQty)||0));for(let i=0;i<n;i++){
  let specialMsg="";
  if(r.dyn===19||r.dyn===24) specialMsg=String(r.mensagemEtiqueta||"").trim();
  if(source==="Formulario" && r.formDynamicDescription) specialMsg=String(r.formDynamicDescription).trim();
  if(r.dyn===23){
    const msg1=String(val(r.raw||{},["Msg 1","MSG 1","Msg1","MSG1"])||"").trim();
    specialMsg=msg1 ? `A PARTIR DE ${msg1} UN.` : "A PARTIR DE UN.";
  }
  const packBasePrice=mode==="pack" ? packPriceBase(r) : 0;
  const parcelBasePrice=mode==="parcela" ? parcelPriceBase(r) : 0;
  const percentBasePrice=mode==="percentual" ? (percentType()==="cartao-extra" ? Number(r.por||0) : (Number(r.de)>0 ? Number(r.de) : Number(r.por||0))) : 0;
  out.push({...r,price:priceFor(r),percentBasePrice,packBasePrice,parcelBasePrice,measureUnit:r.measureUnit||measureUnit(r),dynName:dynamics[r.dyn]||r.dynName||"OFERTA",dynDesc:specialMsg||descDyn[r.dyn]||r.dynName||"",validity:source==="PBi"?pbiValidityPhrase(r):source==="Zebrinha"?zebrinhaValidityPhrase(r):source==="Formulario"?(r.formValidity?`Oferta válida de ${formatDateBR(new Date())} até ${formatDateBR(r.formValidity)}, ou enquanto durar nossos estoques.`:""):validityPhrase(r),packValidity:packValidityPhrase(r),parcelValidity:parcelValidityPhrase(r),pbiLine:r.pbiDynamicLine||"OFERTA",pbiType:r.pbiDynamicType||"normal",pbiExclusive:!!r.pbiExclusive})
}});carts=out}
function packPriceBase(r){
  // Pack normal usa sempre Preço Venda. Dinâmica 20 (Clube Extra) usa Preço Fide/Promo.
  return Number(r.dyn)===20 ? Number(r.fide||0) : Number(r.por||0);
}
function packValidityPhrase(r){
  // No Pack, somente a existência de Data Inicio Fide/Promo determina a mensagem.
  const ini=formatDateBR(r.dataInicioFidePromo);
  if(!ini) return "";
  const fim=formatDateBR(r.dataFimFidePromo);
  return `Oferta válida de ${ini} a ${fim} ou enquanto durar nossos estoques`;
}
function parcelPriceBase(r){
  // Parcelamento normal usa Preço Venda. Dinâmica 20 (Clube Extra) usa Preço Fide/Promo.
  return Number(r.dyn)===20 ? Number(r.fide||0) : Number(r.por||0);
}
function parcelValidityPhrase(r){
  // No Parcelamento, somente a existência de Data Inicio Fide/Promo determina a mensagem.
  const ini=formatDateBR(r.dataInicioFidePromo);
  if(!ini) return "";
  const fim=formatDateBR(r.dataFimFidePromo);
  return `Oferta válida de ${ini} a ${fim} ou enquanto durar nossos estoques`;
}
function priceFor(r){
 let p=Number(r.por||0);
 if(mode==="percentual"){
   const pct=Math.min(100,Math.max(0,num($("discount").value)||0));
   const base=percentType()==="cartao-extra" ? Number(r.por||0) : (Number(r.de)>0 ? Number(r.de) : Number(r.por||0));
   return +(base*(1-pct/100)).toFixed(2);
 }
 if(mode==="pack") return +(packPriceBase(r)/(num($("packQty").value)||1)).toFixed(2);
 if(mode==="parcela") {
   const parcelas=Math.max(1,Math.floor(num($("installments").value)||1));
   let cents=Math.round((parcelPriceBase(r)/parcelas)*100);
   // Regra comercial provisória: se o último algarismo dos centavos for zero,
   // reduz um centavo somente no valor exibido da parcela.
   if(cents%10===0) cents-=1;
   return cents/100;
 }
 return +Number(p).toFixed(2);
}
function populateDyn(){
  const s=$("dynFilter");
  s.innerHTML='<option value="">Todas as dinâmicas</option>';
  if(source==="PBi"){
    [...new Set(rows.map(r=>String(r.dynName||"").trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"pt-BR",{sensitivity:"base"})).forEach(v=>s.innerHTML+=`<option value="${esc(v)}">${esc(v)}</option>`);
    return;
  }
  Object.entries(dynamics).forEach(([k,v])=>s.innerHTML+=`<option value="${k}">${k} · ${v}</option>`);
}
function getTreatmentFilteredRows(){
 const q=keyNorm($("search").value), d=$("dynFilter").value, dept=$("deptFilter").value;
 return rows.filter(r=>(!q||keyNorm(`${r.plu} ${r.desc}`).includes(q))&&(!d||(source==="PBi"?String(r.dynName)===d:String(r.dyn)===d))&&(!dept||String(r.depto??r.departamento??r.department??"").trim()===dept));
}
function refreshTreatmentSelection(){
 buildCarts();
 currentPage=1;
 updateStats();
 renderPrint();
}
function clearCartazQuantities(predicate){
 rows.forEach(r=>{if(predicate(r))r.cartazQty=0;});
 renderTable();
 refreshTreatmentSelection();
}
function renderTable(){
 let a=getTreatmentFilteredRows();
 const isForm=source==="Formulario";
 const headers=isForm?"<th>#</th><th>PLU</th><th>Descrição</th><th>UN.</th><th>Qtd. Cartaz</th><th>Dinâmica</th><th>De</th><th>Por</th><th>VAL</th>":"<th>#</th><th>PLU</th><th>Descrição</th><th>Qtd. Cartaz</th><th>Dinâmica</th><th>De</th><th>Por</th>";
 $("dataTable").innerHTML="<thead><tr>"+headers+"</tr></thead><tbody>"+a.map((r,i)=>{
  const idx=rows.indexOf(r), dynDisplay=(source==="PBi"||isForm)?String(r.dynName||""):String(dynamics[r.dyn]||r.dynName||"");
  const qty=Math.max(isForm?1:0,Number(r.cartazQty)||0);
  return `<tr><td>${idx+1}</td><td>${esc(r.plu||"")}</td><td>${esc(r.desc||"")}</td>${isForm?`<td>${esc(r.measureUnit||"cada")}</td>`:""}<td><div class="qty-editor"><button type="button" class="qty-btn" data-qty="dec" data-row="${idx}" aria-label="Diminuir quantidade" title="Diminuir quantidade"><span class="material-symbols-rounded" aria-hidden="true">remove</span></button><input class="qty-cartaz-input" data-row="${idx}" type="number" min="${isForm?1:0}" step="1" value="${qty}" aria-label="Quantidade de cartazes" title="Quantidade de cartazes"><button type="button" class="qty-btn" data-qty="inc" data-row="${idx}" aria-label="Aumentar quantidade" title="Aumentar quantidade"><span class="material-symbols-rounded" aria-hidden="true">add</span></button></div></td><td>${esc(dynDisplay)}</td><td>${r.de?money(r.de):"—"}</td><td>${(r.por||r.fide)?money(r.por||r.fide):"—"}</td>${isForm?`<td>${r.formValidity?formatDateBR(r.formValidity):"—"}</td>`:""}</tr>`
 }).join("")+"</tbody>";
 $("dataTable").querySelectorAll(".qty-cartaz-input").forEach(inp=>inp.onchange=()=>setCartazQty(Number(inp.dataset.row),inp.value));
 $("dataTable").querySelectorAll(".qty-btn").forEach(btn=>btn.onclick=()=>{const i=Number(btn.dataset.row);const cur=Math.max(0,Number(rows[i].cartazQty)||0);setCartazQty(i,btn.dataset.qty==="inc"?cur+1:cur-1)});
}
function updateStats(){let pages=Math.ceil(carts.length/CARTS_PER_PAGE()),pageLabel=printFormat==="BOLSA"?"páginas BOLSÃO":"páginas A4";$("stats").innerHTML=`<div><b>${rows.length}</b> produtos</div><div><b>${carts.length}</b> cartazes</div><div><b>${pages}</b> ${pageLabel}</div>`;$("cartSummary").innerHTML=`<b>${carts.length}</b> cartazes gerados • <b>${pages}</b> ${pageLabel} • ${CARTS_PER_PAGE()} cartazes por página (${printFormat}).`} 
let pendingFormDeleteIndex=null;
$("formDeleteYes").onclick=()=>resolveFormDelete(true);
$("formDeleteNo").onclick=()=>resolveFormDelete(false);
function resolveFormDelete(remove){
 if(pendingFormDeleteIndex===null)return;
 const index=pendingFormDeleteIndex;pendingFormDeleteIndex=null;
 if(remove)rows.splice(index,1);else if(rows[index])rows[index].cartazQty=1;
 $("formDeleteModal").classList.add("hidden");
 buildCarts();currentPage=Math.min(currentPage,Math.max(1,Math.ceil(carts.length/CARTS_PER_PAGE())));renderTable();updateStats();renderPrint();renderCOD();
}
function setCartazQty(index,value){const parsed=Number(value);let n=Number.isFinite(parsed)?Math.max(0,Math.floor(parsed)):0;if(!rows[index])return;
 if(source==="Formulario" && n===0 && Number(rows[index].cartazQty||0)>=1){pendingFormDeleteIndex=index;$("formDeleteModal").classList.remove("hidden");return;}
 rows[index].cartazQty=source==="Formulario"?Math.max(1,n):n;
 buildCarts();currentPage=Math.min(currentPage,Math.max(1,Math.ceil(carts.length/CARTS_PER_PAGE())));renderTable();updateStats();renderPrint();renderCOD();}
function money(v){return v?Number(v).toLocaleString("pt-BR",{style:"currency",currency:"BRL"}):"—"}
function changePage(delta){let pages=Math.max(1,Math.ceil(carts.length/CARTS_PER_PAGE()));currentPage=Math.min(pages,Math.max(1,currentPage+delta));renderPrint()}
function renderPrint(){let pages=Math.max(1,Math.ceil(carts.length/CARTS_PER_PAGE()));$("prevPage").disabled=currentPage<=1;$("nextPage").disabled=currentPage>=pages;$("pageSelect").innerHTML=Array.from({length:pages},(_,i)=>`<option value="${i+1}">Página ${i+1}</option>`).join("");$("pageSelect").value=currentPage;$("pageSelect").onchange=()=>{currentPage=+$("pageSelect").value;drawPage()};drawPage()}
function renderAllPrintPages(){let per=CARTS_PER_PAGE(),pages=Math.max(1,Math.ceil(carts.length/per));$("printAllArea").innerHTML=Array.from({length:pages},(_,i)=>`<div class="a4 print-page">${carts.slice(i*per,i*per+per).map(cartMarkup).join("")}</div>`).join("")}
function cartCodeMarkup(r){
  const resultEan=source==="Result" ? String(r.ean??"").trim() : "";
  if(source==="Formulario") return `<div class="cart-code"><div class="form-code-value">${esc(r.plu||"")}</div>${code39SVG(String(r.plu),190,34)}</div>`;
  return `<div class="cart-code">${resultEan?`<div class="ean">EAN ${esc(resultEan)}</div>`:""}<div class="plu">PLU ${esc(r.plu||"")}</div>${code39SVG(String(r.plu),190,34)}</div>`;
}
function cartMarkup(r){
  if(printFormat==="A4"||printFormat==="BOLSA") return a4PosterMarkup(r);
  if(source==="PBi" && mode==="padrao") return pbiCartMarkup(r);
  if(mode==="pack") return packCartMarkup(r);
  if(mode==="parcela") return parcelCartMarkup(r);
  const validityText=source==="Formulario" && r.formValidity ? `Oferta válida de ${formatDateBR(new Date())} até ${formatDateBR(r.formValidity)}, ou enquanto durar nossos estoques.` : r.validity;
  const percentMode=mode==="percentual";
  const isExtra=percentMode && percentType()==="cartao-extra";
  const percentLabel=isExtra ? "EXCLUSIVO CARTÃO EXTRA" : ((($("percentText")?.value||"").trim() || suggestedPercentText()).toUpperCase());
  const displayDe=percentMode ? Number(r.percentBasePrice||0) : Number(r.de||0);
  const hasDePor=percentMode ? displayDe>0 : (!!(r.de && r.price && Math.abs(Number(r.de)-Number(r.price))>0.004));
  const promoPhrase=percentMode ? "NESTA PROMOÇÃO, A UN. SAI POR" : ((hasDePor && [19,23,24].includes(Number(r.dyn)))?'NESTA PROMOÇÃO, A UN. SAI POR':'');
  const promoText=percentMode?percentLabel:(r.dynDesc||'');
  const wrappedExtra=isExtra?'promo-box-text--extra':'';
  const longClass=String(promoText).length>15?'promo-box-text--long':'';
  return `<article class="cartaz ${hasDePor?'has-de-por':'no-de-por'} ${percentMode?'percent-cartaz':''}">
    <div class="cart-top">
      <div class="dyn">${esc(r.dynName||'')}</div>
      <div class="mode-note">${esc(r.dynDesc||'')}</div>
    </div>
    <div class="cart-desc">${esc(r.desc||'')}</div>
    ${hasDePor?`<div class="cart-pricing"><div class="de-price"><span>DE:</span> <s class="price-value">${money(displayDe)}</s><small class="measure-unit">${esc(r.measureUnit||"cada")}</small></div><div class="promo-box"><svg class="promo-box-bg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="0" width="100" height="100" fill="#202124"></rect></svg><span class="promo-box-text ${longClass} ${wrappedExtra}">${esc(promoText)}</span></div><div class="promo-phrase">${promoPhrase}</div><div class="por-price"><span>POR:</span> <span class="price-value">${money(r.price)}</span><small class="measure-unit">${esc(r.measureUnit||"cada")}</small></div>${validityText?`<div class="validity-phrase">${esc(validityText)}</div>`:""}</div>`:`<div class="cart-pricing"><div class="price">${money(r.price)}<small class="measure-unit">${esc(r.measureUnit||"cada")}</small></div></div>`}
    ${cartCodeMarkup(r)}
  </article>`
}

function a4PosterMarkup(r){
  const promo=String(r.dynDesc||r.dynName||"OFERTA").trim() || "OFERTA";
  const validity=source==="Formulario" && r.formValidity ? `Oferta válida de ${formatDateBR(new Date())} até ${formatDateBR(r.formValidity)}, ou enquanto durar nossos estoques.` : (r.validity||"");
  const de=Number(r.de||0), por=Number(r.price||r.por||0);
  const hasDePor=de>0 && por>0 && Math.abs(de-por)>.004;
  const codeValue=source==="Formulario" ? String(r.plu||"") : String(r.ean||r.plu||"");
  const codeLabel=source==="Formulario" ? `PLU/EAN ${codeValue}` : `EAN ${String(r.ean||"")}  |  PLU ${String(r.plu||"")}`;
  const isBolsaFormat=printFormat==="BOLSA";
  const words=promo.toUpperCase().split(/\s+/);
  const lines=[]; let line="";
  if(isBolsaFormat){
    // No BOLSÃO o SVG é largo: manter a dinâmica em uma única linha.
    lines.push(promo.toUpperCase());
  }else{
    for(const word of words){const next=line?`${line} ${word}`:word;if(next.length>12 && line){lines.push(line);line=word}else line=next;}
    if(line)lines.push(line);
  }
  const lineHeight=lines.length>2?48:58;
  const firstY=95-(lines.length-1)*lineHeight/2;
  // No BOLSÃO, até 18 caracteres usam a mesma escala de OFERTA (88px).
  // Acima disso, a fonte diminui progressivamente sem quebrar a linha.
  const longestLine=Math.max(1,...lines.map(part=>part.length));
  const bolsaFontSize=longestLine<=18?88:Math.max(42,Math.floor(88*Math.pow(18/longestLine,0.72)));
  const promoFontSize=isBolsaFormat?bolsaFontSize:(lines.length===1?Math.max(68,Math.min(88,Math.floor(500/(longestLine*.58)))):Math.max(36,Math.min(46,Math.floor(390/(longestLine*.58)))));
  const promoSvgLines=lines.map((part,i)=>`<tspan x="260" y="${firstY+i*lineHeight}">${esc(part)}</tspan>`).join("");
  return `<article class="a4-poster ${hasDePor?'a4-has-de-por':'a4-regular'} ${Number(r.dyn)===10?'a4-dyn10':''}">
    <header class="a4-poster-head ${hasDePor?'a4-poster-head-offer':'a4-poster-head-regular'}"><h1>${esc(r.desc||"")}</h1>${hasDePor?`<div class="a4-dynamic-svg"><svg viewBox="0 0 520 190" role="img" aria-label="${esc(promo)}"><rect x="0" y="0" width="520" height="190" rx="5" fill="#111"/><text text-anchor="middle" dominant-baseline="middle" style="font-size:${promoFontSize}px!important">${promoSvgLines}</text></svg></div>`:""}</header>
    ${hasDePor
      ? `<section class="a4-poster-prices"><div class="a4-poster-price"><span>DE:</span><strong class="a4-price-strike ${String(money(de)).replace(/\D/g,"").length>=5?'a4-price-compact':''}">${money(de)}</strong><small>${esc(r.measureUnit||"cada")}</small></div><div class="a4-poster-price a4-poster-price-main"><span>POR:</span><strong class="${String(money(por)).replace(/\D/g,"").length>=5?'a4-price-compact':''}">${money(por)}</strong><small>${esc(r.measureUnit||"cada")}</small></div></section>`
      : `<section class="a4-poster-prices a4-poster-prices-single"><div class="a4-poster-price"><strong>${money(por)}</strong><small>${esc(r.measureUnit||"cada")}</small></div></section>`}
    ${validity?`<p class="a4-poster-validity">${esc(validity)}</p>`:""}
    <footer class="a4-poster-code"><div>${esc(codeLabel)}</div>${code39SVG(codeValue,520,34)}</footer>
  </article>`;
}
function pbiCartMarkup(r){
  const special=["a_partir","leve_pague","percentual"].includes(r.pbiType);
  const twoLines=!!r.pbiExclusive && special;
  const line=r.pbiLine||"OFERTA";
  const hasDePor=!!(r.de && r.price && Math.abs(Number(r.de)-Number(r.price))>0.004);
  const boxClass=twoLines?"pbi-box-two":"pbi-box-one";
  const boxHtml=twoLines
    ? `<div class="pbi-box-text"><span class="pbi-box-main">EXCLUSIVO CLUBE EXTRA</span><span class="pbi-box-line">${esc(line)}</span></div>`
    : `<div class="pbi-box-text"><span class="pbi-box-line">${esc(special?line:"OFERTA")}</span></div>`;
  const promoPhrase=special?"NESTA PROMOÇÃO, A UN. SAI POR":"";
  return `<article class="cartaz pbi-cartaz ${hasDePor?'has-de-por':'no-de-por'}">
    <div class="cart-top"><div class="dyn">${esc(line)}</div></div>
    <div class="cart-desc">${esc(r.desc||"")}</div>
    <div class="cart-pricing pbi-pricing">
      ${r.de?`<div class="de-price"><span>DE:</span> <s class="price-value">${money(r.de)}</s></div>`:""}
      <div class="pbi-promo-box ${boxClass}"><svg class="promo-box-bg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="0" width="100" height="100" fill="#202124"></rect></svg>${boxHtml}</div>
      ${promoPhrase?`<div class="promo-phrase">${promoPhrase}</div>`:""}
      <div class="por-price"><span>POR:</span> <span class="price-value">${money(r.price)}</span></div>
      ${r.validity?`<div class="validity-phrase">${esc(r.validity)}</div>`:""}
    </div>
    ${cartCodeMarkup(r)}
  </article>`;
}
function packCartMarkup(r){
  const club=Number(r.dyn)===20;
  const base=Number(r.packBasePrice||packPriceBase(r));
  const validity=r.packValidity||"";
  return `<article class="cartaz pack-cartaz">
    <div class="cart-top pack-top"></div>
    <div class="cart-desc">${esc(r.desc||'')}</div>
    ${club?`<div class="pack-club-note">EXCLUSIVO CLUBE EXTRA</div>`:""}
    <div class="cart-pricing pack-pricing">
      <div class="pack-base-price">${money(base)}</div>
      <div class="pack-box"><svg class="promo-box-bg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="0" width="100" height="100" fill="#202124"></rect></svg><span>NESTA EMBALAGEM,<br>A UND. SAI POR</span></div>
      <div class="pack-unit-price">${money(r.price)}</div>
      ${validity?`<div class="validity-phrase pack-validity">${esc(validity)}</div>`:""}
    </div>
    ${cartCodeMarkup(r)}
  </article>`;
}
function parcelCartMarkup(r){
  const club=Number(r.dyn)===20;
  const base=Number(r.parcelBasePrice||parcelPriceBase(r));
  const validity=r.parcelValidity||"";
  const parcelas=Math.max(1,Math.floor(num($("installments").value)||1));
  return `<article class="cartaz parcel-cartaz">
    <div class="cart-top parcel-top"></div>
    <div class="cart-desc">${esc(r.desc||'')}</div>
    ${club?`<div class="parcel-club-note">EXCLUSIVO CLUBE EXTRA</div>`:""}
    <div class="cart-pricing parcel-pricing">
      <div class="parcel-base-price">${money(base)}<small class="parcel-measure-unit">${esc(r.measureUnit||"cada")}</small></div>
      <div class="parcel-box"><svg class="promo-box-bg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="0" width="100" height="100" fill="#202124"></rect></svg><div class="parcel-box-text"><span class="parcel-box-highlight">EM ${parcelas}x SEM JUROS</span><span class="parcel-box-sub">NOS CARTÕES DE CRÉDITO</span></div></div>
      <div class="parcel-unit-price">${money(r.price)}<small class="parcel-measure-unit">A parcela</small></div>
      ${validity?`<div class="validity-phrase parcel-validity">${esc(validity)}</div>`:""}
    </div>
    ${cartCodeMarkup(r)}
  </article>`;
}
function drawPage(){let per=CARTS_PER_PAGE(),start=(currentPage-1)*per,a=carts.slice(start,start+per);$("pageInfo").textContent=`${a.length} cartaz(es) nesta página`;$("printArea").innerHTML=a.map(cartMarkup).join("")}
function esc(v){return String(v??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[m]));}
function renderCOD(){
  const a=rows.filter(r=>r.plu).slice().sort((x,y)=>{
    const ca=String(x.category||"Sem categoria").trim().localeCompare(String(y.category||"Sem categoria").trim(),"pt-BR",{sensitivity:"base"});
    if(ca!==0)return ca;
    return String(x.desc||"").localeCompare(String(y.desc||""),"pt-BR",{sensitivity:"base"});
  });
  let html=source==="Formulario"?'<thead><tr><th>DESCRIÇÃO</th><th>CÓDIGO DE BARRAS</th><th>PLU/EAN</th></tr></thead><tbody>':'<thead><tr><th>DESCRIÇÃO</th><th>CÓDIGO DE BARRAS</th><th>PLU</th></tr></thead><tbody>';
  let lastCat=null;
  for(const r of a.slice(0,1000)){
    const cat=String(r.category||"Sem categoria").trim()||"Sem categoria";
    if(cat!==lastCat){html+=`<tr class="cod-category"><td colspan="3">${esc(cat)}</td></tr>`;lastCat=cat;}
    html+=`<tr><td class="cod-desc">${esc(r.desc||"")}</td><td class="code39-cell">${code39SVG(String(r.plu),260,42)}</td><td class="cod-plu">${esc(r.plu)}</td></tr>`;
  }
  html+='</tbody>';
  const codTableEl=$("codTable");
  if(codTableEl) codTableEl.innerHTML=html;

  // Impressão COD v111: agrupar por Nome Subcateg. e quebrar somente entre linhas completas.
  // Um cartão/linha de cinco produtos nunca é dividido entre folhas.
  const columns = 5;
  const pageUsableHeight = 275; // A4 retrato: 297 mm menos margens/paginação
  const cardRowHeight = 24;
  const rowGap = 1.5;
  const categoryHeadingHeight = 5;
  const categoryBlockGap = 2;
  const pages = [];
  let pageBlocks = [];
  let usedHeight = 0;

  const pushCodPage = () => {
    if (pageBlocks.length) pages.push(pageBlocks);
    pageBlocks = [];
    usedHeight = 0;
  };

  const groups = [];
  for (const r of a) {
    const category = String(r.category || "Sem categoria").trim() || "Sem categoria";
    let group = groups[groups.length - 1];
    if (!group || group.category !== category) {
      group = { category, items: [] };
      groups.push(group);
    }
    group.items.push(r);
  }

  for (const group of groups) {
    let offset = 0;
    let showHeading = true;

    while (offset < group.items.length) {
      const gapBefore = pageBlocks.length ? categoryBlockGap : 0;
      const headingHeight = showHeading ? categoryHeadingHeight : 0;
      const minHeight = gapBefore + headingHeight + cardRowHeight;

      // Se não couber ao menos uma linha inteira, começa uma nova página.
      if (usedHeight + minHeight > pageUsableHeight && pageBlocks.length) {
        pushCodPage();
      }

      const currentGap = pageBlocks.length ? categoryBlockGap : 0;
      const currentHeading = showHeading ? categoryHeadingHeight : 0;
      const remainingHeight = pageUsableHeight - usedHeight - currentGap - currentHeading;
      const rowsFit = Math.floor((remainingHeight + rowGap) / (cardRowHeight + rowGap));

      if (rowsFit < 1) {
        pushCodPage();
        continue;
      }

      const remainingItems = group.items.length - offset;
      const rowsNeeded = Math.ceil(remainingItems / columns);
      const rowsThisChunk = Math.min(rowsNeeded, rowsFit);
      const take = Math.min(remainingItems, rowsThisChunk * columns);
      const batch = group.items.slice(offset, offset + take);

      const cards = batch.map(r =>
        `<div class="cod-print-item">
          <div class="cod-print-desc">${esc(r.desc || "")}</div>
          ${code39SVG(String(r.plu), 150, 28)}
          <div class="cod-print-plu">${source==="Formulario"?esc(r.plu):`PLU ${esc(r.plu)}`}</div>
        </div>`
      ).join("");

      pageBlocks.push(
        `<section class="cod-print-category-block">
          ${showHeading ? `<div class="cod-print-category">${esc(group.category)}</div>` : ""}
          <div class="cod-print-items-grid">${cards}</div>
        </section>`
      );

      const rowsUsed = Math.ceil(batch.length / columns);
      usedHeight += currentGap + currentHeading +
        rowsUsed * cardRowHeight + Math.max(0, rowsUsed - 1) * rowGap;

      offset += take;
      showHeading = false; // Se a categoria continuar na próxima folha, não repetir o título.

      if (offset < group.items.length) {
        pushCodPage();
      }
    }
  }

  if (pageBlocks.length) pages.push(pageBlocks);
  const total = pages.length || 1;
  const codPrintEl = $("codPrintArea");
  if (!codPrintEl) {
    console.error("Área COD não encontrada (#codPrintArea).");
    return;
  }
  codPrintEl.innerHTML = pages.map((blocks, i) =>
    `<section class="cod-print-page">
      <div class="cod-print-page-content">${blocks.join("")}</div>
      <div class="cod-print-page-number">${i + 1}/${total}</div>
    </section>`
  ).join("");
}

function printAllSections(){
  applyPrintPageRule();
  if(!carts.length){alert("Gere os cartazes primeiro.");return}
  renderAllPrintPages();
  // Durante "Imprimir todas", somente #printAllArea pode participar do fluxo
  // de impressão. display inline !important vence regras legadas por formato.
  $("printArea").style.setProperty("display","none","important");
  $("printAllArea").style.setProperty("display","block","important");
  document.body.classList.add("printing-all");
  document.body.classList.toggle("printing-a6",printFormat==="A6");
  document.body.classList.toggle("printing-a7",printFormat==="A7");
  document.body.classList.toggle("printing-a4",printFormat==="A4");
  document.body.classList.toggle("printing-bolsa",printFormat==="BOLSA");
  document.documentElement.classList.toggle("printing-a6",printFormat==="A6");
  document.documentElement.classList.toggle("printing-a7",printFormat==="A7");
  document.documentElement.classList.toggle("printing-a4",printFormat==="A4");
  document.documentElement.classList.toggle("printing-bolsa",printFormat==="BOLSA");
  window.print();
}

// Code 39 em SVG: não depende de fonte instalada no Android/Windows.
const CODE39={
  "0":"nnnwwnwnn","1":"wnnwnnnnw","2":"nnwwnnnnw","3":"wnwwnnnnn","4":"nnnwwnnnw","5":"wnnwwnnnn","6":"nnwwwnnnn","7":"nnnwnnwnw","8":"wnnwnnwnn","9":"nnwwnnwnn",
  "A":"wnnnnwnnw","B":"nnwnnwnnw","C":"wnwnnwnnn","D":"nnnnwwnnw","E":"wnnnwwnnn","F":"nnwnwwnnn","G":"nnnnnwwnw","H":"wnnnnwwnn","I":"nnwnnwwnn","J":"nnnnwwwnn",
  "K":"wnnnnnnww","L":"nnwnnnnww","M":"wnwnnnnwn","N":"nnnnwnnww","O":"wnnnwnnwn","P":"nnwnwnnwn","Q":"nnnnnnwww","R":"wnnnnnwwn","S":"nnwnnnwwn","T":"nnnnwnwwn",
  "U":"wwnnnnnnw","V":"nwwnnnnnw","W":"wwwnnnnnn","X":"nwnnwnnnw","Y":"wwnnwnnnn","Z":"nwwnwnnnn",
  "-":"nwnnnnwnw",".":"wwnnnnwnn"," ":"nwwnnnwnn","$":"nwnwnwnnn","/":"nwnwnnnwn","+":"nwnnnwnwn","%":"nnnwnwnwn","*":"nwnnwnwnn"
};
function code39SVG(value,width=220,height=44){
  const text=`*${String(value).toUpperCase()}*`;
  let units=0; for(const ch of text){const p=CODE39[ch]||CODE39[" "]; for(const c of p)units+=c==="w"?3:1; units+=1;}
  const quiet=10, total=units+quiet*2, scale=Math.max(1,width/total);
  let x=quiet*scale, bars=[];
  for(const ch of text){const p=CODE39[ch]||CODE39[" "]; for(let i=0;i<p.length;i++){const w=(p[i]==="w"?3:1)*scale; if(i%2===0)bars.push(`<rect x="${x.toFixed(2)}" y="0" width="${w.toFixed(2)}" height="${height}"/>`); x+=w;} x+=scale;}
  const vb=total*scale;
  return `<svg class="barcode-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vb.toFixed(2)} ${height}" width="100%" height="${height}" preserveAspectRatio="none" aria-label="Code 39 ${String(value)}"><rect width="100%" height="100%" fill="white"/>${bars.join("")}</svg>`;
}
