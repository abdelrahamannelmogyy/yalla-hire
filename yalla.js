/* Yalla Hire: a real sheet of paper, folded crease by crease in WebGL.
   Scroll moves the letter through its day. Only a press on Send makes it fly. */
(function(){
"use strict";
var ar=document.documentElement.lang==="ar", side=ar?-1:1, calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
var $=function(q){return document.querySelector(q)}, $$=function(q){return [].slice.call(document.querySelectorAll(q))};
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))}, mix=function(a,b,t){return a+(b-a)*t}, ease=function(t){t=clamp(t,0,1);return t*t*(3-2*t)}, seg=function(v,a,b){return ease((v-a)/(b-a))};

/* ---------- departures board */
var LAND=ar?["إيطاليا","الإمارات","أمريكا","قطر","السعودية","ألمانيا","الكويت","اليونان"]:["Italy","UAE","USA","Qatar","Saudi Arabia","Germany","Kuwait","Greece"], day=0, rows=$$(".fr:not(.fh)");
function flip(el,txt,wait){ if(calm){el.textContent=txt;return}
  setTimeout(function(){el.classList.remove("flip");void el.offsetWidth;el.classList.add("flip");setTimeout(function(){el.textContent=txt},205)},wait)}
$("#nextday").onclick=function(){day++;rows.forEach(function(r,k){var f=r.querySelectorAll(".flap");flip(f[0],LAND[(day+k)%8],k*90);flip(f[1],LAND[(day+k+1)%8],k*90+45)})};

/* ---------- postcards */
var strip=$(".strip");
function turn(d){strip.scrollBy({left:d*side*Math.min(600,innerWidth*.8)*(ar?1:1),behavior:calm?"auto":"smooth"})}
$(".next").onclick=function(){turn(1)};$(".prev").onclick=function(){turn(-1)};

/* ---------- what is written on the paper */
var T=ar?{
 list:"قائمة اليوم",sample:"شركات تجريبية",firms:["النور للشحن","مثال للتحليلات","الواحة للتجارة","نموذج للبناء","الميناء للخدمات"],where:["دبي","ميلانو","الدوحة","الرياض","أثينا"],fit:"توافق",
 letter:["الأستاذة سارة،","","رأيت أن شركتكم تدير الشحن","والتخليص الجمركي.","بنيت لوحات Power BI مباشرة","وفّرت نحو 8 ساعات من","التقارير كل أسبوع.","","هل يناسبكم حديث قصير","هذا الأسبوع؟","","عبد الرحمن"],
 inv:"دعوة إلى مقابلة",firm:"النور للشحن، مثال",zone:["القاهرة","دبي"],todo:["اقرأ عن الشركة","مسألتا SQL","مقابلة تجريبية","ثلاثة أسئلة لهم"]}:{
 list:"Today's list",sample:"Sample companies",firms:["Al Noor Freight","Example Analytics","Oasis Trading","Sample Build","Harbour Services"],where:["Dubai","Milan","Doha","Riyadh","Athens"],fit:"fit",
 letter:["Dear Sara,","","I saw that your company runs","freight and customs clearance.","I built live Power BI dashboards","that saved about 8 hours of","reporting every week.","","Could we have a short talk","this week?","","Abdelrahman"],
 inv:"Interview invitation",firm:"Al Noor Freight, sample",zone:["Cairo","Dubai"],todo:["Read about the company","Two SQL problems","A mock interview","Three questions for them"]};
var W=1024,H=1434,FIT=[86,78,74,69,65];
function sheet(){var c=document.createElement("canvas");c.width=W;c.height=H;return c}
var cv=sheet(),g=cv.getContext("2d");
function put(t,x,y,font,col,al){g.font=font;g.fillStyle=col;g.direction=ar?"rtl":"ltr";g.textAlign=al||"start";g.fillText(t,x,y)}
var S0=ar?W-90:90, S1=ar?90:W-90, INK="#0d1b45";
function base(){g.globalAlpha=1;g.fillStyle="#fff";g.fillRect(0,0,W,H)}
function drawList(pick){base();
  put(T.list,S0,170,"96px Rakkas",INK);put(T.sample,S0,240,"700 40px Zain","#4a5a8c");
  for(var i=0;i<5;i++){var y=380+i*200;g.globalAlpha=i?1-.68*pick:1;g.fillStyle=INK;g.fillRect(90,y+70,W-180,4);
    put(T.firms[i],S0,y,"64px Rakkas",INK);put(T.where[i],S0,y+50,"400 40px Zain","#4a5a8c");
    put(String(FIT[i]),S1,y+18,"84px Rakkas","#1747c9","end")}
  g.globalAlpha=1;
  if(pick>0){g.strokeStyle="#d9301f";g.lineWidth=11;g.lineCap="round";g.beginPath();var n=70,m=Math.round(n*1.06*pick);
    for(var k=0;k<=m;k++){var a=-2.2+k/n*6.283,x=W/2+(W/2-40+k*.35)*Math.cos(a),yy=372+(108+k*.22)*Math.sin(a);k?g.lineTo(x,yy):g.moveTo(x,yy)}g.stroke()}}
