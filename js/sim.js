/* محاكاة EX102 — محرك خفيف بلا مكتبات خارجية (يعمل بدون إنترنت) — 2026-12-13 */
(function(){
var K=window.LABK,X=window.LABS;if(!K||!X)return;var E=K.E;
var LIVE=[];
function loop(el,fn){var s={id:0,dead:false};function stop(){s.dead=true;cancelAnimationFrame(s.id);var i=LIVE.indexOf(s);if(i>=0)LIVE.splice(i,1)}function tick(t){if(s.dead)return;if(!el.isConnected){stop();return}if(fn(t)===false){stop();return}s.id=requestAnimationFrame(tick)}s.stop=stop;LIVE.push(s);s.id=requestAnimationFrame(tick);return s}
function tween(el,dur,step,done){var t0=null;return loop(el,function(t){if(t0===null)t0=t;var k=Math.min(1,(t-t0)/dur);step(k);if(k>=1){if(done)done();return false}})}
window.addEventListener('hashchange',function(){LIVE.slice().forEach(function(s){s.stop()});LIVE=[]});
window.EX2SIM={live:function(){return LIVE.length}};
var ease=function(k){return k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2};
var NS='http://www.w3.org/2000/svg';
function S(tag,a,p){var e=document.createElementNS(NS,tag);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function T(p,x,y,txt,a){a=a||{};a.x=x;a.y=y;var t=S('text',a,p);t.textContent=txt;return t}
function Q(el,s){return el.querySelector(s)}
function QA(el,s){return [].slice.call(el.querySelectorAll(s))}
function sim(title,html,init){return K.custom(title,'<div class="sim">'+html+'</div>',init)}
function add(id,f){if(X[id]){X[id].labs=X[id].labs||[];X[id].labs.unshift(f)}}
function fb(el,cls,html){var f=Q(el,'.sfb');f.className='note sfb '+(cls||'');f.innerHTML=html}
function fmt(n,d){return n.toFixed(d)}
function U(s){return '\u2066'+s+'\u2069'}
function B(s){return '<bdi dir="ltr">'+s+'</bdi>'}

/* ===== محرك ثلاثي الأبعاد مُسقط على Canvas ===== */
function box(x0,y0,z0,x1,y1,z1,c,o){var p=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];return [[0,3,2,1],[4,5,6,7],[0,1,5,4],[3,7,6,2],[0,4,7,3],[1,2,6,5]].map(function(f){return {v:f.map(function(i){return p[i].slice()}),c:c,o:o||{}}})}
function cyl(cx,y0,cz,r,h,n,c,o,caps){var F=[],i,a0,a1;for(i=0;i<n;i++){a0=i/n*2*Math.PI;a1=(i+1)/n*2*Math.PI;F.push({v:[[cx+r*Math.cos(a0),y0,cz+r*Math.sin(a0)],[cx+r*Math.cos(a0),y0+h,cz+r*Math.sin(a0)],[cx+r*Math.cos(a1),y0+h,cz+r*Math.sin(a1)],[cx+r*Math.cos(a1),y0,cz+r*Math.sin(a1)]],c:c,o:o||{}})}
 if(caps!==false){var b=[],t=[];for(i=0;i<n;i++){a0=i/n*2*Math.PI;b.push([cx+r*Math.cos(a0),y0,cz+r*Math.sin(a0)]);t.unshift([cx+r*Math.cos(a0),y0+h,cz+r*Math.sin(a0)])}F.push({v:b,c:c,o:o||{}});F.push({v:t,c:(o&&o.top)||c,o:o||{}})}return F}
function rot(p,ax,a,c){var x=p[0]-c[0],y=p[1]-c[1],z=p[2]-c[2],cs=Math.cos(a),sn=Math.sin(a);if(ax=='x')return [c[0]+x,c[1]+y*cs-z*sn,c[2]+y*sn+z*cs];if(ax=='y')return [c[0]+x*cs+z*sn,c[1]+y,c[2]-x*sn+z*cs];return [c[0]+x*cs-y*sn,c[1]+x*sn+y*cs,c[2]+z]}
function xf(F,fn){F.forEach(function(f){if(f.v)f.v=f.v.map(fn);if(f.l)f.l=f.l.map(fn)});return F}
function mv(F,dx,dy,dz){return xf(F,function(p){return [p[0]+dx,p[1]+dy,p[2]+dz]})}
function ln(a,b,c,w,o){o=o||{};return {l:[a,b],c:c,w:w||1.5,o:o}}
function hex(c){c=c.replace('#','');return [parseInt(c.substr(0,2),16),parseInt(c.substr(2,2),16),parseInt(c.substr(4,2),16)]}
function R3(cv,opt){var ctx=cv.getContext('2d'),st={yaw:opt.yaw||-.5,pitch:opt.pitch||.35,dirty:true,W:0,H:0,dpr:1};
 st.minP=opt.minP!=null?opt.minP:-.2;st.maxP=opt.maxP!=null?opt.maxP:1.2;
 function cam(p){var x=p[0]-opt.target[0],y=p[1]-opt.target[1],z=p[2]-opt.target[2],cy=Math.cos(st.yaw),sy=Math.sin(st.yaw),cp=Math.cos(st.pitch),sp=Math.sin(st.pitch);var x1=x*cy+z*sy,z1=-x*sy+z*cy;return [x1,y*cp-z1*sp,y*sp+z1*cp]}
 st.eye=function(){var d=opt.dist,cy=Math.cos(st.yaw),sy=Math.sin(st.yaw),cp=Math.cos(st.pitch),sp=Math.sin(st.pitch);var y=d*sp,z1=d*cp;return [opt.target[0]-z1*sy,opt.target[1]+y,opt.target[2]+z1*cy]};
 function size(){var w=cv.clientWidth||300,h=Math.round(Math.min(430,Math.max(280,w*.62))),d=Math.min(2,window.devicePixelRatio||1);if(w!==st.W||h!==st.H||d!==st.dpr){st.W=w;st.H=h;st.dpr=d;cv.width=Math.round(w*d);cv.height=Math.round(h*d);cv.style.height=h+'px';st.dirty=true}}
 function proj(q){var dep=opt.dist-q[2];if(dep<.1)dep=.1;var f=Math.min(st.W,st.H*1.35)*(opt.zoom||1.5);return [st.W/2+f*q[0]/dep,st.H/2-f*q[1]/dep,dep]}
 st.project=function(p){return proj(cam(p))};
 function draw(){size();if(!st.dirty)return;st.dirty=false;var W=st.W,H=st.H;ctx.setTransform(st.dpr,0,0,st.dpr,0,0);var g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,opt.bg1||'#EEF4FF');g.addColorStop(1,opt.bg2||'#DDE7F6');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  var sc=opt.scene(),items=[];sc.forEach(function(f){if(f.l){var a=cam(f.l[0]),b=cam(f.l[1]);items.push({t:'l',d:opt.dist-(a[2]+b[2])/2+(f.o.top?-1e4:0),p:[proj(a),proj(b)],f:f});return}
   var q=f.v.map(cam);var u=[q[1][0]-q[0][0],q[1][1]-q[0][1],q[1][2]-q[0][2]],v=[q[2][0]-q[0][0],q[2][1]-q[0][1],q[2][2]-q[0][2]];var n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];var nl=Math.hypot(n[0],n[1],n[2])||1;n=[n[0]/nl,n[1]/nl,n[2]/nl];
   var vd=[q[0][0],q[0][1],q[0][2]-opt.dist];var vis=n[0]*vd[0]+n[1]*vd[1]+n[2]*vd[2]<0;if(!vis&&!f.o.two)return;var az=0;q.forEach(function(p){az+=p[2]});az/=q.length;
   var L=[.35,.75,.55],ll=Math.hypot(L[0],L[1],L[2]);var dot=(n[0]*L[0]+n[1]*L[1]+n[2]*L[2])/ll;if(!vis)dot=-dot;items.push({t:'f',d:opt.dist-az,p:q.map(proj),f:f,s:.62+.38*Math.max(0,dot)})});
  items.sort(function(a,b){return b.d-a.d});
  items.forEach(function(it){var f=it.f;if(it.t=='f'){var c=hex(f.c),s=f.o.flat?1:it.s;ctx.beginPath();it.p.forEach(function(p,i){i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])});ctx.closePath();ctx.fillStyle='rgba('+Math.round(c[0]*s)+','+Math.round(c[1]*s)+','+Math.round(c[2]*s)+','+(f.o.a!=null?f.o.a:1)+')';ctx.fill();if(f.o.stroke){ctx.strokeStyle=f.o.stroke;ctx.lineWidth=f.o.sw||1;ctx.stroke()}}
   else{var a=it.p[0],b=it.p[1];ctx.save();ctx.strokeStyle=f.c;ctx.lineWidth=f.w;if(f.o.dash)ctx.setLineDash(f.o.dash);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();ctx.setLineDash([]);if(f.o.arrow){[[a,b],[b,a]].forEach(function(pp){var an=Math.atan2(pp[0][1]-pp[1][1],pp[0][0]-pp[1][0]);ctx.beginPath();ctx.moveTo(pp[0][0],pp[0][1]);ctx.lineTo(pp[0][0]-9*Math.cos(an-.4),pp[0][1]-9*Math.sin(an-.4));ctx.lineTo(pp[0][0]-9*Math.cos(an+.4),pp[0][1]-9*Math.sin(an+.4));ctx.closePath();ctx.fillStyle=f.c;ctx.fill()})}ctx.restore()}});
  var lb=opt.labels?opt.labels():[];ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction='rtl';
  lb.forEach(function(l){if(l.n){var cn=cam([opt.target[0]+l.n[0],opt.target[1]+l.n[1],opt.target[2]+l.n[2]]),c0=cam(opt.target);if(cn[2]-c0[2]<-.15)return}var p=proj(cam(l.p));var fs=l.fs||13;ctx.font='700 '+fs+'px CairoV, Tajawal, sans-serif';var w=ctx.measureText(l.t).width+12,h=fs+9;var x=Math.max(w/2+2,Math.min(W-w/2-2,p[0]+(l.dx||0))),y=Math.max(h/2+2,Math.min(H-h/2-2,p[1]+(l.dy||0)));if(l.bg!==false){ctx.fillStyle=l.bg||'rgba(255,255,255,.92)';ctx.strokeStyle=l.c||'#0B1F4D';ctx.lineWidth=1;rr(ctx,x-w/2,y-h/2,w,h,7);ctx.fill();ctx.stroke()}ctx.fillStyle=l.c||'#0B1F4D';ctx.fillText(l.t,x,y+1)});
  if(opt.after)opt.after(ctx,W,H)}
 function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
 var drag=null;cv.addEventListener('pointerdown',function(e){drag={x:e.clientX,y:e.clientY,id:e.pointerId,t:e.pointerType};if(e.pointerType==='mouse'){try{cv.setPointerCapture(e.pointerId)}catch(_){}}});
 cv.addEventListener('pointermove',function(e){if(!drag||drag.id!==e.pointerId)return;var dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;st.yaw-=dx*.01;if(drag.t==='mouse'||opt.vdrag){st.pitch=Math.max(st.minP,Math.min(st.maxP,st.pitch+dy*.008))}st.dirty=true;if(opt.onView)opt.onView()});
 ['pointerup','pointercancel','pointerleave'].forEach(function(n){cv.addEventListener(n,function(){drag=null})});
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){st.dirty=true});
 st.draw=draw;st.go=function(yaw,pitch,dur){var y0=st.yaw,p0=st.pitch;tween(cv,dur||600,function(k){k=ease(k);st.yaw=y0+(yaw-y0)*k;st.pitch=p0+(pitch-p0)*k;st.dirty=true;if(opt.onView)opt.onView()})};
 loop(cv,function(){draw()});return st}
