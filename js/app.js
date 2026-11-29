
(() => {
"use strict";

const GENRES=["Action","Adventure","Animation","Anime","Comedy","Costume","Crime","Documentary","Drama","Family","Fantasy","History","Horror","Music","Mystery","Palace","Reality","Romance","Sci-Fi","Sport","Thriller","War","Western","Wuxia","Xianxia"];
const MOODS=[["any","Anything"],["sweet","Sweet romance"],["costume","Costume epic"],["funny","Light & funny"],["gripping","Gripping"],["cosy","Cosy"],["feelgood","Feel-good"],["mind","Mind-bending"],["dark","Dark & intense"],["date","Date night"],["scary","Scary"],["true","True stories"],["easy","Easy half-watch"]];
const MOOD_TEXT={any:"Any mood",sweet:"Sweet romance, the warm and swoony kind",costume:"Costume epic: wuxia, xianxia, palace or historical drama",funny:"Light and funny",gripping:"Gripping, hard to stop watching",cosy:"Cosy and comforting",feelgood:"Feel-good and uplifting",mind:"Mind-bending, clever twists",dark:"Dark and intense",date:"Date night for a couple",scary:"Genuinely scary",true:"Based on true stories, or documentaries",easy:"Easy to half-watch while doing other things"};
const KINDS=[["any","Both"],["movie","Films"],["series","Series"]];
const REGIONS=[["cnkr","Chinese & Korean"],["zh","Chinese"],["kr","Korean"],["any","Any"]];
const REGION_TEXT={cnkr:"They mostly watch Chinese and Korean dramas and films. Mix both: Chinese titles from Mainland China, Taiwan and Hong Kong, and Korean titles",zh:"Chinese titles only, from Mainland China, Taiwan and Hong Kong (a Chinese diaspora story is fine now and then)",kr:"Korean titles only",any:"Any language or country, though they mostly enjoy Chinese and Korean titles"};
const ERAS=[["modern","Modern"],["any","Any era"]];
const ERA_TEXT={modern:"Setting: modern-day stories. No Korean historical (sageuk) dramas at all. For Chinese titles, modern-day first, and costume dramas only if tonight's mood asks for a costume epic",any:"Setting: any era for Chinese titles, so costume dramas are welcome. Korean titles should still be modern-day, not historical"};
const QUALITY="Quality bar: they count anything rated below 8.0 on MyDramaList as not good. Only suggest titles you know to be rated 8.0 or higher on MyDramaList, and give that rating in \"r\" with one decimal. For a title that is not on MyDramaList, only suggest it if it is just as well regarded (about 8 out of 10 or better on IMDb) and leave \"r\" out.";
const STREAM="Favour titles with English subtitles that can be streamed in Australia (for example Netflix, Viki, iQIYI, WeTV, Youku, Disney+ or Prime Video).";
const HANGUL=/[\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]/;
const HAN=/[㐀-鿿豈-﫿]/;
const LENS=[["any","Any length"],["short","Short"],["binge","Bingeable"]];
const LEN_TEXT={any:"Any length",short:"Keep it short: films under 2 hours, or series with episodes under 35 minutes",binge:"Something to binge: series with several seasons, or long epic films"};
const RATE_LABEL={loved:"Loved",liked:"Liked",nope:"Not for us",list:"On our list",skip:"Skipped"};

const PAL={
  "Crime":["#1c1915","#4a381f","#f3e8d2","#e3a63a"],
  "Thriller":["#0b191d","#17434d","#e6f2f0","#5fd0c2"],
  "Horror":["#120607","#4a0a11","#f6e4e4","#e0333c"],
  "Comedy":["#ffd84d","#ff9ab8","#23131f","#ff4d7a"],
  "Drama":["#131f3b","#30437a","#f5ecd8","#eab14b"],
  "Romance":["#3a0c22","#96265d","#ffe6f0","#ffa3c7"],
  "Sci-Fi":["#070a22","#1f2f8c","#e7edff","#6fe2ff"],
  "Fantasy":["#1a0e2f","#553383","#f4ecff","#ebc56b"],
  "Animation":["#2a9d8f","#f0c75e","#0f2725","#f4a261"],
  "Family":["#3a86c8","#a5d6f2","#0d2238","#ffd166"],
  "Documentary":["#2c3627","#71824d","#f3f1e4","#dcc47f"],
  "Action":["#1c1c1e","#b8371c","#fff2e8","#ff8a3d"],
  "Adventure":["#123a3a","#c4672b","#fff4e6","#ffc15e"],
  "Mystery":["#0f151e","#30445b","#e9eff6","#a6bed6"],
  "Reality":["#ff6a3d","#ffc9a3","#1b1414","#ffffff"],
  "History":["#2a251f","#604f3c","#f0e7d7","#b89260"],
  "War":["#22241c","#525937","#ecebdc","#c9b26f"],
  "Anime":["#ff5c8d","#3d7bff","#ffffff","#ffd23f"],
  "Sport":["#0c3a2c","#1e7c4f","#effff6","#f7d65a"],
  "Music":["#25004a","#7c2dc1","#fdf1ff","#ff9f1c"],
  "Western":["#3e2615","#a5562e","#fff4e2","#f5c57c"],
  "Costume":["#3b1210","#8f2a1d","#fff1dc","#e8b552"],
  "Wuxia":["#1a1f1c","#3f5048","#f1eee4","#c9302c"],
  "Xianxia":["#1b1340","#5c3fa3","#fbf3ff","#ffd28a"],
  "Palace":["#4a0d0d","#9a1f15","#fff1d6","#f2c14e"]
};
const PAL_KEYS=Object.keys(PAL);
/* Extra skies for the busiest genres, so a row of romances isn't all one colour */
const PAL_ALT={
  "Romance":[["#2b1630","#e0796b","#fff2ea","#ffd27a"],["#1b1838","#7a5bbf","#f5efff","#ffc7e3"],["#20304f","#e8a1b8","#fff5f8","#fff0a8"]],
  "Drama":[["#0f2a33","#3f8a8f","#eefaf8","#ffd166"],["#2a1a12","#b0643a","#fff3e6","#ffe1a0"]],
  "Comedy":[["#1f6f5c","#9be3c2","#0e2a22","#fff27a"],["#2563a8","#8fd0ff","#0d1f33","#ffe066"]],
  "Family":[["#5a2d1a","#f0a35e","#fff6ea","#fff1a8"]],
  "Crime":[["#10161f","#34465e","#e9eff6","#ffb347"]]
};

const EXAMPLES=[
  {c:"cn",t:"Hidden Love",zh:"偷偷藏不住",y:2023,k:"series",g:["Romance","Drama"]},
  {c:"cn",t:"Go Ahead",zh:"以家人之名",y:2020,k:"series",g:["Family","Drama"]},
  {c:"cn",t:"A Love So Beautiful",zh:"致我们单纯的小美好",y:2017,k:"series",g:["Romance","Comedy"]},
  {c:"cn",t:"You Are My Glory",zh:"你是我的荣耀",y:2021,k:"series",g:["Romance","Drama"]},
  {c:"cn",t:"Go Go Squid!",zh:"亲爱的，热爱的",y:2019,k:"series",g:["Romance","Comedy"]},
  {c:"cn",t:"Love O2O",zh:"微微一笑很倾城",y:2016,k:"series",g:["Romance","Comedy"]},
  {c:"cn",t:"Meet Yourself",zh:"去有风的地方",y:2023,k:"series",g:["Romance","Drama"]},
  {c:"cn",t:"The Bad Kids",zh:"隐秘的角落",y:2020,k:"series",g:["Crime","Thriller","Mystery"]},
  {c:"cn",t:"The Knockout",zh:"狂飙",y:2023,k:"series",g:["Crime","Drama"]},
  {c:"cn",t:"Reset",zh:"开端",y:2022,k:"series",g:["Sci-Fi","Thriller"]},
  {c:"cn",t:"The Long Season",zh:"漫长的季节",y:2023,k:"series",g:["Crime","Mystery","Drama"]},
  {c:"cn",t:"Blossoms Shanghai",zh:"繁花",y:2023,k:"series",g:["Drama"]},
  {c:"cn",t:"Three-Body",zh:"三体",y:2023,k:"series",g:["Sci-Fi","Mystery"]},
  {c:"cn",t:"Nirvana in Fire",zh:"琅琊榜",y:2015,k:"series",g:["Costume","Drama","Mystery"]},
  {c:"cn",t:"The Untamed",zh:"陈情令",y:2019,k:"series",g:["Xianxia","Mystery","Drama"]},
  {c:"cn",t:"Joy of Life",zh:"庆余年",y:2019,k:"series",g:["Costume","Comedy","Drama"]},
  {c:"kr",t:"Crash Landing on You",ko:"사랑의 불시착",y:2019,k:"series",g:["Romance","Comedy"]},
  {c:"kr",t:"Reply 1988",ko:"응답하라 1988",y:2015,k:"series",g:["Family","Comedy","Drama"]},
  {c:"kr",t:"Hospital Playlist",ko:"슬기로운 의사생활",y:2020,k:"series",g:["Drama","Comedy"]},
  {c:"kr",t:"Extraordinary Attorney Woo",ko:"이상한 변호사 우영우",y:2022,k:"series",g:["Drama","Comedy"]},
  {c:"kr",t:"My Mister",ko:"나의 아저씨",y:2018,k:"series",g:["Drama"]},
  {c:"kr",t:"Move to Heaven",ko:"무브 투 헤븐",y:2021,k:"series",g:["Family","Drama"]},
  {c:"kr",t:"Business Proposal",ko:"사내맞선",y:2022,k:"series",g:["Romance","Comedy"]},
  {c:"kr",t:"Our Beloved Summer",ko:"그 해 우리는",y:2021,k:"series",g:["Romance","Comedy"]},
  {c:"kr",t:"Twenty-Five Twenty-One",ko:"스물다섯 스물하나",y:2022,k:"series",g:["Romance","Drama"]},
  {c:"kr",t:"Lovely Runner",ko:"선재 업고 튀어",y:2024,k:"series",g:["Romance","Fantasy"]},
  {c:"kr",t:"Queen of Tears",ko:"눈물의 여왕",y:2024,k:"series",g:["Romance","Drama"]},
  {c:"kr",t:"It's Okay to Not Be Okay",ko:"사이코지만 괜찮아",y:2020,k:"series",g:["Romance","Drama"]},
  {c:"kr",t:"Signal",ko:"시그널",y:2016,k:"series",g:["Crime","Mystery","Thriller"]},
  {c:"kr",t:"Vincenzo",ko:"빈센조",y:2021,k:"series",g:["Crime","Comedy"]},
  {c:"kr",t:"The Glory",ko:"더 글로리",y:2022,k:"series",g:["Thriller","Drama"]},
  {c:"kr",t:"Moving",ko:"무빙",y:2023,k:"series",g:["Action","Fantasy"]},
  {c:"film",t:"Hero",zh:"英雄",y:2002,k:"movie",g:["Wuxia","Action","History"]},
  {c:"film",t:"Crouching Tiger, Hidden Dragon",zh:"臥虎藏龍",y:2000,k:"movie",g:["Wuxia","Action","Romance"]},
  {c:"film",t:"In the Mood for Love",zh:"花樣年華",y:2000,k:"movie",g:["Romance","Drama"]},
  {c:"film",t:"Hi, Mom",zh:"你好，李焕英",y:2021,k:"movie",g:["Comedy","Drama","Family"]},
  {c:"film",t:"Better Days",zh:"少年的你",y:2019,k:"movie",g:["Crime","Romance","Drama"]},
  {c:"film",t:"Dying to Survive",zh:"我不是药神",y:2018,k:"movie",g:["Drama","Comedy"]},
  {c:"film",t:"Lost in the Stars",zh:"消失的她",y:2023,k:"movie",g:["Mystery","Thriller"]},
  {c:"film",t:"The Wandering Earth",zh:"流浪地球",y:2019,k:"movie",g:["Sci-Fi","Action"]},
  {c:"film",t:"Parasite",ko:"기생충",y:2019,k:"movie",g:["Thriller","Comedy","Drama"]},
  {c:"film",t:"Train to Busan",ko:"부산행",y:2016,k:"movie",g:["Horror","Action"]},
  {c:"film",t:"Decision to Leave",ko:"헤어질 결심",y:2022,k:"movie",g:["Mystery","Romance"]},
  {c:"film",t:"Miracle in Cell No. 7",ko:"7번방의 선물",y:2013,k:"movie",g:["Drama","Comedy"]}
];
const ex=t=>EXAMPLES.find(e=>e.t===t);

/* ---------- helpers ---------- */
const $=(s,el=document)=>el.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const deacc=s=>String(s||"").normalize("NFKD").replace(/[̀-ͯ]/g,"");
const norm=t=>deacc(t).toLowerCase().replace(/^the\s+/,"").replace(/&/g,"and").replace(/[^a-z0-9]+/g,"");
const slug=t=>deacc(t).toLowerCase().replace(/&/g,"and").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,80)||("t"+Date.now().toString(36));
function hash(s){let h=5381;s=String(s);for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h;}
function load(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}}
function store(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
const kindLabel=k=>k==="series"?"Series":k==="movie"?"Film":"";
const jwURL=t=>"https://www.justwatch.com/au/search?q="+encodeURIComponent(t);
const mdlURL=t=>"https://mydramalist.com/search?q="+encodeURIComponent(t);
function watchLinks(it,idp){
  let s='<a'+(idp?' id="'+idp+'-jw"':'')+' class="btn ghost" href="'+jwURL(it.t)+'" target="_blank" rel="noopener">Where to watch</a>';
  if(origOf(it))s+='<a'+(idp?' id="'+idp+'-mdl"':'')+' class="btn ghost" href="'+mdlURL(it.t)+'" target="_blank" rel="noopener">MyDramaList</a>';
  return s;
}
const noDash=s=>String(s||"").replace(/\s*[—–]\s*/g,", ");
function ago(ts){if(!ts)return"";const m=Math.round((Date.now()-ts)/60000);if(m<1)return"just now";if(m<60)return m+" min ago";const h=Math.round(m/60);if(h<24)return h+(h===1?" hour ago":" hours ago");const d=Math.round(h/24);return d+(d===1?" day ago":" days ago");}

/* ---------- state ---------- */
const S={
  local:false, ready:false, gate:false, authErr:"", hasKey:false, keySource:"", keyBad:false, settings:null, gone:new Map(), sync:{},
  sample:null, sampleOff:false, sampleNote:"",
  profiles:new Map(), titles:new Map(), art:new Map(), recs:null, seen:[],
  watching:new Set(load("cp.watching",[])),
  filters:Object.assign({kind:"any",mood:"any",len:"any",lang:"cnkr",era:"modern"},load("cp.filters",{})),
  gen:null, more:null, sheet:null, confirmDel:null,
  form:{add:"",quick:"",paste:"",person:"",key:"",rate:"loved",kind:"any",by:null,pasteOpen:false},
  busy:{add:false,quick:false,paste:false},
  view:"home", reg:new Map(), idx:new Map()
};

/* ---------- data: kept on this phone and synced with OneDrive (js/store.js) ---------- */
function put(path,data){return Promise.resolve(CPStore.write(path,data,"set"));}
function patch(path,data){return Promise.resolve(CPStore.write(path,data,"patch"));}
function del(path){return Promise.resolve(CPStore.write(path,null,"del"));}

/* ---------- derived ---------- */
function buildIndex(){S.idx=new Map();for(const [id,d] of S.titles){if(d&&d.t)S.idx.set(norm(d.t),[id,d]);}}
function findByTitle(t){return S.idx.get(norm(t))||null;}
function statusOf(t){const h=findByTitle(t);return h?h[1].status:null;}
function watchers(){const ids=[...S.profiles.keys()];let w=[...S.watching].filter(id=>S.profiles.has(id));if(!w.length)w=ids;return w;}
function nameList(ids){const n=ids.map(id=>S.profiles.get(id)&&S.profiles.get(id).name).filter(Boolean);if(!n.length)return"you";if(n.length===1)return n[0];return n.slice(0,-1).join(", ")+" & "+n[n.length-1];}
function hueOf(id,p){return p&&typeof p.hue==="number"?p.hue:hash(id)%360;}
function byOf(d){return (d&&d.by||[]).map(id=>S.profiles.get(id)&&S.profiles.get(id).name).filter(Boolean);}
function sortedTitles(status){return [...S.titles.entries()].filter(([,d])=>d&&d.status===status).sort((a,b)=>(b[1].at||0)-(a[1].at||0));}
function tasteCount(){let n=0;for(const d of S.titles.values())if(d&&(d.status==="loved"||d.status==="liked"||d.status==="nope"))n++;return n;}
function reg(item,src,id){const k="k"+S.reg.size;S.reg.set(k,{item,src,id});return k;}
function filterSummary(f){if(!f)return"";const out=[];if(f.lang&&f.lang!=="any"){const g=REGIONS.find(x=>x[0]===f.lang);if(g)out.push(g[1]);}if(f.era==="modern")out.push("Modern");if(f.kind&&f.kind!=="any")out.push(f.kind==="movie"?"Films":"Series");if(f.mood&&f.mood!=="any"){const m=MOODS.find(x=>x[0]===f.mood);if(m)out.push(m[1]);}if(f.len&&f.len!=="any"){const l=LENS.find(x=>x[0]===f.len);if(l)out.push(l[1]);}return out.join(" · ");}

/* ---------- posters ---------- */
function palFor(it){const h=hash(norm(it.t)||it.t||"x");const g=(it.g||[]).find(x=>PAL[x]);if(!g)return PAL[PAL_KEYS[h%PAL_KEYS.length]];const opts=[PAL[g]].concat(PAL_ALT[g]||[]);return opts[(h>>>7)%opts.length];}
function tSize(t,serif,avail){avail=avail||82;
  const words=t.split(/\s+/).filter(Boolean);const longest=Math.max(1,...words.map(w=>w.length));const L=t.length;
  let base=L<=6?30:L<=10?23:L<=16?18:L<=24?15:L<=34?12.5:10.5;
  if(serif)base*=1.08;
  const cw=serif?0.47:0.45;
  if(avail<82)base*=0.88;
  return Math.max(7.5,Math.min(base,avail/(longest*cw))).toFixed(1);
}
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function sceneType(it){
  const g=it.g||[];const has=x=>g.includes(x);
  if(has("Palace")||has("Costume"))return"palace";
  if(has("Wuxia")||has("Xianxia")||has("War"))return"peaks";
  if(has("Sci-Fi"))return"orbit";
  if(has("Crime")||has("Thriller")||has("Mystery")||has("Horror"))return"night";
  if(has("Animation")||has("Family")||has("Fantasy")||has("Documentary"))return"hills";
  return"city";
}
/* Original scene art for each poster: a city at dusk or by night, misty peaks, palace eaves with lanterns, a planet in orbit, or rolling hills. Seeded by the title so each poster keeps its picture. */
function scene(it,h){
  const r=rng(h),T=sceneType(it),f=n=>n.toFixed(1);
  const dark=a=>'style="fill:color-mix(in srgb,var(--p1) '+a+'%,#05040a)"';
  const glow=(x,y,rad)=>'<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(rad*1.9)+'" style="fill:var(--pa)" opacity=".13"/><circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(rad)+'" style="fill:var(--pa)" opacity=".92"/>';
  let s='<svg class="scene" viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true">';
  if(T==="city"||T==="night"){
    const night=T==="night";
    if(!night)s+=glow(26+r()*42,70+r()*10,7+r()*4);
    let x=-3;
    while(x<103){const w=7+r()*10,hh=24+r()*30;s+='<rect x="'+f(x)+'" y="'+f(132-hh)+'" width="'+f(w)+'" height="'+f(hh+18)+'" '+dark(32)+' opacity=".7"/>';x+=w+.6;}
    x=-2;
    while(x<102){
      const w=9+r()*13,hh=(night?28:18)+r()*(night?38:28),y=150-hh;
      s+='<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(hh)+'" '+dark(16)+'/>';
      for(let wy=y+4;wy<146;wy+=5)for(let wx=x+2;wx<x+w-2.5;wx+=3.6)if(r()<(night?.2:.3))s+='<rect x="'+f(wx)+'" y="'+f(wy)+'" width="1.8" height="2.4" style="fill:var(--pa)" opacity="'+(.5+r()*.45).toFixed(2)+'"/>';
      x+=w+.8;
    }
    if(night)for(let i=0;i<36;i++){const rx=r()*110-5,ry=r()*150;s+='<line x1="'+f(rx)+'" y1="'+f(ry)+'" x2="'+f(rx-3)+'" y2="'+f(ry+9)+'" style="stroke:#fff" stroke-opacity=".17" stroke-width=".5"/>';}
  }else if(T==="peaks"){
    s+=glow(20+r()*58,62+r()*14,8+r()*4);
    const ridge=(base,amp,shade,op)=>{let d="M-2 150 L-2 "+f(base),x=-2;while(x<104){x+=6+r()*10;d+=" L"+f(x)+" "+f(base-r()*amp);x+=4+r()*8;d+=" L"+f(x)+" "+f(base+r()*6);}return '<path d="'+d+' L104 150 Z" '+dark(shade)+' opacity="'+op+'"/>';};
    s+=ridge(100,26,62,.55)+'<rect x="0" y="103" width="100" height="12" style="fill:#fff" opacity=".07"/>'+ridge(116,22,36,.82)+ridge(132,14,12,1);
    for(let i=0;i<3;i++){const bx=28+r()*46,by=80+r()*14;s+='<path d="M'+f(bx)+' '+f(by)+' q2 -2 4 0 q2 -2 4 0" style="fill:none;stroke:var(--pi)" stroke-opacity=".65" stroke-width=".6"/>';}
  }else if(T==="palace"){
    s+=glow(18+r()*64,64+r()*8,7+r()*3);
    const c=dark(14);
    s+='<rect x="0" y="132" width="100" height="18" '+c+'/><rect x="18" y="112" width="64" height="22" '+dark(26)+'/>';
    for(let px=22;px<80;px+=8)s+='<rect x="'+px+'" y="113" width="2.2" height="20" '+c+'/>';
    s+='<path d="M4 114 Q16 112 22 104 L78 104 Q84 112 96 114 L92 116 L8 116 Z" '+c+'/><path d="M16 104 Q26 101 30 94 L70 94 Q74 101 84 104 Z" '+c+'/><path d="M28 94 Q36 92 39 86 L61 86 Q64 92 72 94 Z" '+c+'/>';
    [14,86].forEach(lx=>{s+='<line x1="'+lx+'" y1="116" x2="'+lx+'" y2="118" style="stroke:#000" stroke-opacity=".5" stroke-width=".4"/><ellipse cx="'+lx+'" cy="121" rx="5" ry="5.5" style="fill:#ffb347" opacity=".2"/><ellipse cx="'+lx+'" cy="121" rx="2.6" ry="3.2" style="fill:#e0342b"/>';});
  }else if(T==="orbit"){
    for(let i=0;i<40;i++)s+='<circle cx="'+f(r()*100)+'" cy="'+f(r()*110)+'" r="'+f(.2+r()*.5)+'" style="fill:#fff" opacity="'+(.3+r()*.5).toFixed(2)+'"/>';
    const cx=30+r()*40;
    s+='<circle cx="'+f(cx)+'" cy="168" r="62" '+dark(30)+'/><circle cx="'+f(cx)+'" cy="168" r="62" style="fill:none;stroke:var(--pa)" stroke-width=".8" opacity=".8"/>';
    s+='<ellipse cx="'+f(cx)+'" cy="110" rx="56" ry="9" style="fill:none;stroke:var(--pa)" stroke-width="1.2" opacity=".55" transform="rotate('+f(-12+r()*24)+' '+f(cx)+' 110)"/>';
    s+='<circle cx="'+f(15+r()*70)+'" cy="'+f(68+r()*12)+'" r="'+f(3+r()*3)+'" style="fill:var(--pa)" opacity=".9"/>';
  }else{
    s+=glow(25+r()*50,74+r()*8,11+r()*6);
    s+='<circle cx="'+f(10+r()*20)+'" cy="190" r="70" '+dark(55)+' opacity=".7"/><circle cx="'+f(70+r()*25)+'" cy="200" r="78" '+dark(35)+' opacity=".85"/><circle cx="'+f(30+r()*40)+'" cy="215" r="80" '+dark(14)+'/>';
  }
  return s+'</svg>';
}
/* Your own pictures: a photo or screenshot you add to a show, shrunk to poster size and saved with the page */
const artId=t=>"a"+(norm(t).slice(0,120)||hash(String(t||"")));
const IMG_OK=/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/;
function artFor(it){const a=it&&S.art.get(artId(it.t));return a&&typeof a.img==="string"&&IMG_OK.test(a.img)?a.img:"";}
async function toThumb(file){
  if(!file||(file.type&&!/^image\//.test(file.type)))throw new Error("type");
  let src,url=null;
  try{src=await createImageBitmap(file);}
  catch(e){url=URL.createObjectURL(file);src=await new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=url;});}
  const W=320,H=480,c=document.createElement("canvas");c.width=W;c.height=H;
  const x=c.getContext("2d");const sw=src.width,sh=src.height,k=Math.max(W/sw,H/sh);
  x.drawImage(src,(W-sw*k)/2,(H-sh*k)/2,sw*k,sh*k);
  if(url)URL.revokeObjectURL(url);
  return c.toDataURL("image/jpeg",.8);
}
async function setPicture(it,file){
  if(!it||!file)return;
  toast("Adding picture…");
  let img;
  try{img=await toThumb(file);}catch(e){toast("That file couldn't be used. Try a JPG or PNG screenshot.");return;}
  if(await put("art/"+artId(it.t),{t:it.t,img,at:Date.now()}))toast("Picture added to "+it.t);
}
function origOf(it){
  if(!it)return null;
  if(it.zh&&HAN.test(it.zh))return{s:String(it.zh),c:"zh"};
  if(it.ko&&HANGUL.test(it.ko))return{s:String(it.ko),c:"ko"};
  return null;
}
function poster(it){
  const t=String(it.t||"Untitled");const h=hash(norm(t)||t);
  const [p1,p2,pi,pa]=palFor(it);
  const img=artFor(it);
  if(img){const tg=kindLabel(it.k);return '<div class="poster has-img" style="--p1:'+p1+';--p2:'+p2+';--pi:#fff;--pa:'+pa+'" aria-hidden="true"><img src="'+img+'" alt="" decoding="async">'+(tg?'<span class="tag">'+tg+'</span>':"")+'<span class="cap">'+esc(t)+'</span></div>';}
  const serif=((h>>>4)%3)===0;
  const o=origOf(it);
  const os=o?[...o.s.replace(/[\s·・,，:：!！?？.]/g,"")].slice(0,8).join(""):"";
  const zs=os?Math.min(13,100/os.length).toFixed(1):0;
  const tag=kindLabel(it.k);
  return '<div class="poster'+(serif?" serif":"")+(os?" has-orig":"")+'" style="--p1:'+p1+';--p2:'+p2+';--pi:'+pi+';--pa:'+pa+';--ts:'+tSize(t,serif,os?66:82)+'cqi'+(os?';--zs:'+zs+'cqw':"")+'" aria-hidden="true">'+scene(it,h)+(tag?'<span class="tag">'+tag+'</span>':"")+'<span class="ttl">'+esc(t)+'</span>'+(os?'<span class="orig '+o.c+'" lang="'+o.c+'">'+esc(os)+'</span>':"")+(it.y?'<span class="yr">'+esc(it.y)+'</span>':"")+'</div>';
}

/* ---------- render ---------- */
let rq=false;
function schedule(){if(rq)return;rq=true;requestAnimationFrame(render);}
function render(){
  rq=false;
  const ae=document.activeElement;const fid=ae&&ae!==document.body&&ae.id?ae.id:null;
  let s0=null,s1=null;if(fid&&(ae.tagName==="INPUT"||ae.tagName==="TEXTAREA")){try{s0=ae.selectionStart;s1=ae.selectionEnd;}catch(e){}}
  const scrolls={};document.querySelectorAll(".shelf[id]").forEach(el=>{scrolls[el.id]=el.scrollLeft;});
  buildIndex();S.reg=new Map();
  $("#who").innerHTML=whoHTML();
  document.querySelectorAll(".tabs a").forEach(a=>a.setAttribute("aria-current",a.dataset.v===S.view?"page":"false"));
  document.body.classList.toggle("gated",!!S.gate);
  $("#main").innerHTML=S.gate?gateHTML():S.view==="taste"?tasteHTML():S.view==="list"?listHTML():homeHTML();
  $("#note").innerHTML=noteHTML();
  for(const id in scrolls){const el=document.getElementById(id);if(el)el.scrollLeft=scrolls[id];}
  renderSheet();
  renderSettings();
  fitTitles();
  if(fid){const el=document.getElementById(fid);if(el&&el!==document.activeElement){try{el.focus({preventScroll:true});if(s0!=null&&el.setSelectionRange)el.setSelectionRange(s0,s1);}catch(e){}}}
}

function fitTitles(){
  document.querySelectorAll(".poster .ttl").forEach(el=>{
    const w=el.clientWidth;if(!w||el.scrollWidth<=w+1)return;
    const fs=parseFloat(getComputedStyle(el).fontSize);
    el.style.fontSize=Math.max(8,fs*(w/el.scrollWidth)*0.97)+"px";
  });
}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>schedule());