function drawLetter(p){base();var total=T.letter.length*p,wide=0;
  g.font="700 66px 'Aref Ruqaa'";T.letter.forEach(function(l){wide=Math.max(wide,g.measureText(l).width)});var px_=Math.floor(Math.min(66,66*(W-190)/wide));
  T.letter.forEach(function(l,i){var q=clamp(total-i,0,1);if(!q||!l)return;g.save();g.beginPath();var w=(W-120)*q;g.rect(ar?W-60-w:60,130+i*98,w,130);g.clip();
    put(l,S0,220+i*98,(i===0||i===11?"700 ":"400 ")+px_+"px 'Aref Ruqaa'",i===11?"#1747c9":INK);g.restore()})}
function drawInvite(p){base();put(T.inv,S0,180,"88px Rakkas","#d9301f");put(T.firm,S0,250,"700 44px Zain","#4a5a8c");
  [["14:00",0],["16:00",1]].forEach(function(z){var x=z[1]?W/2+20:90;g.fillStyle=z[1]?"#1747c9":INK;g.fillRect(ar?W-x-W/2+110:x,330,W/2-110,300);
    var cx=(ar?W-x-W/2+110:x)+(W/2-110)/2;put(z[0],cx,490,"120px Rakkas","#fff","center");put(T.zone[z[1]],cx,570,"800 50px Zain","#fff","center")});
  T.todo.forEach(function(t,i){var y=800+i*140,bx=ar?W-90-60:90;g.strokeStyle=INK;g.lineWidth=7;g.strokeRect(bx,y-50,60,60);put(t,ar?W-190:190,y,"700 58px Zain",INK);
    if(p*4>i+.3){g.strokeStyle="#0b6348";g.lineWidth=14;g.lineCap="round";g.beginPath();g.moveTo(bx+8,y-22);g.lineTo(bx+28,y);g.lineTo(bx+72,y-62);g.stroke()}})}

/* ---------- folding. Every crease of a paper dart runs through the nose, so each half sheet is a fan of 8 sectors. */
var L=2.8,R=Math.PI/180,KEEL=7;
var CUT=[0,KEEL,22.5,45-KEEL,45,45+KEEL,67.5,90-KEEL,90];
function hit(a){if(a>=89.99)return[1,L];var t=Math.tan(a*R);return t*L<=1?[t*L,0]:[1,L-1/t]}
var CORNER=Math.atan(1/L)/R, FAN=[];
for(var i=0;i<8;i++){var a0=CUT[i],a1=CUT[i+1],p=[[0,L],hit(a0)];if(a0<CORNER&&a1>CORNER)p.push([1,0]);p.push(hit(a1));
  FAN.push({p:p,corner:a0>=45,outer:a0>=22.5&&a1<=67.5,wing:!(i===0||i===3||i===4||i===7)})}
function hinge(v,deg,phi){var s=Math.sin(deg*R),c=Math.cos(deg*R),along=v[0]*s-v[1]*c,off=v[0]*c+v[1]*s,C=Math.cos(phi),N=Math.sin(phi),o=off*C-v[2]*N,z=off*N+v[2]*C;
  return[along*s+o*c,-along*c+o*s,z]}
function fold(F,out){var f1=177*R*seg(F,0,.36),f2=176*R*seg(F,.3,.66),f3=80*R*seg(F,.62,1),fw=-74*R*seg(F,.68,1);
  FAN.forEach(function(s){if(s.corner&&F>.645)return; /* tucked under the second fold, nobody can see it */
    function go(v){if(s.corner)v=hinge(v,45,f1);if(s.outer)v=hinge(v,22.5,f2);if(s.wing)v=hinge(v,KEEL,fw);return hinge(v,0,f3)}
    var n=go([0,0,1]),q=s.p.map(function(u){return go([u[0],u[1]-L,0])});
    [1,-1].forEach(function(m){for(var k=1;k<q.length-1;k++)[0,k,k+1].forEach(function(j){out.push(m*q[j][0],q[j][1]+L/2,q[j][2],m*n[0],n[1],n[2],.5+m*s.p[j][0]/2,1-s.p[j][1]/L)})})})}

