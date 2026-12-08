/* Buscador global mínimo: lupa en la cabecera, pantalla completa al abrirlo */
(function(){
  const bus=document.createElement('div');
  bus.id='bus';bus.hidden=true;
  bus.innerHTML='<div class="sb"><input id="bq" type="search" placeholder="Buscar en notas, clases, tareas y gastos" autocomplete="off" enterkeyhint="search"><button class="btn" id="bc">Cerrar</button></div><div class="res" id="br"></div>';
  document.body.appendChild(bus);
  const q=$('#bq'),res=$('#br');
  const nz=s=>String(s==null?'':s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
  const MAX=15;

  function abre(){
    if(!bus.hidden)return;
    bus.hidden=false;q.value='';pinta();
    try{history.pushState({bus:1},'')}catch(e){}
    setTimeout(()=>q.focus(),30);
  }
  function cierra(atras){
    if(bus.hidden)return;
    bus.hidden=true;q.blur();
    if(atras&&history.state&&history.state.bus){try{history.back()}catch(e){}}
  }
  window.addEventListener('popstate',()=>cierra(false));
  $('#bs').onclick=abre;
  $('#bc').onclick=()=>cierra(true);
  document.addEventListener('keydown',e=>{if(e.key=='Escape')cierra(true)});

  function grupo(tit,L,fila){
    if(!L.length)return '';
    return '<div class="sec" style="margin:16px 0 0">'+tit+' · '+L.length+'</div>'+L.slice(0,MAX).map(fila).join('')+(L.length>MAX?'<div class="mu" style="margin-top:8px">… y '+(L.length-MAX)+' más. Afina la búsqueda.</div>':'');
  }
  function pinta(){
    const t=nz(q.value.trim());
    if(t.length<2){res.innerHTML='<div class="mu" style="margin-top:16px">Escribe al menos dos letras. Busca en notas, clases, tareas y gastos.</div>';return}
    const T=pdt(iso(new Date())).getTime();
    const notas=[];
    for(const k in N)vis(k).forEach(e=>{if(nz([e.t,e.d,e.al,e.h,e.eu||''].join(' ')).includes(t))notas.push({k,e})});
    notas.sort((a,b)=>Math.abs(pdt(a.k)-T)-Math.abs(pdt(b.k)-T));
    const tar=tareas().filter(x=>nz(x.t).includes(t)).sort((a,b)=>(a.f||0)-(b.f||0)||(b.u||0)-(a.u||0));
    const gas=A.gas.filter(x=>!x.x&&nz([x.c,x.t,x.g,x.m,x.d].join(' ')).includes(t)).sort((a,b)=>a.d<b.d?1:-1);
    const rec=A.rec.filter(x=>!x.x&&nz([x.n,x.c,x.g,x.m].join(' ')).includes(t));
    let h=grupo('Notas y clases',notas,r=>{
      const e=r.e,nom=e.cl&&e.al&&e.t=='Clase '+e.al?'Clase · '+e.al:e.t;
      return '<button class="rs" data-r="n|'+r.k+'"><b>'+(e.ok?'✓ ':'')+esc(nom)+'</b><span class="mu">'+esc(fl(r.k))+(e.h?' · '+esc(e.h)+(e.hf?'–'+esc(e.hf):''):'')+(e.cl?' · '+eur(+e.eu||0):'')+'</span></button>';
    });
    h+=grupo('Tareas',tar,x=>'<button class="rs" data-r="t"><b'+(x.f?' style="text-decoration:line-through;opacity:.6"':'')+'>'+(x.p&&!x.f?'★ ':'')+esc(x.t)+'</b><span class="mu">'+(x.f?'Hecha':'Pendiente')+'</span></button>');
    h+=grupo('Gastos',gas,x=>'<button class="rs" data-r="g|'+x.d+'"><b>'+(x.rc?'🔁 ':'')+esc(x.k=='i'?'Ingreso':x.c)+(x.t?' · '+esc(x.t):'')+'</b><span class="mu">'+esc(fl(x.d))+' · '+(x.k=='i'?'+':'')+eur(x.m)+'</span></button>');
    h+=grupo('Pagos fijos',rec,x=>'<button class="rs" data-r="g|'+iso(new Date())+'"><b>🔁 '+esc(x.n)+'</b><span class="mu">día '+x.d+' · '+eur(x.m)+'</span></button>');
    res.innerHTML=h||'<div class="mu" style="margin-top:16px">Sin resultados para «'+esc(q.value.trim())+'».</div>';
  }
  q.addEventListener('input',pinta);
  res.addEventListener('click',e=>{
    const b=e.target.closest('[data-r]');if(!b)return;
    const [a,k]=b.dataset.r.split('|');
    cierra(true);
    if(a=='n')verDia(k);
    else if(a=='t')tab('tar');
    else if(a=='g'){const d=pdt(k);gm=new Date(d.getFullYear(),d.getMonth(),1);tab('gas')}
  });
})();
