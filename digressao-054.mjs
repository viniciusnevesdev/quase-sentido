// Graph of local associations. Edges, not complete prewritten captions.
import {campo,contas,EntradaInvalida} from './entrada.mjs';
export const chave=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('pt-BR').trim().replace(/\s+/gu,' ');
const pick=(xs,r)=>xs[Math.floor(r()*xs.length)];
const unique=xs=>[...new Set(xs)];
const fail=m=>{throw new EntradaInvalida('associacoes',m)};
const atom=(v,n,limit)=>{
 const s=campo(v,n);
 if(s.length>limit||/[\r\n<>]/u.test(s)||contas(s).length)fail('Revise '+n+': use uma expressão curta, sem marcações ou linhas extras.');
 return s;
};
export function validarAssociacoes(a=[]){
 if(!Array.isArray(a)||a.length>200)fail('Use até 200 termos no catálogo de associações.');
 const seen=new Set();
 return a.map(o=>{
  if(!o||typeof o!=='object'||Array.isArray(o))fail('Registro de associação inválido.');
  const termo=atom(o.termo,'termo',120);
  if(!termo||/[.!?;:]$/u.test(termo)||seen.has(chave(termo)))fail('Termos vazios ou duplicados.');
  seen.add(chave(termo));
  if(!Array.isArray(o.associacoes)||o.associacoes.length<1||o.associacoes.length>12)fail('Informe de 1 a 12 associações por termo.');
  const associacoes=unique(o.associacoes.map(x=>atom(x,'associação',120)));
  if(associacoes.some(x=>!x||chave(x)===chave(termo)||/[.!?;:]$/u.test(x)))fail('Use associações distintas do termo e sem pontuação final.');
  const significado=typeof o.significado==='string'?o.significado.trim():'';
  const orientacao=typeof o.orientacao==='string'?o.orientacao.trim():'';
  if(significado.length>600||orientacao.length>600)fail('Notas limitadas a 600 caracteres.');
  return {termo,associacoes,significado,orientacao};
 });
}
export function importarAssociacoes(texto){
 let p;try{p=JSON.parse(texto)}catch{fail('JSON inválido. Copie um catálogo exportado pelo aplicativo.')}
 if(p?.schema!=='quase-sentido.associacoes.v1')fail('Formato de catálogo incompatível.');
 return validarAssociacoes(p.registros);
}
export const exportarAssociacoes=a=>JSON.stringify({schema:'quase-sentido.associacoes.v1',registros:validarAssociacoes(a)},null,2);
const edges={};
const add=(from,to,...frases)=>{(edges[from]??=[]).push({to,frases})};
add('amendoa','sal','As amêndoas laminadas com um pouquinho de sal são uma coisa maravilhosa.','E aquelas amêndoas com salzinho? Gosto bastante dessa ideia.');
add('amendoa','feira','Amêndoa é uma daquelas coisas que me fazem querer dar uma olhada numa feira de alimentos.','Já comecei a pensar nas bancas de castanhas da feira.');
add('sal','batata','Imagina uma batata frita sem sal? Uma coisa tão importante e tão pequena.','Aliás, o sal faz uma diferença danada numa batata frita.');
add('sal','cozinha','O sal tem uma responsabilidade enorme na cozinha, considerando o tamanho de um grão.','Na cozinha, o sal é uma das coisas que menos ocupam espaço e mais dão assunto.');
add('batata','agricultura','E pensar que antes de chegar à fritadeira a batata teve que ser cultivada por alguém.','A batata ainda nos leva a uma questão agrícola. Tem gente que planta batata pra gente poder pensar em batata frita.');
add('batata','almoco','Só de pensar em batata frita já comecei a pensar no almoço.','Aliás, uma batatinha no almoço tem lá seu valor.');
add('agricultura','feira','A agricultura tem uma participação importante na existência das coisas que a gente encontra na feira.','É muito bom ter gente cultivando as coisas que depois aparecem na feira.');
add('feira','frutas','Na feira tem uma coisa que me deixa indeciso: a quantidade de frutas que dá vontade de levar.','E na feira sempre tem aquela questão das frutas. Uma mais bonita que a outra.');
add('frutas','suco','Uma fruta já é uma maravilha, mas aí vem a possibilidade de fazer um suco.','A quantidade de frutas que pode virar suco é uma questão bastante agradável.');
add('frutas','agricultura','É impressionante pensar que tem gente trabalhando na agricultura pra isso chegar à nossa mesa.','Antes das frutas, tem toda uma questão de agricultura que merece consideração.');
add('suco','laranja','Um suco de laranja, por exemplo. Tem coisa que não precisa de muita explicação.','A laranja já resolve uma parte importantíssima da questão do suco.');
add('laranja','feira','Aliás, escolher laranja na feira é uma arte à parte.','Aí eu já tô pensando em ir à feira escolher laranja.');
add('natureza','frutas','Frutas e legumes, por exemplo. Tudo que é natural tem lá seu valor.','A natureza teve uma ideia ótima quando inventou as frutas.');
add('natureza','feira','Só de pensar na natureza já penso nas coisas boas que tem na feira.','A feira é um ótimo lugar pra pensar nas coisas que a natureza produz.');
add('ima','geladeira','Um ímã de geladeira tem uma função tão simples e tão importante.','Aliás, adoro a ideia de um ímã na geladeira. Uma coisa que trabalha sem pedir muita atenção.');
add('geladeira','lista','A geladeira ainda tem aquela vantagem de servir de mural pra lista de compras.','E pensar que a lista de compras pode ficar pendurada na geladeira sem ninguém precisar segurar.');
add('geladeira','almoco','Só de pensar em geladeira já começo a pensar no almoço.','A parte mais interessante de abrir a geladeira, pra mim, é pensar no almoço.');
add('lista','mercado','A lista de compras evita que a gente chegue no mercado e esqueça metade do que ia comprar.','Aí chegamos à questão de ir ao mercado sem esquecer o que faltava comprar.');
add('mercado','frutas','E o mercado tem a questão das frutas, que sempre acaba tomando um certo tempo.','Se eu passar pelas frutas no mercado, já aparece mais uma questão pra resolver.');
add('almoco','cozinha','Só que antes do almoço existe a parte de alguém cuidar da cozinha.','A cozinha merece bastante consideração nessa questão do almoço.');
add('cozinha','agricultura','Antes de chegar à cozinha, boa parte da comida depende de alguém que trabalhe na agricultura.','E a cozinha ainda depende de todo mundo que produz alimento.');
add('luz','espelho','Aliás, um espelho também trabalha com luz e nem precisa fazer uma reflexão filosófica pra isso.','O espelho tem uma facilidade incrível pra lidar com reflexo.');
add('espelho','reflexao','O espelho reflete tanta coisa sem precisar parar pra refletir.','A reflexão do espelho, pelo menos, não exige uma reunião de pensamentos.');
add('reflexao','filosofia','Aí já chegamos à filosofia, um assunto que eu nem tinha intenção de começar.','É impressionante a facilidade com que uma reflexão vira assunto de filosofia.');
add('claridade','janela','Uma janela limpa é outra coisa que ajuda bastante nessa questão da claridade.','Aí eu começo a pensar em janela. Uma invenção ótima pra quem gosta de luz.');
add('janela','luz','E a janela tem aquela função de deixar a luz entrar sem precisar avisar ninguém.','A quantidade de luz que cabe numa janela rende bastante assunto.');
add('transicao','horario','Uma transição de cor me faz pensar em troca de horário. Só que a cor nem precisa bater ponto.','Essa questão de uma coisa dar lugar à outra me lembra uma troca de horário.');
add('horario','almoco','Falando em horário, tem um horário pelo qual tenho especial apreço: o do almoço.','E o horário do almoço é uma questão que merece toda a nossa atenção.');
add('horario','relogio','O relógio tem uma responsabilidade enorme na questão dos horários.','Aliás, a existência do relógio facilita muito a parte de saber as horas.');
add('relogio','almoco','Um dos usos mais agradáveis do relógio é saber se já tá chegando a hora do almoço.','E pensar que um relógio também pode servir pra anunciar a hora de comer.');
add('curto','tempo','Curto também pode ser o tempo que a gente gasta pra explicar uma coisa.','A quantidade de tempo que cabe numa coisa curta já é outro assunto.');
add('tempo','relogio','Pra pensar no tempo, é difícil não pensar em relógio.','Aí eu já começo a pensar na existência do relógio.');
add('amizade','medida','Amizade grande não é uma coisa que se resolva com fita métrica.','E pensar que existem coisas grandes que nem precisam de uma fita métrica.');
add('medida','costura','A fita métrica, aliás, é uma maravilha pra quem trabalha com costura.','Quem trabalha com costura merece meu respeito por lidar com tantos centímetros.');
add('formatura','festa','Uma formatura também tem aquela parte importantíssima que é a festa.','Se a etapa acabou, nada mais justo que pensar numa festa.');
add('festa','comida','E na festa existe uma questão que me interessa bastante: a comida.','Falando em festa, eu já começo a pensar no que tem pra comer.');
add('comida','cozinha','Antes de ter comida, tem toda uma questão de cozinha.','Aproveito pra pensar em quem ficou responsável pela cozinha.');
add('descanso','sofa','Tem um objeto que entende muito bem essa questão do descanso: o sofá.','E o sofá é uma invenção que merece consideração especial.');
add('sofa','tempo','Um sofá confortável tem uma relação curiosa com a passagem do tempo.','No sofá, a gente pode passar bastante tempo pensando em absolutamente nada.');
const finales={
 amendoa:['E com um salzinho fica uma delícia.','Enfim, fiquei com vontade de amêndoa.'],
 sal:['Um viva ao sal, com moderação.','Olha a importância de um salzinho!'],
 batata:['VIVA A BATATA!','Aliás, deu vontade de uma batatinha.'],
 agricultura:['VIVA A AGRICULTURA BRASILEIRA!','Aproveito pra agradecer a quem planta as coisas que a gente come.','Um agradecimento especial a quem trabalha produzindo alimento.'],
 feira:['Um viva a quem acorda cedo pra organizar a feira!','Enfim, qualquer hora dessas eu vou à feira.'],
 frutas:['VIVA AS FRUTAS!','Tudo que é natural tem seu valor.'],
 suco:['Agora fiquei com vontade de um suco.','Um viva ao suco natural!'],
 laranja:['Que coisa boa é uma laranja!','Aliás, um suquinho agora não seria nada mal.'],
 natureza:['VIVA AO NATURAL!','A natureza tem umas ideias muito boas.'],
 ima:['Um viva a essa invenção!','Que coisa útil é um ímã.'],
 geladeira:['Aproveito pra manifestar meu apreço pela geladeira.','A geladeira merece reconhecimento.'],
 lista:['Um viva a quem lembra de fazer a lista!','Agora só falta lembrar de levar a lista.'],
 mercado:['O importante é não esquecer a lista em casa.','Enfim, preciso pensar nas compras.'],
 almoco:['VIVA A HORA DO ALMOÇO!','Aliás, deu até fome.'],
 cozinha:['Um agradecimento a quem cuida da cozinha.','Viva quem cozinha!'],
 luz:['Aproveito pra agradecer pela existência da luz.','Ainda bem que dá pra ver.'],
 espelho:['VIVA O ESPELHO!','O espelho tem lá suas qualidades.'],
 reflexao:['E olha que ele nem precisou pensar tanto.','Deixo a reflexão por conta de vocês.'],
 filosofia:['Enfim, vou deixar a filosofia pra outra ocasião.','Um abraço a todos os filósofos.'],
 claridade:['Quanto mais claro, melhor pra enxergar.','Ainda bem que dá pra ver.'],
 janela:['Viva quem inventou a janela!','Aliás, adoro uma janela bem iluminada.'],
 transicao:['Cada coisa no seu tempo.','Deixa a transição acontecer.'],
 horario:['Que coisa importante é saber as horas.','Falando nisso, que horas são?'],
 relogio:['VIVA O RELÓGIO!','Enfim, a hora já passou.'],
 curto:['Curto, mas nem tanto.','Olha o tamanho da explicação.'],
 tempo:['O tempo passa e eu ainda tô aqui falando.','Enfim, não vou tomar mais tempo.'],
 amizade:['Um viva às amizades!','Amizade boa é uma coisa muito importante.'],
 medida:['Ainda bem que não trouxe fita métrica.','Nem tudo precisa de medida.'],
 costura:['Viva quem sabe costurar!','Um abraço a todos que trabalham com costura.'],
 formatura:['Parabéns por essa ocasião!','Uma etapa merece comemoração.'],
 festa:['VIVA A FESTA!','Que coisa boa é uma festa.'],
 comida:['Aliás, fiquei com fome.','Um viva à comida!'],
 descanso:['Viva o descanso!','O descanso também merece reconhecimento.'],
 sofa:['Aproveito pra agradecer pela existência do sofá.','VIVA O SOFÁ!']
};
const alias={
 'amendoado':'amendoa','amendoada':'amendoa','amendoa':'amendoa','amendoas':'amendoa','natural':'natureza','naturalidade':'natureza','aspecto natural':'natureza','aspecto mais natural':'natureza','unha natural':'natureza','natureza':'natureza','magnético':'ima','magnetico':'ima','magnetica':'ima','efeito magnetico':'ima','esmalte magnetico':'ima','magnetismo':'ima','ima':'ima','ima de geladeira':'geladeira','geladeira':'geladeira','lista de compras':'lista','mercado':'mercado','frutas':'frutas','fruta':'frutas','frutas e legumes':'frutas','suco':'suco','laranja':'laranja','sal':'sal','salzinho':'sal','batata frita':'batata','batata':'batata','agricultura':'agricultura','feira':'feira','almoco':'almoco','cozinha':'cozinha','brilho':'luz','extra brilho':'luz','luz':'luz','reflexo':'espelho','espelho':'espelho','reflexao':'reflexao','transparencia':'claridade','transparente':'claridade','translucido':'claridade','translucida':'claridade','claridade':'claridade','janela':'janela','esfumado':'transicao','degrade':'transicao','ombre':'transicao','quadrada com esfumado':'transicao','curtinha':'curto','curtinho':'curto','curta':'curto','curto':'curto','amiga':'amizade','grande amiga':'amizade','amizade':'amizade','formatura':'formatura','festa':'festa','comida':'comida','domingo':'descanso','preguica':'descanso','descanso':'descanso','sofa':'sofa','horario':'horario','tempo':'tempo','relogio':'relogio','fita metrica':'medida','costura':'costura','filosofia':'filosofia','transicao':'transicao'
};
const node=s=>Object.hasOwn(alias,chave(s))?alias[chave(s)]:'p:'+chave(s);
const fromCatalog=(term,catalog)=>catalog.find(x=>chave(x.termo)===chave(term));
function personalEdges(n,catalog){
 const registros=catalog.filter(x=>node(x.termo)===n);
 return registros.flatMap(x=>x.associacoes.map(v=>({to:node(v),label:v,record:x,frases:[
  'E aí me veio outra coisa à cabeça: '+v+'.',
  'Aliás, falando nisso, me veio à cabeça: '+v+'.',
  'Aí o pensamento já foi pra outra coisa: '+v+'.'
 ]})));
}
const modeRoots={profissional:null,pessoal:new Set(['amizade','formatura','descanso','natureza','curto','luz','claridade','ima']),mensagem:new Set(['amizade','formatura','descanso','natureza','curto'])};
export function raizesDigressao(d){
 if(d.nexo==='quase_sem_nexo'||d.textoBase)return [];
 const pairs=[['formato',d.formato],['procedimento',d.procedimento],...d.produtos.map(v=>['produto',v]),...d.palavras.map(v=>['contexto',v]),...d.obrigatorios.map(v=>[Object.keys(d.atributos??{}).find(k=>d.atributos[k]===v)??'contexto',v])];
 const used=new Set();
 return pairs.filter(([role,v])=>v&&!used.has(v)&&!/[.!?;:\n]/u.test(v)&&!contas(v).length).map(([role,v])=>{
  const n=node(v),custom=fromCatalog(v,d.associacoes??[]);
  return {v,role,n,custom:!!custom};
 }).filter(x=>{
  if(used.has(x.v))return false;used.add(x.v);
  return x.custom||(edges[x.n]&&(d.modo==='profissional'||modeRoots[d.modo]?.has(x.n)));
 });
}
const prep=(p,s)=>{const a=s.match(/^(a|as|o|os) (.+)$/u);return a?({em:{a:'na',as:'nas',o:'no',os:'nos'},de:{a:'da',as:'das',o:'do',os:'dos'}}[p][a[1]])+' '+a[2]:p+' '+s;};
const subject=(v,role)=>role==='formato'?'O formato '+v:role==='produto'?'O produto '+v:role==='procedimento'?'O procedimento '+v:role==='cor'?'A cor '+v:role==='efeito'?'O efeito '+v:role==='acabamento'?'O acabamento '+v:null;
function abertura(root,d,r){
 const {v,role,n}=root;
 let s=subject(v,role);
 if(role==='formato'&&n==='natureza')s=chave(v)==='natural'?'Um aspecto '+v:'A ideia de '+v;
 if(role==='formato'&&n==='curto')s='A ideia de um comprimento '+v;
 if(role==='produto')s='O uso de '+v;
 if(role==='procedimento')s='A ideia de fazer '+v;
 const literal=s??(n==='natureza'&&chave(v)==='natural'?'Um aspecto '+v:n==='curto'&&d.modo==='profissional'?(/a$/iu.test(v)?'Uma unha '+v:'Um comprimento '+v):null);
 if(root.custom&&!edges[n])return literal?literal+' me fez pensar numa coisa completamente diferente.':'Eu tava pensando em '+v+' e me veio outra coisa à cabeça.';
 const first={
  amendoa:'amêndoas',natureza:'as coisas que a natureza produz',ima:'ímãs',luz:'luz',claridade:'claridade',transicao:'uma transição',curto:'coisas que duram pouco',amizade:'a questão do tamanho da amizade',formatura:'o fim de uma etapa',descanso:'a questão do descanso'
 }[n];
 if(!first)return (literal??v)+' me fez pensar numa coisa completamente diferente.';
 if(literal)return pick([literal+' me fez pensar '+prep('em',first)+'.','Pensando bem, '+literal[0].toLowerCase()+literal.slice(1)+' me fez lembrar '+prep('de',first)+'.'],r);
 // preserve literal and avoid assertions about a client's choices or relationships
 return pick(['Eu ia falar de '+v+', mas já comecei a pensar '+prep('em',first)+'.','Falando em '+v+', me veio à cabeça uma coisa: '+first+'.'],r);
}
export function digredir(root,d,r){
 const catalog=d.associacoes??[];
 const {v,n}=root;
 let current=n,visited=new Set([n]),blocks=[abertura(root,d,r)],path=[v],usadas=[];
 const max=d.extensao==='curta'?1:d.extensao==='media'?2:3+Math.floor(r()*2);
 for(let i=0;i<max;i++){
  let custom=personalEdges(current,catalog).filter(e=>!visited.has(e.to)||(i===0&&root.custom&&chave(e.label)!==chave(v)&&e.to===current));
  if(i===0&&root.custom){const exact=fromCatalog(v,catalog);custom=custom.filter(e=>e.record===exact)}
  const standard=(edges[current]??[]).filter(e=>!visited.has(e.to));
  const pool=[...standard,...custom,...custom,...custom,...custom];
  if(!pool.length)break;
  const e=pick(pool,r);if(i===0&&e.record){const sub=subject(v,root.role);blocks[0]=sub&&root.role!=='produto'&&root.role!=='procedimento'?sub+' me fez lembrar de uma coisa: '+e.label+'.':'Falando em '+v+', me veio à cabeça: '+e.label+'.';}else blocks.push(pick(e.frases,r));current=e.to;visited.add(current);path.push(e.label??current);
  if(e.record&&!usadas.some(x=>x.termo===e.record.termo))usadas.push(e.record);
 }
 if(path.length<2)return null;
 const modo=d.modo,ultimo=finales[current]??['Olha que coisa interessante.','Enfim, já fui parar em outro assunto.','É impressionante a quantidade de assunto que aparece.'];
 let tipo='abandono';
 const chance=d.nexo==='medio'?.18:.4;
 if(d.extensao==='curta'){
  // A short digression does not require an extra ceremonial ending.
  if(r()<.45)blocks.push(pick(ultimo,r));
 }else{
  blocks.push(pick(ultimo,r));
  if(r()<chance){
   tipo='retorno';
   blocks.push(pick(modo==='profissional'?['Ah, eu tava falando das unhas.','Ah, sim. As unhas.','Bom, voltando ao que eu tava mostrando.']:modo==='pessoal'?['Ah, eu tava falando da foto.','Ah, sim. A foto.','Bom, voltando ao assunto.']:['Era só isso que eu queria te dizer.','Ah, sim. O recado.','Bom, voltando ao assunto.'],r));
  }else if(r()<.23){tipo='autointerrupcao';blocks.push(pick(['Ué, como foi que eu cheguei nesse assunto?','Gente, eu tava falando de outra coisa.','Olha onde eu fui parar.'],r))}
 }
 return {literal:v,kind:'digressao_progressiva',id:'digressao:'+path.map(chave).join('>')+':'+tipo,blocks,percurso:path,remate:tipo,associacoesUsadas:usadas};
}