/* ---------- WebGL */
var C=$("#paper"),gl=C.getContext("webgl",{alpha:true,antialias:true,stencil:true,premultipliedAlpha:true});
var prog,loc={},buf,tex,data;
if(gl){
  var sh=function(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
  prog=gl.createProgram();
  gl.attachShader(prog,sh(gl.VERTEX_SHADER,"attribute vec3 p,n;attribute vec2 t;uniform mat3 r;uniform vec3 o;uniform float k,f,asp,flat_;varying vec3 vn,vp;varying vec2 vt;void main(){vec3 w=r*p*k+o;if(flat_>.5){float d=(w.z-(o.z-1.5));w=vec3(w.x+d*.35*"+(ar?"-1.":"1.")+",w.y-d*.5,o.z-1.5);}vn=r*n;vp=w;vt=t;gl_Position=vec4(w.x*f/asp,w.y*f,-w.z*1.069-4.138,-w.z);}"));
  gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,"precision highp float;varying vec3 vn,vp;varying vec2 vt;uniform sampler2D s;uniform vec3 back;uniform float flat_;void main(){if(flat_>.5){gl_FragColor=vec4(.05,.106,.27,1.)*.13;return;}vec3 n=normalize(vn);bool front=dot(n,vp)<0.;vec3 q=front?n:-n;float l=.79+.36*max(0.,dot(q,normalize(vec3("+(ar?".45":"-.45")+",.75,.6))));vec3 c=back;if(front)c=texture2D(s,vt).rgb;else{float e=min(min(vt.x,1.-vt.x)*1.,min(vt.y,1.-vt.y)*1.4);if(e<.045){float b=mod((vt.x+vt.y*1.4)*9.,2.);c=b<.5?vec3(.85,.19,.12):b<1.?vec3(1.):b<1.5?vec3(.09,.28,.79):vec3(1.);}}gl_FragColor=vec4(min(c*l,1.),1.);}"));
  gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))gl=null}
if(gl){gl.useProgram(prog);["r","o","k","f","asp","flat_","back","s"].forEach(function(u){loc[u]=gl.getUniformLocation(prog,u)});
  buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);[["p",3,0],["n",3,12],["t",2,24]].forEach(function(a){var l=gl.getAttribLocation(prog,a[0]);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,a[1],gl.FLOAT,false,32,a[2])});
  tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)}
var shown="";
function paint(key,fn){if(key===shown)return;shown=key;fn();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,cv)}
function rot(x,y,z){var a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y),e=Math.cos(z),f=Math.sin(z);
  /* Rx * Ry * Rz, column major */
  return[c*e,a*f+b*d*e,b*f-a*d*e,-c*f,a*e-b*d*f,b*e+a*d*f,d,-b*c,a*c]}

/* ---------- the day */
var SKY=[[207,229,255],[176,214,255],[150,201,255],[150,201,255],[171,212,255],[255,205,178],[255,184,150]];
var journey=$(".journey"),steps=$$(".step"),top_=$(".top"),sun=$(".sun"),sent=false,fly=0,come=0,last=0,s=0,px=0,py=0,mx=0,my=0;
function read(){var r=journey.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight)*6.35,0,6)}
function setSent(v){sent=v;document.body.classList.toggle("sent",v);$$("#send,.send h2").forEach(function(e){e.textContent=e.getAttribute(v?"data-gone":"data-wait")});kick()}
$("#send").onclick=function(){setSent(!sent)};$$(".sendtoo").forEach(function(b){b.onclick=function(){setSent(true)}});
var LIST={x:-.2,y:.2,z:.05},PLANE={x:-.98,y:.32,z:1.05};

function pose(a,b,t){return{x:mix(a.x,b.x,t),y:mix(a.y,b.y,t)*side,z:mix(a.z,b.z,t)*side}}
function frame(now){
  var dt=clamp((now-last)/1000,0,.05); /* the first frame can be stamped before kick(), never step backwards */
  last=now;
  s=calm?read():mix(s,read(),1-Math.pow(.0006,dt));if(Math.abs(s-read())<.0008)s=read();s=clamp(s,0,6);
  var goFly=sent&&s>3.55?1:0,goCome=sent&&s>4.5&&fly>.6?1:0;
  fly=calm?goFly:clamp(fly+(goFly>fly?dt/1.9:goFly<fly?-dt/.8:0),0,1);
  come=calm?goCome:clamp(come+(goCome>come?dt/1.6:goCome<come?-dt/.7:0),0,1);
  mx=mix(mx,px,.06);my=mix(my,py,.06);
  var n=Math.round(clamp(read(),0,6));steps.forEach(function(e,k){e.classList.toggle("on",k===n)});
  var k=Math.floor(s),c0=SKY[k],c1=SKY[Math.min(6,k+1)];
  $(".stage").style.backgroundColor="rgb("+c0.map(function(v,j){return Math.round(mix(v,c1[j],s-k))}).join()+")";
  var sw=sun.offsetWidth,u=s/6,narrow=innerWidth<=760;
  var sx=(ar?mix(.04,.8,u):mix(.96,.2,u))*innerWidth-sw/2,sy=mix(narrow?.42:.74,narrow?.14:.12,Math.sin(u*Math.PI))*innerHeight-sw/2;
  sun.style.transform="translate("+sx+"px,"+sy+"px)";
  if(gl)draw(now/1000,narrow);
  var vis=journey.getBoundingClientRect().bottom>0;
  if(vis&&!document.hidden&&(!calm||s!==read()))requestAnimationFrame(frame);else running=false}
