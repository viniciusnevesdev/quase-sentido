import {validarAssociacoes} from './digressao-054.mjs';
import {gerar,gerarVariacoes,validar} from './motor.mjs';
import {listaEntrada} from './entrada.mjs';
const padrao={produtos:[],formatos:['quadrado','oval','amendoado','bailarina','stiletto','redondo']};
export async function abrirSessao(idb=globalThis.indexedDB,nome='quase-sentido.pwa.1'){
  if(!idb)throw Error('Armazenamento local indisponível.');
  const db=await new Promise((resolve,reject)=>{
    const pedido=idb.open(nome,1);
    pedido.onupgradeneeded=()=>pedido.result.createObjectStore('dados');
    pedido.onsuccess=()=>resolve(pedido.result);
    pedido.onerror=()=>reject(pedido.error);
  });
  db.onversionchange=()=>db.close();
  function transacao(chave,modo,operar){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('dados',modo), tabela=tx.objectStore('dados');
      const ler=tabela.get(chave);
      let resposta,falha;
      ler.onsuccess=()=>{
        try{
          const {valor,retorno}=operar(ler.result);
          resposta=retorno;
          if(modo==='readwrite') tabela.put(valor,chave);
        }catch(e){falha=e;tx.abort();}
      };
      tx.oncomplete=()=>resolve(resposta);
      tx.onabort=()=>reject(falha??tx.error??Error('Gravação local interrompida.'));
      tx.onerror=()=>{}; // onabort conserva a causa e também abrange falha de commit.
    });
  }
  return {
    associacoes:()=>transacao('associacoes','readonly',a=>({retorno:validarAssociacoes(a??[])})),
    editarAssociacoes:operar=>transacao('associacoes','readwrite',a=>{
      const valor=validarAssociacoes(operar(validarAssociacoes(a??[])));return {valor,retorno:valor};
    }),
    catalogo:()=>transacao('catalogo','readonly',anterior=>({retorno:anterior??structuredClone(padrao)})),
    salvarCatalogo:({produtos,formatos})=>{
      const valor={produtos:listaEntrada(produtos,'produtos',500),formatos:listaEntrada(formatos,'formatos',500)};
      return transacao('catalogo','readwrite',()=>({valor,retorno:valor}));
    },
    gerar:(entrada,opcoes={})=>transacao('historico','readwrite',anterior=>{
      const h=anterior??[],r=gerar(entrada,{...opcoes,historico:h});
      const {texto,ideia,estrutura,humor,foco,nexo,abertura,composicao}=r;
      return {valor:[...h,{texto,ideia,estrutura,humor:[humor[0]],foco,nexo,abertura,composicao}].slice(-256),retorno:r};
    }),
    gerarVariacoes:(entrada,opcoes={})=>transacao('historico','readwrite',anterior=>{
      const h=anterior??[],r=gerarVariacoes(entrada,{...opcoes,historico:h});
      return {valor:[...h,...r.map(({texto,ideia,estrutura,humor,foco,nexo,abertura,composicao})=>({texto,ideia,estrutura,humor:[humor[0]],foco,nexo,abertura,composicao}))].slice(-256),retorno:r};
    }),
    prepararLote:(entrada)=>transacao('historico','readonly',anterior=>{
      const h=anterior??[];
      return {retorno:{chave:JSON.stringify(entrada),historico:JSON.stringify(h),resultados:gerarVariacoes(entrada,{historico:h})}};
    }),
    entregarLote:(entrada,lote)=>transacao('historico','readwrite',anterior=>{
      const h=anterior??[];
      const pronto=lote?.chave===JSON.stringify(entrada)&&lote.historico===JSON.stringify(h)&&lote.resultados?.length===3&&new Set(lote.resultados.map(x=>x.texto)).size===3&&lote.resultados.every(x=>validar(x.texto,entrada).ok);
      const r=pronto?lote.resultados:gerarVariacoes(entrada,{historico:h});
      return {valor:[...h,...r.map(({texto,ideia,estrutura,humor,foco,nexo,abertura,composicao})=>({texto,ideia,estrutura,humor:[humor[0]],foco,nexo,abertura,composicao}))].slice(-256),retorno:{resultados:r,preparado:!!pronto}};
    }),
    limparHistorico:()=>transacao('historico','readwrite',()=>({valor:[]})),
    fechar:()=>db.close()
  };
}
