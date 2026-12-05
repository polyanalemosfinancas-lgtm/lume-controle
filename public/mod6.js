/* ===================================================================
 * Lume Conecta · módulo 6
 * 1) Cadastro do cliente: dados da empresa, endereço, contatos, sócios,
 *    contrato com a Lume, observações e cofre de senhas.
 *    Fica em "cadastros/{cliente}" (equipe lê; Master e operadoras gravam)
 *    e as senhas em "cadastros/{cliente}/privado/senhas" (só Master e operadoras).
 * 2) Financeiro da Lume: o caixa próprio do escritório, numa unidade
 *    separada ("lume|Financeiro") que só a Master enxerga, com todas as telas
 *    de sempre (lançamentos, contas, cartões, conciliação, relatórios).
 * =================================================================== */
const LUME_K='lume|Financeiro';
const m6EhLume=k=>k===LUME_K;
const M6={cad:{},sen:{},carregando:{},ant:null};

/* ---------- a "unidade" Lume para as funções que procuram o cliente ---------- */
const M6_LUME_CLI={id:'lume',nome:'Lume Finanças · financeiro próprio',unidades:['Financeiro'],banco:'Conta principal',erp:'',adq:''};
const _cliDeM6=cliDe;cliDe=function(k){return m6EhLume(k)?M6_LUME_CLI:_cliDeM6(k)};
const _nomeEscM6=nomeEsc;nomeEsc=function(k){return m6EhLume(k)?M6_LUME_CLI.nome:_nomeEscM6(k)};
const M6_CATS_LUME={
 R:['Receitas/Honorários BPO','Receitas/Serviços avulsos','Receitas/Consultoria','Receitas/Outras receitas','Receitas/Rendimentos'],
 D:['Pessoal/Salários','Pessoal/Pró-labore','Pessoal/Prestadores PJ','Pessoal/Vale transporte','Pessoal/Vale alimentação','Pessoal/Encargos e FGTS',
  'Impostos/Simples Nacional','Impostos/ISS','Impostos/Outros impostos',
  'Sistemas/Meu Dinheiro','Sistemas/Inteligência artificial','Sistemas/Google e e-mail','Sistemas/Hospedagem e domínio','Sistemas/Outros sistemas',
  'Escritório/Aluguel ou coworking','Escritório/Internet e telefone','Escritório/Energia','Escritório/Material de escritório',
  'Comercial/Marketing','Comercial/Brindes e eventos','Serviços/Contabilidade','Serviços/Jurídico',
  'Financeiro/Tarifas bancárias','Financeiro/Juros e multas','Outras despesas/Diversas']};
const _seedM6=seed;
seed=function(k){if(!m6EhLume(k))return _seedM6(k);const d=seedVazio(k);d.cliente='lume';d.unidade='Financeiro';d.nomeCliente='Lume Finanças';
 d.contas=[{nome:'Conta principal',tipo:'banco',saldoIni:0}];d.cats=[];d.catTipo={};
 Object.entries(M6_CATS_LUME).forEach(([tp,ls])=>ls.forEach(c=>{const m=c.split('/')[0];[m,c].forEach(x=>{if(!d.cats.includes(x))d.cats.push(x);d.catTipo[x]=tp})}));
 d.perfil.processo=[];return d};

/* ---------- seletor de cliente quando está no financeiro da Lume ---------- */
const _scopeSelM6=scopeSelect;
scopeSelect=function(){if(m6EhLume(st.scope))return `<span class="pill p-n" style="padding:8px 12px">Financeiro da Lume · só você vê</span>`;return _scopeSelM6()};

/* ---------- menu ---------- */
const M6_SO_CLIENTE=new Set(['processo','vendas','stone','fichacli']);
const _navM6=navItems;
navItems=function(){let it=_navM6();const p=st.user.perfil;if(p==='cliente')return it;
 if(m6EhLume(st.scope))it=it.filter(x=>!M6_SO_CLIENTE.has(x[0])).map(x=>x[0]===''&&x[1]==='Financeiro do cliente'?['','Caixa da Lume']:x);
 else{const i=it.findIndex(x=>x[0]==='processo');if(i>=0)it.splice(i,0,['fichacli','Cadastro do cliente'])}
 if(p==='master'){const g=it.findIndex(x=>x[0]===''&&x[1]==='Escritório Lume');const pos=g>=0?g+1+(it[g+1]&&it[g+1][0]==='pagamentos'?1:0):0;
  if(g<0)it.unshift(['','Escritório Lume'],['lumefin','Financeiro da Lume']);else it.splice(pos,0,['lumefin','Financeiro da Lume'])}
 return it};

/* ---------- roteamento ---------- */
const M6_CARTEIRA=new Set(['painel','clientes','usuarios','pagamentos']);
const _renderM6=render;
render=function(){
 if(st.user&&m6EhLume(st.scope)&&st.user.perfil!=='master'){st.scope=escopos()[0]||null}
 if(st.user&&st.view==='lumefin'){if(st.user.perfil!=='master'){st.view='painel'}else{if(!m6EhLume(st.scope))M6.ant=st.scope;st.scope=LUME_K;st.view='caixa';resetViews()}}
 if(st.user&&m6EhLume(st.scope)&&M6_CARTEIRA.has(st.view)){st.scope=M6.ant&&!m6EhLume(M6.ant)?M6.ant:(escopos()[0]||null);resetViews()}
 if(st.user&&m6EhLume(st.scope)&&M6_SO_CLIENTE.has(st.view))st.view='caixa';
 if(st.user&&st.view==='fichacli'){if(st.user.perfil==='cliente'){st.view='portal';return _renderM6.apply(this,arguments)}return m6RenderCadastro()}
 const x=_renderM6.apply(this,arguments);
 if(st.user&&m6EhLume(st.scope)){const b=$('#nav [data-v="lumefin"]');if(b){$$('#nav [data-v]').forEach(y=>{if(y.dataset.v===st.view)y.classList.add('on')});b.classList.add('on')}m6BannerLume()}
 return x};

function m6BannerLume(){const v=$('#view');if(!v||$('#lumeBanner'))return;const ym=HOJE.slice(0,7);
 v.insertAdjacentHTML('afterbegin',`<div id="lumeBanner" class="lume-banner"><div><b>Financeiro da Lume</b> · o caixa do escritório. Só você vê esta área.</div>
  <div class="scope"><button class="btn" type="button" id="m6Hon">Gerar honorários de ${mNome(ym)}</button><button class="btn ghost" type="button" id="m6Sair">Voltar aos clientes</button></div></div>`);
 $('#m6Sair').onclick=()=>{st.scope=M6.ant&&!m6EhLume(M6.ant)?M6.ant:(escopos()[0]||null);st.view='caixa';resetViews();render()};
 $('#m6Hon').onclick=()=>m6GerarHonorarios(ym)}

/* ---------- honorários: contas a receber da Lume a partir do cadastro dos clientes ---------- */
async function m6GerarHonorarios(ym){let cads;try{cads=await NV().listarCadastros()}catch(e){console.error(e);toast('Não consegui ler os cadastros dos clientes.');return}
 const c=C();const conta=(c.contas.find(k=>k.tipo==='banco')||{}).nome;if(!conta){toast('Cadastre uma conta bancária da Lume em Contas.');return}
 const jaTem=new Set(c.lanc.filter(l=>!l.excluido&&l.hon).map(l=>l.hon));
 const ult=new Date(+ym.slice(0,4),+ym.slice(5,7),0).getDate();
 const itens=CLIENTES.map(cl=>{const d=cads[cl.id]||{};const ct=d.contrato||{};const v=parseNum(String(ct.honorario||''));if(!v||ct.ativo===false)return null;
  const dia=Math.min(Math.max(+ct.dia||10,1),ult);return{cl,v,data:ym+'-'+String(dia).padStart(2,'0'),chave:ym+'|'+cl.id}}).filter(Boolean);
 const novos=itens.filter(i=>!jaTem.has(i.chave)),semHon=CLIENTES.filter(cl=>!itens.some(i=>i.cl.id===cl.id));
 const tot=novos.reduce((a,i)=>a+i.v,0);
 abrirModal(`<div class="mhead"><h3>Honorários de ${mNome(ym)}</h3><button class="icobtn" data-close type="button" aria-label="Fechar">${IX}</button></div>
 <div class="mbody">${novos.length?`<p style="margin:0">Vou lançar <b>${novos.length}</b> recebimento${novos.length>1?'s':''} no contas a receber da Lume, total <b class="num">${brl(tot)}</b>, na conta <b>${esc(conta)}</b>.</p>
  <div class="tbl" style="max-height:260px;overflow:auto"><table><tbody>${novos.map(i=>`<tr><td>${esc(i.cl.nome)}</td><td class="note">${fd(i.data)}</td><td class="r num">${brl(i.v)}</td></tr>`).join('')}</tbody></table></div>`
  :'<p style="margin:0">Nada novo para lançar: os honorários deste mês já estão no contas a receber.</p>'}
  ${itens.length-novos.length?`<p class="note" style="margin:0">${itens.length-novos.length} já lançado${itens.length-novos.length>1?'s':''} neste mês (não duplica).</p>`:''}
  ${semHon.length?`<p class="note" style="margin:0">Sem honorário no cadastro: ${semHon.map(x=>esc(x.nome)).join(', ')}. Preencha em <b>Cadastro do cliente › Contrato com a Lume</b>.</p>`:''}</div>
 <div class="mfoot"><span></span>${novos.length?`<button class="btn primary" type="button" id="m6HonOk">Lançar ${novos.length}</button>`:''}</div>`);
 if($('#m6HonOk'))$('#m6HonOk').onclick=()=>{const cat='Receitas/Honorários BPO';if(!c.cats.includes(cat)){c.cats.push(cat);c.catTipo=c.catTipo||{};c.catTipo[cat]='R'}
  novos.forEach(i=>c.lanc.push({id:nid(),tipo:'Receita',status:i.data>HOJE?'Agendado':'Pendente',data:i.data,comp:i.data,valor:r2(i.v),desc:'Honorários '+mNome(ym)+' · '+i.cl.nome,cat,conta,ctr:'',contato:i.cl.nome,tags:['Honorários'],hon:i.chave,origem:'honorarios'}));
  log('Honorários gerados',mNome(ym)+' · '+novos.length+' · '+brl(tot));save();fecharModal();toast(novos.length+' honorários lançados');render()}}

/* =================================================================== *
 *  CADASTRO DO CLIENTE                                                *
 * =================================================================== */
const m6Dig=s=>String(s||'').replace(/\D/g,'');
const m6FmtCNPJ=s=>{const d=m6Dig(s).slice(0,14);return d.length<14?d:d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,'$1.$2.$3/$4-$5')};
const m6FmtCPF=s=>{const d=m6Dig(s).slice(0,11);return d.length<11?d:d.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/,'$1.$2.$3-$4')};
const m6FmtCEP=s=>{const d=m6Dig(s).slice(0,8);return d.length<8?d:d.replace(/^(\d{5})(\d{3})$/,'$1-$2')};
function m6CNPJok(s){const d=m6Dig(s);if(d.length!==14||/^(\d)\1+$/.test(d))return false;const calc=n=>{let t=0,p=n-7;for(let i=0;i<n;i++){t+=+d[i]*p--;if(p<2)p=9}const r=t%11;return r<2?0:11-r};return calc(12)===+d[12]&&calc(13)===+d[13]}
function m6CPFok(s){const d=m6Dig(s);if(d.length!==11||/^(\d)\1+$/.test(d))return false;const calc=n=>{let t=0;for(let i=0;i<n;i++)t+=+d[i]*(n+1-i);const r=(t*10)%11;return r===10?0:r};return calc(9)===+d[9]&&calc(10)===+d[10]}
const m6Cid=()=>st.scope?st.scope.split('|')[0]:null;
const m6PodeSenha=()=>['master','operador'].includes(st.user.perfil);
const m6PodeEditar=()=>['master','operador'].includes(st.user.perfil);

function m6RenderCadastro(){
 document.body.classList.remove('pag-on','sel-on');if(st.selL)st.selL.clear();const sb=$('#selBarL');if(sb)sb.hidden=true;
 /* menu igual às outras telas */
$('#nav').innerHTML=navItems().map(([k,l])=>k?`<button type="button" data-v="${k}" class="${st.view===k?'on':''}">${l}</button>`:`<div class="grp">${l}</div>`).join('');
 const cid=m6Cid();if(!cid){$('#view').innerHTML='<p class="note">Escolha um cliente.</p>';return}
 if(M6.cad[cid]===undefined||(m6PodeSenha()&&M6.sen[cid]===undefined)){
  $('#view').innerHTML=topo('Ficha da empresa','Cadastro do cliente','')+'<div class="panel"><p class="note" style="margin:0">Carregando o cadastro…</p></div>';bindScope();
  if(!M6.carregando[cid]){M6.carregando[cid]=Promise.all([NV().lerCadastro(cid).then(d=>{M6.cad[cid]=d||{}}),m6PodeSenha()?NV().lerSenhas(cid).then(d=>{M6.sen[cid]=d||{itens:[]}}):Promise.resolve()])
   .catch(e=>{console.error(e);M6.cad[cid]=M6.cad[cid]||{};M6.sen[cid]=M6.sen[cid]||{itens:[]};toast('Não consegui carregar o cadastro. Verifique a internet ou se as regras do Firebase foram publicadas.')})
   .finally(()=>{delete M6.carregando[cid];if(st.view==='fichacli'&&m6Cid()===cid)m6RenderCadastro()})}
  return}
 m6FormCadastro(cid)}