function noteHTML(){
  if(S.gate)return"";
  const n=[];
  if(S.local)n.push(["Not signed in, so your list is only on this phone.",'<button class="link" data-act="signin">Sign in</button>']);
  else if(S.sync.state==="signin")n.push([S.sync.err,'<button class="link" data-act="signin">Sign in</button>']);
  else if(S.sync.state==="error")n.push([S.sync.err+" Your changes are kept on this phone.",'<button class="link" data-act="sync">Try again</button>']);
  if(S.sampleNote)n.push([S.sampleNote,'<button class="link" data-act="settings">Settings</button>']);
  return n.map(([t,b])=>'<p class="note">'+esc(t)+" "+b+'</p>').join("");
}

function whoHTML(){
  const ids=[...S.profiles.keys()];const w=new Set(watchers());
  const avs=ids.map(id=>{const p=S.profiles.get(id);return '<button class="av" data-act="watch" data-id="'+esc(id)+'" aria-pressed="'+w.has(id)+'" style="--h:'+hueOf(id,p)+'" title="'+esc(p.name)+'" aria-label="'+esc(p.name)+' is '+(w.has(id)?"":"not ")+'watching">'+esc((p.name||"?").trim()[0]||"?")+'</button>';}).join("");
  return (ids.length?'<span class="who-label">Watching: <b>'+esc(nameList([...w]))+'</b></span>':'<span class="who-label">Add who watches</span>')+avs+'<button class="av add" data-act="add-person-nav" aria-label="Add a person" title="Add a person">+</button><button class="av add gear" data-act="settings" aria-label="Settings" title="Settings"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.6-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></button>';
}

