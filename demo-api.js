/* Yalla Hire live demo: answers the app's /api calls in the browser with recorded SAMPLE data.
   Nothing is saved, sent or searched. */
(function(){
  var D=window.DEMO_DATA||{get:{},post:{},postId:{},postPath:{}}, real=window.fetch.bind(window);
  var MSG="Live demo: this works in the full Yalla Hire app. Here nothing is saved, sent or searched.";
  function out(o){return Promise.resolve(new Response(JSON.stringify(o),{status:200,headers:{"Content-Type":"application/json"}}))}
  window.YALLA_DEMO=true;
  window.fetch=function(url,opts){
    var u; try{u=new URL(url,location.href)}catch(e){return real(url,opts)}
    var i=u.pathname.indexOf("/api/"); if(i<0)return real(url,opts);
    var path=u.pathname.slice(i), m=(opts&&opts.method)||"GET";
    if(path==="/api/ping")return out({ok:true,app:"Yalla Hire"});
    if(m==="GET"){
      if(path+u.search in D.get)return out(D.get[path+u.search]);
      if(path==="/api/job")return out({done:true,pct:100,error:MSG,log:[]});
      if(path==="/api/g/discover_last")return out({ok:true});
      if(path in D.get)return out(D.get[path]);
      return out({ok:false,error:MSG,items:[],rows:[]});
    }
    var body=(opts&&opts.body)||"", data={}; try{data=JSON.parse(body)}catch(e){}
    if(path==="/api/practice/run")return out({ok:true,correct:false,message:"In the live demo your code does not run. Open Learn it first, the hints and the model answer: in the full app the code runs on your computer and is checked.",teach:[]});
    if(path+" "+body in D.post)return out(D.post[path+" "+body]);
    var id=data.id||(data.row&&data.row.id); if(id&&(path+"|"+id) in D.postId)return out(D.postId[path+"|"+id]);
    if(path in D.postPath)return out(D.postPath[path]);
    return out({ok:false,error:MSG});
  };
  // files (CV previews, downloads) live only in the full app: point them to a short explanation page
  var FILE=/^\/(api\/cvfile|download|api\/export|api\/import\/template)/;
  function fix(el){["src","href"].forEach(function(a){var v=el.getAttribute&&el.getAttribute(a); if(v&&FILE.test(v)){el.setAttribute(a,"demo-file.html"); if(a==="href"){el.removeAttribute("download"); el.setAttribute("target","_blank")}}})}
  function scan(n){if(n.nodeType!==1)return; fix(n); n.querySelectorAll&&n.querySelectorAll("[src],[href]").forEach(fix)}
  new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(scan); if(m.type==="attributes")fix(m.target)})}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["src","href"]});
})();