function m6FormCadastro(cid){const d=JSON.parse(JSON.stringify(M6.cad[cid]||{}));const e=d.empresa||{},en=d.endereco||{},co=d.contato||{},ct=d.contrato||{};
 const socios=d.socios&&d.socios.length?d.socios:[{}];const senhas=m6PodeSenha()?JSON.parse(JSON.stringify((M6.sen[cid]||{}).itens||[])):[];
 const ed=m6PodeEditar(),dis=ed?'':'disabled';const cl=cliDe(st.scope)||{};
 const inp=(id,rot,val,extra='')=>`<label>${rot}<input type="text" id="${id}" value="${esc(val||'')}" ${dis} ${extra}></label>`;
 const linhaSocio=(s,i)=>`<div class="m6-rep" data-socio="${i}"><div class="row">${inp('sN'+i,'Nome',s.nome)}${inp('sC'+i,'CPF',s.cpf,'inputmode="numeric" data-mask="cpf"')}${inp('sP'+i,'Participação (%)',s.part,'inputmode="decimal" style="max-width:120px"')}</div>
  <div class="row">${inp('sE'+i,'E-mail',s.email,'type="email"')}${inp('sT'+i,'Telefone',s.tel,'inputmode="tel"')}${ed?`<button class="linkbtn perigo-l" type="button" data-delsoc="${i}">Remover sócio</button>`:''}</div></div>`;
 const linhaSenha=(s,i)=>`<div class="m6-rep m6-sen" data-sen="${i}"><div class="row">${inp('pS'+i,'Sistema / site',s.sistema,'placeholder="ex.: Banco Inter, e-CAC, Prefeitura"')}${inp('pU'+i,'Usuário / login',s.usuario,'autocomplete="off"')}
  <label>Senha<span class="m6-pw"><input type="password" id="pW${i}" value="${esc(s.senha||'')}" ${dis} autocomplete="new-password"><button type="button" class="icobtn" data-ver="${i}" aria-label="Mostrar senha" title="Mostrar">👁</button><button type="button" class="icobtn" data-cop="${i}" aria-label="Copiar senha" title="Copiar">⧉</button></span></label></div>
  <div class="row">${inp('pO'+i,'Observação',s.obs,'placeholder="ex.: token no celular da Lívia"')}${ed?`<button class="linkbtn perigo-l" type="button" data-delsen="${i}">Remover</button>`:''}</div></div>`;
 const atu=d.atualizado?`Atualizado por ${esc(d.atualizado.por||'')} em ${fd(String(d.atualizado.em||'').slice(0,10))}`:'Ainda não preenchido';
 $('#view').innerHTML=topo('Ficha da empresa','Cadastro do cliente','')+`
 <form id="fCad" class="m6-cad" autocomplete="off">
 <div class="panel"><div class="panel-head"><h3>Empresa</h3><span class="note">${atu}</span></div><div class="form">
  <div class="row"><label>CNPJ<span class="m6-cnpj"><input type="text" id="eCnpj" value="${esc(e.cnpj||'')}" ${dis} inputmode="numeric" data-mask="cnpj" placeholder="00.000.000/0000-00">${ed?'<button class="btn" type="button" id="eBusca">Buscar dados pelo CNPJ</button>':''}</span></label>${inp('eRaz','Razão social',e.razao,`placeholder="${esc(cl.nome||'')}"`)}</div>
  <div class="row">${inp('eFan','Nome fantasia',e.fantasia)}${inp('eAb','Data de abertura',e.abertura,'placeholder="dd/mm/aaaa"')}</div>
  <div class="row"><label>Regime tributário<select id="eReg" ${dis}>${['','Simples Nacional','MEI','Lucro Presumido','Lucro Real','Pessoa física','Outro'].map(x=>`<option ${x===(e.regime||'')?'selected':''} value="${x}">${x||'—'}</option>`).join('')}</select></label>${inp('eIE','Inscrição estadual',e.ie)}${inp('eIM','Inscrição municipal',e.im)}</div>
  <div class="row">${inp('eAtv','Atividade principal (CNAE)',e.atividade)}</div>
 </div></div>
 <div class="grid2">
 <div class="panel"><h3>Endereço</h3><div class="form">
  <div class="row">${inp('aCep','CEP',en.cep,'inputmode="numeric" data-mask="cep" style="max-width:140px"')}${inp('aRua','Logradouro',en.rua)}</div>
  <div class="row">${inp('aNum','Número',en.num,'style="max-width:110px"')}${inp('aComp','Complemento',en.comp)}${inp('aBai','Bairro',en.bairro)}</div>
  <div class="row">${inp('aCid','Cidade',en.cidade)}${inp('aUf','UF',en.uf,'maxlength="2" style="max-width:80px;text-transform:uppercase"')}</div></div></div>
 <div class="panel"><h3>Contato</h3><div class="form">
  <div class="row">${inp('cEm','E-mail da empresa',co.email,'type="email"')}${inp('cTel','Telefone / WhatsApp',co.tel,'inputmode="tel"')}</div>
  <div class="row">${inp('cResp','Responsável pelo financeiro',co.resp)}${inp('cRespT','Contato do responsável',co.respTel)}</div>
  <div class="row">${inp('cGrupo','Grupo de WhatsApp',co.grupo,'placeholder="nome do grupo"')}</div></div></div>
 </div>
 <div class="panel"><div class="panel-head"><h3>Sócios</h3>${ed?'<button class="btn" type="button" id="addSoc">+ Adicionar sócio</button>':''}</div><div class="form" id="listaSoc">${socios.map(linhaSocio).join('')}</div></div>
 <div class="panel"><h3>Contrato com a Lume</h3><div class="form">
  <div class="row">${inp('kIni','Início do contrato',ct.inicio,'placeholder="dd/mm/aaaa"')}${inp('kHon','Honorário mensal (R$)',ct.honorario,'inputmode="decimal"')}${inp('kDia','Dia de vencimento',ct.dia,'inputmode="numeric" style="max-width:120px"')}
   <label class="m6-chk"><input type="checkbox" id="kAtivo" ${ct.ativo===false?'':'checked'} ${dis}> Contrato ativo</label></div>
  <div class="row"><label>Serviços contratados<textarea id="kServ" rows="2" ${dis}>${esc(ct.servicos||'')}</textarea></label></div>
  <p class="note" style="margin:0">O honorário e o dia de vencimento alimentam o botão <b>Gerar honorários</b> no Financeiro da Lume.</p></div></div>
 ${m6PodeSenha()?`<div class="panel m6-cofre"><div class="panel-head"><div><h3>Senhas e acessos</h3><span class="note">Visível só para a Master e as operadoras. Estagiário e cliente não veem.</span></div>${ed?'<button class="btn" type="button" id="addSen">+ Adicionar acesso</button>':''}</div>
  <div class="form" id="listaSen">${senhas.map(linhaSenha).join('')||'<p class="note" style="margin:0" id="semSen">Nenhum acesso guardado.</p>'}</div></div>`:''}
 <div class="panel"><h3>Observações</h3><textarea id="oObs" rows="4" ${dis} placeholder="Particularidades, combinados, histórico…">${esc(d.obs||'')}</textarea></div>
 ${ed?'<div class="m6-salvar"><button class="btn primary" type="submit">Salvar cadastro</button><span class="note" id="m6Msg"></span></div>':''}
 </form>`;
 bindScope();if(!ed)return;
 /* máscaras e validação */
 const mask=el=>{const t=el.dataset.mask;el.value=t==='cnpj'?m6FmtCNPJ(el.value):t==='cpf'?m6FmtCPF(el.value):t==='cep'?m6FmtCEP(el.value):el.value;
  const ok=t==='cnpj'?(!m6Dig(el.value)||m6CNPJok(el.value)):t==='cpf'?(!m6Dig(el.value)||m6CPFok(el.value)):true;el.classList.toggle('m6-inv',!ok);el.title=ok?'':(t==='cnpj'?'CNPJ inválido':'CPF inválido')};
 const ligaMask=()=>$$('[data-mask]').forEach(el=>{el.onblur=()=>mask(el);if(el.value)mask(el)});ligaMask();
 /* CEP preenche o endereço */
 $('#aCep').addEventListener('blur',async()=>{const c=m6Dig($('#aCep').value);if(c.length!==8||$('#aRua').value)return;try{const r=await fetch('https://brasilapi.com.br/api/cep/v1/'+c);if(!r.ok)return;const j=await r.json();
  $('#aRua').value=j.street||'';$('#aBai').value=j.neighborhood||'';$('#aCid').value=j.city||'';$('#aUf').value=j.state||''}catch(e){}});
 /* CNPJ preenche empresa, endereço, contato e sócios (dados públicos da Receita) */
 $('#eBusca').onclick=async()=>{const c=m6Dig($('#eCnpj').value);if(!m6CNPJok(c)){toast('Confira o CNPJ: ele não é válido.');return}const b=$('#eBusca');b.disabled=true;b.textContent='Buscando…';
  try{const r=await fetch('https://brasilapi.com.br/api/cnpj/v1/'+c);if(!r.ok)throw new Error(r.status);const j=await r.json();
   const set=(id,v)=>{if(v&&!$('#'+id).value)$('#'+id).value=v};
   set('eRaz',j.razao_social);set('eFan',j.nome_fantasia);if(j.data_inicio_atividade)set('eAb',j.data_inicio_atividade.split('-').reverse().join('/'));
   set('eAtv',[j.cnae_fiscal,j.cnae_fiscal_descricao].filter(Boolean).join(' - '));if(!$('#eReg').value)$('#eReg').value=j.opcao_pelo_mei?'MEI':j.opcao_pelo_simples?'Simples Nacional':'';
   set('aCep',m6FmtCEP(j.cep));set('aRua',[j.descricao_tipo_de_logradouro,j.logradouro].filter(Boolean).join(' '));set('aNum',j.numero);set('aComp',j.complemento);set('aBai',j.bairro);set('aCid',j.municipio);set('aUf',j.uf);
   set('cEm',(j.email||'').toLowerCase());if(j.ddd_telefone_1)set('cTel',j.ddd_telefone_1);
   const nomes=(j.qsa||[]).map(q=>q.nome_socio).filter(Boolean);const ja=$$('[data-socio]').map(x=>x.querySelector('input').value.trim().toLowerCase());
   const vazio=$$('[data-socio]').filter(x=>!x.querySelector('input').value.trim());let n=0;
   nomes.forEach(nm=>{if(ja.includes(nm.toLowerCase()))return;const alvo=vazio.shift();if(alvo){alvo.querySelector('input').value=nm}else{m6AddSocio({nome:nm})}n++});
   toast('Dados da Receita preenchidos'+(n?' · '+n+' sócio'+(n>1?'s':''):'')+'. Confira e complete o CPF dos sócios.')}
  catch(e){console.error(e);toast('Não encontrei esse CNPJ na consulta pública. Preencha à mão.')}finally{b.disabled=false;b.textContent='Buscar dados pelo CNPJ'}};
 /* sócios e senhas repetíveis */
 const m6AddSocio=s=>{const i=Date.now()%1e6;$('#listaSoc').insertAdjacentHTML('beforeend',linhaSocio(s||{},i));ligaRep();ligaMask()};
 $('#addSoc').onclick=()=>m6AddSocio({});
 if($('#addSen'))$('#addSen').onclick=()=>{const i=Date.now()%1e6;if($('#semSen'))$('#semSen').remove();$('#listaSen').insertAdjacentHTML('beforeend',linhaSenha({},i));ligaRep();$('#pS'+i).focus()};
 const ligaRep=()=>{$$('[data-delsoc]').forEach(b=>b.onclick=()=>b.closest('[data-socio]').remove());$$('[data-delsen]').forEach(b=>b.onclick=()=>b.closest('[data-sen]').remove());
  $$('[data-ver]').forEach(b=>b.onclick=()=>{const p=$('#pW'+b.dataset.ver);p.type=p.type==='password'?'text':'password'});
  $$('[data-cop]').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText($('#pW'+b.dataset.cop).value);toast('Senha copiada')}catch(e){toast('Não consegui copiar')}})};ligaRep();
 /* salvar */
 $('#fCad').onsubmit=async ev=>{ev.preventDefault();const v=id=>($('#'+id)?.value||'').trim();
  const cnpj=v('eCnpj');if(cnpj&&!m6CNPJok(cnpj)&&!confirm('O CNPJ parece inválido. Salvar mesmo assim?'))return;
  const novo={empresa:{cnpj:m6FmtCNPJ(cnpj),razao:v('eRaz'),fantasia:v('eFan'),abertura:v('eAb'),regime:v('eReg'),ie:v('eIE'),im:v('eIM'),atividade:v('eAtv')},
   endereco:{cep:m6FmtCEP(v('aCep')),rua:v('aRua'),num:v('aNum'),comp:v('aComp'),bairro:v('aBai'),cidade:v('aCid'),uf:v('aUf').toUpperCase()},
   contato:{email:v('cEm'),tel:v('cTel'),resp:v('cResp'),respTel:v('cRespT'),grupo:v('cGrupo')},
   socios:$$('[data-socio]').map(x=>{const i=x.dataset.socio;return{nome:v('sN'+i),cpf:m6FmtCPF(v('sC'+i)),part:v('sP'+i),email:v('sE'+i),tel:v('sT'+i)}}).filter(s=>s.nome||s.cpf),
   contrato:{inicio:v('kIni'),honorario:v('kHon'),dia:v('kDia'),ativo:$('#kAtivo').checked,servicos:v('kServ')},
   obs:$('#oObs').value,atualizado:{por:st.user.nome,em:new Date().toISOString()}};
  const btn=$('#fCad [type=submit]');btn.disabled=true;$('#m6Msg').textContent='Salvando…';
  try{await NV().salvarCadastro(cid,novo);M6.cad[cid]=novo;
   if(m6PodeSenha()){const itens=$$('[data-sen]').map(x=>{const i=x.dataset.sen;return{sistema:v('pS'+i),usuario:v('pU'+i),senha:$('#pW'+i).value,obs:v('pO'+i)}}).filter(s=>s.sistema||s.usuario||s.senha);
    await NV().salvarSenhas(cid,{itens,atualizado:{por:st.user.nome,em:new Date().toISOString()}});M6.sen[cid]={itens}}
   toast('Cadastro salvo');m6FormCadastro(cid)}
  catch(e){console.error(e);$('#m6Msg').textContent='';toast('Não consegui salvar ('+(e.code||e.message||'erro')+'). Confira se as regras novas do Firebase foram publicadas.')}finally{btn.disabled=false}}}