function canvasHTML(cls,hint){return '<div class="sim3d"><canvas class="'+cls+'" aria-label="مشهد ثلاثي الأبعاد قابل للتدوير"></canvas><div class="simhint">↔ اسحب أفقيًا لتدوير المجسّم'+(hint?' · '+hint:'')+'</div></div>'}

/* ===== 2-4: المخبار المدرج وخطأ اختلاف الرؤية + القيمة الشاذة ===== */
add('2-4',sim('محاكاة ثلاثية الأبعاد: خطأ القارئ (Parallax) في المخبار المدرج',
'<p>من جدول مصادر الخطأ في الكتاب: «النظر إلى تدريج المخبار من زاوية مائلة (خطأ اختلاف الرؤية Parallax)». غيّر ارتفاع عينك ودوّر المخبار، وقارن القراءة الظاهرة بالقراءة الصحيحة.</p>'+canvasHTML('cv','غيّر ارتفاع العين من الأزرار أو المنزلق')+
'<div class="simctl"><button class="btn ghost" data-p="0.62">من أعلى (زاوية مائلة)</button><button class="btn" data-p="0">بمحاذاة التدريج (عموديًا)</button><button class="btn ghost" data-p="-0.45">من أسفل (زاوية مائلة)</button></div>'+
'<label class="simlbl">ارتفاع العين بالنسبة لسطح السائل: <b class="pv"></b></label><input type="range" class="pr" min="-45" max="40" step="1" value="30">'+
'<div class="simstats"><div class="card"><small>القراءة الصحيحة</small><div class="big tv">62 مل</div></div><div class="card"><small>القراءة الظاهرة لعينك</small><div class="big av"></div></div><div class="card"><small>الفرق (خطأ القارئ)</small><div class="big dv"></div></div></div>'+
'<div class="note sfb"></div><p class="simsrc">الحجم 62 مل قيمة توضيحية للمحاكاة. خط القراءة الأحمر يمر من عينك عبر قاع التقعر إلى التدريج على جدار المخبار.</p>'+
'<h4 class="simh">القيمة الشاذة: الرصد ← التحري ← التصحيح</h4><div class="simctl"><button class="btn ghost ds on" data-d="0">زمن ذوبان الملح (دقيقة)</button><button class="btn ghost ds" data-d="1">كثافة عينة من جون الكويت (g/cm³)</button></div><svg class="dp" viewBox="0 0 360 170" role="img" aria-label="مخطط نقطي للقراءات"></svg><div class="simctl stp"></div><div class="note dfb"></div>',
function(el){var R=1.25,H=10,LV=6.2,cv=Q(el,'.cv');
 var r3=R3(cv,{target:[0,LV,0],dist:24,zoom:1.45,yaw:-.25,pitch:.52,minP:-.79,maxP:.7,vdrag:false,onView:upd,
 scene:function(){var F=[];F=F.concat(box(-2.3,-.5,-2.3,2.3,0,2.3,'#64748B'));
  F=F.concat(cyl(0,0,0,R-.08,LV,28,'#2563EB',{a:.55,top:'#60A5FA'}));
  F=F.concat(cyl(0,0,0,R,H,28,'#BFDBFE',{a:.2,two:true,stroke:'rgba(30,64,175,.25)'},false));
  for(var i=1;i<=20;i++){var y=i*.5,big=i%2==0;var a0=Math.PI/2-(big?.38:.2),a1=Math.PI/2+(big?.38:.2);F.push(ln([R*Math.cos(a0),y,R*Math.sin(a0)],[R*Math.cos(a1),y,R*Math.sin(a1)],'#0B1F4D',big?1.6:1))}
  var e=r3?r3.eye():[0,LV,20],ap=app();F.push(ln([0,LV,0],ap.p,'#DC2626',2.2,{top:true}));var dir=[ap.p[0]-0,ap.p[1]-LV,ap.p[2]];var k=3/Math.hypot(dir[0],dir[1],dir[2]);F.push(ln(ap.p,[ap.p[0]+dir[0]*k,ap.p[1]+dir[1]*k,ap.p[2]+dir[2]*k],'#DC2626',2.2,{top:true,dash:[5,4]}));
  ring(F,LV,'#16A34A',[]);ring(F,ap.p[1],'#DC2626',[4,4]);return F},
 labels:function(){var L=[];for(var i=2;i<=10;i+=2)L.push({p:[0,i,R+.05],t:String(i*10),fs:11,n:[0,0,1],c:'#0B1F4D',dx:22});var ap=app();L.push({p:[0,LV,-R],t:'قاع التقعر (السطح الحقيقي)',c:'#166534',fs:12,dx:-70});L.push({p:ap.p,t:'ما تقرؤه عينك',c:'#B91C1C',fs:12,dx:70,dy:-14});return L}});
 function ring(F,y,c,d){for(var i=0;i<32;i++){var a=i/32*2*Math.PI,b=(i+1)/32*2*Math.PI;F.push(ln([R*1.02*Math.cos(a),y,R*1.02*Math.sin(a)],[R*1.02*Math.cos(b),y,R*1.02*Math.sin(b)],c,1.8,{dash:d}))}}
 function app(){var e=r3?r3.eye():[0,LV,24],M=[0,LV,0];var dx=M[0]-e[0],dy=M[1]-e[1],dz=M[2]-e[2];var a=dx*dx+dz*dz,b=2*(e[0]*dx+e[2]*dz),c=e[0]*e[0]+e[2]*e[2]-R*R;var disc=b*b-4*a*c;var t=disc>0?(-b-Math.sqrt(disc))/(2*a):1;return {p:[e[0]+t*dx,e[1]+t*dy,e[2]+t*dz]}}
 var pr=Q(el,'.pr');
 function upd(){var deg=Math.round(r3.pitch*180/Math.PI);pr.value=deg;Q(el,'.pv').textContent=deg==0?'بمستوى السطح تمامًا':(deg>0?'أعلى من السطح ('+deg+'°)':'أسفل السطح ('+(-deg)+'°)');
  var ap=app(),v=ap.p[1]*10,d=v-LV*10;Q(el,'.av').textContent=fmt(v,1)+' مل';Q(el,'.dv').textContent=(d>=0?'+':'')+fmt(d,1)+' مل';
  if(Math.abs(d)<.5)fb(el,'ok','✔ قراءة صحيحة: وضع الأداة على طاولة مستوية، والنظر عموديًا بمحاذاة التدريج، وأن يقيس الشخص نفسه في جميع المرات.');
  else fb(el,'warn','⚠️ خطأ القارئ (Observer): النظر إلى تدريج المخبار من زاوية مائلة (خطأ اختلاف الرؤية Parallax) '+(d>0?'يرفع القراءة':'يخفض القراءة')+' بمقدار '+fmt(Math.abs(d),1)+' مل. التصحيح: النظر عموديًا بمحاذاة التدريج.')}
 QA(el,'[data-p]').forEach(function(b){b.onclick=function(){r3.go(r3.yaw,+b.dataset.p,700)}});
 pr.oninput=function(){r3.pitch=pr.value*Math.PI/180;r3.dirty=true;upd()};upd();
 /* المخطط النقطي */
 var svg=Q(el,'.dp'),D=[{u:'دقيقة',v:[1.05,1.10,1.80],n:['المحاولة الأولى','المحاولة الثانية','المحاولة الثالثة'],lo:1.0,hi:1.9},{u:'g/cm³',v:[1.025,1.026,1.150],n:['الطالب الأول','الطالب الثاني','الطالب الثالث'],lo:1.0,hi:1.18}],cur=0,step=0;
 function X0(v){var d=D[cur];return 330-(v-d.lo)/(d.hi-d.lo)*300}
 function drawDP(){svg.innerHTML='';var d=D[cur];S('line',{x1:20,y1:120,x2:340,y2:120,stroke:'#334155','stroke-width':2},svg);
  for(var i=0;i<=4;i++){var v=d.lo+(d.hi-d.lo)*i/4,x=X0(v);S('line',{x1:x,y1:116,x2:x,y2:124,stroke:'#334155'},svg);T(svg,x,140,fmt(v,cur?3:2),{'font-size':11,'text-anchor':'middle',fill:'#475569'})}
  T(svg,180,162,'('+d.u+')',{'font-size':11,'text-anchor':'middle',fill:'#475569'});
  d.v.forEach(function(v,i){var out=i==2,x=X0(v);var c=out&&step>=1?'#DC2626':'#2563EB';if(cur==0&&step>=3&&out){S('circle',{cx:x,cy:100,r:8,fill:'none',stroke:'#94A3B8','stroke-width':2,'stroke-dasharray':'3 2'},svg);T(svg,x,78,'محفوظة في الهامش',{'font-size':10,'text-anchor':'middle',fill:'#64748B'});x=X0(1.08);c='#16A34A'}
   var cc=S('circle',{cx:x,cy:100,r:8,fill:c},svg);if(step==0)cc.setAttribute('class','pop');T(svg,x,100-16-(i%2)*14,d.n[i]+': '+(cur==0&&step>=3&&out?'1.08':v),{'font-size':10.5,'text-anchor':'middle',fill:c,'font-weight':700})});
  if(cur==0&&step>=3){var m=(1.05+1.10+1.08)/3,mx=X0(m);var ln2=S('line',{x1:mx,y1:40,x2:mx,y2:120,stroke:'#0D9488','stroke-width':2.5,'stroke-dasharray':'6 4'},svg);T(svg,mx,30,'المتوسط الحسابي ≈ '+fmt(m,3),{'font-size':12,'text-anchor':'middle',fill:'#0F766E','font-weight':800})}}
 var STP=[['1. الرصد الإحصائي','القيمة الثالثة شذّت بوضوح عن تقارب المحاولتين الأولى والثانية، فهي «قيمة شاذة».'],['2. التحري والضبط','يُحظر مسح القيمة بالممحاة أو إخفاؤها. يُبحث فورًا عن السبب الإجرائي: هل توقف التحريك فجأة؟ هل تأخر إيقاف المؤقت؟'],['3. التصحيح المعتمد','بعد التحقق من وقوع الخطأ البشري، تُعاد المحاولة الثالثة لتسجيل قيمة منضبطة (1.08 دقيقة)، وتُحفظ القيمة الشاذة (1.80) في هامش الملاحظات مع تفسير سبب استبعادها، ثم يُحسب المتوسط الحسابي = (1.05 + 1.10 + 1.08) ÷ 3 = 1.077 دقيقة (تقريبًا 1.08 دقيقة).']];
 function drawSteps(){var c=Q(el,'.stp');if(cur==1){c.innerHTML='<button class="btn ghost s1">حدّد القيمة الشاذة</button>';Q(el,'.s1').onclick=function(){step=1;drawDP();Q(el,'.dfb').className='note dfb warn';Q(el,'.dfb').textContent='هل اختلفت خصائص ماء البحر فجأة بين يد ويد؟ بالتأكيد لا؛ فالرقم الأخير (1.150) لم يعكس طبيعة العينة، بل كشف خطأ في طريقة الرصد أو زاوية النظر — جرّب زاوية النظر في المخبار أعلاه.'};Q(el,'.dfb').className='note dfb';Q(el,'.dfb').textContent='قاس ثلاثة طلاب كثافة العينة نفسها ثلاث مرات متتالية.';return}
  c.innerHTML=STP.map(function(s,i){return '<button class="btn '+(step>i?'':'ghost')+'" data-s="'+(i+1)+'">'+s[0]+'</button>'}).join('');QA(c,'[data-s]').forEach(function(b){b.onclick=function(){var s=+b.dataset.s;if(s>step+1){Q(el,'.dfb').className='note dfb warn';Q(el,'.dfb').textContent='اتبع البروتوكول بالترتيب: الرصد ثم التحري ثم التصحيح.';return}step=s==3?3:s;drawSteps();drawDP();Q(el,'.dfb').className='note dfb '+(s==3?'ok':'');Q(el,'.dfb').textContent=STP[s-1][1]}});
  if(step==0){Q(el,'.dfb').className='note dfb';Q(el,'.dfb').textContent='ذوبان كمية محددة من الملح في ماء بدرجة حرارة الغرفة (15°C): 1.05 ثم 1.10 ثم 1.80 دقيقة. ابدأ البروتوكول.'}}
 QA(el,'.ds').forEach(function(b){b.onclick=function(){cur=+b.dataset.d;step=0;QA(el,'.ds').forEach(function(x){x.classList.toggle('on',x===b)});drawDP();drawSteps()}});drawDP();drawSteps()}));

