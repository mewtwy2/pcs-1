const $=id=>document.getElementById(id);
const ler=(k,p)=>{try{return JSON.parse(localStorage.getItem(k))||p}catch(e){return p}};
const gravar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
let D=ler("rascunho",structuredClone(window.DADOS)),M=ler("marcas",{});
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function topo(){document.querySelector(".logo").textContent=D.logo;document.documentElement.style.setProperty("--rose",D.cor)}
function relogio(){const d=new Date(),h=d.getHours();$("hora").textContent=(h>=5&&h<12?"Bom dia":h>=12&&h<18?"Boa tarde":"Boa noite")+", "+d.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}
topo();relogio();setInterval(relogio,1000);
const pag=document.body.dataset.p;
$("data").textContent=new Date().toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"});
document.querySelector(`nav a[href="${pag}"]`).setAttribute("aria-current","page");

if(pag==="index.html"){
  const n=s=>D.cards.filter(c=>M[c.id]===s),t=D.cards.length,tem=n("tenho").length,q=n("quero");
  $("resumo").textContent=`Você já tem ${tem} de ${t} cards e procura ${q.length}.`;
  $("desejos").innerHTML=q.slice(0,4).map(c=>`<div class="row"><span>${esc(c.m)}</span><small>${esc(c.a)}</small></div>`).join("")||'<p class="empty">Marque “Quero” em um card para ele aparecer aqui.</p>';
  $("stats").innerHTML=[[t,"Cards no site"],[tem,"Na coleção"],[q.length,"Procurando"],[(t?Math.round(tem*100/t):0)+"%","Completo"]].map(([v,l])=>`<div class="box"><strong>${v}</strong>${l}</div>`).join("");
  $("nota").value=ler("nota","");$("nota").oninput=e=>gravar("nota",e.target.value);
  $("titulo").textContent=D.titulo;$("sub").textContent=D.sub;
  $("secoes").innerHTML=D.secoes.map(s=>`<section class="box"><h2>${esc(s.t)}</h2>${esc(s.x)}</section>`).join("");
}
if(pag==="colecao.html"){
  $("a").innerHTML='<option value="">Todos os álbuns</option>'+[...new Set(D.cards.map(c=>c.a))].map(a=>`<option>${esc(a)}</option>`).join("");
  const draw=()=>{
    const v=D.cards.filter(c=>(!$("a").value||c.a===$("a").value)&&(!$("m").value||M[c.id]===$("m").value)&&c.m.toLowerCase().includes($("q").value.toLowerCase()));
    $("count").textContent=v.length+(v.length===1?" photocard":" photocards");
    $("grid").innerHTML=v.map(c=>`<article class="pc"><div class="photo">${c.img?`<img src="${esc(c.img)}" alt="${esc(c.m)}">`:esc(c.m[0])}</div><b>${esc(c.m)}</b><small>${esc(c.g)}, ${esc(c.a)}</small>${["tenho","quero"].map(s=>`<button data-id="${esc(c.id)}" data-s="${s}" aria-pressed="${M[c.id]===s}">${s==="tenho"?"Tenho":"Quero"}</button>`).join(" ")}</article>`).join("")||'<p class="empty">Nenhum card com esses filtros.</p>';
  };
  ["a","m","q"].forEach(i=>$(i).oninput=draw);
  $("grid").onclick=e=>{const b=e.target.closest("button");if(!b)return;M[b.dataset.id]=M[b.dataset.id]===b.dataset.s?"":b.dataset.s;gravar("marcas",M);draw()};
  draw();
}
if(pag==="dev.html"){
  const salvar=()=>{$("msg").textContent=gravar("rascunho",D)?"Rascunho salvo neste navegador.":"Sem espaço no navegador. Baixe o dados.js agora para não perder.";topo();listas()};
  const linha=(n,k,i)=>`<div class="row"><span>${esc(n)}</span><button data-k="${k}" data-i="${i}">Excluir</button></div>`;
  const listas=()=>{$("lc").innerHTML=D.cards.map((c,i)=>linha(c.m+", "+c.a,"cards",i)).join("");$("ls").innerHTML=D.secoes.map((s,i)=>linha(s.t,"secoes",i)).join("")};
  document.querySelectorAll("input[data-k],textarea[data-k]").forEach(el=>{el.value=D[el.dataset.k];el.oninput=()=>{D[el.dataset.k]=el.value;salvar()}});
  document.querySelector("main").addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(b&&confirm("Excluir este item?")){D[b.dataset.k].splice(b.dataset.i,1);salvar()}});
  $("addc").onclick=async()=>{
    const m=$("nm").value.trim();if(!m){$("msg").textContent="Escreva o nome do card.";return}
    let img="";const f=$("nf").files[0];
    if(f){try{const b=await createImageBitmap(f),cv=document.createElement("canvas");cv.width=400;cv.height=600;const k=Math.max(400/b.width,600/b.height);cv.getContext("2d").drawImage(b,(400-b.width*k)/2,(600-b.height*k)/2,b.width*k,b.height*k);img=cv.toDataURL("image/jpeg",.8)}catch(e){$("msg").textContent="Não consegui ler essa foto.";return}}
    D.cards.push({id:"c"+Date.now(),m,g:$("ng").value,a:$("na").value,img});$("nm").value=$("nf").value="";salvar();
  };
  $("adds").onclick=()=>{const t=$("st").value.trim();if(!t){$("msg").textContent="Escreva o título da seção.";return}D.secoes.push({t,x:$("sx").value});$("st").value=$("sx").value="";salvar()};
  $("baixar").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["window.DADOS="+JSON.stringify(D)],{type:"text/javascript"}));a.download="dados.js";a.click()};
  $("reset").onclick=()=>{if(confirm("Descartar as alterações deste navegador?")){try{localStorage.removeItem("rascunho")}catch(e){}location.reload()}};
  listas();
}