/* ao sair do sistema, esquece o que foi lido */
const _sairM6=typeof sairApp==='function'?sairApp:null;if(_sairM6)sairApp=function(){M6.cad={};M6.sen={};return _sairM6.apply(this,arguments)};

/* ===================================================================
 * Lançamentos fixos e parcelados (como no Meu Dinheiro):
 * ao EDITAR ou EXCLUIR um lançamento de uma série, pergunta se vale para
 * "Só este", "Este e os próximos" ou "Todos da série".
 * Lançamentos conciliados nunca são alterados nem excluídos em lote.
 * =================================================================== */
const m6Base=d=>String(d||'').replace(/\s*\(Parcela\s+\d+\s+de\s+\d+\)\s*/i,' ').replace(/\s+\d+\s*\/\s*\d+\s*$/,'').replace(/\s+/g,' ').trim().toLowerCase();
const m6Suf=d=>{const s=String(d||'');const m=s.match(/(\s*\(Parcela\s+\d+\s+de\s+\d+\))?(\s+\d+\s*\/\s*\d+)?\s*$/i);return m?m[0].trimEnd():''};
const m6Tot=d=>{const s=String(d||'');return(s.match(/\d+\s*\/\s*(\d+)\s*$/)||s.match(/de\s+(\d+)\)/i)||[])[1]||''};
function m6Irmaos(l){const c=C();if(!l)return[];
 if(l.serie)return c.lanc.filter(x=>x!==l&&!x.excluido&&x.serie===l.serie);
 if(!l.rep||l.rep==='Único')return[];
 const b=m6Base(l.desc),parc=l.rep==='Parcelado',tot=m6Tot(l.desc);if(!b)return[];
 return c.lanc.filter(x=>x!==l&&!x.excluido&&x.rep===l.rep&&x.tipo===l.tipo&&x.conta===l.conta&&m6Base(x.desc)===b
  &&(!parc||(Math.abs(Math.abs(x.valor)-Math.abs(l.valor))<.05&&(!tot||m6Tot(x.desc)===tot))))}
const m6Ord=(a,b)=>a.data<b.data?-1:a.data>b.data?1:0;
function m6Escopo(l,irm,acao){/* devolve {proximos:[...], todos:[...], conc:n} só com quem pode mudar */
 const ok=x=>x.status!=='Conciliado';const prox=irm.filter(x=>x.data>=l.data&&ok(x)),tod=irm.filter(ok);return{prox,tod,conc:irm.length-tod.length}}
function m6PerguntaSerie(titulo,texto,l,irm,botaoTxt,cb){const{prox,tod,conc}=m6Escopo(l,irm);
 abrirModal(`<div class="mhead"><h3>${titulo}</h3><button class="icobtn" data-close type="button" aria-label="Fechar">${IX}</button></div>
 <div class="mbody"><p style="margin:0">${texto}</p>
 <div class="m6-serie">
  <label><input type="radio" name="m6s" value="este" checked> <span><b>Só este</b><small>${fd(l.data)}</small></span></label>
  <label ${prox.length?'':'class="off"'}><input type="radio" name="m6s" value="prox" ${prox.length?'':'disabled'}> <span><b>Este e os próximos</b><small>mais ${prox.length} lançamento${prox.length===1?'':'s'} a partir de ${fd(l.data)}</small></span></label>
  <label ${tod.length?'':'class="off"'}><input type="radio" name="m6s" value="todos" ${tod.length?'':'disabled'}> <span><b>Todos da série</b><small>mais ${tod.length} lançamento${tod.length===1?'':'s'}, inclusive os anteriores</small></span></label>
 </div>${conc?`<p class="note" style="margin:0">${conc} lançamento${conc>1?'s':''} da série ${conc>1?'estão conciliados e ficam':'está conciliado e fica'} como ${conc>1?'estão':'está'}.</p>`:''}</div>
 <div class="mfoot"><span></span><button class="btn primary" type="button" id="m6sOk">${botaoTxt}</button></div>`);
 $('#m6sOk').onclick=()=>{const v=$('[name="m6s"]:checked').value;cb(v==='prox'?prox:v==='todos'?tod:[])}}

const _modalLancM6=modalLanc;
modalLanc=function(l,pre){_modalLancM6(l,pre);if(!l||!$('#fL'))return;const irm=m6Irmaos(l);if(!irm.length)return;
 /* aviso no topo do formulário */
 const mb=$('#fL');if(mb&&!$('#m6SerieInfo'))mb.insertAdjacentHTML('afterbegin',`<div class="banner" id="m6SerieInfo" style="display:block"><b style="font-weight:500">${l.rep==='Parcelado'?'Lançamento parcelado':'Lançamento fixo'}</b> · faz parte de uma série com mais ${irm.length}. Ao salvar ou excluir, você escolhe se vale só para este ou também para os outros.</div>`);
 /* EDITAR */
 const orig=$('#fL').onsubmit;const antes=JSON.parse(JSON.stringify(l));
 $('#fL').onsubmit=ev=>{orig.call($('#fL'),ev);if(l.valor===undefined)return;
  const campos=['desc','cat','tags','contato','valor','conta','ctr','obs','tipo'];const mud=campos.filter(k=>JSON.stringify(l[k])!==JSON.stringify(antes[k]));
  const mudDia=l.data!==antes.data&&l.data.slice(8)!==antes.data.slice(8);
  if(!mud.length&&!mudDia)return;
  const nomes={desc:'descrição',cat:'categoria',tags:'tags',contato:'contato',valor:'valor',conta:'conta',ctr:'conta destino',obs:'observação',tipo:'tipo'};
  const lista=mud.map(k=>nomes[k]).concat(mudDia?['dia do mês']:[]);
  m6PerguntaSerie('Aplicar a alteração aos outros?',`Você alterou <b>${lista.join(', ')}</b> de “${esc(m6Base(l.desc)?l.desc:antes.desc)}”. Este já foi salvo. Quer aplicar a mesma alteração em outros lançamentos da série?`,l,irm,'Aplicar',alvos=>{
   if(!alvos.length){fecharModal();return}
   const dia=+l.data.slice(8);
   alvos.forEach(x=>{mud.forEach(k=>{if(k==='desc'){const sl=m6Suf(l.desc),sx=m6Suf(x.desc).trim();const base=(sl?l.desc.slice(0,l.desc.length-sl.length):l.desc).trimEnd();x.desc=base+(sx?' '+sx:'')}
     else if(k==='tags')x.tags=(l.tags||[]).slice();else x[k]=l[k]});
    if(mudDia&&!m5Real(x)){const y=+x.data.slice(0,4),m=+x.data.slice(5,7),ult=new Date(y,m,0).getDate();x.data=x.data.slice(0,8)+String(Math.min(dia,ult)).padStart(2,'0');x.status=x.data>HOJE?'Agendado':'Pendente'}});
   log('Edição em série',l.desc+' · '+alvos.length+' outros · '+lista.join(', '));save();fecharModal();toast('Alteração aplicada em mais '+alvos.length+' lançamento'+(alvos.length>1?'s':''));render()})};
 /* EXCLUIR */
 const bx=$('#mExc');if(bx)bx.onclick=()=>m6PerguntaSerie('Excluir lançamento',`Excluir “${esc(l.desc)}” de ${fd(l.data)}? Os excluídos saem dos saldos e relatórios, mas ficam guardados no histórico.`,l,irm,'Excluir',alvos=>{
  [l,...alvos].forEach(x=>{if(x.status==='Conciliado'&&x!==l)return;x.excluido=true;if(x.extId)desvincularExt(x)});
  log('Exclusão'+(alvos.length?' em série':''),l.desc+(alvos.length?' · mais '+alvos.length:''));save();fecharModal();toast(alvos.length?(alvos.length+1)+' lançamentos excluídos':'Lançamento excluído');render()});
 };

/* ===================================================================
 * "Agendado" é o lançamento com data futura. Quando a data chega e ele
 * não foi pago/recebido, passa a "Pendente" (vencido), para os filtros e
 * os ícones mostrarem certo. Roda uma vez por dia em cada cliente aberto.
 * =================================================================== */
M6.venc={};
function m6AtualizaVencidos(){if(!st.user||st.user.perfil==='cliente'||!st.scope)return;
 let c;try{c=C()}catch(e){return}if(!c||!Array.isArray(c.lanc)||!c.lanc.length)return;
 let n=0;c.lanc.forEach(l=>{if(!l.excluido&&l.status==='Agendado'&&l.data<=HOJE){l.status='Pendente';n++}});
 if(n){log('Vencidos','"Agendado" com data passada virou "Pendente" · '+n);save();render()}}
const _renderVencM6=render;
render=function(){const x=_renderVencM6.apply(this,arguments);try{m6AtualizaVencidos()}catch(e){console.error(e)}return x};

/* reforço: mesmo antes de gravar, quem está vencido aparece e filtra como Pendente */
const m6StEf=l=>l.status==='Agendado'&&l.data<=HOJE?'Pendente':l.status;
const _linhaLVencM6=linhaL;
linhaL=function(l,sel){let h=_linhaLVencM6(l,sel);if(l.status==='Agendado'&&l.data<=HOJE)h=h.replace(ICO.Agendado,ICO.Pendente);return h};

/* ===================================================================
 * Menu ⋮ de cada lançamento (como no Meu Dinheiro):
 * Editar · Excluir · Clonar · Estornar · Detalhar
 * Baixa agrupada: vários lançamentos pagos/recebidos num único movimento
 * aparecem como uma linha só; "Detalhar" mostra os itens e permite desagrupar.
 * =================================================================== */
function m6Grupo(g){return C().lanc.filter(x=>!x.excluido&&x.grupoBx===g).sort((a,b)=>a.data<b.data?-1:a.data>b.data?1:0)}
function m6Agrupa(v){const out=[],vistos=new Set();
 v.forEach(l=>{if(!l.grupoBx){out.push(l);return}if(vistos.has(l.grupoBx))return;
  const ms=v.filter(x=>x.grupoBx===l.grupoBx);if(ms.length<2){out.push(l);return}vistos.add(l.grupoBx);
  const cats=[...new Set(ms.map(x=>x.cat))];
  out.push({id:'G:'+l.grupoBx,grupo:l.grupoBx,membros:ms,desc:'Baixa agrupada · '+ms.length+' lançamentos',valor:r2(ms.reduce((a,x)=>a+x.valor,0)),data:l.data,status:ms.every(x=>x.status==='Conciliado')?'Conciliado':l.status,
   conta:l.conta,ctr:'',tipo:ms.every(x=>x.tipo===l.tipo)?l.tipo:'Despesa',cat:cats.length===1?cats[0]:cats.length+' categorias',tags:['Agrupado'],rep:'Único'})});
 return out}
const m6Gid=id=>String(id||'').startsWith('G:')?String(id).slice(2):null;