/* ===== 3-2: الفراغ اللازم للتجميع (صندوق وقاطع داخلي) ===== */
add('3-2',sim('محاكاة ثلاثية الأبعاد: الفراغ اللازم للتجميع وخطوط الأبعاد',
'<p>مثال الكتاب: «لتثبيت قاطع داخلي عرضه <bdi dir="ltr">10 cm</bdi> داخل فتحة مجرى، يُصمم اتساع المجرى ليكون <bdi dir="ltr">10.2 cm</bdi>، حيث يُترك فراغ إجمالي يُقدّر بـ <bdi dir="ltr">0.2 cm</bdi> للغراء وضمان انزلاق القاطع دون كسر أو انحناء». غيّر اتساع المجرى ثم جرّب التجميع.</p>'+canvasHTML('cv')+
'<label class="simlbl">اتساع فتحة المجرى: <b class="wv"></b></label><input type="range" class="wr" min="10" max="10.2" step="0.1" value="10">'+
'<div class="simctl"><button class="btn go">أدخل القاطع (تجميع)</button><button class="btn ghost ex">منظور مفكوك</button><button class="btn ghost dm on">إظهار الأبعاد</button><button class="btn ghost vw">منظور أمامي</button></div>'+
'<div class="simstats"><div class="card"><small>عرض القاطع الداخلي</small><div class="big"><bdi dir="ltr">10.0 cm</bdi></div></div><div class="card"><small>الفراغ الإجمالي</small><div class="big gv"></div></div><div class="card"><small>الفراغ لكل جانب</small><div class="big sv"></div></div></div>'+
'<div class="note sfb"></div><p class="simsrc">الفراغ بين القاطع والجدار مكبَّر ×10 في الرسم للتوضيح، أما الأرقام فهي أرقام الكتاب.</p>',
function(el){var W=10,ex=1,dy=7,dims=true,busy=false,jam=false,shake=0,cv=Q(el,'.cv');
 var r3=R3(cv,{target:[0,3.2,0],dist:34,zoom:1.5,yaw:-.6,pitch:.5,
 scene:function(){var F=[],wv=10+(W-10)*10,hw=wv/2,t=.9,H=6,D=7,o=ex*3.2;
  F=F.concat(box(-hw-t-1,-.8-ex*1.5,-D/2-.6,hw+t+1,-ex*1.5,D/2+.6,'#B45309'));
  F=F.concat(box(-hw-t-o,0,-D/2,-hw-o,H,D/2,'#D97706'));F=F.concat(box(hw+o,0,-D/2,hw+t+o,H,D/2,'#D97706'));
  F=F.concat(box(-hw-o,0,-D/2-.01,hw+o,H*.0+.35,-D/2+.6,'#D97706'));
  var sx=shake?Math.sin(shake*40)*.12:0,cy=dy;var g=.0999*10;var col=jam?'#EF4444':'#38BDF8';
  F=F.concat(mv(box(-5+sx,cy+.05,-.25,5+sx,cy+H-.3,.25,col,{a:.92}),0,0,0));
  F=F.concat(box(-5-g+sx,cy+.05,-.25,-5+sx,cy+H-.3,.25,'#FACC15'));F=F.concat(box(5+sx,cy+.05,-.25,5+g+sx,cy+H-.3,.25,'#FACC15'));
  if(dims){var y=H+1.6,zf=D/2;F.push(ln([-hw-o,H+.2,zf],[-hw-o,y+.6,zf],'#0B1F4D',1.2));F.push(ln([hw+o,H+.2,zf],[hw+o,y+.6,zf],'#0B1F4D',1.2));F.push(ln([-hw-o,y,zf],[hw+o,y,zf],'#0B1F4D',1.8,{arrow:true}));
   var yd=cy+H+.2;F.push(ln([-5,yd,0],[5,yd,0],'#0369A1',1.8,{arrow:true,top:true}));
   F.push(ln([-hw-t-1,-ex*1.5-.8,D/2+.6],[hw+t+1,-ex*1.5-.8,D/2+.6],'#7C2D12',2.4,{dash:[6,4]}))}
  return F},
 labels:function(){if(!dims)return [];var wv=10+(W-10)*10,hw=wv/2,o=ex*3.2,H=6,D=7;return [{p:[0,H+1.6,D/2],t:U(fmt(W,1)+' cm')+'  (فتحة المجرى)',c:'#0B1F4D',dy:-14},{p:[hw+o,H+1.9,D/2],t:'خط الامتداد',fs:11,c:'#334155',dx:46},{p:[-hw*.5,H+1.6,D/2],t:'خط البعد',fs:11,c:'#334155',dy:16},{p:[0,dy+H+.2,0],t:U('10.0 cm')+'  (القاطع)',c:'#0369A1',dy:-14},{p:[5.4,dy+2.5,0],t:'طبقة الغراء ('+U('1 mm')+')',fs:11,c:'#854D0E',dx:58},{p:[-hw-1.9,-ex*1.5-.8,D/2+.6],t:'خط المرجع',fs:11,c:'#7C2D12',dy:14}]}});
 function upd(){W=Math.round(+Q(el,'.wr').value*10)/10;var g=W-10;Q(el,'.wv').textContent=U(fmt(W,1)+' cm');Q(el,'.gv').textContent=U(fmt(g,1)+' cm')+' = '+U(fmt(g*10,0)+' mm');Q(el,'.sv').textContent=U(fmt(g*10/2,1)+' mm');r3.dirty=true}
 function msg(){if(jam)fb(el,'warn','⚠️ انحشر القاطع: القطعتان اللتان تتطابق أبعادهما تمامًا على الورق تصطدمان بصعوبة التعشيق والتجميع، بسبب <b>سمك مادة الربط</b> (طبقة الغراء تستهلك حيزًا بين الأسطح) و<b>تمدد السطح واحتكاكه</b>. الفراغ الحالي '+B(fmt((W-10)*10,0)+' mm')+' فقط، والمطلوب '+B('2 mm')+' (أي '+B('1 mm')+' لكل جانب).');else if(dy<.01)fb(el,'ok','✔ انزلاق سلس: الفراغ الإجمالي للتجميع '+B('10.2 − 10.0 = 0.2 cm = 2 mm')+' (أي '+B('1 mm')+' لكل جانب) للغراء وضمان انزلاق القاطع دون كسر أو انحناء.');else fb(el,'','الرسم بلا أبعاد صورة وليس تصميمًا: لكل بعد <b>مقدار عددي</b> و<b>وحدة قياس</b> و<b>خط مرجع وامتداد</b>. ثبّت وحدة القياس ولا تخلط المليمتر مع السنتيمتر في مخطط واحد.')}
 Q(el,'.wr').oninput=function(){if(busy)return;upd();if(dy<7){dy=7;jam=false;msg()}};
 Q(el,'.go').onclick=function(){if(busy)return;busy=true;jam=false;var ok=W>=10.2-1e-9;var e0=ex;tween(el,500,function(k){ex=e0*(1-ease(k));r3.dirty=true},function(){var stop=ok?0:3.2;tween(el,1200,function(k){dy=7-(7-stop)*ease(k);r3.dirty=true},function(){if(!ok){jam=true;tween(el,700,function(k){shake=k<1?k+.01:0;r3.dirty=true},function(){shake=0;busy=false;r3.dirty=true;msg()})}else{busy=false;msg()}})})};
 Q(el,'.ex').onclick=function(){if(busy)return;busy=true;jam=false;var e0=ex,d0=dy;tween(el,700,function(k){k=ease(k);ex=e0+(1-e0)*k;dy=d0+(7-d0)*k;r3.dirty=true},function(){busy=false;msg()})};
 Q(el,'.dm').onclick=function(){dims=!dims;this.classList.toggle('on',dims);r3.dirty=true};
 Q(el,'.vw').onclick=function(){r3.go(0,.12,700)};
 upd();msg()}));

