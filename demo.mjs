import {abrirSessao} from './sessao.mjs';
import {validar} from './motor.mjs';
const el=id=>document.getElementById(id);
const linhas=id=>el(id).value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
const status=s=>{el('status').textContent=s;};
let sessao, revisao=0, preparado=null, timer;
function preparar(){
  clearTimeout(timer);preparado=null;if(!sessao)return;
  const rev=revisao,d=entrada(),chave=JSON.stringify(d);
  timer=setTimeout(async()=>{
    try{const lote=await sessao.prepararLote(d);if(rev===revisao&&JSON.stringify(entrada())===chave)preparado=lote;}catch{}
  },120);
}
function invalidar(){
  revisao++;clearTimeout(timer);preparado=null;el('resultados').replaceChildren();el('gerar').textContent='Gerar 3 legendas';
}
function aplicarCatalogo(c){
  const usados=new Set([...el('prod').querySelectorAll('input:checked')].map(x=>x.value));
  const formato=el('shape').value;
  el('prod').replaceChildren(...c.produtos.map(nome=>{
    const linha=document.createElement('label'), caixa=document.createElement('input');
    caixa.type='checkbox';caixa.value=nome;caixa.checked=usados.has(nome);
    linha.append(caixa,document.createTextNode(' '+nome));return linha;
  }));
  el('shape').replaceChildren(new Option('Não informar',''),...c.formatos.map(x=>new Option(x,x)));
  if(!c.produtos.length){const p=document.createElement('p');p.className='muted';p.textContent='Adicione os seus produtos no catálogo.';el('prod').append(p);}
  if(c.formatos.includes(formato))el('shape').value=formato;
  el('editarProdutos').value=c.produtos.join('\n');el('editarFormatos').value=c.formatos.join('\n');
}
function entrada(){
  const modo=el('modo').value;
  const d={modo,nexo:el('nexo').value,extensao:el('ext').value,
    obrigatorios:linhas('termos'),mencoes:linhas('mencoes')};
  if(modo==='profissional'){Object.assign(d,{procedimento:el('proc').value,formato:el('shape').value,produtos:[...el('prod').querySelectorAll(':checked')].map(x=>x.value)});d.obrigatorios=[...new Set([...d.obrigatorios,...['cor','efeito','acabamento'].map(id=>el(id).value.trim()).filter(Boolean)])];}
  if(el('entrada').value==='textoBase')d.textoBase=el('contexto').value;
  else d.palavras=linhas('contexto');
  return d;
}
function modo(){el('prof').hidden=el('modo').value!=='profissional';}
el('f').addEventListener('input',()=>{invalidar();preparar();});
el('modo').onchange=modo;
el('salvar').onclick=async()=>{
  invalidar();
  try{
    const c=await sessao.salvarCatalogo({produtos:linhas('editarProdutos'),formatos:linhas('editarFormatos')});
    aplicarCatalogo(c);el('editor').open=false;status('Catálogo salvo neste dispositivo.');preparar();
  }catch(e){status(e.message);}
};
el('novo').onclick=async()=>{
  invalidar();el('f').reset();modo();
  try{aplicarCatalogo(await sessao.catalogo());el('shape').value='';for(const item of el('prod').querySelectorAll('input'))item.checked=false;status('Campos prontos para outro texto.');preparar();}
  catch(e){status(e.message);}
};
el('limpar').onclick=async()=>{
  if(!confirm('Limpar apenas o histórico de variação? O catálogo será mantido.'))return;try{await sessao.limparHistorico();invalidar();preparar();status('Histórico de variação apagado.');}catch(e){status(e.message);}
};
el('f').onsubmit=async e=>{
  e.preventDefault();const lote=preparado;invalidar();const rev=revisao,d=entrada(),inicio=performance.now();
  el('gerar').disabled=true;status('Gerando 3 opções…');
  try{
    const entrega=await sessao.entregarLote(d,lote),r=entrega.resultados;
    if(rev!==revisao)return;
    if(r.length!==3||new Set(r.map(x=>x.texto)).size!==3||!r.every(x=>validar(x.texto,d).ok))throw Error('As opções falharam na verificação final.');
    const cards=r.map((x,i)=>{
      const card=document.createElement('article');card.className='opcao';
      const title=document.createElement('h2');title.textContent='Opção '+(i+1);
      const out=document.createElement('pre');out.id='saida'+(i+1);out.textContent=x.texto;
      const copy=document.createElement('button');copy.type='button';copy.className='secondary';copy.id='copy'+(i+1);copy.textContent='Copiar opção '+(i+1);
      copy.onclick=async()=>{
        try{if(rev!==revisao||!validar(x.texto,d).ok)throw Error('Gere um texto válido.');
          await navigator.clipboard.writeText(x.texto);status('Opção '+(i+1)+' copiada.');
        }catch(e){status(e.message);}
      };
      card.append(title,out,copy);return card;
    });
    el('resultados').replaceChildren(...cards);el('gerar').textContent='Gerar 3 novas legendas';
    status(r.some(x=>x.repetido)?'Alguma opção já apareceu no histórico.':'');
    el('resultados').dataset.preparado=String(entrega.preparado);el('resultados').dataset.latencia=String(Math.round(performance.now()-inicio));preparar();
  }catch(e){if(rev===revisao)status(e.message);}
  finally{el('gerar').disabled=false;}
};
try{
  sessao=await abrirSessao();aplicarCatalogo(await sessao.catalogo());
  el('controles').disabled=false;preparar();
  if('serviceWorker' in navigator){
    try{await navigator.serviceWorker.register('./sw.js');await navigator.serviceWorker.ready;}
    catch{status('Geração disponível. O cache para reabertura offline falhou.');}
  }
}catch(e){status('Não foi possível abrir o armazenamento local. '+e.message);}