/* ---------- menu flutuante ---------- */
function m6FechaMenu(){const m=$('#m6Menu');if(m)m.remove();document.removeEventListener('mousedown',m6ForaMenu,true);document.removeEventListener('keydown',m6EscMenu,true)}
function m6ForaMenu(e){if(!e.target.closest('#m6Menu'))m6FechaMenu()}
function m6EscMenu(e){if(e.key==='Escape')m6FechaMenu()}
function m6AbreMenu(btn,itens){m6FechaMenu();const r=btn.getBoundingClientRect();
 document.body.insertAdjacentHTML('beforeend',`<div id="m6Menu" class="m6-menu" role="menu">${itens.map((it,i)=>it==='-'?'<hr>':`<button type="button" role="menuitem" data-mi="${i}" class="${it.cls||''}">${it.ic||''}<span>${it.t}</span></button>`).join('')}</div>`);
 const m=$('#m6Menu');const h=m.offsetHeight,w=m.offsetWidth;let top=r.bottom+4;if(top+h>innerHeight-8)top=Math.max(8,r.top-h-4);m.style.top=top+'px';m.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+'px';
 m.querySelectorAll('[data-mi]').forEach(b=>b.onclick=()=>{const it=itens[+b.dataset.mi];m6FechaMenu();it.fn()});
 setTimeout(()=>{document.addEventListener('mousedown',m6ForaMenu,true);document.addEventListener('keydown',m6EscMenu,true)},0);m.querySelector('button')?.focus()}
const M6IC={ed:'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>',
 del:'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>',
 clo:'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11v14z"/></svg>',
 est:'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 5V1L7 6l5 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z"/></svg>',
 det:'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M17 16l-4-4V8.82A3 3 0 1 0 11 8.82V12l-4 4H3v5h5v-3.05l4-4.2 4 4.2V21h5v-5h-4z"/></svg>',
 des:'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z" opacity=".85"/></svg>'};

/* ---------- ações ---------- */
function m6Clonar(l){const pre={};['tipo','desc','valor','cat','conta','ctr','contato','tags','obs','centro','forma','projeto','comp'].forEach(k=>{if(l[k]!==undefined)pre[k]=Array.isArray(l[k])?l[k].slice():l[k]});
 pre.data=l.data;pre.status=l.data>HOJE?'Agendado':'Pendente';pre.rep='Único';modalLanc(null,pre);const h=$('#modal h3');if(h)h.textContent='Clonar lançamento';toast('Cópia aberta. Ajuste o que precisar e salve.')}
function m6Excluir(l){modalLanc(l);setTimeout(()=>{const b=$('#mExc');if(b)b.click()},0)}
function m6Estornar(ls,re){const conc=ls.filter(x=>x.extId).length,tot=ls.reduce((a,x)=>a+x.valor,0);
 abrirModal(`<div class="mhead"><h3>Estornar ${ls.length>1?'a baixa de '+ls.length+' lançamentos':'a baixa'}</h3><button class="icobtn" data-close type="button" aria-label="Fechar">${IX}</button></div>
 <div class="mbody"><p style="margin:0">${ls.length>1?`Total <b class="num">${val(tot)}</b>. `:`<b>${esc(ls[0].desc)}</b> · ${val(ls[0].valor)}. `}${ls.length>1?'Eles voltam':'Ele volta'} para <b>em aberto</b>, na data prevista.</p>
 ${conc?`<p class="note" style="margin:0">${conc>1?conc+' estão conciliados e vão':'Está conciliado e vai'} soltar a linha do extrato, que volta para "a conciliar".</p>`:''}${ls.some(x=>x.grupoBx)?'<p class="note" style="margin:0">A baixa agrupada é desfeita.</p>':''}</div>
 <div class="mfoot"><span></span><button class="btn primary" type="button" id="m6EstOk">Estornar</button></div>`);
 $('#m6EstOk').onclick=()=>{ls.forEach(x=>{if(x.extId)desvincularExt(x);if(x.dataPrev){x.data=x.dataPrev;delete x.dataPrev}if(x.valorPrev!==undefined){x.valor=x.valorPrev;delete x.valorPrev}delete x.grupoBx;x.status=x.data>HOJE?'Agendado':'Pendente'});
  log('Estorno',ls.map(x=>x.desc).slice(0,3).join(', ')+(ls.length>3?' e mais '+(ls.length-3):'')+' · '+brl(tot));save();fecharModal();toast(ls.length>1?ls.length+' baixas estornadas':'Baixa estornada');(re||render)()}}
function m6Detalhar(l,re){const g=l.grupoBx||m6Gid(l.id);let ms=g?m6Grupo(g):[];let titulo='Baixa agrupada';
 if(!ms.length&&l.extId){ms=C().lanc.filter(x=>!x.excluido&&x.extId===l.extId);titulo='Conciliados juntos na mesma linha do extrato'}
 if(ms.length<2){toast('Este lançamento não faz parte de uma baixa agrupada.');return}
 const tot=ms.reduce((a,x)=>a+x.valor,0);
 abrirModal(`<div class="mhead"><h3>${titulo}</h3><button class="icobtn" data-close type="button" aria-label="Fechar">${IX}</button></div>
 <div class="mbody"><p style="margin:0">${ms.length} lançamentos · baixa em ${fd(ms[0].data)} · total <b class="num ${tot<0?'neg':'pos'}">${val(tot)}</b></p>
 <div class="tbl" style="max-height:340px;overflow:auto"><table><thead><tr><th>Previsto</th><th>Descrição</th><th>Categoria</th><th class="r">Valor</th></tr></thead><tbody>
 ${ms.map(x=>`<tr><td class="num note">${fd(x.dataPrev||x.data)}</td><td>${esc(x.desc)}</td><td class="note">${esc(x.cat||'')}</td><td class="r num ${x.valor<0?'neg':'pos'}">${val(x.valor)}</td></tr>`).join('')}
 </tbody><tfoot><tr><td colspan="3"><b>Total</b></td><td class="r num"><b>${val(tot)}</b></td></tr></tfoot></table></div></div>
 <div class="mfoot"><button class="btn" type="button" id="m6Exp">Exportar .xlsx</button><span style="flex:1"></span>${g?'<button class="btn" type="button" id="m6Desag">Desagrupar</button>':''}<button class="btn primary" type="button" id="m6EstG">Estornar baixa</button></div>`);
 $('#m6Exp').onclick=()=>exportarMD(ms,'Baixa_agrupada_'+ms[0].data);
 if($('#m6Desag'))$('#m6Desag').onclick=()=>{ms.forEach(x=>delete x.grupoBx);log('Desagrupado',ms.length+' lançamentos · '+brl(tot));save();fecharModal();toast('Baixa desagrupada: os '+ms.length+' lançamentos continuam baixados, agora em linhas separadas');(re||render)()};
 $('#m6EstG').onclick=()=>m6Estornar(ms,re)}

/* ---------- liga caixinha, bolinha e ⋮ ---------- */
const _bindLinhasM6=bindLinhas;
bindLinhas=function(re){_bindLinhasM6(re);m6NovoFixo();const cli=st.user&&st.user.perfil==='cliente';if(cli)return;
 $$('[data-ed]').forEach(b=>{const id=b.dataset.ed,g=m6Gid(id);b.setAttribute('aria-label','Mais opções');b.title='Mais opções';
  if(g){const ms=()=>m6Grupo(g);b.onclick=()=>m6AbreMenu(b,[{t:'Detalhar',ic:M6IC.det,fn:()=>m6Detalhar({grupoBx:g},re)},{t:'Desagrupar',ic:M6IC.des,fn:()=>{const x=ms();x.forEach(y=>delete y.grupoBx);save();toast('Baixa desagrupada');re()}},'-',
   {t:'Estornar baixa',ic:M6IC.est,fn:()=>m6Estornar(ms(),re)},{t:'Exportar itens',ic:M6IC.clo,fn:()=>exportarMD(ms(),'Baixa_agrupada')}]);return}
  b.onclick=()=>{const l=C().lanc.find(x=>x.id===id);if(!l)return;const temGrupo=l.grupoBx||(l.extId&&C().lanc.some(x=>x!==l&&!x.excluido&&x.extId===l.extId));
   const it=[{t:'Editar',ic:M6IC.ed,fn:()=>modalLanc(l)}];if(pode.excluir())it.push({t:'Excluir',ic:M6IC.del,fn:()=>m6Excluir(l)});
   it.push('-',{t:'Clonar',ic:M6IC.clo,fn:()=>m6Clonar(l)});if(m5Real(l))it.push({t:'Estornar',ic:M6IC.est,fn:()=>m6Estornar(l.grupoBx?m6Grupo(l.grupoBx):[l],re)});
   if(temGrupo)it.push({t:'Detalhar',ic:M6IC.det,fn:()=>m6Detalhar(l,re)});m6AbreMenu(b,it)}});
 /* linha agrupada: caixinha marca todos os itens; bolinha abre o detalhe */
 $$('[data-sel]').forEach(ck=>{const g=m6Gid(ck.dataset.sel);if(!g)return;const ids=m6Grupo(g).map(x=>x.id),row=ck.closest('.lrow');
  ck.checked=ids.length&&ids.every(i=>st.selL.has(i));row&&row.classList.toggle('selL',ck.checked);
  ck.onchange=()=>{ids.forEach(i=>ck.checked?st.selL.add(i):st.selL.delete(i));row&&row.classList.toggle('selL',ck.checked);m5BarSel()}});
 $$('[data-st]').forEach(b=>{const g=m6Gid(b.dataset.st);if(g){b.title='Ver os itens da baixa agrupada';b.onclick=()=>m6Detalhar({grupoBx:g},re)}})};

/* ---------- "+ Novo lançamento" fixo junto com os filtros ---------- */
const _renderNovoM6=render;
function m6NovoFixo(){try{const n=$('#novoL'),h=$('.split>.panel>.panel-head .scope');if(n&&h&&n.parentElement!==h){h.prepend(n);n.classList.add('m6-novo')}}catch(e){}}
render=function(){const x=_renderNovoM6.apply(this,arguments);m6NovoFixo();return x};

/* ===================================================================
 * Receita e despesa só salvam com CATEGORIA e CONTA preenchidas.
 * Transferência/pagamento de cartão exigem conta de origem e de destino.
 * =================================================================== */
const _modalLancObrigM6=modalLanc;
modalLanc=function(l,pre){_modalLancObrigM6(l,pre);const f=$('#fL');if(!f)return;
 const marca=(el,ok)=>{if(!el)return;el.classList.toggle('m6-inv',!ok);el.setAttribute('aria-invalid',ok?'false':'true')};
 const lb=id=>{const el=$('#'+id),l2=el&&el.closest('label');if(!l2||l2.dataset.obr)return;l2.dataset.obr=1;const t=[...l2.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(t)t.textContent=t.textContent.replace(/\s*$/,'')+' *'};
 lb('mCat');lb('mConta');lb('mCtr');
 const sub=f.onsubmit;
 f.onsubmit=ev=>{const tipo=$('[data-tp].on')?.dataset.tp||'Despesa';const cat=($('#mCat')?.value||'').trim(),conta=($('#mConta')?.value||'').trim(),ctr=($('#mCtr')?.value||'').trim();
  const tr=tipo==='Transferência'||tipo==='Pagamento';const falta=[];
  marca($('#mCat'),tr||!!cat);marca($('#mConta'),!!conta);if($('#mCtr'))marca($('#mCtr'),!tr||!!ctr);
  if(!conta)falta.push('a conta');if(!tr&&!cat)falta.push('a categoria');if(tr&&!ctr)falta.push('a conta de destino');
  if(tr&&conta&&ctr&&conta===ctr)falta.push('contas diferentes na origem e no destino');
  if(falta.length){ev.preventDefault();toast('Para salvar, preencha '+falta.join(' e ')+'.');($('.m6-inv')||{}).focus?.();return}
  return sub.call(f,ev)};
 ['mCat','mConta','mCtr'].forEach(id=>{const el=$('#'+id);if(el)el.addEventListener('input',()=>el.classList.remove('m6-inv'))})};

/* ===================================================================
 * Logo do cliente nos relatórios + PDF (relatórios e lançamentos de caixa)
 * A logo fica guardada na própria unidade do cliente (reduzida, ~30 KB),
 * então aparece também para o cliente no portal.
 * =================================================================== */
function m6Logo(){try{return(C().perfil||{}).logo||''}catch(e){return''}}
relHead=function(titulo,sub){const cl=nomeEsc(st.scope),lg=m6Logo();
 return `<div class="rep-head">${lg?`<span class="rep-logo"><img src="${lg}" alt="Logo ${esc(cl)}"></span>`:''}<div style="flex:1;min-width:0"><b>${esc(cl)}</b><small>${titulo} · ${sub}</small></div>
 <div class="rep-lume"><img src="/marca.png" alt=""><span>Lume Finanças<br><small>BPO financeiro</small></span></div></div>`};
function m6CarregaLogo(file){return new Promise((ok,er)=>{if(!/^image\//.test(file.type)){er(new Error('tipo'));return}const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{
 const W=400,H=160,r=Math.min(1,W/im.width,H/im.height),w=Math.max(1,Math.round(im.width*r)),h=Math.max(1,Math.round(im.height*r));const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(im,0,0,w,h);
 let url=cv.toDataURL('image/png');if(url.length>90000){const c2=document.createElement('canvas');c2.width=w;c2.height=h;const x=c2.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);url=c2.toDataURL('image/jpeg',.85)}ok(url)};im.onerror=er;im.src=fr.result};fr.onerror=er;fr.readAsDataURL(file)})}