function card(it,src,opts){
  opts=opts||{};
  const k=reg(it,src,opts.id);const st=statusOf(it.t);
  const metaBits=[it.y,kindLabel(it.k)].filter(Boolean).join(" · ");
  let meta="";
  if(opts.own){const who=byOf(findByTitle(it.t)&&findByTitle(it.t)[1]);meta=(opts.showRate&&st?'<span>'+esc(RATE_LABEL[st])+'</span>':"")+(who.length?'<span class="who-line">'+esc(who.join(", "))+'</span>':"")+(metaBits&&!opts.showRate?'<span>'+esc(metaBits)+'</span>':"");}
  else meta=((it.m||it.r)?'<span>'+(it.m?'<b>'+Math.round(it.m)+'% match</b>':"")+(it.r?(it.m?" · ":"")+'<span class="rate">MDL '+Number(it.r).toFixed(1)+'</span>':"")+'</span>':"")+(metaBits?'<span>'+esc(metaBits)+'</span>':"");
  return '<button class="card" data-act="open" data-k="'+k+'" aria-label="'+esc(it.t)+'">'+poster(it)+(st==="list"&&!opts.own?'<span class="badge">On our list</span>':"")+'<span class="cmeta">'+meta+'</span></button>';
}
function skelCards(n){let s="";for(let i=0;i<n;i++)s+='<div class="card" aria-hidden="true"><div class="skel"></div><span class="cmeta"><span class="ph-line" style="width:70%;height:11px;margin:2px 0"></span></span></div>';return s;}
function rowHTML(name,cards,opts){
  opts=opts||{};
  return '<section class="row"><div class="row-head"><h2>'+esc(name)+'</h2>'+(opts.sub?'<span class="row-sub">'+esc(opts.sub)+'</span>':"")+(opts.extra||"")+'</div><div class="shelf" id="shelf-'+slug(opts.key||name)+'">'+cards+'</div></section>';
}