/* ===== 3-4: النموذج الأولي والأسئلة الثلاثة الفاحصة ===== */
add('3-4',sim('محاكاة ثلاثية الأبعاد: اختبر النموذج الأولي لحامل الأدوات',
'<p>يُسأل عن النموذج الأولي فور بنائه ثلاثة أسئلة تكشف مدى نضج الفكرة. شغّل كل اختبار على النسخة الأولى، ثم طبّق التعديل وأعد الاختبار — فالنموذج الأول ليس الأخير.</p>'+canvasHTML('cv')+
'<div class="simctl"><button class="btn ghost t" data-t="0">1. هل المنتج متوازن هندسيًا؟</button><button class="btn ghost t" data-t="1">2. هل يؤدي وظيفته الأساسية؟</button><button class="btn ghost t" data-t="2">3. ما أول موضع تفكك أو انكسر؟</button></div>'+
'<div class="simctl"><button class="btn run">▶ شغّل الاختبار</button><button class="btn ghost fix" disabled>🔧 طبّق التعديل الهندسي</button><button class="btn ghost rs">↺ النسخة الأولى</button></div>'+
'<div class="note sfb"></div><div class="tblw"><table class="simlog"><thead><tr><th>ما العيب الذي أظهره الاختبار العملي؟</th><th>التعديل الهندسي (مثال توضيحي)</th><th>النتيجة بعد التعديل وإعادة الاختبار</th></tr></thead><tbody></tbody></table></div><p class="simsrc">الأسئلة الثلاثة وأمثلتها من جدول الكتاب؛ التعديلات أمثلة توضيحية لدورة: الاختبار ← التحسين ← إعادة الاختبار.</p>',
function(el){var fix=[false,false,false],cur=0,tip=0,tapeY=12,lift=0,drop=0,pang=0,busy=false,failed=[false,false,false],cv=Q(el,'.cv');
 var TQ=[{q:'هل المنتج متوازن هندسيًا؟',k:'عيوب الاتزان وتوزيع الكتلة وثبات القاعدة.',bad:'مجسم حامل الأدوات يسقط بمجرد تركه على طاولة الورشة: مركز الثقل خارج حدود القاعدة.',fx:'توسيع القاعدة إلى الأمام أسفل الجيب الأمامي',ok:'يقف ثابتًا: مركز الثقل داخل حدود القاعدة.'},
 {q:'هل يؤدي وظيفته الأساسية؟',k:'عيوب مطابقة التصميم للمشكلة الأصلية.',bad:'الحامل يقف ثابتًا، لكن فتحاته لا تستوعب مقاس شريط القياس.',fx:'توسيع الفتحة لتطابق مقاس شريط القياس مع خلوص مناسب',ok:'دخل شريط القياس في فتحته.'},
 {q:'ما أول موضع تفكك أو انكسر؟',k:'نقطة الإجهاد والضعف الهيكلي الحقيقية.',bad:'انكسار المفصلة الجانبية فور رفع الصندوق بحمله الكامل.',fx:'تقوية المفصلة الجانبية (مفصلتان بدل واحدة)',ok:'رُفع الصندوق بحمله الكامل دون تفكك.'}];
 function pocket(){return fix[1]?2.2:1.1}
 var r3=R3(cv,{target:[0,4.2,1],dist:40,zoom:1.5,yaw:-.75,pitch:.42,
 scene:function(){var F=[],B=fix[0]?.5:0,pw=pocket(),z0=.6,z1=z0+pw+.6;
  F=F.concat(box(-9,-.6,-5,9,0,8,'#CBD5E1'));
  var M=[];if(fix[0])M=M.concat(box(-3.4,0,-1.2,3.4,.5,z1+.6,'#92400E'));
  M=M.concat(box(-3,B,-1,3,B+7,.6,'#D97706'));
  M=M.concat(box(-3,B+3,z0,3,B+3.3,z1,'#B45309'));M=M.concat(box(-3,B+3.3,z1-.3,3,B+5.6,z1,'#D97706'));M=M.concat(box(-3,B+3.3,z0,-2.7,B+5.6,z1,'#D97706'));M=M.concat(box(2.7,B+3.3,z0,3,B+5.6,z1,'#D97706'));
  [-2.2,-1.5,-.8].forEach(function(x,i){M=M.concat(cyl(x,B+3.3,z0+.3+pw/2,.22,4.6+i*.6,10,['#1D4ED8','#DC2626','#475569'][i]))});
  var hx=3,side=box(3,B+1.2,-1,4.9,B+5.2,.6,'#F59E0B');side=side.concat(cyl(3.95,B+5.2,-.2,.18,1.6,8,'#334155'));
  if(cur==2){xf(side,function(p){var q=rot(p,'z',-pang,[hx,B+1.2,0]);return [q[0],q[1]-drop,q[2]]})}
  var body=M;var disc=xf(cyl(1.1,0,0,.6,.02,14,'#1F2937'),function(p){return [p[0],p[2]+1.4,-p[1]-.81]});var tape=box(-.3,0,-.8,2.5,2.8,.8,'#FACC15').concat(disc);
  tape=mv(tape,0,tapeY+B,z0+.3+pw/2);
  var all=body.concat(cur==1||tapeY<11?tape:[]);if(cur!=2||!failed[2]||fix[2])all=all.concat(side);
  xf(all,function(p){var q=tip?rot(p,'x',tip,[0,0,fix[0]?z1+.6:.6]):p;return [q[0],q[1]+lift,q[2]]});
  F=F.concat(all);if(cur==2&&failed[2]&&!fix[2])F=F.concat(side);
  if(cur==0){var cz=com(),gy=B+4.6+lift;var c=cz.inside?'#16A34A':'#DC2626';if(!tip){F.push(ln([0,gy,cz.z],[0,.02,cz.z],c,2,{dash:[5,4],top:true}));var zb=fix[0]?z1+.6:.6;[[-3,-1.05,3,-1.05],[3,-1.05,3,zb],[3,zb,-3,zb],[-3,zb,-3,-1.05]].forEach(function(s){F.push(ln([s[0],.03,s[1]],[s[2],.03,s[3]],'#16A34A',2.2,{top:true}))})}}
  return F},
 labels:function(){var L=[];if(cur==0&&!tip){var cz=com();L.push({p:[0,(fix[0]?.5:0)+4.6,cz.z],t:'● مركز الثقل',c:cz.inside?'#166534':'#B91C1C',dx:-58});L.push({p:[3,.03,-1],t:'حدود القاعدة',fs:11,c:'#166534',dx:44})}if(cur==1)L.push({p:[1.1,(fix[0]?.5:0)+5.8,.6+.3+pocket()/2],t:'فتحة '+(fix[1]?'واسعة':'ضيقة'),fs:11,c:fix[1]?'#166534':'#B91C1C',dx:-60,dy:-10});if(cur==2)L.push({p:[3,(fix[0]?.5:0)+3.2+lift,0],t:'المفصلة الجانبية'+(failed[2]&&!fix[2]?' ✖':''),fs:11,c:failed[2]&&!fix[2]?'#B91C1C':'#334155',dx:58});return L}});
 function com(){var z1=.6+pocket()+.6,mb=6,mp=8,zb=-.2,zp=(.6+z1)/2,z=(mb*zb+mp*zp)/(mb+mp);var edge=fix[0]?z1+.6:.6;return {z:z,inside:z<edge}}
 function sel(t){if(busy)return;cur=t;tip=0;tapeY=12;lift=0;drop=0;pang=0;QA(el,'.t').forEach(function(b){b.classList.toggle('on',+b.dataset.t==t)});Q(el,'.fix').disabled=!failed[t]||fix[t];fb(el,'','<b>'+TQ[t].q+'</b> يكشف: '+TQ[t].k+(fix[t]?' (طُبّق التعديل — أعد الاختبار)':''));r3.dirty=true}
 function done(ok){busy=false;var q=TQ[cur];if(!ok){failed[cur]=true;Q(el,'.fix').disabled=fix[cur];fb(el,'warn','✖ '+q.bad+' — الاختبار الذي يكشف خللًا لا يعد فشلًا، بل أرشدك بدقة إلى موضع الضعف الحقيقي لتقويته.')}else{fb(el,'ok','✔ '+q.ok+(fix[cur]?' وثّق النتيجة في سجل التحسين.':''));if(fix[cur])log(cur)}r3.dirty=true}
 function log(t){var tb=Q(el,'.simlog tbody');if(Q(tb,'[data-r="'+t+'"]'))return;var tr=document.createElement('tr');tr.dataset.r=t;tr.innerHTML='<td>'+E(TQ[t].bad)+'</td><td>'+E(TQ[t].fx)+'</td><td>'+E(TQ[t].ok)+'</td>';tb.appendChild(tr)}
 Q(el,'.run').onclick=function(){if(busy)return;busy=true;tip=0;tapeY=12;lift=0;drop=0;pang=0;r3.dirty=true;
  if(cur==0){var c=com();if(c.inside){tween(el,600,function(k){r3.dirty=true},function(){done(true)})}else tween(el,1100,function(k){tip=1.2*k*k;r3.dirty=true},function(){done(false)})}
  else if(cur==1){var stop=fix[1]?3.4:5.7;tween(el,1300,function(k){tapeY=12-(12-stop)*ease(k);r3.dirty=true},function(){done(fix[1])})}
  else{tween(el,900,function(k){lift=3*ease(k);if(!fix[2]){failed[2]=true;pang=k*.5;drop=k*k*((fix[0]?.5:0)+.3)}r3.dirty=true},function(){if(!fix[2]){drop=(fix[0]?.5:0)+.3;pang=.5}done(fix[2])})}};
 Q(el,'.fix').onclick=function(){if(busy)return;fix[cur]=true;this.disabled=true;sel(cur)};
 Q(el,'.rs').onclick=function(){if(busy)return;fix=[false,false,false];failed=[false,false,false];Q(el,'.simlog tbody').innerHTML='';sel(cur)};
 QA(el,'.t').forEach(function(b){b.onclick=function(){sel(+b.dataset.t)}});sel(0)}));

/* ===== 1-1: الزيادة نفسها في سياقات مختلفة ===== */
add('1-1',sim('محاكاة تفاعلية: «ارتفع عدد المستعيرين بمقدار 40 طالبًا»',
'<p>العبارة الإحصائية المجردة قد تكون مضللة؛ لأن الحكم عليها يتطلب ثلاثة أبعاد تفسيرية. غيّر كل بُعد وشاهد كيف تتغير دلالة الزيادة نفسها.</p>'+
'<h4 class="simh">1. القيمة الابتدائية (من كم إلى كم؟)</h4><div class="simctl"><button class="btn ghost a on" data-a="10">من 10 إلى 50</button><button class="btn ghost a" data-a="400">من 400 إلى 440</button></div><svg class="s1" viewBox="0 0 360 120"></svg>'+
'<h4 class="simh">2. المدى الزمني (خلال كم من الوقت؟)</h4><div class="simctl"><button class="btn ghost m on" data-m="0">خلال يومين</button><button class="btn ghost m" data-m="1">على مدار عام دراسي كامل</button></div><svg class="s3" viewBox="0 0 360 70"></svg><p class="note m3t"></p>'+
'<h4 class="simh">3. النسبة من المجتمع الكلي (من أصل كم طالبًا؟)</h4><div class="simctl"><button class="btn ghost n on" data-n="100">مدرسة من 100 طالب</button><button class="btn ghost n" data-n="1000">مدرسة من 1000 طالب</button></div><svg class="s2" viewBox="0 0 360 230"></svg><div class="note sfb"></div>',
function(el){var A=10,N=100,M=0;var s1=Q(el,'.s1'),s2=Q(el,'.s2'),s3=Q(el,'.s3');
 function d1(){s1.innerHTML='';var base=60,add=base*40/A;var tot=base+add,sc=Math.min(1,300/tot);T(s1,350,18,'القيمة الابتدائية '+A,{'font-size':12,'text-anchor':'end',fill:'#475569'});
  var r0=S('rect',{x:350-base*sc,y:30,width:base*sc,height:34,fill:'#94A3B8',rx:5},s1);var r=S('rect',{x:350-base*sc,y:30,width:0,height:34,fill:'#0D9488',rx:5},s1);var t=T(s1,175,98,'',{'font-size':15,'text-anchor':'middle','font-weight':800,fill:'#0F766E'});
  tween(el,900,function(k){var w=add*sc*ease(k);r.setAttribute('x',350-base*sc-w);r.setAttribute('width',w);t.textContent='نسبة الزيادة: '+Math.round(400*ease(k)*(10/A))+'٪'},function(){t.textContent='نسبة الزيادة: '+Math.round(40/A*100)+'٪ — '+(A==10?'قفزة كبرى':'زيادة طفيفة تكاد لا تظهر')})}
 function d2(){s2.innerHTML='';var cols=N==100?10:40,rows=N/cols,cw=N==100?14:7.6,x0=180+cols*cw/2;var dots=[];for(var i=0;i<N;i++){var c=i%cols,r=Math.floor(i/cols);dots.push(S('circle',{cx:x0-c*cw-cw/2,cy:12+r*cw+cw/2,r:cw*.36,fill:'#CBD5E1'},s2))}
  var t=T(s2,180,225,'',{'font-size':14,'text-anchor':'middle','font-weight':800,fill:'#0F766E'});var lit=0;tween(el,1100,function(k){var n=Math.round(40*k);for(;lit<n;lit++)dots[lit].setAttribute('fill','#0D9488');t.textContent='الزيادة = '+fmt(n/N*100,0)+'٪ من المجتمع'},function(){t.textContent='الزيادة (40 طالبًا) = '+(40/N*100)+'٪ من المجتمع — '+(N==100?'تأثير واسع':'تأثير محدود للغاية')})}
 function d3(){s3.innerHTML='';var days=M?180:2;S('line',{x1:20,y1:40,x2:340,y2:40,stroke:'#CBD5E1','stroke-width':10,'stroke-linecap':'round'},s3);var w=M?320:Math.max(14,320*2/180);var r=S('line',{x1:340,y1:40,x2:340,y2:40,stroke:M?'#F59E0B':'#0D9488','stroke-width':10,'stroke-linecap':'round'},s3);
  Q(el,'.m3t').textContent=M?'تحقيقها على مدار عام دراسي كامل يعكس ضعف النشاط وركود الإقبال.':'تحقيق الزيادة (40 طالبًا) في يومين يُعد نجاحًا باهرًا وسريعًا.';T(s3,180,64,M?'عام دراسي':'يومان',{'font-size':12,'text-anchor':'middle',fill:'#475569','font-weight':700});
  tween(el,800,function(k){r.setAttribute('x2',340-w*ease(k))})}
 function all(){fb(el,'','قاعدة إحصائية للمحلل الذكي: الرقم يصف المقدار، والنسبة تكشف الأثر. لا تفسر أي رقم بمفرده؛ بل ضعه دائمًا في سياقه الزمني والنسبي لتصدر حكمًا صائبًا.')}
 function grp(c,f){QA(el,'.'+c).forEach(function(b){b.onclick=function(){QA(el,'.'+c).forEach(function(x){x.classList.toggle('on',x===b)});f(b)}})}
 grp('a',function(b){A=+b.dataset.a;d1()});grp('n',function(b){N=+b.dataset.n;d2()});grp('m',function(b){M=+b.dataset.m;d3()});d1();d2();d3();all()}));

