import {chave,validarAssociacoes,importarAssociacoes,exportarAssociacoes} from './digressao-054.mjs';
import {abrirSessao} from './sessao.mjs';
import {validar} from './motor.mjs';
const el=id=>document.getElementById(id);
const linhas=id=>el(id).value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
const status=s=>{el('status').textContent=s;};
let sessao, revisao=0, preparado=null, timer, associacoes=[];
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
  const d={modo,estilo:Number(el('estilo').value),nexo:el('nexo').value,extensao:el('ext').value,
    obrigatorios:linhas('termos'),mencoes:linhas('mencoes'),associacoes:structuredClone(associacoes)};
  if(modo==='profissional'){Object.assign(d,{procedimento:el('proc').value,formato:el('shape').value,produtos:[...el('prod').querySelectorAll(':checked')].map(x=>x.value)});for(const k of ['cor','efeito','acabamento'])d[k]=el(k).value.trim();d.obrigatorios=[...new Set([...d.obrigatorios,...['cor','efeito','acabamento'].map(k=>d[k]).filter(Boolean)])];}
  if(el('entrada').value==='textoBase')d.textoBase=el('contexto').value;
  else d.palavras=linhas('contexto');
  return d;
}
function statusAssoc(s){el('assocStatus').textContent=s}
function editarAssoc(){
 const row=associacoes.find(x=>chave(x.termo)===el('assocLista').value);
 el('assocTermo').value=row?.termo??'';el('assocRelacoes').value=row?.associacoes.join('\n')??'';
 el('assocSignificado').value=row?.significado??'';el('assocOrientacao').value=row?.orientacao??'';
 el('assocExcluir').disabled=!row;
}
function carregarAssoc(lista,selecionado=''){
 associacoes=lista;
 el('assocLista').replaceChildren(new Option('Novo termo',''),...lista.map(x=>new Option(x.termo,chave(x.termo))));
 el('assocLista').value=lista.some(x=>chave(x.termo)===selecionado)?selecionado:'';editarAssoc();
}
async function alterarAssoc(fn,selecionado,msg){
 const lista=await sessao.editarAssociacoes(fn);carregarAssoc(lista,selecionado);invalidar();preparar();statusAssoc(msg);
}
el('assocLista').onchange=editarAssoc;
el('assocSalvar').onclick=async()=>{
 try{
  const antigo=el('assocLista').value;
  const [novo]=validarAssociacoes([{termo:el('assocTermo').value,associacoes:linhas('assocRelacoes'),significado:el('assocSignificado').value,orientacao:el('assocOrientacao').value}]);
  const k=chave(novo.termo);
  if(associacoes.some(x=>chave(x.termo)===k&&k!==antigo)&&!confirm('Substituir o termo já cadastrado?'))return;
  await alterarAssoc(a=>[...a.filter(x=>![antigo,k].includes(chave(x.termo))),novo],k,'Associação salva neste dispositivo.');
 }catch(e){statusAssoc(e.message)}
};
el('assocExcluir').onclick=async()=>{
 const k=el('assocLista').value;if(!k||!confirm('Excluir esta associação do seu catálogo?'))return;
 try{await alterarAssoc(a=>a.filter(x=>chave(x.termo)!==k),'','Associação excluída.')}catch(e){statusAssoc(e.message)}
};
el('assocExportar').onclick=async()=>{
 try{await navigator.clipboard.writeText(exportarAssociacoes(associacoes));statusAssoc('Catálogo copiado. Guarde o JSON para importar em outro dispositivo.')}catch(e){statusAssoc(e.message)}
};
el('assocImportar').onclick=async()=>{
 try{
  const novos=importarAssociacoes(el('assocImportarTexto').value);
  const chaves=new Set(novos.map(x=>chave(x.termo)));
  if(associacoes.some(x=>chaves.has(chave(x.termo)))&&!confirm('Substituir os termos de mesmo nome pelos dados importados? Os outros serão mantidos.'))return;
  await alterarAssoc(a=>[...a.filter(x=>!chaves.has(chave(x.termo))),...novos],'','Catálogo importado e mesclado.');
  el('assocImportarTexto').value='';
 }catch(e){statusAssoc(e.message)}
};
const nomesEstilo=['Predominantemente pseudológica','Pseudológica com devaneios','Equilíbrio entre estilos','Devaneio com pseudológica','Predominantemente devaneio'];
function atualizarEstilo(salvar=false){
 const n=Number(el('estilo').value),nome=nomesEstilo[n-1];
 el('estiloTexto').textContent=nome;el('estilo').setAttribute('aria-valuetext',nome);
 el('estiloPseudo').style.width=(100-(n-1)*25)+'%';
 if(salvar)try{localStorage.setItem('qs.estilo.v1',String(n))}catch{}
}
el('estilo').addEventListener('input',()=>atualizarEstilo(true));
try{const anterior=Number(localStorage.getItem('qs.estilo.v1'));if(Number.isInteger(anterior)&&anterior>=1&&anterior<=5)el('estilo').value=String(anterior)}catch{}
atualizarEstilo();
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
  const estilo=el('estilo').value;invalidar();el('f').reset();el('estilo').value=estilo;atualizarEstilo();modo();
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
      const avaliar=document.createElement('details');
      const abrir=document.createElement('summary');abrir.textContent='Avaliar';
      const rotulo=document.createElement('label');rotulo.htmlFor='corrigir'+(i+1);rotulo.textContent='Como você escreveria?';
      const ed=document.createElement('textarea');ed.id=rotulo.htmlFor;ed.rows=5;ed.value=x.texto;
      const rotObs=document.createElement('label');rotObs.htmlFor='observacao'+(i+1);rotObs.textContent='Observação (opcional)';
      const obs=document.createElement('textarea');obs.id=rotObs.htmlFor;obs.rows=2;
      const enviar=document.createElement('button');enviar.type='button';enviar.className='secondary';enviar.textContent='Copiar avaliação completa';
      const id=globalThis.crypto?.randomUUID?.()??Date.now()+'-'+i;
      const geradoEm=new Date().toISOString();
      const entradaOriginal=structuredClone(d);delete entradaOriginal.associacoes;
      enviar.onclick=async()=>{
        if(!ed.value.trim()){status('Escreva a versão corrigida.');return}
        const pacote={schema:'quase-sentido.avaliacao.v1',id,geradoEm,avaliadoEm:new Date().toISOString(),projeto:'Quase Sentido',motor:x.versao,pwa:'0.1.5',opcao:i+1,entrada:entradaOriginal,original:x.texto,corrigido:ed.value,observacao:obs.value,metadados:{estilo:x.estilo,estiloReal:x.estiloReal,ideia:x.ideia,estrutura:x.estrutura,mecanismos:x.mecanismos,regras:x.regras,composicao:x.composicao,abertura:x.abertura,ramo:x.ramo,termosSemAssociacao:x.termosSemAssociacao??[],percursos:x.percursos??[],associacoesUsadas:x.associacoesUsadas??[]},protocolo:'Analisar conforme a Matriz Quase Sentido vigente. Preservar original e parâmetros, distinguir preferência de defeito, identificar regra e mecanismo causais, propor correção geral, validar regressões, registrar aprovação e implementação separadamente. Não assumir que toda correção é regra universal; não publicar dados da avaliação.'};
        try{await navigator.clipboard.writeText(JSON.stringify(pacote,null,2));status('Avaliação completa copiada. Envie ao chat do projeto.')}catch(e){status(e.message)}
      };
      avaliar.append(abrir,rotulo,ed,rotObs,obs,enviar);
      card.append(title,out,copy,avaliar);return card;
    });
    el('resultados').replaceChildren(...cards);el('gerar').textContent='Gerar 3 novas legendas';
    const sem=[...new Set(r.flatMap(x=>x.termosSemAssociacao??[]))];
    status([r.some(x=>x.repetido)?'Alguma opção já apareceu no histórico.':'',sem.length?'Associação específica ainda não cadastrada: '+sem.join(', ')+'.':''].filter(Boolean).join(' '));
    el('resultados').dataset.preparado=String(entrega.preparado);el('resultados').dataset.latencia=String(Math.round(performance.now()-inicio));preparar();
  }catch(e){if(rev===revisao)status(e.message);}
  finally{el('gerar').disabled=false;}
};
try{
  sessao=await abrirSessao();aplicarCatalogo(await sessao.catalogo());carregarAssoc(await sessao.associacoes());el('assocControles').disabled=false;
  el('controles').disabled=false;preparar();
  if('serviceWorker' in navigator){
    try{await navigator.serviceWorker.register('./sw.js');await navigator.serviceWorker.ready;}
    catch{status('Geração disponível. O cache para reabertura offline falhou.');}
  }
}catch(e){status('Não foi possível abrir o armazenamento local. '+e.message);}