function deriveRecs(src){
  const rows=new Map();if(!src)return{hero:null,rows};
  const ok=it=>it&&it.t&&(()=>{const st=statusOf(it.t);return !st||st==="list";})();
  let hero=src.hero&&ok(src.hero)?src.hero:null;
  const items=(src.items||[]).filter(ok);
  if(!hero&&!(S.gen&&!S.gen.done)&&items.length)hero=items[0];
  const used=new Set(hero?[norm(hero.t)]:[]);
  for(const it of items){const n=norm(it.t);if(used.has(n))continue;used.add(n);const r=it.row||"More picks";if(!rows.has(r))rows.set(r,[]);rows.get(r).push(it);}
  return{hero,rows};
}

function heroHTML(hero,src){
  const [p1,p2]=palFor(hero);const k=reg(hero,"rec");const st=statusOf(hero.t);
  const forWho=(src&&src.for)||nameList(watchers());
  const live=S.gen&&!S.gen.done;
  const meta=[hero.y,kindLabel(hero.k),hero.len].filter(Boolean).map(esc).join(" · ");
  return '<section class="hero" style="--p1:'+p1+';--p2:'+p2+'"><div class="hero-bg" aria-hidden="true"></div>'+
    '<div class="hero-copy"><p class="eyebrow">'+(live?"Fresh top pick":"Tonight's top pick")+' for '+esc(forWho)+'</p>'+
    '<h1 class="hero-title'+(hero.t.length>16?" long":"")+'">'+esc(hero.t)+'</h1>'+(origOf(hero)?'<p class="hero-orig '+origOf(hero).c+'" lang="'+origOf(hero).c+'">'+esc(origOf(hero).s)+'</p>':"")+
    '<p class="meta">'+(hero.m?'<span class="match">'+Math.round(hero.m)+'% match</span>':"")+(hero.r?'<span class="rate">MDL '+Number(hero.r).toFixed(1)+'</span>':"")+'<span>'+meta+'</span></p>'+
    ((hero.g||[]).length?'<p class="genres">'+esc(hero.g.join(" · "))+'</p>':"")+
    (hero.why?'<p class="why">'+esc(hero.why)+'</p>':"")+
    '<div class="actions"><button class="btn primary" data-act="quick-list" data-k="'+k+'">'+(st==="list"?"✓ On our list":"+ Our list")+'</button><button class="btn ghost" data-act="open" data-k="'+k+'">Details</button>'+watchLinks(hero)+'</div></div>'+
    '<button class="hero-poster" data-act="open" data-k="'+k+'" aria-label="Open '+esc(hero.t)+'">'+poster(hero)+'</button></section>';
}
function heroWaitHTML(title,eyebrow){
  return '<section class="hero" style="--p1:#2a1d2a;--p2:#3b2a1a"><div class="hero-bg" aria-hidden="true"></div><div class="hero-copy"><p class="eyebrow">'+esc(eyebrow)+'</p><h1 class="hero-title loading">'+esc(title)+'</h1><p class="meta"><span class="bulbs" aria-hidden="true"><i></i><i></i><i></i></span></p><span class="ph-line" style="width:min(420px,80%)"></span><span class="ph-line" style="width:min(300px,60%)"></span></div><div class="hero-poster" aria-hidden="true"><div class="skel"></div></div></section>';
}
function stackHTML(items){return '<div class="stack" aria-hidden="true">'+items.slice(0,3).map(poster).join("")+'</div>';}
function onboardHTML(){
  const busy=S.busy.quick;
  return '<section class="hero" style="--p1:#3a0c22;--p2:#4a381f"><div class="hero-bg" aria-hidden="true"></div><div class="hero-copy">'+
    '<p class="eyebrow">Couch Picks for '+esc(nameList(watchers()))+'</p>'+
    '<h1 class="hero-title">What do you love watching?</h1>'+
    '<p class="why">Add shows and films you have enjoyed, plus any you couldn\'t stand. Your picks get built from them, row by row.</p>'+
    '<form class="quick" data-form="quick"><label for="quick-title" class="sr">A show or film you love</label><input id="quick-title" type="text" autocomplete="off" placeholder="e.g. Hidden Love" value="'+esc(S.form.quick)+'"'+(busy?" disabled":"")+'><button class="btn primary" type="submit"'+(busy?" disabled":"")+'>'+(busy?"Looking it up…":"Add as loved")+'</button></form>'+
    '<p class="hint">Or tap the examples below, or paste a whole list in <a href="#taste">Our taste</a>.</p></div>'+
    stackHTML([ex("Hidden Love"),ex("Crash Landing on You"),ex("Hero")])+'</section>';
}
function readyHTML(n){
  const mine=[...sortedTitles("loved"),...sortedTitles("liked")].map(e=>e[1]).slice(0,3);
  const pad=mine.length<3?EXAMPLES.filter(e=>!findByTitle(e.t)).slice(0,3-mine.length):[];
  const can=sampleUsable();
  return '<section class="hero" style="--p1:#131f3b;--p2:#4a381f"><div class="hero-bg" aria-hidden="true"></div><div class="hero-copy">'+
    '<p class="eyebrow">Ready when you are</p>'+
    '<h1 class="hero-title">'+n+(n===1?" title":" titles")+' in. Let\'s find the next one.</h1>'+
    '<p class="why">'+(n<3?"Add a couple more for sharper picks, or go now.":"Set the mood below, then get tonight's rows.")+'</p>'+
    '<div class="actions"><button class="btn primary big" data-act="go"'+(can?"":" disabled")+'>Get our picks</button><a class="btn ghost" href="#taste">Add more</a></div></div>'+
    stackHTML(mine.concat(pad))+'</section>';
}

function tonightHTML(src){
  const f=S.filters;const live=S.gen&&!S.gen.done;const can=sampleUsable()&&tasteCount()>0;
  const seg=(act,list,cur,label)=>'<div class="seg" role="group" aria-label="'+label+'">'+list.map(([v,l])=>'<button id="f-'+act+'-'+v+'" data-act="'+act+'" data-v="'+v+'" aria-pressed="'+(cur===v)+'">'+esc(l)+'</button>').join("")+'</div>';
  let stamp="";
  if(live)stamp='<span class="stamp"><span class="bulbs" aria-hidden="true"><i></i><i></i><i></i></span> Picking for <b>'+esc(S.gen.for)+'</b>, '+S.gen.count+' found so far</span>';
  else if(S.more&&!S.more.done)stamp='<span class="stamp"><span class="bulbs" aria-hidden="true"><i></i><i></i><i></i></span> Finding more like <b>'+esc(S.more.title)+'</b></span>';
  else if(src&&src.at){const fs=filterSummary(src.filters);stamp='<span class="stamp">Picked '+esc(ago(src.at))+' for <b>'+esc(src.for||"you")+'</b>'+(fs?" · "+esc(fs):"")+'</span>';}
  else if(!tasteCount())stamp='<span class="stamp">Rate a few titles first, then get picks.</span>';
  if(!sampleUsable()&&S.ready)stamp='<span class="stamp">New picks use your Claude API key. <button class="link" data-act="settings">Add it in Settings</button></span>';
  const btn=live?'<button class="btn big" id="stop" data-act="stop">Stop</button>':'<button class="btn primary big" id="go" data-act="go"'+(can&&!(S.more&&!S.more.done)?"":" disabled")+'>'+(src&&src.at?"Get new picks":"Get our picks")+'</button>';
  return '<section class="tonight" aria-label="Tonight"><div class="t-row"><span class="t-label">Tonight</span>'+seg("lang",REGIONS,f.lang||"cnkr","Where from")+seg("era",ERAS,f.era||"modern","Setting")+seg("kind",KINDS,f.kind,"Films or series")+seg("len",LENS,f.len,"Length")+'</div>'+
    '<div class="chips" role="group" aria-label="Mood">'+MOODS.map(([v,l])=>'<button class="chip" id="f-mood-'+v+'" data-act="mood" data-v="'+v+'" aria-pressed="'+(f.mood===v)+'">'+esc(l)+'</button>').join("")+'</div>'+
    '<div class="t-go">'+btn+stamp+'</div></section>';
}

function examplesHTML(){
  const free=EXAMPLES.filter(e=>!findByTitle(e.t));
  if(!free.length)return"";
  const sub="Examples · tap one you've watched to rate it";
  const rows=[["cn","Seen any of these Chinese dramas?"],["kr","Or these Korean dramas?"],["film","Or these films?"]];
  return rows.map(([c,h])=>{const list=free.filter(e=>e.c===c);return list.length?rowHTML(h,list.map(e=>card(e,"ex")).join(""),{sub,key:"ex-"+c}):"";}).join("");
}
function listRowHTML(){
  const list=sortedTitles("list");if(!list.length)return"";
  return rowHTML("Our list",list.map(([id,d])=>card(d,"own",{id})).join(""),{sub:list.length+" to watch",extra:'<a class="link" href="#list">See all</a>'});
}