/* ===== 1-2: النمط وقاعدته ===== */
add('1-2',sim('محاكاة تفاعلية: النمط ينمو أمامك… ثم اختبر القاعدة',
'<div class="simctl"><button class="btn ghost k on" data-k="0">زيادة ثابتة</button><button class="btn ghost k" data-k="1">ضرب في ثابت (مضاعفة)</button><button class="btn ghost k" data-k="2">دوري (تكراري)</button></div><svg class="s1" viewBox="0 0 360 200"></svg><div class="simctl"><button class="btn nx">أضف الحد التالي ←</button><button class="btn ghost rs">من جديد</button></div><div class="note r1"></div>'+
'<h4 class="simh">اختبار قاعدة النمط: السلسلة (2، 4، 8)</h4><p>يمكن استنتاج قاعدتين مختلفتين: الضرب في 2، أو إضافة أعداد زوجية متتالية (+2 ثم +4 ثم +6). كلتاهما تصف القيم الثلاث الأولى… فأيهما تصمد أمام قيمة جديدة؟</p><svg class="s2" viewBox="0 0 360 210"></svg><div class="simctl"><button class="btn pr">اعرض تنبؤ القاعدتين بالحد الرابع</button><button class="btn ghost v" data-v="16" disabled>القيمة الجديدة المرصودة 16</button><button class="btn ghost v" data-v="14" disabled>القيمة الجديدة المرصودة 14</button></div><div class="note sfb"></div>',
function(el){var k=0,n=4,s1=Q(el,'.s1'),s2=Q(el,'.s2');var D=[{f:function(i){return 3+4*i},d:'يُضاف 4 إلى كل قيمة للوصول للتالية',r:'قيمة الحد رقم n: '+B('3 + 4 × (n − 1)')},{f:function(i){return 2*Math.pow(2,i)},d:'تضرب كل قيمة في 2 للوصول للتالية',r:'قيمة الحد رقم n: '+B('2 × 2<sup>n − 1</sup>')},{f:function(i){return ['أحد','ثلاثاء','خميس'][i%3]},d:'يتكرر الترتيب نفسه',r:'يعود العنصر لنفسه بعد اكتمال كل دورة (3 أيام)'}];
 function d1(anim){s1.innerHTML='';var cw=320/8,col=['#2563EB','#0D9488','#7C3AED'];var mx=k==2?1:D[k].f(7);
  for(var i=0;i<n;i++){var v=D[k].f(i),x=340-i*cw-cw*.85;var h=k==2?60+(i%3)*25:Math.max(4,150*v/mx);var r=S('rect',{x:x,y:170-h,width:cw*.7,height:h,rx:5,fill:k==2?['#F59E0B','#0D9488','#7C3AED'][i%3]:col[k]},s1);var t=T(s1,x+cw*.35,162-h,String(v),{'font-size':k==2?10:12,'text-anchor':'middle','font-weight':800,fill:'#0B1F4D'});T(s1,x+cw*.35,188,'ح'+(i+1),{'font-size':10,'text-anchor':'middle',fill:'#64748B'});
   if(anim&&i==n-1){(function(r,t,h){r.setAttribute('height',0);r.setAttribute('y',170);t.setAttribute('opacity',0);tween(el,600,function(q){var hh=h*ease(q);r.setAttribute('height',hh);r.setAttribute('y',170-hh);t.setAttribute('opacity',q)})})(r,t,h)}}
  var o=Q(el,'.r1');o.innerHTML='<b>وصف الانتقال:</b> '+D[k].d+'<br><b>قاعدة التنبؤ برتبة الحد:</b> '+D[k].r}
 QA(el,'.k').forEach(function(b){b.onclick=function(){k=+b.dataset.k;n=4;QA(el,'.k').forEach(function(x){x.classList.toggle('on',x===b)});d1()}});Q(el,'.nx').onclick=function(){if(n<8){n++;d1(true)}};Q(el,'.rs').onclick=function(){n=4;d1()};d1();
 function px(i){return 310-i*80}function py(v){return 185-v*9.5}
 function d2(show,pick){s2.innerHTML='';S('line',{x1:20,y1:185,x2:340,y2:185,stroke:'#94A3B8'},s2);[0,4,8,12,16].forEach(function(v){T(s2,348,py(v)+4,String(v),{'font-size':10,fill:'#64748B','text-anchor':'end'});S('line',{x1:30,y1:py(v),x2:330,y2:py(v),stroke:'#EEF2F7'},s2)});
  [2,4,8].forEach(function(v,i){S('circle',{cx:px(i),cy:py(v),r:7,fill:'#0B1F4D'},s2);T(s2,px(i),py(v)-12,String(v),{'font-size':12,'text-anchor':'middle','font-weight':800});T(s2,px(i),200,'الحد '+(i+1),{'font-size':10,'text-anchor':'middle',fill:'#64748B'})});T(s2,px(3),200,'الحد 4',{'font-size':10,'text-anchor':'middle',fill:'#64748B'});
  if(show){[[16,'#2563EB','الضرب في 2'],[14,'#F59E0B','إضافة زوجية']].forEach(function(a,j){var p=S('path',{d:'M'+px(2)+','+py(8)+' L'+px(2)+','+py(8),stroke:a[1],'stroke-width':3,fill:'none','stroke-dasharray':pick&&pick!=a[0]?'4 4':'none',opacity:pick&&pick!=a[0]?.45:1},s2);var c=S('circle',{cx:px(3),cy:py(a[0]),r:0,fill:a[1]},s2);var t=T(s2,px(3)+8,py(a[0])+(j?20:-12),a[0]+' ← '+a[2],{'font-size':11,'text-anchor':'end','font-weight':700,fill:a[1],opacity:0},s2);
   tween(el,700,function(q){q=ease(q);p.setAttribute('d','M'+px(2)+','+py(8)+' L'+(px(2)+(px(3)-px(2))*q)+','+(py(8)+(py(a[0])-py(8))*q));c.setAttribute('r',7*q);t.setAttribute('opacity',q)})})}}
 Q(el,'.pr').onclick=function(){d2(true);QA(el,'.v').forEach(function(b){b.disabled=false});fb(el,'','القاعدتان تختلفان في التنبؤ: الضرب في 2 ← 16، وإضافة أعداد زوجية متتالية ← 14. القيمة الجديدة هي التي تفصل بينهما.')};
 QA(el,'.v').forEach(function(b){b.onclick=function(){var v=+b.dataset.v;d2(true,v);fb(el,'ok','صمدت قاعدة '+(v==16?'«الضرب في 2»':'«إضافة أعداد زوجية متتالية»')+' أمام القيمة الجديدة وسقطت الأخرى. الخلاصة العلمية: عدد القيم المحدودة لا يكفي لتثبيت القاعدة، فقاعدة النمط لا تُعتمد لمجرد وصفها لما مضى، بل حين تثبت صحتها عند اختبارها على قيم جديدة.')}});
 d2(false);fb(el,'','قاعدة لا تُختبر لا يُوثق بها.')}));

/* ===== 1-3: التمثيل البياني الذي يضلل ===== */
add('1-3',sim('محاكاة تفاعلية: كيف يؤثر تدريج المحور الرأسي في تفسير البيانات؟',
'<p>مقارنة بين رسمين بيانيين للبيانات نفسها (العمود 1: 5، العمود 2: 3، العمود 3: 2 — كما في رسم الكتاب). حرّك بداية المحور وفعّل حالات التضليل الأخرى.</p><svg class="ch" viewBox="0 0 360 250"></svg>'+
'<label class="simlbl">بداية المحور الرأسي: <b class="av"></b></label><input type="range" class="ar" min="0" max="1.8" step="0.1" value="0">'+
'<div class="simctl"><label class="chip"><input type="checkbox" class="uw"> فئات غير متساوية المدى (الاتساع)</label><label class="chip"><input type="checkbox" class="nn"> إخفاء حجم العينة (N)</label></div><div class="simstats"><div class="card"><small>النسبة الحقيقية: العمود 1 ÷ العمود 3</small><div class="big">2.5 مرة</div></div><div class="card"><small>النسبة كما تراها العين</small><div class="big rv"></div></div></div><div class="note sfb"></div>',
function(el){var V=[5,3,2],svg=Q(el,'.ch'),prev=null;
 function draw(){var a=+Q(el,'.ar').value,uw=Q(el,'.uw').checked,nn=Q(el,'.nn').checked;Q(el,'.av').textContent=fmt(a,1);svg.innerHTML='';var y0=210,top=30,sc=(y0-top)/(6-a);
  T(svg,180,16,nn?'نسب التفضيل: 50٪ ، 30٪ ، 20٪':'نسب التفضيل (N = 10 إجابات): 5 ، 3 ، 2',{'font-size':12.5,'text-anchor':'middle','font-weight':800,fill:nn?'#B91C1C':'#0B1F4D'});
  for(var v=Math.ceil(a);v<=6;v++){var y=y0-(v-a)*sc;S('line',{x1:40,y1:y,x2:340,y2:y,stroke:'#E2E8F0'},svg);T(svg,350,y+4,String(v),{'font-size':11,fill:'#475569','text-anchor':'end'})}
  S('line',{x1:340,y1:top-6,x2:340,y2:y0,stroke:'#334155','stroke-width':2},svg);S('line',{x1:40,y1:y0,x2:340,y2:y0,stroke:'#334155','stroke-width':2},svg);if(a>0)T(svg,350,y0+4,fmt(a,1),{'font-size':11,fill:'#B91C1C','text-anchor':'end','font-weight':800});
  var W=uw?[40,50,120]:[60,60,60],x=320,hs=[];V.forEach(function(v,i){var h=(v-a)*sc;x-=W[i];var r=S('rect',{x:x,y:y0-h,width:W[i]-14,height:h,rx:4,fill:['#1D4ED8','#3B82F6','#93C5FD'][i]},svg);if(prev){r.style.transition='all .45s'}T(svg,x+(W[i]-14)/2,y0-h-6,String(v),{'font-size':12,'text-anchor':'middle','font-weight':800});T(svg,x+(W[i]-14)/2,y0+16,'العمود '+(i+1)+(uw&&i==2?' (مدى أوسع)':''),{'font-size':10.5,'text-anchor':'middle',fill:'#334155'});hs.push(h*(uw?W[i]-14:1));x-=8});
  var rv=hs[0]/hs[2];Q(el,'.rv').textContent=fmt(rv,1)+' مرة';var w=[];
  if(a>0)w.push('<b>محور رأسي لا يبدأ من الصفر:</b> يجعل فرقًا حسابيًا صغيرًا جدًا يبدو قفزة ضخمة في طول العمود. التصويب: يبدأ المحور دائمًا من نقطة الصفر، أو يُنبَّه صراحة لقطعه بعلامة انقطاع معلنة.');
  if(uw)w.push('<b>فئات غير متساوية المدى:</b> تجعل المقارنة بين الفترات غير عادلة وغير متكافئة علميًا. التصويب: تُوحَّد مدد واتساعات الفئات عبر كامل المحور الأفقي.');
  if(nn)w.push('<b>غياب حجم العينة (N):</b> يوهم القارئ بأن النسبة المئوية تعبر عن مجتمع بحثي كبير. التصويب: يُكتب مجموع الحالات وحجم العينة صراحة في عنوان الرسم أو أسفله.');
  fb(el,w.length?'warn':'ok',w.length?'⚠️ مخطط بياني مضلل:<br>'+w.join('<br>'):'✔ مخطط بياني صحيح: المحور يبدأ من الصفر، والفئات متساوية، وحجم العينة معلن. قاعدة عملية: اقرأ المحاور والعناوين وتأكد من نقطة البداية وحجم العينة قبل أن تقرأ أطوال الأعمدة والخطوط.');prev=a}
 Q(el,'.ar').oninput=draw;Q(el,'.uw').onchange=draw;Q(el,'.nn').onchange=draw;draw()}));

