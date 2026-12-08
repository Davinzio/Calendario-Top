/* Vistas Mes / Semana / Día con línea de horas */
(function(){
  let V=LS.g('vista','M');if(!/^[MSD]$/.test(V))V='M';
  const PXH={S:42,D:58};

  window.getV=()=>V;

  /* Bloques de un día: turno, notas con hora y notas sin hora (colocadas en un hueco libre) */
  function items(k){
    const it=[],code=dia(k).c||'';
    turnoSegs(k).forEach(g=>it.push({s:g[0],e:g[1],ty:'t',code:g[3]?(dia(iso(addd(pdt(k),-1))).c||''):code,a:g[2].inicio,f:g[2].fin,ov:!!g[3]}));
    const L=vis(k);
    L.filter(e=>e.h).forEach(e=>{const s=spanN(e);it.push({s:s[0],e:s[1],ty:e.cl?'c':'n',n:e,cf:!!choca(k,e)})});
    const real=it.filter(x=>!x.ov),first=real.reduce((m,x)=>Math.min(m,x.s),1e9);
    const base=first<1e9?Math.floor(first/60)*60:480;
    L.filter(e=>!e.h).forEach(e=>{
      let s=base;
      for(;s+60<=1440;s+=30){if(!it.some(x=>s<x.e&&x.s<s+60))break}
      if(s+60>1440)s=1380;
      it.push({s,e:s+60,ty:e.cl?'c':'n',n:e,auto:1});
    });
    it.sort((a,b)=>a.s-b.s||a.e-b.e);
    return {it,base,has:it.some(x=>!x.ov)};
  }
  window.dayItems=items;

  /* Reparto en columnas de las notas que se solapan; el turno ocupa todo el ancho por debajo */
  function colocar(L){
    const T=L.filter(x=>x.ty=='t'),Nn=L.filter(x=>x.ty!='t');
    T.forEach(x=>{x.c=0;x.nc=1});
    let cl=[],end=-1;const cols=[];
    const fin=()=>{const n=cl.reduce((m,y)=>Math.max(m,y.c+1),1);cl.forEach(x=>x.nc=n);cl=[]};
    Nn.forEach(x=>{
      x.sh=T.some(t=>x.s<t.e&&t.s<x.e);
      if(x.s>=end&&cl.length){fin();cols.length=0}
      let c=0;while(cols[c]!==undefined&&cols[c]>x.s)c++;
      cols[c]=x.e;x.c=c;cl.push(x);end=Math.max(end,x.e);
    });
    fin();
  }

  function bloque(x,k,S,E,PX,wk){
    const a=Math.max(x.s,S),b=Math.min(x.e,E);
    if(b<=a)return '';
    const top=(a-S)/60*PX,h=Math.max(16,(b-a)/60*PX-1);
    const R0=x.sh?36:0,RW=100-R0,left=(R0+x.c/x.nc*RW).toFixed(2),w=(RW/x.nc).toFixed(2);
    const pos='top:'+top.toFixed(1)+'px;height:'+h.toFixed(1)+'px;left:calc('+left+'% + 1px);width:calc('+w+'% - 2px)';
    if(x.ty=='t'){
      const inner=x.ov?'<span style="display:block;text-align:right"><i>hasta</i> <b>'+esc(x.f)+'</b></span>':
        '<span style="display:flex;flex-direction:column;justify-content:space-between;height:100%"><span><b>'+esc(x.a)+'</b></span><span style="text-align:center;font-size:'+(wk?'10px':'13px')+';font-weight:600">'+esc(x.code)+'</span><span style="text-align:right"><b>'+esc(x.f)+'</b></span></span>';
      return '<button class="blk bt" data-k="'+k+'" style="'+pos+'" title="Turno '+esc(x.code)+'">'+inner+'</button>';
    }
    const e=x.n,nom=e.cl&&e.al&&e.t=='Clase '+e.al?e.al:e.t;
    const cls='blk b'+x.ty+(e.ok?' ok':'')+(x.auto?' auto':'')+(x.cf?' cf':'');
    const hr=x.auto?(wk?'':'<i>sin hora ·</i>'):'<b>'+esc(e.h)+(e.hf&&!wk?'–'+esc(e.hf):'')+'</b>';
    return '<button class="'+cls+'" data-k="'+k+'" style="'+pos+'" title="'+esc((e.h?e.h+(e.hf?'–'+e.hf:'')+' · ':'')+e.t)+(x.cf?' · choca con tu turno':'')+(x.auto?' · colocada en un hueco libre':'')+'">'+hr+' '+esc(nom)+'</button>';
  }

  function dias(){
    const k=sel||hoy;
    if(V=='D')return [k];
    const m=mon(pdt(k));return [0,1,2,3,4,5,6].map(i=>iso(addd(m,i)));
  }

  window.renderTL=function(){
    $$('#vseg button').forEach(b=>b.classList.toggle('on',b.dataset.v==V));
    const tl=$('#tl');
    $('#mesv').hidden=V!='M';tl.hidden=V=='M';
    if(V=='M'){$('#mes').textContent=cur.toLocaleDateString('es-ES',{month:'long',year:'numeric'});return}
    const D1=dias(),wk=V=='S',PX=PXH[V];
    const I=D1.map(k=>({k,...items(k)}));
    const act=I.filter(x=>x.has),S=act.length?Math.min(...act.map(x=>x.base)):480;
    let E=Math.max(S+360,...I.flatMap(x=>x.it.filter(y=>y.e>S).map(y=>Math.ceil(y.e/60)*60)));
    E=Math.min(1440,E);
    const H=(E-S)/60*PX;
    const f1=pdt(D1[0]),f2=pdt(D1[D1.length-1]);
    $('#mes').textContent=wk?f1.getDate()+(f1.getMonth()!=f2.getMonth()?' '+f1.toLocaleDateString('es-ES',{month:'short'}).replace('.',''):'')+' – '+f2.getDate()+' '+f2.toLocaleDateString('es-ES',{month:'short',year:'numeric'}).replace('.',''):
      f1.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'});
    let h='<div class="tlg'+(wk?'':' dia')+'" style="grid-template-columns:'+(wk?'32px':'40px')+' repeat('+D1.length+',minmax(0,1fr))"><div></div>';
    D1.forEach((k,i)=>{
      const x=dia(k);
      h+='<button class="wd'+(k==hoy?' hoy':'')+(k==sel?' sel':'')+'" data-k="'+k+'">'+(wk?DS[i]:DS[(pdt(k).getDay()+6)%7])+'<b>'+pdt(k).getDate()+'</b>'+(wk&&x.c?'<span style="font-size:9px;font-weight:600">'+esc(x.c)+'</span>':'')+'</button>';
    });
    let ax='';
    for(let m=S;m<=E;m+=60)ax+='<span style="top:'+((m-S)/60*PX).toFixed(1)+'px">'+(m==1440?'24':pad(m/60))+':00</span>';
    h+='<div class="tax" style="height:'+H+'px;margin:8px 0">'+ax+'</div>';
    const nowM=new Date().getHours()*60+new Date().getMinutes();
    I.forEach(x=>{
      colocar(x.it);
      let c='';
      for(let m=S;m<=E;m+=60)c+='<div class="hl" style="top:'+((m-S)/60*PX).toFixed(1)+'px"></div>';
      c+=x.it.map(y=>bloque(y,x.k,S,E,PX,wk)).join('');
      if(x.k==hoy&&nowM>S&&nowM<E)c+='<div class="now" style="top:'+((nowM-S)/60*PX).toFixed(1)+'px"></div>';
      h+='<div class="tc" style="height:'+H+'px;margin:8px 0">'+c+'</div>';
    });
    h+='</div>';
    if(!act.length&&!I.some(x=>x.it.length))h+='<div class="mu" style="text-align:center;padding:6px 0 2px">Sin turno ni eventos'+(wk?' esta semana':' este día')+'.</div>';
    tl.innerHTML=h;
  };

  function irA(k,desplazar){
    const d=pdt(k);cur.setTime(new Date(d.getFullYear(),d.getMonth(),1).getTime());
    mes();det(k);renderTL();
    if(desplazar)$('#det').scrollIntoView({behavior:'smooth',block:'nearest'});
  }

  $('#vseg').onclick=e=>{
    const b=e.target.closest('[data-v]');if(!b)return;
    V=b.dataset.v;LS.s('vista',V);
    if(V!='M'){if(!sel||!dias().length)sel=hoy;irA(sel||hoy,false)}
    else{if(sel){const d=pdt(sel);cur.setTime(new Date(d.getFullYear(),d.getMonth(),1).getTime())}mes();renderTL()}
  };
  const nav=n=>{
    if(V=='M'){cur.setMonth(cur.getMonth()+n);mes();return}
    irA(iso(addd(pdt(sel||hoy),V=='S'?7*n:n)),false);
  };
  $('#ant').onclick=()=>nav(-1);
  $('#sig').onclick=()=>nav(1);
  $('#hoyb').onclick=()=>{irA(hoy,false);window.scrollTo(0,0)};
  $('#tl').onclick=e=>{const b=e.target.closest('[data-k]');if(b)irA(b.dataset.k,true)};
})();