function homeHTML(){
  const live=S.gen&&!S.gen.done;
  const src=S.gen||S.recs;
  const n=tasteCount();
  const {hero,rows}=deriveRecs(src);
  let out="";
  if(hero)out+=heroHTML(hero,src);
  else if(live)out+=heroWaitHTML("Finding tonight's pick","Picking for "+S.gen.for);
  else if(!S.ready)out+=heroWaitHTML("Loading your picks","Couch Picks");
  else if(n===0)out+=onboardHTML();
  else out+=readyHTML(n);
  out+=tonightHTML(S.gen?null:S.recs);
  if(S.more){
    const items=S.more.items.filter(it=>{const st=statusOf(it.t);return !st||st==="list";});
    out+=rowHTML("More like "+S.more.title,items.map(it=>card(it,"rec")).join("")+(S.more.done?"":skelCards(Math.max(2,6-items.length))),{key:"more-live",extra:'<button class="link" data-act="clear-more">Hide</button>'});
  }
  let i=0;
  for(const [name,items] of rows){
    out+=rowHTML(name,items.map(it=>card(it,"rec")).join("")+(live&&i===rows.size-1?skelCards(2):""));
    if(i===0)out+=listRowHTML();
    i++;
  }
  if(!rows.size)out+=listRowHTML();
  if(live){const missing=Math.max(0,5-rows.size);for(let j=0;j<missing;j++)out+=rowHTML("Finding picks…",skelCards(7),{key:"skel-"+j});}
  if(!live&&n<10)out+=examplesHTML();
  return out;
}

function tasteHTML(){
  const ids=[...S.profiles.keys()];
  const by=S.form.by?S.form.by.filter(id=>S.profiles.has(id)):watchers();
  const seg=(act,list,cur,label)=>'<div class="seg" role="group" aria-label="'+label+'">'+list.map(([v,l])=>'<button type="button" id="a-'+act+'-'+v+'" data-act="'+act+'" data-v="'+v+'" aria-pressed="'+(cur===v)+'">'+esc(l)+'</button>').join("")+'</div>';
  const whoChips=ids.length>1?'<div class="field"><span class="flabel">Who watched it</span><div class="chips">'+ids.map(id=>'<button type="button" class="chip" id="a-who-'+esc(id)+'" data-act="fwho" data-id="'+esc(id)+'" aria-pressed="'+by.includes(id)+'">'+esc(S.profiles.get(id).name)+'</button>').join("")+'</div></div>':"";
  const counts=["loved","liked","nope"].map(s=>sortedTitles(s).length);
  let out='<div class="page"><section class="page-head"><h1>Our taste</h1><p>Everything you rate shapes the picks. '+counts[0]+' loved, '+counts[1]+' liked, '+counts[2]+' not for you.</p></section>';
  out+='<section class="panel" aria-labelledby="add-h"><h2 id="add-h">Add something you\'ve watched</h2>'+
    '<form class="add-form" data-form="add"><label for="add-title" class="sr">Show or film name</label><input id="add-title" type="text" autocomplete="off" placeholder="Show or film name" value="'+esc(S.form.add)+'"'+(S.busy.add?" disabled":"")+'>'+
    '<div class="field"><span class="flabel">Rating</span>'+seg("frate",[["loved","Loved it"],["liked","It was good"],["nope","Not for us"]],S.form.rate,"Rating")+'</div>'+
    '<div class="field"><span class="flabel">Type</span>'+seg("fkind",[["any","Not sure"],["movie","Film"],["series","Series"]],S.form.kind,"Type")+'</div>'+
    whoChips+
    '<button class="btn primary" type="submit"'+(S.busy.add?" disabled":"")+'>'+(S.busy.add?"Looking it up…":"Add")+'</button></form>'+
    '<details class="paste"'+(S.form.pasteOpen?" open":"")+'><summary>Paste a whole list</summary><p class="hint">Paste anything: a list, notes, or your viewing history. '+(sampleUsable()?"Claude picks out the titles and ":"Each line becomes a title, and they're ")+'added with the rating'+(ids.length>1?" and people":"")+' chosen above.</p><label for="paste-text" class="sr">List of titles</label><textarea id="paste-text" rows="5" placeholder="Hidden Love&#10;사랑의 불시착&#10;Go Ahead, Reply 1988, Hi Mom">'+esc(S.form.paste)+'</textarea><button class="btn" id="paste-go" data-act="paste-go"'+(S.busy.paste?" disabled":"")+'>'+(S.busy.paste?"Adding…":"Add them all")+'</button></details></section>';
  out+='<section class="panel" aria-labelledby="ppl-h"><h2 id="ppl-h">Who watches here</h2><div class="people">'+
    (ids.length?ids.map(id=>{const p=S.profiles.get(id);const sure=S.confirmDel===id;return '<span class="person"><span class="av" style="--h:'+hueOf(id,p)+'" aria-hidden="true">'+esc((p.name||"?")[0])+'</span>'+esc(p.name)+'<button class="x'+(sure?" sure":"")+'" id="pd-'+esc(id)+'" data-act="person-del" data-id="'+esc(id)+'" aria-label="Remove '+esc(p.name)+'">'+(sure?"Tap to remove":"Remove")+'</button></span>';}).join(""):'<p class="empty">No one yet. Add the people who watch together.</p>')+
    '</div><form class="person-form" data-form="person"><label for="person-name" class="sr">Name</label><input id="person-name" type="text" autocomplete="off" placeholder="Add a name" value="'+esc(S.form.person)+'"><button class="btn" type="submit">Add</button></form></section>';
  const group=(status,title,sub)=>{const list=sortedTitles(status);if(!list.length&&status==="skip")return"";return '<section class="group"><h2>'+title+' <span class="row-sub">'+list.length+'</span></h2>'+(sub?'<p class="gsub">'+sub+'</p>':"")+(list.length?'<div class="grid">'+list.map(([id,d])=>card(d,"own",{id,own:true})).join("")+'</div>':'<p class="empty">Nothing here yet.</p>')+'</section>';};
  out+=group("loved","Loved","The strongest signal. Picks lean hardest on these.");
  out+=group("liked","Liked","");
  out+=group("nope","Not for us","Picks steer away from anything too similar.");
  out+=group("skip","Skipped","Picks you said no to. Tap one to bring it back.");
  return out+'</div>';
}

function listHTML(){
  const list=sortedTitles("list");
  let out='<div class="page"><section class="page-head"><h1>Our list</h1><p>'+(list.length?list.length+(list.length===1?" title":" titles")+" waiting. Tap one when you've watched it to rate it.":"Nothing here yet. Tap + Our list on any pick.")+'</p>'+(list.length>1?'<button class="btn primary" data-act="spin">Can\'t decide? Pick one for us</button>':"")+'</section>';
  if(list.length)out+='<div class="grid">'+list.map(([id,d])=>card(d,"own",{id})).join("")+'</div>';
  else out+='<p class="empty">Your watchlist lives here. Add picks from <a href="#home" style="color:var(--accent)">Home</a>.</p>';
  return out+'</div>';
}

/* ---------- sheet ---------- */
function renderSheet(){
  const root=$("#sheet-root");
  if(!S.sheet){if(!root.hidden){root.hidden=true;root.innerHTML="";}document.body.classList.remove("locked");return;}
  const it=S.sheet.item;const hit=findByTitle(it.t);const d=hit?hit[1]:null;const st=d?d.status:null;
  const v=d?Object.assign({},it,Object.fromEntries(Object.entries(d).filter(([,x])=>x!=null&&x!==""&&!(Array.isArray(x)&&!x.length)))):it;
  const rated=st==="loved"||st==="liked"||st==="nope";
  const meta=[v.y,kindLabel(v.k),v.len].filter(Boolean).map(esc).join(" · ");
  const who=byOf(d);
  const ids=[...S.profiles.keys()];
  const rateBtns=[["loved","Loved it"],["liked","It was good"],["nope","Not for us"]].map(([r,l])=>'<button id="s-r-'+r+'" data-act="s-rate" data-v="'+r+'" aria-pressed="'+(st===r)+'">'+l+'</button>').join("");
  let status="";
  if(st)status='<p class="s-status">'+(st==="list"?"On your list":st==="skip"?"You skipped this":"You rated it <b>"+esc(RATE_LABEL[st])+"</b>")+(who.length?" · "+esc(who.join(", ")):"")+'</p>';
  const whoBlock=d&&ids.length>1?'<div><p class="flabel" style="margin-bottom:8px">Who watched it</p><div class="chips">'+ids.map(pid=>'<button class="chip" id="s-w-'+esc(pid)+'" data-act="s-who" data-id="'+esc(pid)+'" aria-pressed="'+((d.by||[]).includes(pid))+'">'+esc(S.profiles.get(pid).name)+'</button>').join("")+'</div></div>':"";
  const foot=[
    sampleUsable()?'<button id="s-more" class="link" data-act="s-more">More like this</button>':"",
    (!d||st==="list")?'<button id="s-skip" class="link" data-act="s-skip">Not interested</button>':"",
    d?'<button id="s-rm" class="link danger" data-act="s-remove">'+(S.sheet.confirm?"Tap again to confirm":st==="list"?"Remove from our list":st==="skip"?"Bring it back into picks":"Remove from our taste")+'</button>':""
  ].join("");
  root.hidden=false;document.body.classList.add("locked");
  root.innerHTML='<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="s-title">'+
    '<button class="x" id="s-x" data-act="s-close" aria-label="Close">×</button>'+
    '<div class="s-poster">'+poster(v)+'<div class="pic-tools"><label class="btn ghost pic-btn" for="pic-input" id="s-pic">'+(artFor(v)?"Change picture":"Add picture")+'</label><input type="file" id="pic-input" accept="image/*" class="sr">'+(artFor(v)?'<button class="link" id="s-pic-rm" data-act="pic-rm">Remove picture</button>':"")+'<p class="s-note">Screenshot the poster from MyDramaList or your streaming app, crop it, then add it here. You can also paste or drop an image.</p></div></div>'+
    '<div class="s-head"><h2 id="s-title">'+esc(v.t)+'</h2>'+(origOf(v)?'<p class="s-orig '+origOf(v).c+'" lang="'+origOf(v).c+'">'+esc(origOf(v).s)+'</p>':"")+'<p class="meta">'+(v.m&&!rated?'<span class="match">'+Math.round(v.m)+'% match</span>':"")+(v.r?'<span class="rate">MDL '+Number(v.r).toFixed(1)+'</span>':"")+'<span>'+meta+'</span></p>'+((v.g||[]).length?'<p class="genres" style="margin:0">'+esc(v.g.join(" · "))+'</p>':"")+'</div>'+
    '<div class="s-body">'+(v.why?'<p class="why">'+esc(v.why)+'</p>':"")+(v.r?'<p class="s-note">MDL is the MyDramaList score as Claude last knew it. Tap MyDramaList for today\'s score.</p>':"")+status+
    '<div class="actions">'+(rated?"":'<button id="s-list" class="btn'+(st==="list"?"":" primary")+'" data-act="s-list">'+(st==="list"?"✓ On our list":"+ Our list")+'</button>')+''+watchLinks(v,"s")+'</div>'+
    '<div><p class="flabel" style="margin-bottom:8px">'+(rated?"Your rating":"Seen it?")+'</p><div class="seg" role="group" aria-label="Rating">'+rateBtns+'</div></div>'+
    whoBlock+(foot?'<div class="s-foot">'+foot+'</div>':"")+'</div></div>';
}
function openSheet(k){const r=S.reg.get(k);if(!r)return;S.sheet={item:Object.assign({},r.item),src:r.src,confirm:false};render();const x=$("#s-x");if(x)x.focus({preventScroll:true});}
function closeSheet(){S.sheet=null;render();}