/* ===== 1-4: صندوق البطاقات والاحتمال ===== */
add('1-4',sim('محاكاة تفاعلية: اسحب مع الإرجاع وراقب الاحتمال والنتيجة الفعلية',
'<div class="simctl"><button class="btn ghost md on" data-m="0">صندوق: 20 بطاقة منها 8 حمراء</button><button class="btn ghost md" data-m="1">كيس: 10 كرات (6 زرقاء و4 حمراء)</button></div><svg class="bx" viewBox="0 0 360 150"></svg>'+
'<div class="simctl"><button class="btn d" data-n="1">اسحب 1</button><button class="btn d" data-n="10">اسحب 10</button><button class="btn d" data-n="100">اسحب 100</button><button class="btn ghost rs">ابدأ من جديد</button></div>'+
'<div class="simstats"><div class="card"><small>عدد السحبات</small><div class="big n">0</div></div><div class="card"><small class="lbl">نسبة الحمراء الفعلية</small><div class="big p">—</div></div><div class="card"><small>الاحتمال النظري</small><div class="big th"></div></div></div><svg class="gr" viewBox="0 0 360 170"></svg><div class="note sfb"></div>',
function(el){var md=0,n=0,hit=0,hist=[],busy=false,bx=Q(el,'.bx'),gr=Q(el,'.gr');var C=[{tot:20,red:8,hitRed:true,u:'بطاقة'},{tot:10,red:4,hitRed:false,u:'كرة'}];
 function P(){var c=C[md];return c.hitRed?c.red/c.tot:(c.tot-c.red)/c.tot}
 var items=[];
 function drawBox(){bx.innerHTML='';items=[];var c=C[md];S('rect',{x:120,y:12,width:226,height:126,rx:14,fill:'#F8FAFC',stroke:'#94A3B8','stroke-width':2},bx);T(bx,233,30,md?'الكيس':'الصندوق',{'font-size':11,'text-anchor':'middle',fill:'#64748B'});
  for(var i=0;i<c.tot;i++){var red=i<c.red,col=red?'#DC2626':(md?'#2563EB':'#CBD5E1');var cols=md?5:10,cx=330-(i%cols)*(md?40:21),cy=50+Math.floor(i/cols)*(md?40:42);items.push(md?S('circle',{cx:cx-8,cy:cy+4,r:13,fill:col},bx):S('rect',{x:cx-16,y:cy-12,width:16,height:24,rx:3,fill:col,stroke:'#475569','stroke-width':.6},bx))}
  S('rect',{x:14,y:40,width:86,height:70,rx:10,fill:'#fff',stroke:'#0D9488','stroke-dasharray':'4 3'},bx);T(bx,57,30,'السحبة الأخيرة',{'font-size':11,'text-anchor':'middle',fill:'#0F766E','font-weight':700});
  Q(el,'.th').textContent=md?'6 ÷ 10 = 60٪':'8 ÷ 20 = 40٪';Q(el,'.lbl').textContent=md?'نسبة الزرقاء الفعلية':'نسبة الحمراء الفعلية'}
 function show(i){var old=Q(bx,'.dr');if(old)old.remove();var src=items[i],c=src.cloneNode();c.setAttribute('class','dr');bx.appendChild(c);var b=src.getBBox(),tx=57-(b.x+b.width/2),ty=75-(b.y+b.height/2);src.setAttribute('opacity',.25);tween(el,260,function(k){c.setAttribute('transform','translate('+tx*ease(k)+','+ty*ease(k)+') ')},function(){setTimeout(function(){src.setAttribute('opacity',1)},120)})}
 function one(){var c=C[md],i=Math.floor(Math.random()*c.tot);var red=i<c.red;var h=c.hitRed?red:!red;n++;if(h)hit++;hist.push(hit/n);return i}
 function stats(){Q(el,'.n').textContent=n;Q(el,'.p').textContent=n?Math.round(hit/n*100)+'٪':'—';drawG();var p=P()*100;if(n&&n<=20)fb(el,'','عدد السحبات '+n+': '+Math.round(hit/n*100)+'٪ مقابل احتمال '+p+'٪. '+(md?'(في نشاط الكتاب: 10 سحبات ظهرت فيها الزرقاء 4 مرات فقط.) ':'')+'الاحتمال يصف الفرصة لا النتيجة؛ وقد تسحب عشر بطاقات فلا تظهر حمراء واحدة، ولا يجعل ذلك الحساب خاطئًا.');else if(n)fb(el,'ok','كلما زاد عدد السحبات اقتربت النسبة الفعلية ('+Math.round(hit/n*100)+'٪) من الاحتمال النظري ('+p+'٪)، لكن اختلافهما في عدد قليل من السحبات لا يعني وجود خطأ في الحساب.');else fb(el,'','احتمال 40٪ لا يعني أن الحدث سيقع في أربع مرات من كل عشر بالضبط، إنه يصف الفرصة لا النتيجة.')}
 function drawG(){gr.innerHTML='';var p=P(),N=Math.max(20,hist.length);function x(i){return 340-(i/N)*300}function y(v){return 150-v*130}S('line',{x1:40,y1:150,x2:340,y2:150,stroke:'#94A3B8'},gr);S('line',{x1:340,y1:20,x2:340,y2:150,stroke:'#94A3B8'},gr);[0,.5,1].forEach(function(v){T(gr,352,y(v)+4,v*100+'٪',{'font-size':10,fill:'#64748B','text-anchor':'end'})});
  S('line',{x1:40,y1:y(p),x2:340,y2:y(p),stroke:'#DC2626','stroke-dasharray':'6 4','stroke-width':2},gr);T(gr,44,y(p)-6,'الاحتمال '+Math.round(p*100)+'٪',{'font-size':11,fill:'#B91C1C','font-weight':700});
  if(hist.length){var d=hist.map(function(v,i){return (i?'L':'M')+x(i+1).toFixed(1)+','+y(v).toFixed(1)}).join(' ');S('path',{d:d,fill:'none',stroke:'#0D9488','stroke-width':2.2},gr)}T(gr,190,166,'عدد السحبات ← '+hist.length,{'font-size':10.5,'text-anchor':'middle',fill:'#475569'})}
 QA(el,'.d').forEach(function(b){b.onclick=function(){if(busy)return;var k=+b.dataset.n;if(k>=100){var last;for(var i=0;i<k;i++)last=one();show(last);stats();return}busy=true;var j=0;loop(el,function(t){if(this_t&&t-this_t<(k==1?0:160))return true;this_t=t;show(one());stats();j++;if(j>=k){busy=false;this_t=0;return false}});var this_t=0}});
 Q(el,'.rs').onclick=function(){n=0;hit=0;hist=[];busy=false;drawBox();stats()};
 QA(el,'.md').forEach(function(b){b.onclick=function(){md=+b.dataset.m;QA(el,'.md').forEach(function(x){x.classList.toggle('on',x===b)});n=0;hit=0;hist=[];drawBox();stats()}});drawBox();stats()}));

/* ===== 2-1: الملاحظة والتفسير ===== */
add('2-1',sim('محاكاة تفاعلية: ارصد بنفسك… ثم افصل الملاحظة عن التفسير',
'<p>شغّل الرصد: كوبان فيهما ثلج (الكوب الأول بجانب نافذة الفصل)، وكأس ماء يُسخَّن وفيه مقياس حرارة. الزمن في المحاكاة مُسرَّع (ثانية لكل دقيقة).</p><svg class="sc" viewBox="0 0 360 210"></svg><div class="simctl"><button class="btn go">▶ ابدأ الرصد</button><button class="btn ghost rs">من جديد</button></div>'+
'<div class="simstats"><div class="card"><small>الزمن</small><div class="big tm">0 د</div></div><div class="card"><small>مقياس الحرارة</small><div class="big tp"><bdi dir="ltr">25 °C</bdi></div></div></div><div class="note sfb"></div><h4 class="simh">صنّف عبارات دفتر الرصد</h4><div class="stm"></div>',
function(el){var t=0,run=false,svg=Q(el,'.sc');
 var ST=[['ارتفعت درجة حرارة الماء في الكأس إلى 50 درجة مئوية.',0,'قراءة رقمية لأداة قياس (الترمومتر) يتفق عليها الجميع.'],['ذاب الثلج في الكوب الأول قبل الثاني.',0,'رصد حسي مباشر لتتابع الحدث الزمني دون ذكر أسباب.'],['ذاب الثلج أسرع لأن الكوب كان قرب نافذة الفصل.',1,'افترض السبب (النافذة)، والملاحظة الأصلية وراءها: «الكوب الأول ذاب في 3 دقائق والكوب الثاني في 5 دقائق».'],['الكوب الأول ذاب في 3 دقائق والكوب الثاني في 5 دقائق.',0,'قياس زمني يتفق عليه أي شخصين يقفان في الموقف نفسه.']];
 function draw(){svg.innerHTML='';S('rect',{x:250,y:14,width:96,height:70,rx:6,fill:'#BAE6FD',stroke:'#0369A1','stroke-width':3},svg);S('line',{x1:298,y1:14,x2:298,y2:84,stroke:'#0369A1','stroke-width':3},svg);S('circle',{cx:330,cy:30,r:10,fill:'#FDE047'},svg);T(svg,298,100,'نافذة الفصل',{'font-size':10.5,'text-anchor':'middle',fill:'#0369A1'});S('rect',{x:10,y:186,width:340,height:8,fill:'#A16207',rx:3},svg);
  [[290,3,'الكوب الأول'],[190,5,'الكوب الثاني']].forEach(function(c){var x=c[0],m=Math.min(1,t/c[1]);S('path',{d:'M'+(x-30)+',110 L'+(x+30)+',110 L'+(x+24)+',186 L'+(x-24)+',186 Z',fill:'#E0F2FE',stroke:'#64748B','stroke-width':2},svg);var wl=176-m*22;S('path',{d:'M'+(x-27)+','+wl+' L'+(x+27)+','+wl+' L'+(x+24)+',186 L'+(x-24)+',186 Z',fill:'#7DD3FC',opacity:.8},svg);
   for(var i=0;i<3;i++){var s=16*(1-m);if(s>.5)S('rect',{x:x-24+i*17+(16-s)/2,y:wl-s+4+(i%2)*3,width:s,height:s,rx:3,fill:'#F0F9FF',stroke:'#38BDF8'},svg)}T(svg,x,206,c[2]+(m>=1?' ✔ '+c[1]+' د':''),{'font-size':11,'text-anchor':'middle','font-weight':700,fill:m>=1?'#166534':'#334155'})});
  var temp=Math.min(50,25+t*5);S('path',{d:'M50,120 L110,120 L106,186 L54,186 Z',fill:'#FEE2E2',stroke:'#64748B','stroke-width':2},svg);S('rect',{x:56,y:140,width:48,height:44,fill:'#FCA5A5',opacity:.6},svg);S('rect',{x:76,y:60,width:8,height:110,rx:4,fill:'#fff',stroke:'#475569'},svg);S('circle',{cx:80,cy:172,r:8,fill:'#DC2626'},svg);var hh=(temp-20)/40*100;S('rect',{x:78,y:166-hh,width:4,height:hh,fill:'#DC2626'},svg);T(svg,80,52,U(Math.round(temp)+' °C'),{'font-size':12,'text-anchor':'middle','font-weight':800,fill:'#B91C1C'});T(svg,80,206,'الكأس',{'font-size':11,'text-anchor':'middle',fill:'#334155'});
  Q(el,'.tm').textContent=fmt(Math.min(t,5),1)+' د';Q(el,'.tp').textContent=U(Math.round(temp)+' °C')}
 Q(el,'.go').onclick=function(){if(run)return;run=true;t=0;var t0=null;loop(el,function(ts){if(t0===null)t0=ts;t=Math.min(5.2,(ts-t0)/1000);draw();if(t>=5.2){run=false;fb(el,'ok','انتهى الرصد. ما رأته عيناك: الكوب الأول ذاب في 3 دقائق والكوب الثاني في 5 دقائق، والترمومتر قرأ '+B('50 °C')+'. أما «السبب» فلم تره بعد؛ فهو تفسير يحتاج إلى اختبار.');return false}})};
 Q(el,'.rs').onclick=function(){if(run)return;t=0;draw();fb(el,'','العمل العلمي يبدأ عندما نملك الدقة لنقول: «أنا أرصد هذا المظهر (ملاحظة)، لكني لا أجزم بالسبب حتى أختبره (تفسير)».')};
 var box=Q(el,'.stm');box.innerHTML=ST.map(function(s,i){return '<div class="card simq"><div>'+E(s[0])+'</div><div class="simctl"><button class="btn ghost" data-i="'+i+'" data-a="0">ملاحظة</button><button class="btn ghost" data-i="'+i+'" data-a="1">تفسير</button></div><div class="qf"></div></div>'}).join('');
 QA(box,'[data-a]').forEach(function(b){b.onclick=function(){var s=ST[+b.dataset.i],ok=+b.dataset.a==s[1],f=b.parentNode.nextSibling;f.className='qf note '+(ok?'ok':'warn');f.textContent=(ok?'✔ صحيح — ':'✖ راجع: هذه '+(s[1]?'تفسير':'ملاحظة')+' — ')+s[2]}});
 draw();Q(el,'.rs').onclick()}));