function m6ControleLogo(alvo){if(!alvo||$('#m6LogoBox')||st.user.perfil==='cliente'||!pode.cadastro())return;const lg=m6Logo();
 alvo.insertAdjacentHTML('afterbegin',`<span id="m6LogoBox" class="m6-logobox">${lg?`<img src="${lg}" alt="Logo atual">`:''}<label class="btn ghost" style="cursor:pointer">${lg?'Trocar logo':'Logo do cliente'}<input type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" hidden id="m6LogoIn"></label>${lg?'<button class="btn ghost" type="button" id="m6LogoX" title="Remover logo">Remover</button>':''}</span>`);
 $('#m6LogoIn').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const url=await m6CarregaLogo(f);const c=C();c.perfil=c.perfil||{};c.perfil.logo=url;log('Logo do cliente',f.name);save();toast('Logo salva. Ela sai no cabeçalho dos relatórios e do PDF.');render()}catch(err){toast('Não consegui ler essa imagem. Use PNG ou JPG.')}};
 if($('#m6LogoX'))$('#m6LogoX').onclick=()=>{const c=C();delete c.perfil.logo;save();toast('Logo removida');render()}}

/* ---------- impressão / PDF ---------- */
function m6Imprimir(html,titulo,paisagem){const ant=document.title;let a=$('#m6Print');if(a)a.remove();
 document.body.insertAdjacentHTML('beforeend',`<div id="m6Print">${html}<p class="m6-rod">Gerado em ${fd(HOJE)} por ${esc(st.user.nome)} · Lume Conecta</p></div>`);
 let pg=$('#m6PrintPage');if(!pg){document.head.insertAdjacentHTML('beforeend','<style id="m6PrintPage"></style>');pg=$('#m6PrintPage')}pg.textContent=`@page{size:A4 ${paisagem?'landscape':'portrait'};margin:12mm}`;
 document.body.classList.add('m6-imprimindo');document.title=titulo.replace(/[\\/:*?"<>|]/g,'-');
 const fim=()=>{document.body.classList.remove('m6-imprimindo');document.title=ant;const x=$('#m6Print');if(x)x.remove();removeEventListener('afterprint',fim)};
 addEventListener('afterprint',fim);setTimeout(()=>{window.print();setTimeout(()=>{if(!matchMedia('print').matches&&document.body.classList.contains('m6-imprimindo')&&!/iPhone|iPad|Android/i.test(navigator.userAgent))fim()},1500)},80)}
function m6BotaoPDF(alvo,fn){if(!alvo||alvo.querySelector('.m6-pdf'))return;alvo.insertAdjacentHTML('beforeend','<button class="btn m6-pdf" type="button">Baixar PDF</button>');alvo.querySelector('.m6-pdf').onclick=fn}
/* relatórios: logo + PDF do que está na tela */
const _vRelPdfM6=vRel;
vRel=function(){const x=_vRelPdfM6.apply(this,arguments);try{const hs=$$('#view .panel-head .scope');const dir=hs[hs.length-1];
 if(dir&&$('#view .rep')){m6BotaoPDF(dir,()=>{const rep=m6LimpaClone($('#view .rep').cloneNode(true));
  const t={evo:'Fluxo de caixa por categoria',totais:'Totais por categoria',caixa:'Lançamentos de caixa'}[st.rel.tab]||'Relatório';
  m6Imprimir(rep.outerHTML,t+' - '+nomeEsc(st.scope),st.rel.tab==='evo')})}
 m6ControleLogo(hs[0])}catch(e){console.error(e)}return x};
/* lançamentos de caixa: PDF com o que está filtrado na tela */
function m6LimpaClone(el){el.querySelectorAll('input,select,.filtros,.msel,.selcell input,[data-ed],.linkbtn').forEach(e=>e.remove());
 el.querySelectorAll('button').forEach(b=>{const s=document.createElement('span');s.className=b.className;s.innerHTML=b.innerHTML;b.replaceWith(s)});return el}
function m6PdfCaixa(){const lista=$('.split>.panel .list');if(!lista)return;const cl=m6LimpaClone(lista.cloneNode(true));
 const contas=[...(st.cx.contas||[])].join(', ');const f=[];const tp={rec:'só receitas',des:'só despesas',tr:'só transferências'}[st.cx.tipo];if(tp)f.push(tp);
 if(st.cx.cats)f.push((st.cx.catsInv?'categorias, exceto: ':'categorias: ')+[...st.cx.cats].join(', '));if(st.cx.tags)f.push((st.cx.tagsInv?'tags, exceto: ':'tags: ')+[...st.cx.tags].join(', '));if(st.cx.q)f.push('busca: "'+st.cx.q+'"');
 const stt=['Pendente','Agendado','Confirmado','Conciliado'].filter(s=>st.cx.status.has(s));if(stt.length<4)f.push('status: '+stt.join(', '));
 const res=$('.split .side .panel:last-child .sumtbl');let sal=$('.split .side .panel:nth-child(2) .sumtbl');
 /* no PDF, a tabela de saldos mostra só as contas marcadas (as mesmas que entram no total) */
 if(sal){sal=sal.cloneNode(true);sal.querySelectorAll('tr').forEach(tr=>{const ck=tr.querySelector('input[type=checkbox]');if(ck&&!ck.checked)tr.remove()});sal.querySelectorAll('input').forEach(i=>i.remove())}
 const html=`<div class="rep">${relHead('Lançamentos de caixa',fdl(st.cx.ini)+' até '+fdl(st.cx.fim)+(contas?' · '+esc(contas):''))}
  ${f.length?`<p class="note" style="padding:8px 16px;margin:0">Filtros: ${esc(f.join(' · '))}</p>`:''}${cl.outerHTML}
  <div class="m6-print-res">${res?`<div><h4>Resultados</h4>${res.outerHTML}</div>`:''}</div></div>`;
 m6Imprimir(html,'Lançamentos de caixa - '+nomeEsc(st.scope)+' - '+st.cx.ini+' a '+st.cx.fim,false)}
const _bindLinhasPdfM6=bindLinhas;
bindLinhas=function(re){_bindLinhasPdfM6(re);try{if(st.view==='caixa'){const ex=$('#cxExp');if(ex&&!ex.dataset.m6){ex.dataset.m6=1;const xlsx=ex.onclick;ex.innerHTML='Exportar <span aria-hidden="true">▾</span>';ex.setAttribute('aria-haspopup','menu');
  ex.onclick=()=>m6AbreMenu(ex,[{t:'PDF (para enviar ou imprimir)',ic:M6IC.clo,fn:m6PdfCaixa},{t:'Planilha Excel (.xlsx)',ic:'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M5 20h14v-2H5v2zM19 9h-4V3H9v6H5l7 7 7-7z"/></svg>',fn:()=>xlsx&&xlsx()}])}}}catch(e){console.error(e)}};

/* ===================================================================
 * O que o cliente vê (v26)
 * Ao liberar, a Lume escolhe:
 *  - até que data o realizado aparece (normalmente a data da conciliação);
 *  - se os previstos (a vencer) aparecem e até quando;
 *  - os vencidos em aberto: nenhum, todos ou só os escolhidos.
 * Fica em perfil.lib da unidade. Sem configuração: realizado até hoje,
 * todos os previstos e nenhum vencido.
 * =================================================================== */
function m7Lib(c){const l=(c||C()).perfil&&(c||C()).perfil.lib;return Object.assign({ate:HOJE,prev:true,prevAte:'',venc:'nao',ids:[]},l||{})}
function m7Visivel(l,lib,ids){if(m5Real(l))return l.data<=lib.ate;
 if(l.data>=HOJE)return !!lib.prev&&(!lib.prevAte||l.data<=lib.prevAte);
 return lib.venc==='todos'||(lib.venc==='escolher'&&ids.has(l.id))}
const _C_M7=C;const _m7Cache=new WeakMap();
C=function(){const c=_C_M7.apply(this,arguments);if(!st.user||st.user.perfil!=='cliente'||!c||!Array.isArray(c.lanc))return c;
 const lib=m7Lib(c),chave=JSON.stringify(lib)+'|'+c.lanc.length;const ch=_m7Cache.get(c);if(ch&&ch.k===chave&&ch.src===c.lanc)return ch.v;
 const ids=new Set(lib.ids||[]);const v=Object.create(c);v.lanc=c.lanc.filter(l=>l.excluido||m7Visivel(l,lib,ids));_m7Cache.set(c,{k:chave,src:c.lanc,v});return v};
function m7Resumo(lib){const p=[`realizado até ${fd(lib.ate).slice(0,5)}`];p.push(lib.prev?`previstos ${lib.prevAte?'até '+fd(lib.prevAte).slice(0,5):'todos'}`:'sem previstos');
 p.push(lib.venc==='todos'?'vencidos: todos':lib.venc==='escolher'?`vencidos: ${(lib.ids||[]).length} escolhido${(lib.ids||[]).length===1?'':'s'}`:'sem vencidos');return p.join(' · ')}
function m7UltConc(){let u='';C().lanc.forEach(l=>{if(!l.excluido&&l.status==='Conciliado'&&l.data>u&&l.data<=HOJE)u=l.data});return u}
function m7ModalLib(mesRef,aoSalvar){const c=C(),lib=m7Lib(c),uc=m7UltConc();
 const venc=c.lanc.filter(l=>!l.excluido&&!m5Real(l)&&l.data<HOJE).sort((a,b)=>a.data<b.data?-1:1);const marc=new Set(lib.ids||[]);
 const fimMes=dAdd(mAdd(HOJE.slice(0,7),2)+'-01',-1);
 abrirModal(`<div class="mhead"><h3>O que o cliente vai ver</h3><button class="icobtn" data-close type="button" aria-label="Fechar">${IX}</button></div>
 <div class="mbody" style="display:grid;gap:14px">
  ${mesRef?`<p class="note" style="margin:0">Libera os relatórios de <b>${mNome(mesRef)}</b> e define o que aparece no painel e nos relatórios do cliente.</p>`:''}
  <div><label style="display:grid;gap:4px"><b style="font-weight:500">Realizado visível até</b><input type="date" id="m7Ate" value="${lib.ate}" max="${HOJE}"></label>
   <p class="note" style="margin:4px 0 0">Pagamentos e recebimentos depois dessa data ficam escondidos. ${uc?`<button class="btn ghost" type="button" id="m7UsaConc" style="padding:0">Usar a última conciliação (${fd(uc)})</button>`:''}</p></div>
  <div><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="m7Prev" ${lib.prev?'checked':''}><b style="font-weight:500">Mostrar os previstos (a vencer de hoje em diante)</b></label>
   <label class="note" id="m7PrevBox" style="display:flex;gap:8px;align-items:center;margin-top:6px">até <input type="date" id="m7PrevAte" value="${lib.prevAte}" min="${HOJE}"> <button class="btn ghost" type="button" id="m7PrevSug" style="padding:0">${fd(fimMes)}</button> <span>(em branco: todos)</span></label></div>
  <div><b style="font-weight:500">Vencidos em aberto</b> <span class="note">(${venc.length} hoje)</span>
   <div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:6px">${[['nao','Não mostrar'],['escolher','Escolher quais'],['todos','Mostrar todos']].map(([k,t])=>`<label style="display:flex;gap:6px;align-items:center"><input type="radio" name="m7Venc" value="${k}" ${lib.venc===k?'checked':''}>${t}</label>`).join('')}</div>
   <div id="m7VencBox" style="margin-top:8px" ${lib.venc==='escolher'?'':'hidden'}>
    ${venc.length?`<div style="display:flex;gap:10px;margin-bottom:6px"><button class="btn ghost" type="button" id="m7Todos" style="padding:0">Marcar todos</button><button class="btn ghost" type="button" id="m7Nenhum" style="padding:0">Desmarcar todos</button><span class="note" id="m7Cont"></span></div>
    <div class="tbl" style="max-height:38vh;overflow:auto"><table><tbody>${venc.map(l=>`<tr><td style="width:28px"><input type="checkbox" class="m7Ck" value="${esc(l.id)}" ${marc.has(l.id)?'checked':''} aria-label="Mostrar ao cliente"></td><td class="num note">${fd(l.data)}</td><td>${esc(l.desc)}<br><span class="note">${esc(l.cat||'')} · ${esc(l.conta||'')}</span></td><td class="r num ${l.valor<0?'neg':'pos'}">${val(l.valor)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="note" style="margin:0">Nenhum vencido em aberto.</p>'}
   </div></div>
 </div>
 <div class="mfoot"><span class="note">Dá para mudar depois em "Ajustar o que o cliente vê".</span><button class="btn" type="button" data-close>Cancelar</button><button class="btn primary" type="button" id="m7Ok">${mesRef?'Liberar':'Salvar'}</button></div>`);
 const prevBox=()=>{$('#m7PrevBox').style.opacity=$('#m7Prev').checked?1:.4;$('#m7PrevAte').disabled=!$('#m7Prev').checked};prevBox();$('#m7Prev').onchange=prevBox;
 $('#m7PrevSug').onclick=()=>{$('#m7PrevAte').value=fimMes};if($('#m7UsaConc'))$('#m7UsaConc').onclick=()=>{$('#m7Ate').value=uc};
 const cont=()=>{if($('#m7Cont'))$('#m7Cont').textContent=$$('.m7Ck:checked').length+' de '+venc.length+' marcados'};cont();$$('.m7Ck').forEach(x=>x.onchange=cont);
 if($('#m7Todos'))$('#m7Todos').onclick=()=>{$$('.m7Ck').forEach(x=>x.checked=true);cont()};if($('#m7Nenhum'))$('#m7Nenhum').onclick=()=>{$$('.m7Ck').forEach(x=>x.checked=false);cont()};
 $$('[name=m7Venc]').forEach(r=>r.onchange=()=>{$('#m7VencBox').hidden=r.value!=='escolher'||!r.checked});
 $('#m7Ok').onclick=()=>{const ate=$('#m7Ate').value;if(!ate){toast('Escolha até que data o realizado aparece');return}
  const nv={ate:ate>HOJE?HOJE:ate,prev:$('#m7Prev').checked,prevAte:$('#m7Prev').checked?$('#m7PrevAte').value:'',venc:($$('[name=m7Venc]').find(r=>r.checked)||{}).value||'nao',ids:[],em:new Date().toISOString(),por:st.user.nome||''};
  if(nv.venc==='escolher')nv.ids=$$('.m7Ck:checked').map(x=>x.value);
  if(!c.perfil)c.perfil=perfilPadrao();c.perfil.lib=nv;if(mesRef){c.aprov[mesRef]=true;log('Relatório liberado',mNome(mesRef)+' · '+m7Resumo(nv))}else log('Visão do cliente ajustada',m7Resumo(nv));
  save();fecharModal();toast(mesRef?'Relatórios de '+mNome(mesRef)+' liberados. O cliente vê: '+m7Resumo(nv):'Salvo. O cliente vê: '+m7Resumo(nv));aoSalvar&&aoSalvar()}}
const _vRelM7=vRel;
vRel=function(){const r=_vRelM7.apply(this,arguments);try{if(!st.user||st.user.perfil==='cliente'||!pode.aprovar())return r;const tab=st.rel.tab;
 const mesRef=tab==='evo'?st.rf.ate:tab==='totais'?st.rel.mes:st.rel.cFim.slice(0,7);const ap=$('#rApr');if(ap)ap.onclick=()=>m7ModalLib(mesRef,vRel);
 const ref=ap||$('#rRev');if(ref&&!$('#m7Aj')){const b=document.createElement('button');b.type='button';b.className='btn';b.id='m7Aj';b.textContent='Ajustar o que o cliente vê';b.onclick=()=>m7ModalLib(null,vRel);ref.after(b);
  const lib=C().perfil&&C().perfil.lib;const s=document.createElement('p');s.className='note';s.id='m7Res';s.style.margin='0';s.innerHTML='<b style="font-weight:500">O cliente vê:</b> '+esc(m7Resumo(m7Lib()))+(lib&&lib.em?' · ajustado em '+new Date(lib.em).toLocaleDateString('pt-BR'):' · (padrão, ainda não ajustado)');
  const ph=ref.closest('.panel-head');if(ph)ph.after(s)}}catch(e){console.warn(e)}return r};
const _vPortalM7=vPortal;
vPortal=function(){const r=_vPortalM7.apply(this,arguments);try{if(st.user&&st.user.perfil==='cliente'){const lib=m7Lib();if(lib.ate<HOJE){const d=fd(lib.ate).slice(0,5);
 $$('#view .kpi .l').forEach(x=>{if(x.textContent==='Saldo em contas hoje')x.textContent='Saldo em contas em '+d});
 $$('#view .kpi .s').forEach(x=>{if(/até hoje$/.test(x.textContent))x.textContent=x.textContent.replace('até hoje','até '+d)})}}}catch(e){console.warn(e)}return r};

/* ===================================================================
 * Relatório de pendências (v27): botão "Exportar ▾" na tela Pendências
 *  - PDF desta aba · PDF de todas as abas (agrupado, com subtotais)
 *  - Excel com todas as abas
 * Sai só o que está em aberto (as resolvidas entram se "Mostrar
 * resolvidas" estiver ligado, com a observação).
 * =================================================================== */
const M7IC_DOC='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M6 3h8l4 4v14H6z M14 3v4h4 M9 12h6 M9 16h6"/></svg>',M7IC_XLS='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" d="M4 4h16v16H4z M4 10h16 M4 15h16 M10 4v16"/></svg>';
const M7GRP=[['vendas','Vendas'],['extrato','Extrato sem conciliar'],['atraso','Vencidos e atrasados'],['semcat','Sem categoria'],['outros','Faturas e fixas']];
function m7PendItens(soAba){const ok=(C().perfil&&C().perfil.pendOk)||{};const res=!!(st.pend&&st.pend.resolvidas);
 return pendencias().filter(i=>(!soAba||i.grupo===st.pend.g)&&(!ok[i.key]||(res&&i.grupo==='vendas'))).map(i=>Object.assign({},i,{ok:ok[i.key]}))}
function m7PendPdf(soAba){const its=m7PendItens(soAba);const grs=M7GRP.filter(([k])=>its.some(i=>i.grupo===k));
 const linha=i=>`<tr style="break-inside:avoid"><td class="num" style="white-space:nowrap">${fd(i.data)}</td><td>${esc(i.tipo)}</td><td>${esc(i.desc)}${i.det?`<br><span class="note">${esc(i.det)}</span>`:''}${i.ok?`<br><span class="note">Resolvida por ${esc(i.ok.quem)}: ${esc(i.ok.obs)}</span>`:''}</td><td class="r num ${i.valor<0?'neg':''}" style="white-space:nowrap">${val(i.valor)}</td></tr>`;
 const bloco=([k,l])=>{const g=its.filter(i=>i.grupo===k);const tot=r2(g.reduce((a,i)=>a+(+i.valor||0),0));
  return `<h4 style="margin:14px 0 6px">${l} <span class="note">(${g.length})</span></h4><table style="width:100%;border-collapse:collapse"><thead><tr><th style="text-align:left;width:70px">Data</th><th style="text-align:left;width:150px">Tipo</th><th style="text-align:left">Descrição</th><th class="r" style="width:95px">Valor</th></tr></thead><tbody>${g.map(linha).join('')}</tbody><tfoot><tr><td colspan="3" class="r"><b>Total</b></td><td class="r num"><b>${val(tot)}</b></td></tr></tfoot></table>`};
 const titulo=soAba?'Pendências · '+(M7GRP.find(x=>x[0]===st.pend.g)||[,''])[1]:'Pendências';
 const resumo=grs.map(([k,l])=>l+': '+its.filter(i=>i.grupo===k).length).join(' · ');
 const html=`<div class="rep">${relHead(titulo,'posição em '+fd(HOJE))}<div style="padding:4px 16px 0">${its.length?`<p class="note" style="margin:8px 0 0">${esc(resumo)}</p>${grs.map(bloco).join('')}`:'<p class="note">Nenhuma pendência em aberto.</p>'}</div></div>
 <style>#m6Print table th,#m6Print table td{border-bottom:1px solid #e5e5e5;padding:4px 6px;vertical-align:top}#m6Print table th{background:#f3f4f6}</style>`;
 m6Imprimir(html,titulo+' - '+nomeEsc(st.scope)+' - '+HOJE,false)}
function m7PendXlsx(){const its=m7PendItens(false);const rows=[['Grupo','Data','Tipo','Descrição','Detalhe','Valor','Resolvida por','Observação']];
 its.forEach(i=>rows.push([(M7GRP.find(x=>x[0]===i.grupo)||[,i.grupo])[1],fd(i.data),i.tipo,i.desc,i.det||'',r2(+i.valor||0),i.ok?i.ok.quem:'',i.ok?i.ok.obs:'']));
 const ws=XLSX.utils.aoa_to_sheet(rows);ws['!cols']=[{wch:22},{wch:10},{wch:22},{wch:48},{wch:30},{wch:12},{wch:14},{wch:40}];
 const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Pendências');baixar('Pendencias_'+nomeEsc(st.scope).replace(/\W+/g,'_')+'_'+HOJE+'.xlsx',wb)}
const _vPendM7=vPend;
vPend=function(){const r=_vPendM7.apply(this,arguments);try{const ph=$('#view .panel-head');if(ph&&!$('#m7PendExp')){
 ph.insertAdjacentHTML('beforeend','<button class="btn" type="button" id="m7PendExp" style="margin-left:auto">Exportar <span aria-hidden="true">▾</span></button>');
 const b=$('#m7PendExp');b.onclick=()=>m6AbreMenu(b,[{t:'PDF desta aba',ic:M7IC_DOC,fn:()=>m7PendPdf(true)},{t:'PDF com todas as pendências',ic:M7IC_DOC,fn:()=>m7PendPdf(false)},{t:'Planilha Excel (.xlsx)',ic:M7IC_XLS,fn:m7PendXlsx}])}}catch(e){console.warn(e)}return r};

/* ===================================================================
 * PF / PJ dentro da mesma unidade (v28)
 * Cada conta pode ser marcada PF ou PJ (Lançamentos de caixa ›
 * "PF/PJ"). Aí aparecem os atalhos Consolidado · Só PF · Só PJ no
 * caixa (saldos e lista) e nos relatórios (filtro de contas).
 * =================================================================== */
function m8Grupos(){return C().contas.some(k=>k.grupo==='PF'||k.grupo==='PJ')}
function m8Do(g,soBanco){return C().contas.filter(k=>k.grupo===g&&(!soBanco||k.tipo==='banco')).map(k=>k.nome)}
function m8Igual(a,b){if(!a||a.size!==b.length)return false;return b.every(x=>a.has(x))}
function m8Chips(atual,todas,prefix){if(!m8Grupos())return '';const pf=m8Do('PF',prefix==='cx'),pj=m8Do('PJ',prefix==='cx');
 const on=k=>k==='T'?(!atual||m8Igual(atual,todas)):m8Igual(atual,k==='PF'?pf:pj);
 return `<div class="chips m8-chips" style="margin:0">${[['T','Consolidado'],['PF','Só PF'],['PJ','Só PJ']].map(([k,l])=>`<button class="chip${on(k)?' on':''}" type="button" data-m8${prefix}="${k}" ${on(k)?'aria-pressed="true" style="background:var(--navy,#14233a);color:#fff"':''}>${l}</button>`).join('')}</div>`}
function m8ModalGrupos(re){const c=C();
 abrirModal(`<div class="mhead"><h3>Contas PF e PJ</h3><button class="icobtn" data-close type="button" aria-label="Fechar">${IX}</button></div>
 <div class="mbody"><p class="note" style="margin:0 0 10px">Marque de quem é cada conta. Depois é só escolher Consolidado, Só PF ou Só PJ no caixa e nos relatórios.</p>
 <div class="tbl" style="max-height:55vh;overflow:auto"><table><tbody>${c.contas.map((k,i)=>`<tr><td>${esc(k.nome)}<br><span class="note">${k.tipo==='cartao'?'Cartão de crédito':'Conta'}</span></td><td class="r"><select data-m8g="${i}" aria-label="Grupo de ${esc(k.nome)}"><option value="">—</option><option value="PF" ${k.grupo==='PF'?'selected':''}>PF</option><option value="PJ" ${k.grupo==='PJ'?'selected':''}>PJ</option></select></td></tr>`).join('')}</tbody></table></div></div>
 <div class="mfoot"><span></span><button class="btn" type="button" data-close>Cancelar</button><button class="btn primary" type="button" id="m8Ok">Salvar</button></div>`);
 $('#m8Ok').onclick=()=>{$$('[data-m8g]').forEach(s=>{const k=c.contas[+s.dataset.m8g];if(s.value)k.grupo=s.value;else delete k.grupo});log('Contas PF/PJ ajustadas','');save();fecharModal();toast('Contas PF e PJ salvas');re&&re()}}
const _bindLinhasM8=bindLinhas;
bindLinhas=function(re){_bindLinhasM8(re);try{if(st.view!=='caixa'||!st.user||st.user.perfil==='cliente')return;
 const tb=$('.split .side .panel:nth-child(2) .sumtbl');if(!tb||$('#m8Cx'))return;const todas=contasBanco().map(b=>b.nome);
 tb.insertAdjacentHTML('beforebegin',`<div id="m8Cx" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px">${m8Chips(st.cx.contas,todas,'cx')}<span style="display:flex;flex-wrap:wrap;gap:4px 12px;width:100%;font-size:12px"><button class="btn ghost" type="button" id="m8Todas" style="padding:0;font-size:12px">Marcar todas</button><button class="btn ghost" type="button" id="m8Nenh" style="padding:0;font-size:12px">Desmarcar todas</button><button class="btn ghost" type="button" id="m8Def" style="padding:0;font-size:12px">${m8Grupos()?'PF/PJ':'Separar PF e PJ'}</button></span></div>`);
 $('#m8Todas').onclick=()=>{st.cx.contas=new Set(todas);vCaixa()};$('#m8Nenh').onclick=()=>{st.cx.contas=new Set();vCaixa()};
 $('#m8Def').onclick=()=>m8ModalGrupos(()=>vCaixa());
 $$('[data-m8cx]').forEach(b=>b.onclick=()=>{const k=b.dataset.m8cx;st.cx.contas=new Set(k==='T'?todas:m8Do(k,true));vCaixa()})}catch(e){console.warn(e)}};
const _barraFiltrosM8=barraFiltros;
barraFiltros=function(){const h=_barraFiltrosM8.apply(this,arguments);try{if(!m8Grupos())return h;const ch=m8Chips(st.rf.contasInv?null:st.rf.contas,C().contas.map(k=>k.nome),'rf');const i=h.lastIndexOf('</div>');return h.slice(0,i)+ch+h.slice(i)}catch(e){return h}};
const _bindFiltrosM8=bindFiltros;
bindFiltros=function(re){_bindFiltrosM8(re);$$('[data-m8rf]').forEach(b=>b.onclick=()=>{const k=b.dataset.m8rf;st.rf.contasInv=false;st.rf.contas=k==='T'?null:new Set(m8Do(k,false));re()})};

/* ===================================================================
 * v29
 * 1) Contato (cliente/fornecedor) aparece na linha do lançamento e o
 *    campo Contato do lançamento sugere os nomes já usados.
 * 2) Extrato: ao importar, linhas que já têm lançamento CONCILIADO no
 *    sistema (mesmo valor, até 3 dias de diferença, sem extrato ligado)
 *    entram direto como conciliadas ("já existia"), sem abrir opção de
 *    classificar de novo. Linhas repetidas do mesmo extrato continuam
 *    sendo ignoradas.
 * =================================================================== */
const M9_ICP='<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" style="vertical-align:-1px;margin-right:3px"><path fill="none" stroke="currentColor" stroke-width="2" d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0"/></svg>';
const _linhaLM9=linhaL;
linhaL=function(l,sel){const h=_linhaLM9(l,sel);const ct=(l.contato||'').trim();if(!ct||ct==='Sem contato')return h;
 return h.replace(/(<\/b>(?:<span class="tg"[^>]*>[^<]*<\/span>)?<span class="tg">[^<]*<\/span>)/,`$1<span class="tg" title="Contato">${M9_ICP}${esc(ct)}</span>`)};
const _modalLancM9=modalLanc;
modalLanc=function(){const r=_modalLancM9.apply(this,arguments);try{const inp=$('#mCont');if(inp&&!$('#m9Cts')){const nomes=[...new Set(C().lanc.map(l=>(l.contato||'').trim()).filter(x=>x&&x!=='Sem contato'))].sort((a,b)=>a.localeCompare(b,'pt'));
 inp.setAttribute('list','m9Cts');inp.setAttribute('autocomplete','off');inp.placeholder='Cliente ou fornecedor';inp.insertAdjacentHTML('afterend',`<datalist id="m9Cts">${nomes.slice(0,3000).map(n=>`<option value="${esc(n)}">`).join('')}</datalist>`)}}catch(e){console.warn(e)}return r};
function m9JaConciliados(conta){const arr=extDe(conta);const usados=new Set();let n=0;const idsExt=new Set(arr.map(i=>i.id));
 arr.forEach(it=>{if(it.status==='conciliado'||(it.lanc&&it.lanc.length))return;
  const cs=ativos().filter(l=>l.status==='Conciliado'&&!usados.has(l.id)&&(!l.extId||!idsExt.has(l.extId))).map(l=>({l,e:efeito(l,conta),dd:Math.abs(dDiff(l.data,it.data))})).filter(x=>x.e&&Math.abs(x.e-it.valor)<.005&&x.dd<=5).sort((a,b)=>a.dd-b.dd);
  if(cs.length){const l=cs[0].l;usados.add(l.id);it.status='conciliado';it.lanc=[l.id];it.jaConc=true;it.sug=null;l.extId=it.id;n++}});return n}
const _bindDropM9=bindDrop;
bindDrop=function(id,fn){if(id!=='dExt')return _bindDropM9(id,fn);
 return _bindDropM9(id,async files=>{const conta=($('#ccConta')||{}).value||(st.conc&&st.conc.conta);const antes=conta?extDe(conta).length:0;await fn(files);
  try{if(!conta||extDe(conta).length===antes)return;const n=m9JaConciliados(conta);if(n){log('Extrato: já conciliados',conta+' · '+n);save();toast(n+' linha'+(n>1?'s':'')+' do extrato já tinha'+(n>1?'m':'')+' lançamento conciliado e entr'+(n>1?'aram':'ou')+' como conciliada'+(n>1?'s':'')+'.');vConc()}}catch(e){console.warn(e)}})};
const _vConcM9=vConc;
vConc=function(){const r=_vConcM9.apply(this,arguments);try{const conta=($('#ccConta')||{}).value;if(!conta)return r;const ja=new Set(extDe(conta).filter(i=>i.jaConc).map(i=>i.id));
 $$('[data-ei]').forEach(el=>{if(ja.has(el.dataset.ei)&&!el.querySelector('.m9ja')){const b=el.querySelector('.t b');if(b)b.insertAdjacentHTML('afterend',' <span class="tg m9ja" title="Esta linha já estava conciliada no sistema antes de subir o extrato">Existente</span>')}})}catch(e){console.warn(e)}return r};

/* ===================================================================
 * Manual e dúvidas (v32): manual da equipe dentro do sistema
 * (public/manual.html + public/manual/*.jpg, imagens só com dados fictícios)
 * =================================================================== */
const _navM10=navItems;
navItems=function(){const it=_navM10();if(!st.user||st.user.perfil==='cliente')return it;return [...it,['','Ajuda'],['manual','Manual e dúvidas']]};
const _renderM10=render;
render=function(){if(st.user&&st.view==='manual'){if(st.user.perfil==='cliente'){st.view='portal';return _renderM10.apply(this,arguments)}
 document.body.classList.remove('pag-on','sel-on');if(st.selL)st.selL.clear();const sb=$('#selBarL');if(sb)sb.hidden=true;
 $('#nav').innerHTML=navItems().map(([k,l])=>k?`<button type="button" data-v="${k}" class="${st.view===k?'on':''}">${l}</button>`:`<div class="grp">${l}</div>`).join('');
 if(!$('#manFrame'))vManual();return}return _renderM10.apply(this,arguments)};
function vManual(){$('#view').innerHTML=topo('Ajuda','Manual e dúvidas','<a class="btn" href="/manual.html" target="_blank" rel="noopener" style="text-decoration:none">Abrir em outra aba</a>')+
 '<iframe id="manFrame" class="pagframe" src="/manual.html" title="Manual do Lume Conecta" style="border-radius:12px;border:1px solid var(--line)"></iframe>';
 const f=$('#manFrame');const aj=()=>{if(f.isConnected)f.style.height=Math.max(420,innerHeight-f.getBoundingClientRect().top-12)+'px'};aj();addEventListener('resize',aj)}

/* ===================================================================
 * v33 · Extrato
 *  - aceita OFX em .xml/.txt (além de .ofx/.qfx), PDF e planilha;
 *  - planilha sem coluna "Descrição" (ex.: InfinitePay: Nome, Detalhe,
 *    Tipo de transação) passa a trazer a descrição;
 *  - ferramentas: mover as linhas não conciliadas para outra conta
 *    (extrato importado na conta errada) e excluir as não conciliadas.
 * =================================================================== */
const _lerExtM11=lerArquivoExtrato;
lerArquivoExtrato=async function(f){
 if(/\.(xml|txt)$/i.test(f.name)){const t=decode(await f.arrayBuffer());if(/<OFX|<STMTTRN/i.test(t))return parseOFX(t)}
 const r=await _lerExtM11(f);
 if(/\.(xlsx|xls|csv)$/i.test(f.name)&&r.length&&r.every(x=>!x.desc)){try{const rows=await lerPlanilha(f);const ok=rows.map(rw=>({data:toYmd(pick(rw,['data'])),valor:r2(parseNum(pick(rw,['valor']))),
  desc:[pick(rw,['nome','favorecido','pagador','contraparte']),pick(rw,['detalhe','descricao','historico','memo']),pick(rw,['tipodetransacao','tipo'])].map(x=>String(x??'').replace(/\s+/g,' ').trim()).filter(Boolean).filter((x,i,a)=>a.indexOf(x)===i).join(' · '),fitid:''})).filter(x=>x.data&&!isNaN(x.valor)&&x.valor);
  if(ok.length===r.length)return ok}catch(e){console.warn(e)}}
 return r};
function m11Ferr(conta){const ex=extDe(conta);const nc=ex.filter(i=>i.status!=='conciliado'&&!(i.lanc&&i.lanc.length));if(!ex.length)return;
 const outras=contasBanco().map(b=>b.nome).concat(C().contas.filter(k=>k.tipo==='cartao').map(k=>k.nome)).filter(n=>n!==conta);
 abrirModal(`<div class="mhead"><h3>Ferramentas do extrato · ${esc(conta)}</h3><button class="icobtn" data-close type="button" aria-label="Fechar">${IX}</button></div>
 <div class="mbody" style="display:grid;gap:16px">
  <p class="note" style="margin:0">${ex.length} linhas no extrato desta conta, ${nc.length} sem conciliar. As ferramentas mexem só nas linhas <b>não conciliadas</b>.</p>
  <div><b style="font-weight:500">Importei na conta errada</b><p class="note" style="margin:4px 0 8px">Move as ${nc.length} linhas não conciliadas para a conta certa. Linhas que já existirem lá não são duplicadas.</p>
   <div style="display:flex;gap:8px;flex-wrap:wrap"><select id="m11Dest" aria-label="Conta de destino">${outras.map(n=>`<option>${esc(n)}</option>`).join('')}</select><button class="btn primary" type="button" id="m11Mover" ${nc.length?'':'disabled'}>Mover</button></div></div>
  <div><b style="font-weight:500">Começar de novo</b><p class="note" style="margin:4px 0 8px">Exclui as ${nc.length} linhas não conciliadas desta conta, para subir o extrato outra vez.</p>
   <button class="btn" type="button" id="m11Excl" style="color:var(--neg,#b42318)" ${nc.length?'':'disabled'}>Excluir não conciliadas</button></div>
 </div><div class="mfoot"><span></span><button class="btn" type="button" data-close>Fechar</button></div>`);
 const fim=(msg)=>{save();fecharModal();toast(msg);vConc()};
 $('#m11Mover').onclick=()=>{const dest=$('#m11Dest').value;if(!dest)return;const de=extDe(dest);const ks=new Set(de.map(i=>i.k));let mov=0,dup=0;
  nc.forEach(it=>{const occ={};const b=it.data+'|'+it.valor.toFixed(2);let n=1;while(ks.has(b+'|'+n))n++;
   if(de.some(d=>d.data===it.data&&Math.abs(d.valor-it.valor)<.005&&(d.fitid&&it.fitid?d.fitid===it.fitid:d.desc===it.desc))){dup++;return}
   const nv={...it,k:b+'|'+n,status:'pendente',sug:null,lanc:[]};ks.add(nv.k);de.push(nv);mov++});
  const ids=new Set(nc.map(i=>i.id));C().extratos[conta]=ex.filter(i=>!ids.has(i.id));
  const ja=m9JaConciliados?m9JaConciliados(dest):0;log('Extrato movido',conta+' → '+dest+' · '+mov);const sel=$('#ccConta');if(sel){sel.value=dest;sel.dispatchEvent(new Event('change'))}
  if(st.conc)st.conc.conta=dest;fim(mov+' linha'+(mov===1?'':'s')+' movida'+(mov===1?'':'s')+' para '+dest+(dup?' ('+dup+' já existia'+(dup===1?'':'m')+' lá)':'')+(ja?'; '+ja+' já estava'+(ja===1?'':'m')+' conciliada'+(ja===1?'':'s')+' e entr'+(ja===1?'ou':'aram')+' como Existente':''))};
 $('#m11Excl').onclick=()=>{if(!confirm('Excluir '+nc.length+' linhas não conciliadas do extrato de '+conta+'?'))return;const ids=new Set(nc.map(i=>i.id));C().extratos[conta]=ex.filter(i=>!ids.has(i.id));log('Extrato: linhas excluídas',conta+' · '+nc.length);fim(nc.length+' linhas excluídas do extrato de '+conta)}}
const _vConcM11=vConc;
vConc=function(){const r=_vConcM11.apply(this,arguments);try{const inp=$('#dExt-in');if(inp)inp.accept='.ofx,.qfx,.xml,.txt,.pdf,.xlsx,.xls,.csv';
 const conta=($('#ccConta')||{}).value;const au=$('#cAuto');if(conta&&au&&!$('#m11Btn')&&extDe(conta).length){au.insertAdjacentHTML('afterend',' <button class="btn" type="button" id="m11Btn">Ferramentas</button>');$('#m11Btn').onclick=()=>m11Ferr(conta)}
 const dz=$('#dExt .note,#dExt small');if(dz&&/OFX, PDF ou planilha/.test(dz.textContent))dz.textContent=dz.textContent.replace('OFX, PDF ou planilha','OFX, XML, PDF ou planilha')}catch(e){console.warn(e)}return r};

/* v33 · Conciliar automaticamente: venda + taxa da maquininha
 * Quando o sistema tem a receita bruta e a taxa lançadas separadas
 * (ex.: InfinitePay no Meu Dinheiro) e o extrato mostra o líquido,
 * liga as duas a uma linha do extrato quando bruto − taxa = valor. */
function m12Nome(s){return normKey(String(s||'').replace(/^taxa\s+[a-z]+\s*-\s*/i,'')).slice(0,14)}
function m12Pares(conta){const ex=extDe(conta);const idsEx=new Set(ex.map(i=>i.id));let n=0;
 const pend=ex.filter(i=>i.status!=='conciliado'&&!(i.lanc&&i.lanc.length)&&i.valor>0);if(!pend.length)return 0;
 const pool=ativos().filter(l=>!(l.extId&&idsEx.has(l.extId))&&!l.extId).map(l=>({l,e:efeito(l,conta)})).filter(x=>x.e);
 const R=pool.filter(x=>x.e>0),T=pool.filter(x=>x.e<0);const usado=new Set();
 const ct=l=>{const c=(l.contato||'').trim();return c&&c!=='Sem contato'?normKey(c):''};
 pend.forEach(it=>{let best=null;
  R.forEach(r=>{if(usado.has(r.l.id))return;const dr=Math.abs(dDiff(r.l.data,it.data));if(dr>10||r.e<=it.valor)return;const alvo=r2(r.e-it.valor);
   const nr=m12Nome(r.l.desc),cr=ct(r.l);
   T.forEach(t=>{if(usado.has(t.l.id)||Math.abs(-t.e-alvo)>.009||Math.abs(dDiff(t.l.data,r.l.data))>3)return;
    const nt=m12Nome(t.l.desc);const ok=(cr&&cr===ct(t.l))||(nr.length>=6&&(nt.startsWith(nr)||nr.startsWith(nt)));if(!ok)return;
    if(!best||dr<best.d)best={r:r.l,t:t.l,d:dr}})});
  if(best){usado.add(best.r.id);usado.add(best.t.id);vincular(it,[best.r,best.t]);it.sug=null;n++}});
 return n}
const _autoM12=autoConciliar;
autoConciliar=function(conta){const r=_autoM12.apply(this,arguments);let k=0;try{k=m12Pares(conta)}catch(e){console.warn(e)}if(k&&r&&typeof r==='object')r.n=(r.n||0)+k;return r};

/* ===================================================================
 * v34 · Maquininha: um depósito do extrato = várias vendas do dia
 * (ex.: Stone "Recebimento vendas - Visa | Crédito"). Cada venda
 * lançada como receita bruta + taxa separada vira uma unidade
 * (bruto − taxa); o sistema procura as unidades do dia que somam
 * exatamente o depósito e concilia todas com a linha.
 *  - na importação: com lançamentos já conciliados → "Existente";
 *  - no Conciliar automaticamente: com o contas a receber em aberto.
 * =================================================================== */
function m13Unidades(conta,idsEx){
 const pool=ativos().filter(l=>!(l.extId&&idsEx.has(l.extId))).map(l=>({l,e:r2(efeito(l,conta))})).filter(x=>x.e);
 const R=pool.filter(x=>x.e>0).sort((a,b)=>a.l.data<b.l.data?-1:1),T=pool.filter(x=>x.e<0);const usado=new Set();const un=[];
 const ct=l=>{const c=(l.contato||'').trim();return c&&c!=='Sem contato'?normKey(c):''};
 R.forEach(r=>{const nr=m12Nome(r.l.desc),cr=ct(r.l);
  const cs=T.filter(t=>!usado.has(t.l.id)&&-t.e<r.e&&Math.abs(dDiff(t.l.data,r.l.data))<=3&&((cr&&cr===ct(t.l))||(nr.length>=6&&/^taxa/i.test(t.l.desc)&&(m12Nome(t.l.desc).startsWith(nr)||nr.startsWith(m12Nome(t.l.desc))))));
  const cls=l=>l.status==='Conciliado'?1:0;cs.sort((a,b)=>(cls(a.l)!==cls(r.l))-(cls(b.l)!==cls(r.l))||Math.abs(dDiff(a.l.data,r.l.data))-Math.abs(dDiff(b.l.data,r.l.data)));
  const t=cs.find(t=>cls(t.l)===cls(r.l))||null;
  if(t){usado.add(t.l.id);un.push({ls:[r.l,t.l],v:r2(r.e+t.e),d:r.l.data})}else un.push({ls:[r.l],v:r.e,d:r.l.data})});
 T.forEach(t=>{if(!usado.has(t.l.id)&&/^(taxa|cancel)/i.test(t.l.desc||''))un.push({ls:[t.l],v:t.e,d:t.l.data})});
 return un}
function m13Soma(us,alvo){const c=Math.round(alvo*100);const v=us.map(u=>Math.round(u.v*100));const n=v.length;if(!n||n>40)return null;
 const suf=[];let sp=0,sn=0;for(let i=n-1;i>=0;i--){if(v[i]>0)sp+=v[i];else sn+=v[i];suf[i]=[sp,sn]}
 let it=0;const esc_=[];
 function dfs(i,s){if(++it>300000)return false;if(s===c&&esc_.length)return true;if(i>=n)return false;const [p,q]=suf[i];if(s+p<c||s+q>c)return false;
  esc_.push(i);if(dfs(i+1,s+v[i]))return true;esc_.pop();return dfs(i+1,s)}
 return dfs(0,0)?esc_.map(i=>us[i]):null}
function m13Grupos(conta,soConc){const ex=extDe(conta);const idsEx=new Set(ex.map(i=>i.id));
 const pend=ex.filter(i=>i.status!=='conciliado'&&!(i.lanc&&i.lanc.length)&&i.valor>0).sort((a,b)=>b.valor-a.valor);if(!pend.length)return 0;
 let un=m13Unidades(conta,idsEx).filter(u=>u.ls.every(l=>!l.extId||!idsEx.has(l.extId)));
 un=un.filter(u=>u.ls.every(l=>soConc?(l.status==='Conciliado'&&!l.extId):!l.extId));
 const gasto=new Set();let n=0;
 for(const it of pend){let achou=null;
  for(const jan of [0,1,3,5]){const cand=un.filter(u=>!gasto.has(u)&&Math.abs(dDiff(u.d,it.data))<=jan);
   const uniq=cand.sort((a,b)=>Math.abs(dDiff(a.d,it.data))-Math.abs(dDiff(b.d,it.data))).slice(0,40);
   if(uniq.length<2)continue;const g=m13Soma(uniq,it.valor);if(g&&g.length>=2){achou=g;break}}
  if(achou){achou.forEach(u=>gasto.add(u));const ls=achou.flatMap(u=>u.ls);if(soConc){it.status='conciliado';it.lanc=ls.map(l=>l.id);it.jaConc=true;it.sug=null;ls.forEach(l=>l.extId=it.id)}else{vincular(it,ls);it.sug=null}n++}}
 return n}
const _autoM13=autoConciliar;
autoConciliar=function(conta){const r=_autoM13.apply(this,arguments);let k=0;try{k=m13Grupos(conta,false)}catch(e){console.warn(e)}if(k&&r&&typeof r==='object')r.n=(r.n||0)+k;return r};
const _jaM13=m9JaConciliados;
m9JaConciliados=function(conta){let n=_jaM13(conta);try{n+=m13Grupos(conta,true)}catch(e){console.warn(e)}return n};

/* ===================================================================
 * v35 · Resolver pendência de vendas: lançar no contas a receber ou a
 * pagar (com data, valor, conta e categoria editáveis), ou só marcar
 * como resolvida. A observação é opcional.
 * =================================================================== */
function m14Resolver(key){const c=C();c.perfil.pendOk=c.perfil.pendOk||{};const ok=c.perfil.pendOk;const i=pendencias().find(x=>x.key===key);if(!i)return;
 const contas=contasBanco().map(b=>b.nome);const cats=[...new Set([...(c.cats||[]),...ativos().map(l=>l.cat)].filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt'));
 const dataIni=i.data&&i.data.length===10?i.data:HOJE;const v=Math.abs(+i.valor||0);
 abrirModal(`<div class="mhead"><h3>Resolver pendência</h3><button class="icobtn" data-close type="button" aria-label="Fechar">${IX}</button></div>
 <form class="mbody form" id="fM14" style="display:grid;gap:12px">
  <p class="note" style="margin:0"><span class="pill ${i.cls}">${esc(i.tipo)}</span> ${esc(i.desc)}${i.det?` · ${esc(i.det)}`:''}</p>
  <fieldset style="border:0;padding:0;margin:0;display:grid;gap:6px"><legend style="font-weight:500;margin-bottom:4px">O que fazer?</legend>
   <label style="display:flex;gap:8px;align-items:center"><input type="radio" name="m14a" value="rec" checked> Lançar no contas a receber</label>
   <label style="display:flex;gap:8px;align-items:center"><input type="radio" name="m14a" value="pag"> Lançar no contas a pagar</label>
   <label style="display:flex;gap:8px;align-items:center"><input type="radio" name="m14a" value="ok"> Só marcar como resolvida (já acertei de outro jeito)</label></fieldset>
  <div id="m14Lanc" style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">
   <label style="display:grid;gap:4px">Data<input type="date" id="m14D" value="${dataIni}" required></label>
   <label style="display:grid;gap:4px">Valor<input type="text" inputmode="decimal" id="m14V" value="${val(v)}" required></label>
   <label style="display:grid;gap:4px;grid-column:1/-1">Descrição<input type="text" id="m14Desc" value="${esc(i.desc)}" required></label>
   <label style="display:grid;gap:4px">Conta<select id="m14C" required>${contas.map(n=>`<option>${esc(n)}</option>`).join('')}</select></label>
   <label style="display:grid;gap:4px">Categoria<input type="text" id="m14Cat" list="m14Cats" required placeholder="Escolha a categoria"><datalist id="m14Cats">${cats.map(k=>`<option value="${esc(k)}">`).join('')}</datalist></label>
   <label style="display:grid;gap:4px;grid-column:1/-1">Contato<input type="text" id="m14Ct" placeholder="Paciente, cliente ou fornecedor (opcional)"></label>
  </div>
  <label style="display:grid;gap:4px">Observação <span class="note" style="font-weight:400">(opcional)</span><textarea id="m14O" rows="2" placeholder="ex.: data corrigida, paciente pagou em dinheiro, lançado em duplicidade no Avec…"></textarea></label>
 </form><div class="mfoot"><span></span><button class="btn" type="button" data-close>Cancelar</button><button class="btn primary" type="submit" form="fM14" id="m14Ok">Lançar e resolver</button></div>`);
 const sync=()=>{const a=($$('[name=m14a]').find(r=>r.checked)||{}).value;$('#m14Lanc').hidden=a==='ok';$$('#m14Lanc [required]').forEach(x=>x.required=a!=='ok');$('#m14Ok').textContent=a==='ok'?'Marcar como resolvida':'Lançar e resolver'};
 $$('[name=m14a]').forEach(r=>r.onchange=sync);if(i.valor<0){$$('[name=m14a]')[1].checked=true}sync();
 $('#fM14').onsubmit=e=>{e.preventDefault();const a=($$('[name=m14a]').find(r=>r.checked)||{}).value;const obs=$('#m14O').value.trim();let txt=obs;
  if(a!=='ok'){const d=$('#m14D').value,vv=Math.abs(parseNum($('#m14V').value)),cat=$('#m14Cat').value.trim(),conta=$('#m14C').value;
   if(!d||!vv||!cat||!conta){toast('Preencha data, valor, conta e categoria');return}
   const rec=a==='rec';const l=novoL({tipo:rec?'Receita':'Despesa',valor:rec?vv:-vv,data:d,desc:$('#m14Desc').value.trim()||i.desc,conta,cat,status:d>HOJE?'Agendado':'Pendente',obs:obs||('Pendência resolvida: '+i.tipo)});
   const ct=$('#m14Ct').value.trim();if(ct)l.contato=ct;if(!c.cats.includes(cat))c.cats.push(cat);c.lanc.push(l);
   txt=(rec?'Lançado no contas a receber':'Lançado no contas a pagar')+' em '+fd(d)+' · '+brl(vv)+(obs?' · '+obs:'')}
  ok[key]={quem:st.user.nome,quando:new Date().toISOString(),obs:txt||'Resolvida'};log('Pendência resolvida',key+' · '+ok[key].obs);save();fecharModal();toast(a==='ok'?'Pendência resolvida':'Lançado e pendência resolvida');vPend()}}
const _vPendM14=vPend;
vPend=function(){const r=_vPendM14.apply(this,arguments);try{$$('[data-pok]').forEach(b=>b.onclick=()=>m14Resolver(b.dataset.pok))}catch(e){console.warn(e)}return r};