/* ---------- actions ---------- */
let toastT=0;
function toast(msg){const el=$("#toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove("show"),2800);}

function cleanItem(o){
  if(!o||typeof o.t!=="string"||!o.t.trim())return null;
  const m=Number(o.m);
  return{
    row:o.row?String(o.row).slice(0,70):"",
    t:o.t.trim().slice(0,120),
    zh:typeof o.zh==="string"&&HAN.test(o.zh)?o.zh.trim().slice(0,24):"",
    ko:typeof o.ko==="string"&&HANGUL.test(o.ko)?o.ko.trim().slice(0,24):"",
    r:Number.isFinite(Number(o.r))&&Number(o.r)>0&&Number(o.r)<=10?Math.round(Number(o.r)*10)/10:null,
    y:Number.isFinite(Number(o.y))&&Number(o.y)>1880?Math.round(Number(o.y)):null,
    k:o.k==="series"||o.k==="movie"?o.k:null,
    g:Array.isArray(o.g)?o.g.filter(x=>GENRES.includes(x)).slice(0,3):[],
    len:o.len?String(o.len).slice(0,24):"",
    m:Number.isFinite(m)?Math.max(0,Math.min(100,m)):null,
    why:noDash(o.why).slice(0,260)
  };
}
async function upsertTitle(it,status,by){
  const hit=findByTitle(it.t);
  if(hit){
    const [id,d]=hit;const add={status,at:Date.now()};
    const nb=[...new Set([...(d.by||[]),...(by||[])])];if(nb.length)add.by=nb;
    if(!d.y&&it.y)add.y=it.y;if(!d.zh&&it.zh&&HAN.test(it.zh))add.zh=it.zh;if(!d.ko&&it.ko&&HANGUL.test(it.ko))add.ko=it.ko;if(!d.r&&it.r)add.r=it.r;if(!d.k&&it.k)add.k=it.k;if((!d.g||!d.g.length)&&it.g&&it.g.length)add.g=it.g;
    return patch("titles/"+id,add);
  }
  const id=slug(it.t)+(it.y?"-"+it.y:"");
  const doc={t:it.t,zh:it.zh&&HAN.test(it.zh)?it.zh:"",ko:it.ko&&HANGUL.test(it.ko)?it.ko:"",r:it.r||null,y:it.y||null,k:it.k||null,g:it.g||[],len:it.len||"",m:it.m||null,why:it.why||"",status,by:by||[],at:Date.now()};
  const ok=await put("titles/"+id,doc);
  if(ok)buildIndex();
  return ok;
}
async function toggleList(it){
  if(!it)return;const hit=findByTitle(it.t);
  if(hit&&hit[1].status==="list"){if(await del("titles/"+hit[0]))toast("Removed from our list");return;}
  if(hit&&hit[1].status!=="skip"){toast("You've already rated this one");return;}
  if(await upsertTitle(it,"list",watchers()))toast("Added to our list");
}
async function rateItem(it,r){
  const hit=findByTitle(it.t);
  const by=hit&&(hit[1].by||[]).length?hit[1].by:watchers();
  if(await upsertTitle(it,r,by))toast("Saved as "+RATE_LABEL[r]+". Picks will learn from it.");
}
async function toggleWho(it,pid){
  const hit=findByTitle(it.t);if(!hit)return;
  const by=new Set(hit[1].by||[]);by.has(pid)?by.delete(pid):by.add(pid);
  await patch("titles/"+hit[0],{by:[...by]});
}

function sampleUsable(){return S.hasKey&&!S.sampleOff;}
async function getSample(){return S.hasKey?CPClaude.sample:null;}
function sampleMsg(e){
  const code=e&&e.code;
  if(code==="no_key")return"Add your Claude API key in Settings first.";
  if(code==="bad_key")return"Anthropic didn't take your Claude API key. Paste it again in Settings.";
  if(code==="no_credit")return"Your API credit has run out. Top it up in the Claude Console.";
  if(code==="rate_limited")return"Claude is busy right now. Try again in a minute.";
  if(code==="offline")return"No connection to Claude just now.";
  if(code==="invalid_json")return"The answer came back garbled. Try again.";
  if(code==="empty_completion")return"Claude gave no answer. Try again.";
  if(e&&e.message)return e.message;
  return"Something went wrong. Try again.";
}
function sampleFail(e,quiet){
  const code=e&&e.code;if(code==="cancelled")return;
  if(code==="bad_key"){S.keyBad=true;S.sampleNote="Anthropic didn't take your Claude API key. Paste it again in Settings.";}
  if(code==="workspace"||code==="forbidden"||code==="upstream_error")S.sampleNote=sampleMsg(e);
  if(!quiet)toast(sampleMsg(e));
  schedule();
}

function tasteLines(status,cap){
  return sortedTitles(status).slice(0,cap||150).map(([,d])=>{
    const bits=[d.y,d.k==="series"?"series":d.k==="movie"?"film":null].filter(Boolean).join(", ");
    const who=byOf(d);
    return "- "+d.t+(origOf(d)?" "+origOf(d).s:"")+(bits?" ("+bits+")":"")+(who.length?" ["+who.join(", ")+"]":"");
  });
}
function tasteBlock(){
  const sec=(label,status,cap)=>{const l=tasteLines(status,cap);return l.length?label+":\n"+l.join("\n")+"\n\n":"";};
  return sec("LOVED","loved")+sec("LIKED","liked")+sec("DIDN'T LIKE (steer away from anything too similar)","nope")+sec("ALREADY ON THEIR WATCHLIST (never suggest)","list")+sec("SAID NOT INTERESTED (never suggest)","skip")+(S.seen.length?"SUGGESTED RECENTLY (do not repeat):\n"+S.seen.slice(0,120).join("; ")+"\n\n":"");
}
const FORMAT_RULES=g=>'- Only real titles that have already been released. Nothing from any list above, and no repeats.\n- Use the English title most streaming services use. Mix recent and older titles.\n- "why" is one sentence of up to 20 words in Australian English, no dashes, linking the pick to their taste (name a title they rated where it helps).\n- "m" is a match score from 70 to 99.\n- "g" uses 1 to 3 of: '+GENRES.join(", ")+'.\n- "len" is like "1h 58m" for a film, or like "3 seasons" for a series.\n- "zh" is the original Chinese title in Chinese characters for a Chinese title; "ko" is the original Korean title in Hangul for a Korean title. Leave both out otherwise.\n- "r" is the MyDramaList rating as you know it.'+(g?"":"");

function buildPrompt(ids){
  const who=nameList(ids);const f=S.filters;const n=tasteCount();
  const kindText=f.kind==="movie"?"Films only":f.kind==="series"?"Series only":"Films or series";
  return "You choose what to watch for a household in Sydney, Australia. Make streaming-style recommendation rows based on their real taste below.\n\n"+
  "Watching tonight: "+who+".\n"+(ids.length>1?"Favour titles that suit everyone watching. Where their tastes differ, find the overlap.\n":"")+
  "Names in brackets show whose rating it is.\n\n"+tasteBlock()+
  (n<3?"Their list is short, so lean on popular, well-loved titles close to what they named.\n\n":"")+
  "Where from: "+(REGION_TEXT[f.lang]||REGION_TEXT.cnkr)+". "+STREAM+"\n"+(ERA_TEXT[f.era]||ERA_TEXT.modern)+".\n"+QUALITY+"\n"+
  "Tonight's filters: "+kindText+". "+MOOD_TEXT[f.mood||"any"]+". "+LEN_TEXT[f.len||"any"]+".\n\n"+
  "Give 1 hero pick, then 5 rows of 7 titles:\n"+
  '1. "Top picks for '+who+'"\n2. "Because you loved <one title from LOVED, or LIKED if none>"\n3. "Because you loved <a different title>"\n4. "Hidden gems" (well reviewed but less famous)\n5. A row you name yourself in under 5 words that fits tonight\'s filters\n\n'+
  "Rules:\n"+FORMAT_RULES()+"\n- Every pick must fit tonight's filters.\n\n"+
  "Reply with one JSON object per line and nothing else. No code fences, no numbering.\nFirst line, the hero:\n"+
  '{"hero":true,"t":"English title","zh":"中文名","y":2023,"k":"series","g":["Romance","Drama"],"len":"1 season","r":8.8,"m":96,"why":"..."}\n'+
  "Then one line per row item, in row order:\n"+
  '{"row":"Top picks for '+who+'","t":"English title","ko":"한국어 제목","y":2021,"k":"series","g":["Comedy","Romance"],"len":"1 season","r":8.6,"m":91,"why":"..."}';
}

function lineEater(onItem){
  let pending="";
  const eat=line=>{line=line.trim().replace(/,$/,"");if(!line||line.startsWith("```")||line[0]!=="{")return;try{onItem(JSON.parse(line));}catch(e){}};
  return{feed:({delta})=>{const parts=(pending+delta).split("\n");pending=parts.pop();parts.forEach(eat);},flush:()=>{if(pending)eat(pending);pending="";}};
}

async function generate(){
  if((S.gen&&!S.gen.done)||(S.more&&!S.more.done))return;
  if(!tasteCount()){toast("Rate at least one title first");return;}
  const sample=await getSample();if(!sample){toast("Add your Claude API key in Settings first.");return;}
  const ids=watchers();
  const g={ctl:new AbortController(),hero:null,items:[],done:false,for:nameList(ids),filters:Object.assign({},S.filters),count:0};
  S.gen=g;S.more=null;window.scrollTo({top:0,behavior:"smooth"});render();
  const seen=new Set();
  const eater=lineEater(o=>{
    const it=cleanItem(o);if(!it)return;const n=norm(it.t);
    if(seen.has(n)||statusOf(it.t)||(it.r&&it.r<8))return;seen.add(n);
    if(o.hero&&!g.hero)g.hero=it;else{if(!it.row)it.row="More picks";g.items.push(it);}
    g.count=seen.size;schedule();
  });
  let err=null;
  try{await sample(buildPrompt(ids),{signal:g.ctl.signal,cache:false,onText:eater.feed});}
  catch(e){err=e;}
  eater.flush();g.done=true;
  if(g.hero||g.items.length){
    const doc={at:Date.now(),for:g.for,filters:g.filters,hero:g.hero||null,items:g.items};
    S.recs=doc;S.gen=null;render();
    await put("recs/latest",doc);
    const titles=[...new Set([...(g.hero?[g.hero.t]:[]),...g.items.map(i=>i.t),...S.seen])].slice(0,200);
    S.seen=titles;put("recs/seen",{titles});
  }else{S.gen=null;render();}
  if(err)sampleFail(err,false);else if(S.sampleNote){S.sampleNote="";schedule();}
}

async function moreLike(item){
  if((S.gen&&!S.gen.done)||(S.more&&!S.more.done))return;
  const sample=await getSample();if(!sample){toast("Add your Claude API key in Settings first.");return;}
  const m={ctl:new AbortController(),title:item.t,items:[],done:false};
  S.more=m;if(S.view!=="home")location.hash="#home";render();
  setTimeout(()=>{const el=document.getElementById("shelf-more-live");if(el)el.parentElement.scrollIntoView({behavior:"smooth",block:"center"});},60);
  const who=nameList(watchers());
  const prompt="You choose what to watch for a household in Sydney, Australia. Watching: "+who+". Names in brackets show whose rating it is.\n\n"+tasteBlock()+
    'Suggest 8 titles for people who enjoyed "'+item.t+'"'+(item.y?" ("+item.y+(item.k?", "+(item.k==="series"?"series":"film"):"")+")":"")+", tuned to this household's taste. Films or series are both fine. Do not include \""+item.t+"\" itself.\nWhere from: "+(REGION_TEXT[S.filters.lang]||REGION_TEXT.cnkr)+". "+STREAM+"\n"+(ERA_TEXT[S.filters.era]||ERA_TEXT.modern)+".\n"+QUALITY+"\n\nRules:\n"+FORMAT_RULES()+
    '\n\nReply with one JSON object per line and nothing else. No code fences.\n{"t":"English title","zh":"中文名","y":2019,"k":"series","g":["Drama"],"len":"1 season","r":8.7,"m":94,"why":"..."}';
  const seen=new Set([norm(item.t)]);
  const eater=lineEater(o=>{const it=cleanItem(o);if(!it)return;const n=norm(it.t);if(seen.has(n)||statusOf(it.t)||(it.r&&it.r<8))return;seen.add(n);it.row="More like "+item.t;m.items.push(it);schedule();});
  let err=null;
  try{await sample(prompt,{signal:m.ctl.signal,cache:false,onText:eater.feed});}catch(e){err=e;}
  eater.flush();m.done=true;
  if(S.more!==m){return;}
  if(m.items.length){
    const row="More like "+item.t;
    const base=S.recs||{at:Date.now(),for:who,filters:Object.assign({},S.filters),hero:null,items:[]};
    const doc=Object.assign({},base,{items:[...m.items,...(base.items||[]).filter(i=>i.row!==row)].slice(0,140)});
    S.recs=doc;S.more=null;render();
    put("recs/latest",doc);
    const titles=[...new Set([...m.items.map(i=>i.t),...S.seen])].slice(0,200);S.seen=titles;put("recs/seen",{titles});
  }else{S.more=null;render();}
  if(err)sampleFail(err,false);else if(S.sampleNote){S.sampleNote="";schedule();}
}

async function lookup(raw,kind){
  const fallback={t:raw,y:null,k:kind==="any"?null:kind,g:[]};
  const sample=await getSample();if(!sample)return fallback;
  try{
    const r=await sample.json('Identify this film or TV series: "'+raw+'"'+(kind!=="any"?" (it is a "+(kind==="movie"?"film":"series")+")":"")+'. It may be a Chinese or Korean drama or film, typed in English, pinyin, Chinese characters, romanised Korean or Hangul. Pick the most likely match. Reply with only JSON like {"t":"English title","zh":"琅琊榜","y":2015,"k":"series","g":["Costume","Drama"]}. "zh" is the original Chinese title for a Chinese title and "ko" the original Hangul title for a Korean title; leave them out otherwise. "r" is its MyDramaList rating if you know it. "k" is "movie" or "series". "g" uses 1 to 3 of: '+GENRES.join(", ")+'. If you can\'t identify it, reply {"t":'+JSON.stringify(raw)+',"y":null,"k":null,"g":[]}.',{modelTier:"quick"});
    const it=cleanItem(r);if(it)return{t:it.t,zh:it.zh,ko:it.ko,r:it.r,y:it.y,k:it.k||fallback.k,g:it.g};
  }catch(e){sampleFail(e,true);}
  return fallback;
}

async function addTitle(which){
  const key=which==="quick"?"quick":"add";
  const raw=S.form[key].trim();if(!raw||S.busy[key])return;
  const rate=which==="quick"?"loved":S.form.rate;
  const by=which==="quick"?watchers():(S.form.by?S.form.by.filter(id=>S.profiles.has(id)):watchers());
  const pre=findByTitle(raw);
  if(pre){await upsertTitle(pre[1],rate,by);S.form[key]="";toast(pre[1].t+" updated to "+RATE_LABEL[rate]);render();return;}
  S.busy[key]=true;render();
  const info=await lookup(raw,which==="quick"?"any":S.form.kind);
  const ok=await upsertTitle(info,rate,by);
  S.busy[key]=false;if(ok){S.form[key]="";toast("Added "+info.t+" as "+RATE_LABEL[rate]);}
  render();const el=document.getElementById(which==="quick"?"quick-title":"add-title");if(el)el.focus({preventScroll:true});
}

async function pasteImport(){
  const text=S.form.paste.trim();if(!text||S.busy.paste)return;
  S.busy.paste=true;render();
  let list=[];
  const sample=await getSample();
  if(sample){
    try{
      const r=await sample.json('Below is some text listing films and TV series someone has watched. Pick out every film or series title (many will be Chinese or Korean dramas or films, written in English, pinyin, Chinese characters or Hangul). Reply with only a JSON array like [{"t":"English title","zh":"陈情令","y":2019,"k":"series","g":["Xianxia","Drama"]}]. "zh" is the original Chinese title for a Chinese title and "ko" the original Hangul title for a Korean title; leave them out otherwise. "r" is its MyDramaList rating if you know it. "k" is "movie" or "series". "g" uses 1 to 3 of: '+GENRES.join(", ")+'. Skip anything that is not a film or series.\n\nText:\n"""\n'+text.slice(0,20000)+'\n"""',{modelTier:"quick"});
      if(Array.isArray(r))list=r.map(cleanItem).filter(Boolean);
    }catch(e){sampleFail(e,true);}
  }
  if(!list.length)list=text.split(/\n|;|,\s+/).map(s=>s.replace(/^[\s\-*•\d.)]+/,"").trim()).filter(s=>s.length>1&&s.length<100).map(t=>({t,y:null,k:null,g:[]}));
  const uniq=[];const seen=new Set();for(const it of list){const n=norm(it.t);if(n&&!seen.has(n)){seen.add(n);uniq.push(it);}}
  const by=S.form.by?S.form.by.filter(id=>S.profiles.has(id)):watchers();
  let n=0;
  for(let i=0;i<Math.min(uniq.length,200);i+=4){const res=await Promise.all(uniq.slice(i,i+4).map(it=>upsertTitle(it,S.form.rate,by)));n+=res.filter(Boolean).length;}
  S.busy.paste=false;if(n){S.form.paste="";toast("Added "+n+(n===1?" title":" titles")+" as "+RATE_LABEL[S.form.rate]);}else toast("No titles found in that text");
  render();
}

async function addPerson(){
  const name=S.form.person.trim().slice(0,30);if(!name)return;
  const id=slug(name);
  if(S.profiles.has(id)){toast(name+" is already here");return;}
  const ok=await put("profiles/"+id,{name,hue:hash(id)%360,at:Date.now()});
  if(ok){S.form.person="";S.watching.add(id);store("cp.watching",[...S.watching]);toast("Added "+name);}
  render();
}
function toggleWatch(id){
  const w=new Set(watchers());
  if(w.has(id)){if(w.size===1){toast("Someone has to be watching");return;}w.delete(id);}else w.add(id);
  S.watching=w;store("cp.watching",[...w]);render();
}
function spin(){
  const list=sortedTitles("list");if(!list.length)return;
  const [id,d]=list[Math.floor(Math.random()*list.length)];
  S.reg.set("spin",{item:d,src:"own",id});openSheet("spin");
}

/* ---------- events ---------- */
document.addEventListener("click",e=>{
  if(e.target.id==="sheet-root"){closeSheet();return;}
  if(e.target.id==="settings-root"){closeSettings();return;}
  const el=e.target.closest("[data-act]");if(!el)return;
  const a=el.dataset.act,k=el.dataset.k,id=el.dataset.id,v=el.dataset.v;
  const it=S.sheet&&S.sheet.item;
  switch(a){
    case"watch":toggleWatch(id);break;
    case"add-person-nav":if(S.view!=="taste")location.hash="#taste";setTimeout(()=>{const p=$("#person-name");if(p){p.scrollIntoView({block:"center"});p.focus();}},80);break;
    case"kind":case"len":case"mood":case"lang":case"era":S.filters[a]=v;store("cp.filters",S.filters);render();break;
    case"go":generate();break;
    case"stop":if(S.gen)S.gen.ctl.abort();break;
    case"open":openSheet(k);break;
    case"quick-list":{const r=S.reg.get(k);if(r)toggleList(r.item);break;}
    case"frate":S.form.rate=v;render();break;
    case"fkind":S.form.kind=v;render();break;
    case"fwho":{const cur=new Set(S.form.by?S.form.by:watchers());cur.has(id)?cur.delete(id):cur.add(id);S.form.by=[...cur];render();break;}
    case"paste-go":pasteImport();break;
    case"person-del":if(S.confirmDel===id){S.confirmDel=null;del("profiles/"+id).then(ok=>{if(ok)toast("Removed");});}else S.confirmDel=id;render();break;
    case"spin":spin();break;
    case"clear-more":if(S.more){S.more.ctl.abort();S.more=null;}render();break;
    case"s-close":closeSheet();break;
    case"settings":openSettings();break;
    case"set-close":closeSettings();break;
    case"signin":signIn();break;
    case"local":useLocal();break;
    case"sync":CPStore.syncNow();toast("Checking OneDrive…");break;
    case"signout":signOut();break;
    case"key-save":saveKey();break;
    case"key-change":S.settings.editKey=true;S.form.key="";render();break;
    case"key-cancel":S.settings.editKey=false;S.settings.err="";render();break;
    case"key-remove":removeKey();break;
    case"key-test":testKey();break;
    case"pic-rm":if(it)del("art/"+artId(it.t)).then(ok=>{if(ok)toast("Picture removed");});break;
    case"s-list":if(it)toggleList(it);break;
    case"s-rate":if(it){const src=S.sheet.src;rateItem(it,v).then(()=>{if(src!=="own")closeSheet();});}break;
    case"s-who":if(it)toggleWho(it,id);break;
    case"s-skip":if(it){upsertTitle(it,"skip",watchers()).then(ok=>{if(ok)toast("Got it. That won't be suggested again.");});closeSheet();}break;
    case"s-more":if(it){const copy=Object.assign({},it);closeSheet();moreLike(copy);}break;
    case"s-remove":if(it){if(S.sheet.confirm){const hit=findByTitle(it.t);if(hit)del("titles/"+hit[0]);closeSheet();}else{S.sheet.confirm=true;render();}}break;
  }
});
document.addEventListener("submit",e=>{
  e.preventDefault();const f=e.target.dataset.form;
  if(f==="key"){saveKey();return;}
  if(f==="add")addTitle("add");else if(f==="quick")addTitle("quick");else if(f==="person")addPerson();
});
document.addEventListener("change",e=>{
  if(e.target&&e.target.id==="pic-input"&&S.sheet){const f=e.target.files&&e.target.files[0];setPicture(S.sheet.item,f);}
});
document.addEventListener("paste",e=>{
  if(!S.sheet)return;const items=[...((e.clipboardData&&e.clipboardData.files)||[])].filter(f=>/^image\//.test(f.type));
  if(items.length){e.preventDefault();setPicture(S.sheet.item,items[0]);}
});
document.addEventListener("dragover",e=>{if(S.sheet)e.preventDefault();});
document.addEventListener("drop",e=>{
  if(!S.sheet)return;e.preventDefault();const f=[...((e.dataTransfer&&e.dataTransfer.files)||[])].find(x=>/^image\//.test(x.type));
  if(f)setPicture(S.sheet.item,f);else toast("Drop a picture file, or save the image first and add it.");
});
document.addEventListener("input",e=>{
  const id=e.target.id;
  if(id==="add-title")S.form.add=e.target.value;else if(id==="quick-title")S.form.quick=e.target.value;
  else if(id==="paste-text")S.form.paste=e.target.value;else if(id==="key-input")S.form.key=e.target.value;else if(id==="person-name")S.form.person=e.target.value;
});
document.addEventListener("toggle",e=>{if(e.target&&e.target.matches&&e.target.matches("details.paste"))S.form.pasteOpen=e.target.open;},true);
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;if(S.settings)closeSettings();else if(S.sheet)closeSheet();});
function route(){const h=location.hash.slice(1);S.view=h==="taste"||h==="list"?h:"home";}
window.addEventListener("hashchange",()=>{route();S.confirmDel=null;window.scrollTo(0,0);render();});

/* ---------- sign-in, settings and start ---------- */
function gateHTML(){
  return '<section class="hero gate" style="--p1:#3a0c22;--p2:#4a381f"><div class="hero-bg" aria-hidden="true"></div><div class="hero-copy">'+
    '<p class="eyebrow">Couch Picks</p><h1 class="hero-title">Your watch list, in your pocket.</h1>'+
    '<p class="why">Sign in with the same Microsoft account as Loose Ends and Recomp. Your list lives in your OneDrive, so it\'s the same wherever you sign in.</p>'+
    (S.authErr?'<p class="set-err">'+esc(S.authErr)+'</p>':"")+
    '<div class="actions"><button class="btn primary big" data-act="signin">Sign in with Microsoft</button><button class="btn ghost" data-act="local">Use without signing in</button></div></div>'+
    stackHTML([ex("Hidden Love"),ex("Crash Landing on You"),ex("Hero")])+'</section>';
}
function syncLine(){
  const sy=S.sync;
  if(S.local)return"Not signed in, so your list is only on this phone.";
  if(sy.state==="syncing")return"Saving to OneDrive…";
  if(sy.state==="offline")return"No connection. Changes are kept on this phone and sent when you're back online.";
  if(sy.err)return sy.err;
  if(sy.at)return"In step with your OneDrive as of "+ago(sy.at)+".";
  return"Not synced yet.";
}
function settingsHTML(){
  const u=CPAuth.user(),signed=CPAuth.signedIn(),st=S.settings;
  const where=S.keySource==="file"?"Using the key from your marking scripts' config.json in OneDrive, the same one Atlas on the laptop uses."
    :S.keySource==="pasted"?"Using the key you pasted on this phone."+(CPAuth.signedIn()?" Remove it to use the one in your marking scripts' config.json instead.":""):"";
  const test=st.test?'<p class="'+(st.test.ok?"set-ok":"set-err")+'">'+esc(st.test.ok?"Checked just now: Claude answered, so new picks will work.":st.test.why)+'</p>':"";
  const keyBlock=S.hasKey&&!st.editKey
    ?'<p class="set-line">'+esc(where)+(S.keyBad?" Anthropic didn't take it last time.":"")+'</p>'+test+
     '<div class="actions"><button class="btn" data-act="key-test"'+(st.busy?" disabled":"")+'>'+(st.busy?"Checking…":"Check it works")+'</button><button class="btn ghost" data-act="key-change">'+(S.keySource==="pasted"?"Change key":"Use a different key")+'</button>'+(S.keySource==="pasted"?'<button class="btn ghost" data-act="key-remove">Remove</button>':"")+'</div>'
    :'<p class="s-note">New picks, title look-ups and pasted lists use Claude through your own API key. Signed in, the app reads it from your marking scripts\' config.json in OneDrive, like Atlas does. Or paste one here: it stays on this phone and only goes to Anthropic.</p>'+
     '<form class="key-form" data-form="key"><label for="key-input" class="sr">Claude API key</label><input id="key-input" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="sk-ant-…" value="'+esc(S.form.key)+'"'+(st.busy?" disabled":"")+'>'+
     '<div class="actions"><button class="btn primary" type="submit"'+(st.busy?" disabled":"")+'>'+(st.busy?"Checking…":"Save key")+'</button>'+(S.hasKey?'<button class="btn ghost" type="button" data-act="key-cancel">Cancel</button>':"")+'</div></form>'+
     (st.err?'<p class="set-err">'+esc(st.err)+'</p>':"");
  return '<div class="sheet set-sheet" role="dialog" aria-modal="true" aria-labelledby="set-title"><button class="x" id="set-x" data-act="set-close" aria-label="Close">×</button>'+
    '<h2 id="set-title">Settings</h2>'+
    '<section class="set-sec"><p class="flabel">Your list</p><p class="set-line">'+(signed?"Signed in as <b>"+esc((u&&u.name)||"you")+"</b>"+(u&&u.hint?" · "+esc(u.hint):""):"Not signed in.")+'</p><p class="s-note">'+esc(syncLine())+'</p>'+
    '<div class="actions">'+(signed?'<button class="btn" data-act="sync">Sync now</button><button class="btn ghost" data-act="signout">Sign out</button>':'<button class="btn primary" data-act="signin">Sign in with Microsoft</button>')+'</div></section>'+
    '<section class="set-sec"><p class="flabel">Claude API key</p>'+keyBlock+'</section>'+
    '<p class="s-note set-ver">Couch Picks '+esc((window.CP_CONFIG||{}).version||"")+'</p></div>';
}
function renderSettings(){
  const root=$("#settings-root");
  if(!S.settings){if(!root.hidden){root.hidden=true;root.innerHTML="";}if(!S.sheet)document.body.classList.remove("locked");return;}
  root.hidden=false;document.body.classList.add("locked");
  root.innerHTML=settingsHTML();
}
function openSettings(){S.settings={editKey:false,busy:false,err:"",test:null};S.form.key="";render();const x=$("#set-x");if(x)x.focus({preventScroll:true});}
function closeSettings(){S.settings=null;render();}
async function saveKey(){
  const k=S.form.key.trim();if(!k||!S.settings||S.settings.busy)return;
  if(!/^sk-ant-/.test(k)){S.settings.err="That doesn't look like a Claude API key. It starts with sk-ant-.";render();return;}
  S.settings.busy=true;S.settings.err="";render();
  const res=await CPClaude.checkKey(k);
  if(!S.settings)return;
  S.settings.busy=false;
  if(!res.ok){S.settings.err=res.why;render();return;}
  await CPClaude.setKey(k);
  S.hasKey=true;S.keySource="pasted";S.keyBad=false;S.sampleNote="";S.form.key="";S.settings.editKey=false;S.settings.test={ok:true};
  toast("Key saved. New picks are ready when you are.");render();
}
async function refreshKey(){
  const info=await CPClaude.keyInfo().catch(()=>({key:"",source:""}));
  S.hasKey=!!info.key;S.keySource=info.source;
}
async function removeKey(){
  await CPClaude.setKey(null);S.keyBad=false;S.settings.editKey=false;S.settings.test=null;
  await CPClaude.refreshFileKey().catch(()=>{});await refreshKey();
  toast(S.keySource==="file"?"Pasted key removed. Using the one in your marking scripts' config.json.":"Key removed from this phone");render();
}
async function testKey(){
  if(!S.settings||S.settings.busy)return;
  S.settings.busy=true;S.settings.test=null;render();
  const k=await CPClaude.getKey();
  const res=await CPClaude.checkKey(k);
  if(!S.settings)return;
  S.settings.busy=false;S.settings.test=res;
  if(res.ok){S.keyBad=false;S.sampleNote="";}
  render();
}
async function loadFileKey(){
  await CPClaude.refreshFileKey().catch(()=>{});
  const had=S.hasKey;await refreshKey();
  if(had!==S.hasKey||S.settings)render();
}
function signIn(){
  CPAuth.signIn().catch(e=>{S.authErr=e&&e.code==="not_configured"?"Sign-in isn't set up in this copy of the app.":"Couldn't start the sign-in. Try again.";S.gate=!CPAuth.signedIn()&&!S.local;render();});
}
function useLocal(){store("cp.localOnly",true);S.local=true;S.gate=false;S.authErr="";render();}
function signOut(){
  CPAuth.signOut();CPStore.forgetRemote();store("cp.localOnly",false);
  S.local=false;S.gate=true;S.settings=null;S.sync.state="idle";S.sync.err="";
  toast("Signed out. Your list stays on this phone.");render();
}

async function boot(){
  route();
  document.body.classList.add("intro");setTimeout(()=>document.body.classList.remove("intro"),1800);
  CPStore.attach(S,schedule);
  render();
  await CPStore.loadLocal().catch(()=>false);
  await refreshKey();
  let fin=null;
  try{fin=await CPAuth.finish();}catch(e){fin={error:(e&&e.message)||"The sign-in didn't finish. Try again."};}
  if(fin&&fin.error)S.authErr=fin.error;
  if(CPAuth.signedIn()){S.local=false;S.gate=false;store("cp.localOnly",false);CPStore.start();loadFileKey();}
  else if(load("cp.localOnly",false)){S.local=true;S.gate=false;}
  else S.gate=true;
  S.ready=true;render();
  if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});
}
boot();
})();
