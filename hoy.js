/* Pantalla «Hoy»: turno, agenda, cierre de mes, prioridades, clases, tareas, hábitos y pagos */
(function(){
  const st=document.createElement('style');
  st.textContent=`
.hs{display:flex;align-items:center;justify-content:space-between;border-radius:14px;padding:14px 16px;background:#1d4ed8;color:#fff;margin-top:8px}
.hs b{font-size:28px;letter-spacing:-.02em;font-weight:700;line-height:1}
.hs span{font-size:15px;font-weight:600;opacity:.95}
.hf{border-radius:14px;padding:14px 16px;margin-top:8px;font-size:20px;font-weight:700;text-align:center}
.hg{cursor:pointer}
.ag .t{width:88px;flex:none;font-size:13px;color:var(--mu)}
.ag .t.au{font-style:italic}
.pin{margin:0;flex:1;min-width:0;background:transparent;padding:7px 6px}
.pin:focus{background:var(--in)}
.pin.dn{text-decoration:line-through;color:var(--mu)}
.cie{border-color:var(--ac)}
`;
  document.head.appendChild(st);

  const T0=()=>iso(new Date());
  const root=$('#v-hoy');

  function verDia(k){
    const d=pdt(k);cur.setTime(new Date(d.getFullYear(),d.getMonth(),1).getTime());
    tab('cal');mes();det(k);if(window.renderTL)renderTL();window.scrollTo(0,0);
  }
  window.verDia=verDia;

  const mesNom=ym=>pdt(ym+'-01').toLocaleDateString('es-ES',{month:'long'});

  /* ---------- turno de hoy y de mañana ---------- */
  function hero(T){
    const k1=iso(addd(pdt(T),1)),listo=Object.keys(D.dias).length>0;
    const x=dia(T),t=turno(T);
    let h='<div class="card hg" data-h="dia|'+T+'"><div class="mu cap">'+fd(T,{weekday:'long',day:'numeric',month:'long'})+'</div>';
    if(!listo)h+='<div class="mu" style="margin-top:6px">Cargando turnos…</div>';
    else if(x.c&&t&&t.inicio)h+='<div class="hs"><b>'+esc(t.inicio)+'</b><span>'+esc(x.c)+'</span><b>'+esc(t.fin)+'</b></div>';
    else if(x.c)h+='<div class="hf" style="background:'+(x.bg||'var(--in)')+';color:'+(x.fg||'var(--fg)')+'">'+esc(x.c)+'</div>';
    else h+='<div class="big" style="margin-top:4px">Sin turno</div>';
    if(x.nota)h+='<div style="margin-top:6px">'+esc(x.nota)+'</div>';
    const y=dia(k1),t1=turno(k1);
    if(listo)h+='<div class="mu" style="margin-top:8px">Mañana · '+(y.c?'<b>'+esc(y.c)+'</b>'+(t1&&t1.inicio?' · '+horas(t1):''):'sin turno')+'</div>';
    const d=descanso(T);if(d)h+='<div class="w">'+d+'</div>';
    return h+'</div>';
  }

  /* ---------- agenda de hoy ---------- */
  function agenda(T){
    const I=dayItems(T).it;
    let h='<div class="card ag"><div class="sec">Agenda de hoy</div>';
    if(!I.length)return h+'<div class="mu">Nada apuntado para hoy.</div></div>';
    I.forEach(x=>{
      if(x.ty=='t'){
        h+='<div class="row"><span class="t">'+(x.ov?'00:00–'+fm(x.e):esc(x.a)+'–'+esc(x.f))+'</span><span class="tx"><b>Turno '+esc(x.code)+'</b>'+(x.ov?' <span class="mu">(de ayer)</span>':'')+'</span></div>';
        return;
      }
      const e=x.n,nom=e.cl&&e.al&&e.t=='Clase '+e.al?'Clase · '+e.al:e.t;
      h+='<div class="row'+(e.ok?' dn':'')+'"><span class="t'+(x.auto?' au':'')+'">'+(x.auto?'~'+fm(x.s):esc(e.h)+(e.hf?'–'+esc(e.hf):''))+'</span><span class="tx">'+esc(nom)+(x.cf?' <span class="neg">⚠ choca con el turno</span>':'')+(x.auto?' <span class="mu">· sin hora</span>':'')+'</span>'+
        '<button class="ck'+(e.ok?' on':'')+'" data-h="ck|'+T+'|'+e.i+'" aria-label="'+(e.ok?'Reabrir':'Completar')+'">'+(e.ok?'✓':'')+'</button></div>';
    });
    return h+'</div>';
  }

  /* ---------- cierre de mes ---------- */
  function mesCierre(){
    const d=new Date(),y=d.getFullYear(),m=d.getMonth(),dd=d.getDate(),last=new Date(y,m+1,0).getDate();
    if(dd>=last-2)return y+'-'+pad(m+1);
    if(dd<=5){const p=new Date(y,m-1,1);return p.getFullYear()+'-'+pad(p.getMonth()+1)}
    return '';
  }
  function cierre(T){
    const ym=mesCierre();if(!ym)return '';
    const inv=A.gas.filter(e=>!e.x&&e.d.startsWith(ym)&&e.g=='Inversión'&&e.k!='i').reduce((s,e)=>s+e.m,0);
    const hi=window.habInfo?habInfo(ym):{hab:[],obj:[]};
    const sin=clases().filter(c=>!c.n.ok&&c.k.startsWith(ym)&&c.k<=T).length;
    const L=[
      {k:'inv',t:'Inversión',s:inv?eur(inv)+' apuntados este mes':'Aún no has apuntado aportaciones',v:'gas'},
      {k:'obj',t:'Objetivos',s:hi.obj.map(o=>o.n+' '+o.c+'/'+o.t).join(' · ')||'Sin objetivos creados',v:'hab'},
      {k:'hab',t:'Hábitos',s:hi.hab.map(x=>x.n+' '+(x.pct==null?'—':x.pct+'%')).join(' · ')||'Sin hábitos creados',v:'hab'}
    ];
    if(sin)L.push({k:'cla',t:'Clases',s:sin+' clase'+(sin==1?'':'s')+' sin completar',v:'cla'});
    const r=A.cie.find(x=>x.i==ym&&!x.x)||{},hechas=L.filter(x=>r[x.k]).length;
    if(hechas==L.length)return '<div class="card cie"><div class="sp"><b>✓ Cierre de '+mesNom(ym)+' hecho</b><span class="mu">'+hechas+'/'+L.length+'</span></div></div>';
    return '<div class="card cie"><div class="sp"><div class="sec" style="margin:0">Cierre de '+mesNom(ym)+'</div><span class="mu">'+hechas+'/'+L.length+'</span></div>'+
      '<div class="mu" style="margin:4px 0 6px">Repasa que el calendario está completo antes de pasar de mes.</div>'+
      L.map(x=>'<div class="row"><span class="tx"><b>'+x.t+'</b><div class="mu">'+esc(x.s)+'</div></span><button class="lnk" style="margin:0" data-h="vr|'+x.v+'|'+ym+'">Ver</button><button class="cob'+(r[x.k]?' on':'')+'" data-h="ci|'+ym+'|'+x.k+'">'+(r[x.k]?'Hecho':'Pendiente')+'</button></div>').join('')+'</div>';
  }

  /* ---------- prioridades de la semana ---------- */
  const semId=T=>'w'+iso(mon(pdt(T)));
  function prioridades(T){
    const r=A.pri.find(x=>x.i==semId(T)&&!x.x),l=r?r.l:[{t:'',f:0},{t:'',f:0},{t:'',f:0}];
    const m=mon(pdt(T)),f=d=>d.getDate()+' '+d.toLocaleDateString('es-ES',{month:'short'}).replace('.','');
    return '<div class="card"><div class="sp"><div class="sec" style="margin:0">Prioridades de la semana</div><span class="mu">'+f(m)+' – '+f(addd(m,6))+'</span></div>'+
      l.map((p,i)=>'<div class="row"><button class="ck'+(p.f?' on':'')+'" data-h="pf|'+i+'" aria-label="Marcar">'+(p.f?'✓':'')+'</button><input class="pin'+(p.f?' dn':'')+'" data-p="'+i+'" value="'+esc(p.t)+'" maxlength="80" placeholder="Prioridad '+(i+1)+'…"></div>').join('')+'</div>';
  }
  function guardaPri(T,i,fn){
    const id=semId(T);let r=A.pri.find(x=>x.i==id);
    if(!r){r={i:id,l:[{t:'',f:0},{t:'',f:0},{t:'',f:0}]};A.pri.push(r)}
    r.x=0;fn(r.l[i]);r.u=now();guardaA();sinc();
  }

  /* ---------- próximas clases ---------- */
  function proxClases(T){
    const C=clases().filter(c=>!c.n.ok&&c.k>=T).sort((a,b)=>(a.k+(a.n.h||'99'))<(b.k+(b.n.h||'99'))?-1:1).slice(0,4);
    const pas=clases().filter(c=>!c.n.ok&&c.k<T).length,DU=deudas(),deb=Object.keys(DU).reduce((s,a)=>s+DU[a].m,0),nd=Object.keys(DU).reduce((s,a)=>s+DU[a].n,0);
    let h='<div class="card"><div class="sp"><div class="sec" style="margin:0">Próximas clases</div><button class="lnk" style="margin:0" data-h="go|cla">Ver todas</button></div>';
    h+=C.length?C.map(c=>'<div class="row"><span class="tx"><b>'+esc(c.n.al||c.n.t)+'</b> <span class="mu">· '+(c.k==T?'hoy':fl(c.k))+(c.n.h?' · '+esc(c.n.h):'')+'</span></span><span class="mu">'+eur(+c.n.eu||0)+'</span></div>').join(''):'<div class="mu" style="margin-top:6px">No tienes clases programadas.</div>';
    if(pas)h+='<div class="w">'+pas+' clase'+(pas==1?'':'s')+' pasada'+(pas==1?'':'s')+' sin completar</div>';
    if(deb>0)h+='<div class="mu" style="margin-top:8px">Te deben <b class="neg">'+eur(deb)+'</b> · '+nd+' clase'+(nd==1?'':'s')+' sin cobrar</div>';
    return h+'</div>';
  }

  /* ---------- tareas ---------- */
  function tareasHoy(){
    const P=tareas().filter(t=>!t.f).sort((a,b)=>(b.p||0)-(a.p||0)||(a.c||0)-(b.c||0));
    return '<div class="card"><div class="sp"><div class="sec" style="margin:0">Tareas pendientes · '+P.length+'</div>'+(P.length>5?'<button class="lnk" style="margin:0" data-h="go|tar">Ver todas</button>':'')+'</div>'+
      P.slice(0,5).map(t=>'<div class="row"><button class="ck" data-h="tk|'+t.i+'" aria-label="Completar"></button><span class="tx">'+(t.p?'<span class="star">★</span> ':'')+esc(t.t)+'</span></div>').join('')+
      (P.length?'':'<div class="mu" style="margin-top:6px">Nada pendiente 🎉</div>')+
      '<div class="fr"><input id="hq" placeholder="Nueva tarea…" maxlength="120"><button class="pri" data-h="ta" style="margin-top:8px">Añadir</button></div></div>';
  }

  /* ---------- pagos próximos ---------- */
  function pagos(){
    const P=proximos(7);if(!P.length)return '';
    return '<div class="card"><div class="sp"><div class="sec" style="margin:0">Pagos de esta semana</div><button class="lnk" style="margin:0" data-h="go|gas">Gastos</button></div>'+
      P.map(p=>'<div class="row"><span class="mu" style="width:78px">'+fl(iso(p.due))+'</span><span class="tx">'+esc(p.r.n)+'</span><b>'+eur(p.r.m)+'</b></div>').join('')+'</div>';
  }

  function viewHoy(){
    const T=T0(),keep=document.activeElement&&document.activeElement.id=='hq'?$('#hq').value:'';
    root.innerHTML=hero(T)+cierre(T)+agenda(T)+prioridades(T)+proxClases(T)+tareasHoy()+
      '<div class="card"><div class="sec">Hábitos de hoy</div><div id="hoy-hab"></div></div>'+pagos();
    if(keep)$('#hq').value=keep;
    if(window.habRender)window.habRender();
  }
  window.viewHoy=viewHoy;

  /* ---------- acciones ---------- */
  root.addEventListener('click',e=>{
    const b=e.target.closest('[data-h]');if(!b)return;
    const [a,x,y]=b.dataset.h.split('|'),T=T0();
    if(a=='dia'){verDia(x);return}
    if(a=='go'){tab(x);return}
    if(a=='vr'){
      const [yy,mm]=y.split('-').map(Number);
      if(x=='gas')gm=new Date(yy,mm-1,1);else if(x=='cla')cm=new Date(yy,mm-1,1);
      tab(x);return}
    if(a=='ck'){
      const n=(N[x]||[]).find(z=>z.i==y);
      if(n){n.ok=n.ok?0:1;n.u=now();guarda();viewHoy();mes();if(window.renderTL)renderTL();sinc()}return}
    if(a=='tk'){
      const t=A.tar.find(z=>z.i==x);
      if(t){t.f=1;t.u=now();guardaA();viewHoy();sinc()}return}
    if(a=='ta'){
      const i=$('#hq'),v=i.value.trim();if(!v){i.focus();return}
      A.tar.push({i:'t'+nid(),t:v,p:0,f:0,c:now(),u:now()});guardaA();viewHoy();sinc();return}
    if(a=='ci'){
      let r=A.cie.find(z=>z.i==x);
      if(!r){r={i:x};A.cie.push(r)}
      r.x=0;r[y]=r[y]?0:1;r.u=now();guardaA();viewHoy();sinc();return}
    if(a=='pf'){
      const r=A.pri.find(z=>z.i==semId(T)&&!z.x),p=r&&r.l[+x];
      if(!p||!p.t){const i=root.querySelector('.pin[data-p="'+x+'"]');if(i)i.focus();return}
      guardaPri(T,+x,q=>{q.f=q.f?0:1});viewHoy();return}
  });
  root.addEventListener('change',e=>{
    const i=e.target.closest('.pin');if(!i)return;
    const v=i.value.trim(),n=+i.dataset.p;
    guardaPri(T0(),n,q=>{q.t=v;if(!v)q.f=0});
    i.classList.toggle('dn',false);
    if(!v){const ck=i.previousElementSibling;if(ck)ck.classList.remove('on')}
  });
  root.addEventListener('keydown',e=>{
    if(e.key!='Enter')return;
    if(e.target.id=='hq'){e.preventDefault();root.querySelector('[data-h="ta"]').click()}
    else if(e.target.classList.contains('pin')){e.preventDefault();e.target.blur()}
  });
})();
