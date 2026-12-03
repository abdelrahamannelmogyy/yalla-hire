/* Yalla Hire live demo: an animated guided tour. It moves through the app by itself, puts a spotlight on one feature at a
   time with a short caption, and can be paused, stepped back and forward, or left to explore alone. Sample data only. */
(function(){
  var REDUCED=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches, STEP_MS=7000;
  var css=`
  .yt-dim{position:fixed;inset:0;z-index:9998;pointer-events:none}
  .yt-spot{position:fixed;z-index:9999;border-radius:16px;box-shadow:0 0 0 9999px rgba(4,9,14,.72),0 0 0 3px #e2ac4a,0 0 28px 6px rgba(226,172,74,.45);pointer-events:none;
    transition:top .55s cubic-bezier(.22,1,.36,1),left .55s cubic-bezier(.22,1,.36,1),width .55s cubic-bezier(.22,1,.36,1),height .55s cubic-bezier(.22,1,.36,1),opacity .3s}
  .yt-card{position:fixed;z-index:10000;width:min(380px,calc(100vw - 32px));background:#111a24;color:#e8eef5;border:1px solid #2a3d52;border-radius:16px;padding:16px 18px 14px;
    box-shadow:0 20px 50px rgba(0,0,0,.5);font:15px/1.55 Inter,system-ui,sans-serif;transition:top .55s cubic-bezier(.22,1,.36,1),left .55s cubic-bezier(.22,1,.36,1),opacity .35s,transform .35s}
  .yt-card.in{animation:ytin .45s cubic-bezier(.22,1,.36,1)}@keyframes ytin{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:none}}
  .yt-k{font:700 11.5px/1 "Plex",ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:#2fbf78}
  .yt-card h3{margin:6px 0 6px;font:700 19px/1.25 Inter,system-ui,sans-serif;color:#fff}.yt-card p{margin:0;color:#c3cfdc}
  .yt-bar{height:4px;border-radius:4px;background:#22344a;margin:12px 0 10px;overflow:hidden}.yt-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#2fbf78,#e2ac4a)}
  .yt-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.yt-row .sp{flex:1}
  .yt-b{border:1px solid #2a3d52;background:#152130;color:#e8eef5;border-radius:10px;padding:7px 12px;font:600 13.5px Inter,system-ui,sans-serif;cursor:pointer}
  .yt-b.p{background:#2fbf78;border-color:#2fbf78;color:#06170f}.yt-b:focus-visible{outline:2px solid #e2ac4a;outline-offset:2px}
  .yt-n{font:600 12.5px Inter,system-ui,sans-serif;color:#94a6ba}
  .yt-center{left:50%!important;top:50%!important;transform:translate(-50%,-50%)}
  .yt-card{max-height:calc(100vh - 32px);overflow:auto}
  @media (max-width:640px){.yt-card{left:12px!important;right:12px;width:auto;top:auto!important;bottom:calc(72px + env(safe-area-inset-bottom,0px))!important;max-height:46vh;transform:none!important}.yt-card h3{font-size:17px}}
  `;
  var S=[
    {page:"home",sel:"#dayPlan",k:"Start of the day",t:"Your plan for today",x:"Open the app and it tells you what to do first: answer replies, send follow-ups, approve messages, then contact the best new companies."},
    {page:"home",sel:"#day4",k:"Daily routine",t:"Four batches, four regions",x:"WhatsApp, emails, vacancies and recruiters every day, each in its own country. Tomorrow every batch moves to the next region, so no market is forgotten."},
    {page:"overview",sel:".ovgrid",k:"Calm",t:"The big picture in one screen",x:"Where you stand, what is moving and what needs you. Details open only when you ask, and a check makes sure nothing is forgotten."},
    {page:"find",tab:"today",sel:"#tList .titem, #tList > *",k:"Matches",t:"Matches that are honest about the gaps",x:"Every new job or company shows a fit score with its reasons and what is missing, how to reach them, and visa notes for Europe."},
    {page:"find",tab:"claude",sel:"#dNeed",k:"Search",t:"Tell the search what you need",x:"WhatsApp numbers, emails, careers pages or recruiters, as a preference or a must have. A number counts as WhatsApp only with proof on the company's own page."},
    {page:"list",sel:"#oFilters",k:"Your list",t:"Every company, filtered in a click",x:"Stage, how to reach them, agencies, region, what you already sent. Each choice shows its count."},
    {run:function(){openCompany("r6");setTimeout(function(){try{var l=document.querySelector("#msLang");if(l)l.value="en";var t=document.querySelector("#msTpl");if(t)t.value="sp_believe";document.querySelector("#msGen").click()}catch(e){}},1100)},sel:"#msBody",wait:1900,k:"Writing",t:"One personal message per company",x:"Message Studio writes from the company's facts and your true profile, to a named person when there is one. Here: a message to Sara, HR Manager at a freight company."},
    {sel:"#msChk",k:"Quality",t:"Checked before it leaves",x:"A 5-point quality score and honesty checks. Here: written to Sara by name, specific to her company, one real result, one clear ask. Strong, 5 of 5.",wait:400},
    {page:"review",sel:"#gBody table, #gBody .ccard",k:"Review",t:"Read, approve, then you send",x:"Every written message waits in one table. Read it in English or Arabic, fix it, approve it. Nothing goes out until you press Send."},
    {page:"replies",sel:"#rfSect",k:"Replies",t:"Replies sorted, follow-ups on time",x:"Answers are sorted for you, and the follow-up comes up on the right day, because most replies arrive after the second message."},
    {run:function(){IVS.open="";IVS.edit=null;go("interviews")},sel:".ivcard",k:"Interviews",t:"A room for every interview",x:"Each invitation becomes a room with everything you need for it.",then:function(){var c=document.querySelector(".ivcard");if(c)c.click()}},
    {sel:".ivhead",k:"Interview room",t:"Their time, your time, a countdown",x:"The time in Cairo and in their zone, the format and the contact, then a prep plan for today, the day before, the day itself and after.",wait:1200},
    {page:"practice",sel:".prwork",k:"Practice",t:"Coding practice that teaches",x:"SQL and Python problems like a live assessment, with the tables shown, a short lesson, hints, and plain explanations when an answer is wrong."},
    {run:function(){PRS.tab="mock";go("practice")},sel:"#mockBox",k:"Mock interview",t:"An interviewer who coaches you",x:"Claude asks one question at a time, then shows what was good, what to improve, and a better answer in your own voice, using only your true facts.",wait:1200},
    {page:"reports",sel:"#repOut",k:"Results",t:"See what works",x:"Your funnel from found to offer, your daily goal and streak, and which regions and messages get replies."},
    {page:"setup",tab:"phone",sel:"#setPhoneBox",k:"Phone",t:"On your phone, protected by a PIN",x:"Use it from your phone over Wi-Fi or Tailscale. Your data stays on your own computer."},
    {end:true,k:"That is Yalla Hire",t:"Run your job search like a data pipeline",x:"Explore the demo on your own: every page works with sample companies. Nothing is saved, sent or searched."}
  ];
  var i=-1, playing=true, timer=null, raf=null, startAt=0, dim, spot, card, cur=null, follow=null;
  function el(h){var d=document.createElement("div");d.innerHTML=h.trim();return d.firstChild}
  function build(){var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
    spot=el('<div class="yt-spot" aria-hidden="true"></div>'); card=el('<div class="yt-card" role="dialog" aria-live="polite" aria-label="Guided tour"></div>');
    document.body.appendChild(spot);document.body.appendChild(card);document.addEventListener("keydown",key);addEventListener("resize",place);addEventListener("scroll",place,true);
    follow=setInterval(place,450)}
  function key(e){if(!card)return; if(e.key==="Escape")stop(); else if(e.key==="ArrowRight")next(); else if(e.key==="ArrowLeft")back(); else if(e.key===" "&&e.target===document.body){e.preventDefault();toggle()}}
  function find(sel){var parts=(sel||"").split(","); for(var p=0;p<parts.length;p++){var n=[].slice.call(document.querySelectorAll(parts[p].trim())).find(function(x){return x.offsetParent!==null&&x.getBoundingClientRect().height>0}); if(n)return n} return null}
  function waitFor(sel,ms,cb){var t0=Date.now();(function poll(){var n=find(sel);if(n||Date.now()-t0>ms)return cb(n);setTimeout(poll,150)})()}
  function place(){if(!cur||!card)return; var s=S[i]; if(s.end||!cur.isConnected){spot.style.opacity=0;card.classList.add("yt-center");card.style.top="";card.style.left="";return}
    var r=cur.getBoundingClientRect(), pad=8, vh=innerHeight, vw=innerWidth;
    var top=Math.max(8,r.top-pad), h=Math.min(r.height+pad*2,vh-16-Math.max(0,top-8)), left=Math.max(8,r.left-pad), w=Math.min(r.width+pad*2,vw-16);
    spot.style.opacity=1; spot.style.top=top+"px"; spot.style.left=left+"px"; spot.style.width=w+"px"; spot.style.height=Math.max(40,h)+"px";
    card.classList.remove("yt-center"); if(vw<=640)return;
    var cw=card.offsetWidth, ch=card.offsetHeight, ct=r.bottom+16, cl=Math.min(Math.max(16,r.left),vw-cw-16);
    if(ct+ch>vh-16){ct=r.top-ch-16} if(ct<16){ct=Math.min(vh-ch-16,Math.max(16,r.top+16)); cl=Math.min(vw-cw-16,Math.max(16,r.right-cw-16))}
    ct=Math.max(16,Math.min(ct,vh-ch-16)); card.style.top=ct+"px"; card.style.left=cl+"px"}
  function render(){var s=S[i];
    card.innerHTML='<div class="yt-k">'+s.k+'</div><h3>'+s.t+'</h3><p>'+s.x+'</p><div class="yt-bar"><i></i></div><div class="yt-row"><span class="yt-n">'+(i+1)+' of '+S.length+'</span><span class="sp"></span>'+
      (s.end?'<button class="yt-b" data-a="again">Watch again</button><button class="yt-b p" data-a="stop">Explore on my own</button>':
      '<button class="yt-b" data-a="back" '+(i?'':'disabled')+'>Back</button><button class="yt-b" data-a="toggle">'+(playing?'Pause':'Play')+'</button><button class="yt-b p" data-a="next">Next</button><button class="yt-b" data-a="stop" title="Esc">Close</button>');
    card.querySelectorAll("[data-a]").forEach(function(b){b.onclick=function(){({back:back,next:next,toggle:toggle,stop:stop,again:function(){i=-1;playing=true;next()}})[b.dataset.a]()}});
    card.classList.remove("in"); void card.offsetWidth; if(!REDUCED)card.classList.add("in"); place(); bar()}
  function bar(){cancelAnimationFrame(raf); clearTimeout(timer); var b=card&&card.querySelector(".yt-bar i"); if(!b)return;
    if(S[i].end||!playing||REDUCED){b.style.width=S[i].end?"100%":"0";return}
    startAt=Date.now(); (function f(){var p=Math.min(1,(Date.now()-startAt)/STEP_MS); b.style.width=(p*100)+"%"; if(p<1)raf=requestAnimationFrame(f); else next()})()}
  function show(n){i=n; var s=S[i];
    try{ if(s.run)s.run(); else if(s.page){ if(window.PAGE!==s.page||s.tab)go(s.page,s.tab); } }catch(e){}
    var go2=function(){ if(s.end){cur=document.body;render();return}
      waitFor(s.sel,4500,function(n){cur=n||document.body; if(n){n.scrollIntoView({block:"center",behavior:REDUCED?"auto":"smooth"})}
        setTimeout(function(){render(); if(s.then){setTimeout(function(){try{s.then()}catch(e){}},500)}},REDUCED?0:450)})};
    setTimeout(go2,s.wait||350)}
  function next(){if(i<S.length-1)show(i+1)}
  function back(){if(i>0){var j=i-1; while(j>0&&!S[j].page&&!S[j].run&&!S[j].end)j--; show(j)}}
  function toggle(){playing=!playing; render()}
  function stop(){clearTimeout(timer);cancelAnimationFrame(raf);clearInterval(follow); if(card){card.remove();spot.remove()} card=spot=null; cur=null; document.removeEventListener("keydown",key)}
  window.startTour=function(){ if(card)stop(); try{var g=document.querySelector("#guideOv");if(g)g.classList.remove("on")}catch(e){} try{localStorage.setItem("studio_seen","1")}catch(e){}
    build(); i=-1; playing=!REDUCED; next()};
  function boot(){var b=document.querySelector("#ytStart"); if(b)b.onclick=window.startTour;
    if(/[?&]tour=1/.test(location.search))setTimeout(window.startTour,1200)}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot); else boot();
})();