var running=false;
function kick(){if(!running){running=true;last=performance.now();requestAnimationFrame(frame)}}

function draw(t,narrow){
  var dpr=Math.min(2,devicePixelRatio||1),w=Math.round(C.clientWidth*dpr),h=Math.round(C.clientHeight*dpr);
  if(C.width!==w||C.height!==h){C.width=w;C.height=h}
  gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
  var asp=w/h,idle=calm?0:1,bob=Math.sin(t*1.1)*.05*idle,F,P,back=[.09,.28,.79],reply=come>0&&s>4.4;
  var D=7,vh=D/2,vw=vh*asp;                      /* half view at distance D with f=2 */
  var ox=narrow?0:side*vw*.46,oy=narrow?vh*.42:-.05,size=narrow?Math.min(1.02,vw*.62):Math.min(1.62,vw*.33),oz=-D,spin=0;
  if(reply){F=1-seg(s,5.15,5.8);P=pose(LIST,PLANE,F);back=[.85,.19,.12];
    var q=1-ease(come);ox+=side*q*vw*1.3;oy+=q*q*2.6;oz-=q*9;P.z-=side*q*.9;
    paint("i"+Math.round(seg(s,5.75,6)*8),function(){drawInvite(seg(s,5.75,6))})}
  else{
    F=s<1?1-seg(s,.12,.82):seg(s,3.15,3.85);P=pose(LIST,PLANE,F);
    var turnT=seg(s,2.35,2.75);spin=turnT*Math.PI*2*side;
    if(turnT<.5){var pk=Math.round(seg(s,1.45,2)*24)/24;paint("l"+pk,function(){drawList(pk)})}
    else{var wr=Math.round(clamp((s-2.62)/.5,0,1)*60)/60;paint("w"+wr,function(){drawLetter(wr)})}
    if(fly>0){var e=fly*fly*(1.6-.6*fly),dip=Math.sin(Math.min(1,fly*3.2)*Math.PI)*.16;ox-=side*(e*vw*1.2-dip*1.2);oy+=e*vh*1.25-dip;oz-=e*13;P.z+=side*dip*.5;P.y+=side*Math.sin(fly*Math.PI)*.5}}
  if(fly>=1&&!reply)return;
  if(!narrow){ox-=side*F*vw*.05;size*=mix(1,.9,F)}
  var far=F>.5?1:.6;
  var M=rot(P.x+my*.1*far+bob*.5,P.y+mx*.18*far+spin+Math.sin(t*.7)*.04*idle,P.z);
  data=[];fold(F,data);var arr=new Float32Array(data),cnt=data.length/8;
  gl.bufferData(gl.ARRAY_BUFFER,arr,gl.DYNAMIC_DRAW);
  gl.uniformMatrix3fv(loc.r,false,M);gl.uniform3f(loc.o,ox,oy+bob,oz);gl.uniform1f(loc.k,size*mix(1,narrow?1.15:1.02,F));gl.uniform1f(loc.f,2);gl.uniform1f(loc.asp,asp);gl.uniform3fv(loc.back,back);
  gl.uniform1f(loc.flat_,1);gl.disable(gl.DEPTH_TEST);gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);gl.drawArrays(gl.TRIANGLES,0,cnt);
  gl.disable(gl.STENCIL_TEST);gl.enable(gl.DEPTH_TEST);gl.uniform1f(loc.flat_,0);gl.drawArrays(gl.TRIANGLES,0,cnt)}

addEventListener("scroll",function(){top_.classList.toggle("solid",journey.getBoundingClientRect().bottom<70);kick()},{passive:true});
addEventListener("resize",kick);document.addEventListener("visibilitychange",kick);
if(matchMedia("(hover:hover)").matches)addEventListener("pointermove",function(e){px=e.clientX/innerWidth*2-1;py=e.clientY/innerHeight*2-1},{passive:true});
var fonts=document.fonts?Promise.all(["96px Rakkas","400 66px 'Aref Ruqaa'","700 66px 'Aref Ruqaa'","400 40px Zain","700 40px Zain","800 40px Zain"].map(function(f){return document.fonts.load(f,ar?"أب":"Ab")})).catch(function(){}):Promise.resolve();
fonts.then(function(){shown="";kick()});kick();
})();