/* ===== 2-3: الاختبار العادل (استزراع العرفج) ===== */
add('2-3',sim('محاكاة تفاعلية: حوضا العرفج — هل المقارنة عادلة؟',
'<p>المجموعة التجريبية: 10 أحواض لشتلات العرفج تُسقى بماء مضاف إليه المغذي العضوي بتركيز 5 مل/لتر. المجموعة الضابطة: 10 أحواض تُسقى بماء نقي فقط. اضبط ظروف المجموعة الضابطة ثم شغّل التجربة.</p>'+
'<div class="simctl simtg"><label class="chip"><input type="checkbox" class="c" data-k="0" checked> التربة مطابقة</label><label class="chip"><input type="checkbox" class="c" data-k="1" checked> كمية الماء مطابقة</label><label class="chip"><input type="checkbox" class="c" data-k="2" checked> موضع الإضاءة مطابق</label><label class="chip"><input type="checkbox" class="c" data-k="3" checked> عمر الشتلات مطابق</label></div>'+
'<svg class="sc" viewBox="0 0 360 250"></svg><div class="simctl"><button class="btn go">▶ شغّل التجربة (أسبوعان)</button><button class="btn ghost rs">من جديد</button></div><div class="note sfb"></div><p class="simsrc">نمو توضيحي: الكتاب لا يذكر أرقام نمو؛ أطوال الشتلات هنا للتوضيح فقط، والمهم هو منطق المقارنة.</p>',
function(el){var g=0,busy=false,svg=Q(el,'.sc');var J=[0,0,0,0,0,0,0,0,0,0].map(function(){return .85+Math.random()*.3}),J2=J.map(function(){return .85+Math.random()*.3});
 function cond(){return QA(el,'.c').map(function(c){return c.checked})}
 function draw(){svg.innerHTML='';var c=cond();var rows=[{y:105,n:'المجموعة التجريبية (ماء + مغذي)',f:1.0,soil:'#78350F',j:J},{y:225,n:'المجموعة الضابطة (ماء نقي)',f:.8,soil:'#78350F',j:J2}];
  if(!c[0])rows[1].soil='#E7C98B';var light=c[2];if(!light)S('rect',{x:0,y:130,width:360,height:110,fill:'#1E293B',opacity:.12},svg);S('circle',{cx:20,cy:20,r:12,fill:'#FDE047'},svg);
  rows.forEach(function(r,ri){T(svg,350,r.y-88,r.n,{'font-size':11.5,'text-anchor':'end','font-weight':800,fill:ri?'#475569':'#0F766E'});
   for(var i=0;i<10;i++){var x=330-i*33;var mult=r.f;if(ri){if(!c[0])mult*=.55;if(!c[1])mult*=.75;if(!c[2])mult*=.7;if(!c[3])mult*=1.35}var h=(ri==1&&!c[3]?14:8)+g*62*mult*r.j[i];
    S('rect',{x:x-12,y:r.y-14,width:24,height:16,rx:3,fill:'#C2410C'},svg);S('rect',{x:x-11,y:r.y-16,width:22,height:4,fill:r.soil},svg);S('line',{x1:x,y1:r.y-16,x2:x,y2:r.y-16-h,stroke:'#15803D','stroke-width':2.4},svg);
    for(var k=1;k<=Math.floor(h/10);k++){var yy=r.y-16-k*10;S('ellipse',{cx:x+(k%2?5:-5),cy:yy,rx:5,ry:2.4,fill:'#22C55E',transform:'rotate('+(k%2?-25:25)+' '+(x+(k%2?5:-5))+' '+yy+')'},svg)}}
   });}
 function verdict(){var c=cond(),bad=['نوع التربة','كمية الماء','موضع الإضاءة','عمر الشتلات'].filter(function(_,i){return !c[i]});
  if(bad.length)fb(el,'warn','⚠️ اختبار غير عادل: تغيّر مع المغذي '+bad.join('، ')+'. إذا اختلف النمو فلن يستطيع أي باحث الجزم بالسبب: هل هو المغذي المبتكر؟ أم '+bad.join('؟ أم ')+'؟ البحث العلمي يرفض هذا الخلط.');
  else fb(el,'ok','✔ اختبار عادل: غُيّر متغير مستقل واحد فقط عمدًا (المغذي)، وثُبّتت سائر العوامل تثبيتًا تامًا، فيُنسب أي فرق في النتيجة (المتغير التابع) إلى المغذي وحده. الحد الأدنى المنهجي: ثلاث محاولات متماثلة على الأقل وحساب المتوسط الحسابي.')}
 QA(el,'.c').forEach(function(c){c.onchange=function(){if(busy){c.checked=!c.checked;return}g=0;draw();fb(el,'','ظروف المجموعة الضابطة تغيّرت — شغّل التجربة.')}});
 Q(el,'.go').onclick=function(){if(busy)return;busy=true;tween(el,2200,function(k){g=ease(k);draw()},function(){busy=false;verdict()})};
 Q(el,'.rs').onclick=function(){if(busy)return;g=0;QA(el,'.c').forEach(function(c){c.checked=true});draw();fb(el,'','هل يصح أن يزرع الفريق البذور المعالجة بالمغذي في تربة طميية رطبة ومحمية، ويزرع البذور غير المعالجة في تربة رملية مكشوفة؟ جرّب.')};
 Q(el,'.rs').onclick()}));

/* ===== 3-3: تخطيط القص التوفيري (Nesting) ===== */
add('3-3',sim('محاكاة تفاعلية: خطّط القص التوفيري على لوح 400 × 300 ملم',
'<p>نشاط الكتاب: «لديك لوح من الخشب المضغوط أبعاده (400 ملم × 300 ملم)، ومطلوب منك استخراج 4 قطع مربعة (100 ملم × 100 ملم) وقاعدتين مستطيلتين (200 ملم × 100 ملم)». اسحب القطع إلى اللوح، واضغط القطعة مرتين (أو زر التدوير) لتدويرها.</p>'+
'<svg class="nb" viewBox="-10 -10 440 470" style="touch-action:none"></svg><div class="simctl"><button class="btn ghost ro" disabled>⟳ تدوير القطعة المختارة</button><button class="btn ghost p0">مثال: ترتيب متباعد</button><button class="btn ghost p1">مثال: ترتيب متراص</button><button class="btn ghost rs">إعادة</button></div>'+
'<div class="simstats"><div class="card"><small>القطع على اللوح</small><div class="big pc"></div></div><div class="card"><small>أكبر جزء متصل متبقٍّ (قابل لإعادة الاستخدام)</small><div class="big lr"></div></div><div class="card"><small>الهدر (بقايا صغيرة متفرقة)</small><div class="big ws"></div></div></div><div class="note sfb"></div>',
function(el){var svg=Q(el,'.nb'),P=[],selI=-1,drag=null;
 function reset(){P=[];for(var i=0;i<4;i++)P.push({w:100,h:100,x:i*105,y:320});P.push({w:200,h:100,x:0,y:430-100+0});P.push({w:200,h:100,x:210,y:330});P[4].y=330;P[4].x=0;P[5].x=210;P[0].y=P[1].y=P[2].y=P[3].y=330;
  P=[{w:100,h:100,x:0,y:330},{w:100,h:100,x:105,y:330},{w:100,h:100,x:210,y:330},{w:100,h:100,x:315,y:330},{w:200,h:100,x:0,y:340},{w:200,h:100,x:205,y:340}];
  P[4].y=P[5].y=340;P[0].y=P[1].y=P[2].y=P[3].y=330;tray();selI=-1}
 function tray(){var x=0,y=320;P.forEach(function(p){if(onB(p))return;if(x+p.w>420){x=0;y+=p.h+5}p.x=x;p.y=y;x+=p.w+5})}
 function onB(p){return p.x>=0&&p.y>=0&&p.x+p.w<=400&&p.y+p.h<=300}
 function ov(a,b){return a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h}
 function bad(i){var p=P[i];if(!onB(p))return false;return P.some(function(q,j){return j!=i&&onB(q)&&ov(p,q)})}
 function stats(){var on=P.filter(onB),g=[];for(var r=0;r<30;r++){g.push([]);for(var c=0;c<40;c++)g[r].push(0)}on.forEach(function(p){for(var r=p.y/10;r<(p.y+p.h)/10;r++)for(var c=p.x/10;c<(p.x+p.w)/10;c++)if(g[r]&&g[r][c]!=null)g[r][c]=1});
  var hgt=new Array(40).fill(0),best=0;for(var r2=0;r2<30;r2++){for(var c2=0;c2<40;c2++)hgt[c2]=g[r2][c2]?0:hgt[c2]+1;for(var a=0;a<40;a++){var mn=1e9;for(var b=a;b<40;b++){mn=Math.min(mn,hgt[b]);if(!mn)break;best=Math.max(best,mn*(b-a+1))}}}
  var used=on.reduce(function(s,p){return s+p.w*p.h},0)/100,free=1200-used;var lr=best/1200*100,ws=(free-best)/1200*100;Q(el,'.pc').textContent=on.length+' / 6';Q(el,'.lr').textContent=fmt(lr,1)+'٪';Q(el,'.ws').textContent=fmt(ws,1)+'٪';
  var anyBad=P.some(function(_,i){return bad(i)});if(anyBad)fb(el,'warn','⚠️ قطعتان متداخلتان: لا يمكن قصهما من الموضع نفسه. حرّك إحداهما.');else if(on.length<6)fb(el,'','ضع القطع الست على اللوح. التخطيط الذكي قبل القص (Nesting): رتّب القطع هندسيًا على اللوح الخام متقاربة مثل قطع الأحجية.');else fb(el,ws<1?'ok':'warn',(ws<1?'✔ ترتيب متراص: ':'⚠️ ترتيب متباعد: ')+'المستخدم '+fmt(used/12,1)+'٪ من اللوح، وأكبر جزء متصل متبقٍّ '+fmt(lr,1)+'٪ '+(ws<1?'يمكن استخدامه لاحقًا (إعادة التدوير والتوظيف Upcycling)، فيقل الهدر والكلفة وتتعزز الاستدامة.':'، والباقي ('+fmt(ws,1)+'٪) بقايا صغيرة متفرقة يصعب الاستفادة منها. أعد الترتيب لتقليل الهدر.'))}
 function draw(){svg.innerHTML='';S('rect',{x:0,y:0,width:400,height:300,fill:'#FDE68A',stroke:'#92400E','stroke-width':3},svg);for(var x=50;x<400;x+=50)S('line',{x1:x,y1:0,x2:x,y2:300,stroke:'#D97706','stroke-width':.5,opacity:.5},svg);for(var y=50;y<300;y+=50)S('line',{x1:0,y1:y,x2:400,y2:y,stroke:'#D97706','stroke-width':.5,opacity:.5},svg);
  T(svg,200,-1,'اللوح الخام 400 × 300 ملم',{'font-size':13,'text-anchor':'middle','font-weight':800,fill:'#92400E',dy:'-1'});T(svg,210,316,'منطقة القطع (اسحب منها إلى اللوح)',{'font-size':12,'text-anchor':'middle',fill:'#64748B'});
  P.forEach(function(p,i){var g=S('g',{'data-i':i,style:'cursor:grab'},svg);S('rect',{x:p.x+1,y:p.y+1,width:p.w-2,height:p.h-2,rx:4,fill:bad(i)?'#EF4444':(p.w*p.h>10000?'#4F46E5':'#0D9488'),opacity:.9,stroke:i==selI?'#0B1F4D':'#fff','stroke-width':i==selI?4:2},g);T(g,p.x+p.w/2,p.y+p.h/2+5,p.w+'×'+p.h,{'font-size':14,'text-anchor':'middle',fill:'#fff','font-weight':800,'pointer-events':'none'})});
  Q(el,'.ro').disabled=selI<0;stats()}
 function pt(e){var m=svg.getScreenCTM().inverse(),p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(m)}
 svg.addEventListener('pointerdown',function(e){var g=e.target.closest('[data-i]');if(!g)return;var i=+g.dataset.i,q=pt(e);selI=i;drag={i:i,dx:q.x-P[i].x,dy:q.y-P[i].y,id:e.pointerId};try{svg.setPointerCapture(e.pointerId)}catch(_){}draw();e.preventDefault()});
 svg.addEventListener('pointermove',function(e){if(!drag||drag.id!==e.pointerId)return;var q=pt(e),p=P[drag.i];p.x=Math.round((q.x-drag.dx)/10)*10;p.y=Math.round((q.y-drag.dy)/10)*10;p.x=Math.max(-10,Math.min(430-p.w,p.x));p.y=Math.max(-10,Math.min(460-p.h,p.y));draw()});
 svg.addEventListener('pointerup',function(){drag=null});svg.addEventListener('pointercancel',function(){drag=null});
 function rotS(){if(selI<0)return;var p=P[selI],w=p.w;p.w=p.h;p.h=w;draw()}
 svg.addEventListener('dblclick',rotS);Q(el,'.ro').onclick=rotS;
 Q(el,'.p0').onclick=function(){reset();var L=[[10,10],[150,10],[290,10],[10,160],[130,170],[250,160]];P.forEach(function(p,i){p.x=L[i][0];p.y=L[i][1]});P[5].w=100;P[5].h=200;P[5].x=290;P[5].y=100;P[4].x=60;P[4].y=170;P[3].x=170;P[3].y=150;draw()};
 Q(el,'.p1').onclick=function(){reset();var L=[[0,100],[100,100],[200,100],[300,100],[0,0],[200,0]];P.forEach(function(p,i){p.x=L[i][0];p.y=L[i][1]});draw()};
 Q(el,'.rs').onclick=function(){reset();draw()};reset();draw()}));

/* ===== 4-1: الروبوت الحرفي في الممر ===== */
add('4-1',sim('محاكاة تفاعلية: الروبوت في الممر ينفّذ ما يُكتب لا ما يُقصد',
'<svg class="sc" viewBox="0 0 360 230"></svg><div class="simctl"><button class="btn ghost vg">«تقدّم قليلًا في الممر»</button><button class="btn pr">«تحرّك إلى الأمام مسافة 3 خطوات مستقيمة (بمعدل 1.5 متر)»</button></div>'+
'<div class="simctl"><label class="simlbl">اكتب تعليمتك: تحرّك إلى الأمام <select class="ns"><option>1</option><option>2</option><option selected>3</option><option>4</option><option>5</option><option>6</option><option>7</option></select> خطوات</label><button class="btn ghost my">نفّذ تعليمتي</button><button class="btn ghost rs">إعادة</button></div><div class="note sfb"></div>',
function(el){var pos=0,q=0,busy=false,svg=Q(el,'.sc'),GOAL=3,LEN=6;
 function P(s){var k=s/LEN;var y=210-k*150,half=150-k*95;return {x:180,y:y,s:1-k*.55,half:half}}
 function draw(){svg.innerHTML='';var a=P(0),b=P(LEN);S('path',{d:'M'+(180-a.half)+','+a.y+' L'+(180+a.half)+','+a.y+' L'+(180+b.half)+','+b.y+' L'+(180-b.half)+','+b.y+' Z',fill:'#E2E8F0'},svg);S('rect',{x:180-b.half,y:b.y-60,width:b.half*2,height:60,fill:'#94A3B8'},svg);T(svg,180,b.y-28,'جدار',{'font-size':12,'text-anchor':'middle',fill:'#fff','font-weight':700});
  S('path',{d:'M0,0 L'+(180-a.half)+','+a.y+' L'+(180-b.half)+','+b.y+' L'+(180-b.half)+','+(b.y-60)+' L0,0Z',fill:'#CBD5E1'},svg);S('path',{d:'M360,0 L'+(180+a.half)+','+a.y+' L'+(180+b.half)+','+b.y+' L'+(180+b.half)+','+(b.y-60)+' L360,0Z',fill:'#CBD5E1'},svg);
  for(var i=1;i<LEN;i++){var p=P(i);S('line',{x1:180-p.half,y1:p.y,x2:180+p.half,y2:p.y,stroke:'#94A3B8','stroke-dasharray':'4 4'},svg);T(svg,180+p.half-6,p.y-4,'خطوة '+i,{'font-size':9.5,'text-anchor':'end',fill:'#64748B'})}
  var g=P(GOAL);S('rect',{x:180-22*g.s,y:g.y-30*g.s,width:44*g.s,height:30*g.s,fill:'#D97706',rx:3},svg);T(svg,180,g.y-34*g.s,'🎯 الهدف',{'font-size':11,'text-anchor':'middle','font-weight':700,fill:'#92400E'});
  var r=P(pos),s=r.s*1.1,rx=180,ry=r.y-6;var gr=S('g',{transform:'translate('+rx+','+ry+') scale('+s+')'},svg);S('rect',{x:-18,y:-46,width:36,height:34,rx:8,fill:'#0891B2'},gr);S('rect',{x:-12,y:-40,width:24,height:14,rx:4,fill:'#E0F2FE'},gr);S('circle',{cx:-5,cy:-33,r:2.5,fill:'#0B1F4D'},gr);S('circle',{cx:5,cy:-33,r:2.5,fill:'#0B1F4D'},gr);S('line',{x1:0,y1:-46,x2:0,y2:-54,stroke:'#0B1F4D','stroke-width':2},gr);S('circle',{cx:0,cy:-56,r:3,fill:'#F43F5E'},gr);S('rect',{x:-14,y:-12,width:28,height:10,rx:3,fill:'#164E63'},gr);
  if(q>0){var qq=S('g',{opacity:Math.min(1,q)},gr);S('circle',{cx:26,cy:-62,r:13,fill:'#fff',stroke:'#DC2626','stroke-width':2},qq);T(qq,26,-56,'؟',{'font-size':18,'text-anchor':'middle','font-weight':800,fill:'#DC2626'})}}
 function go(n,done){busy=true;var st=0;function step(){if(st>=n||pos>=LEN-.01){busy=false;done();return}var p0=pos;tween(el,450,function(k){pos=p0+ease(k);draw()},function(){st++;fb(el,'','الخطوة '+st+' من '+n+'…');step()})}step()}
 Q(el,'.vg').onclick=function(){if(busy)return;pos=0;busy=true;tween(el,1400,function(k){q=Math.sin(k*Math.PI*3)*.5+.5;draw()},function(){q=1;busy=false;draw();fb(el,'warn','✖ توقّف الروبوت: «قليلًا» مقدار غير محدد، والاتجاه مبهم. الآلة لا تملك وعيًا ضمنيًا، ولا تفهم النوايا، بل تطبق ما كُتب لها حرفيًا بحذافيره!')})};
 function exec(n){if(busy)return;pos=0;q=0;draw();go(n,function(){if(n>=LEN&&pos>=LEN-.01)fb(el,'warn','✖ اصطدم الروبوت بالجدار: نفّذ '+n+' خطوات حرفيًا. التعليمة دقيقة لكنها لا توصل إلى الهدف — راجع المقدار.');else if(n==GOAL)fb(el,'ok','✔ وصل الروبوت إلى الهدف: تعليمة دقيقة بمقدار واتجاه محددين، يطبقها أي منفذ بشري أو برمجي ويصل إلى النتيجة ذاتها.');else fb(el,'warn','الروبوت نفّذ '+n+' خطوات حرفيًا و'+(n<GOAL?'توقف قبل الهدف':'تجاوز الهدف')+'. الآلة تنفذ ما يُكتب لا ما يُقصد.')})}
 Q(el,'.pr').onclick=function(){exec(3)};Q(el,'.my').onclick=function(){exec(+Q(el,'.ns').value)};
 Q(el,'.rs').onclick=function(){if(busy)return;pos=0;q=0;draw();fb(el,'','حين توجّه الأمر لذراع روبوتية أو نظام برمجي، فالآلة تطبق ما كُتب لها حرفيًا. جرّب التعليمة الغامضة ثم الدقيقة.')};Q(el,'.rs').onclick()}));
})();
