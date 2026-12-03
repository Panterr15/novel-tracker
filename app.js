var LOCAL=false;
function localDoc(k){return{get:function(){var v=null;try{v=localStorage.getItem(k)}catch(e){}return Promise.resolve({exists:v!=null,data:function(){return JSON.parse(v)}})},set:function(o){try{localStorage.setItem(k,JSON.stringify(o));return Promise.resolve()}catch(e){return Promise.reject(e)}}}}
var S={novels:[],logs:[],ideas:[]},ref=null,tab="home",timer=null,armed=null;
var STATUS=["ไอเดีย","วางพล็อต","กำลังเขียน","รีไรต์","จบแล้ว"],ITYPE=["พล็อต","ฉากเด็ด","บทพูด","ตัวละคร","ชื่อเรื่อง"];
function $(i){return document.getElementById(i)}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function nid(){return Math.random().toString(36).slice(2,9)}
function ymd(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function today(){return ymd(new Date())}
function num(v){var n=parseInt(v,10);return isNaN(n)||n<0?0:n}
function fmt(n){return n.toLocaleString("th-TH")}
function safeUrl(u){return /^https:\/\//.test(u||"")?u:""}
function flash(t){var e=$("toast");e.textContent=t;e.className="on";setTimeout(function(){e.className=""},1800)}
function save(){clearTimeout(timer);timer=setTimeout(function(){if(!ref)return;
  ref.set(JSON.parse(JSON.stringify(S))).then(function(){flash("บันทึกแล้ว")}).catch(function(){flash("บันทึกไม่ได้ (บัญชีนี้อาจดูได้อย่างเดียว)")})},500)}
function words(n){return (n.base||0)+S.logs.filter(function(l){return l.novel===n.id}).reduce(function(a,l){return a+l.words},0)}
function pct(n){return n.goal?Math.min(100,Math.round(words(n)/n.goal*100)):0}
function novelName(id){var n=S.novels.filter(function(x){return x.id===id})[0];return n?n.title:"ไม่ระบุเรื่อง"}
function novelOpts(sel){return '<option value="">ไม่ระบุเรื่อง</option>'+S.novels.map(function(n){return '<option value="'+esc(n.id)+'"'+(n.id===sel?" selected":"")+'>'+esc(n.title)+'</option>'}).join("")}
function dayWords(d){return S.logs.filter(function(l){return l.date===d}).reduce(function(a,l){return a+l.words},0)}
function streak(){var d=new Date(),c=0;if(!dayWords(ymd(d)))d.setDate(d.getDate()-1);
  while(dayWords(ymd(d))>0){c++;d.setDate(d.getDate()-1)}return c}
function weekWords(){var t=0,d=new Date();for(var i=0;i<7;i++){t+=dayWords(ymd(d));d.setDate(d.getDate()-1)}return t}
function bar(n){return '<div class="meter"><i style="width:'+pct(n)+'%"></i></div><div class="mut">'+fmt(words(n))+(n.goal?" / "+fmt(n.goal)+" คำ ("+pct(n)+"%)":" คำ · ยังไม่ได้ตั้งเป้าหมาย หลอดจะเริ่มขยับเมื่อตั้งเป้าหมายคำ")+'</div>'}

function vHome(){
  var act=S.novels.filter(function(n){return n.status!=="จบแล้ว"});
  return '<div class="stats"><div class="card"><b>'+streak()+'</b><span>วันติดต่อกัน</span></div><div class="card"><b>'+fmt(dayWords(today()))+'</b><span>คำวันนี้</span></div><div class="card"><b>'+fmt(weekWords())+'</b><span>คำ 7 วันล่าสุด</span></div></div>'
  +'<h2>เรื่องที่กำลังทำ</h2>'+(act.length?act.map(function(n){return '<div class="card"><div class="top"><h3>'+esc(n.title)+'</h3><span class="mut">'+esc(n.status)+'</span></div>'+bar(n)+'</div>'}).join(""):'<p class="empty">ยังไม่มีเรื่องที่กำลังเขียน เพิ่มได้ที่แท็บ นิยาย</p>')
  +'<h2>จดคำวันนี้</h2>'+logForm();
}
function logForm(){return '<div class="card"><div class="row"><label>วันที่<input type="date" id="lDate" value="'+today()+'"></label><label>เรื่อง<select id="lNovel">'+novelOpts(S.novels.length?S.novels[0].id:"")+'</select></label><label>จำนวนคำ<input type="number" min="0" id="lWords"></label><label>เวลา (นาที)<input type="number" min="0" id="lMins"></label><label class="w">บันทึกสั้นๆ<input id="lNote" maxlength="200"></label><button class="btn" data-act="addLog">บันทึก</button></div></div>'}
function vNovels(){
  return '<h2>เพิ่มนิยาย</h2><div class="card"><div class="row"><label>ชื่อเรื่อง<input id="nTitle" maxlength="100"></label><label>เป้าหมาย (คำ)<input type="number" min="0" id="nGoal"></label><label>เขียนไว้แล้วก่อนใช้สมุดนี้ (คำ)<input type="number" min="0" id="nBase"></label><label class="w">ลิงก์บอร์ด Miro (ถ้ามี)<input id="nMiro" placeholder="https://miro.com/..."></label><button class="btn" data-act="addNovel">เพิ่ม</button></div></div>'
  +'<h2>นิยายทั้งหมด</h2>'+(S.novels.length?S.novels.map(function(n){var m=safeUrl(n.miro);
   return '<div class="card"><div class="top"><h3>'+esc(n.title)+'</h3><div class="row"><select data-st="'+esc(n.id)+'" aria-label="สถานะ">'+STATUS.map(function(s){return '<option'+(s===n.status?" selected":"")+'>'+s+'</option>'}).join("")+'</select><button class="btn ghost" data-act="del" data-k="novels" data-id="'+esc(n.id)+'">'+(armed==="novels"+n.id?"ยืนยันลบ":"ลบ")+'</button></div></div>'+bar(n)+(m?'<p class="mut"><a href="'+esc(m)+'" target="_blank" rel="noopener">เปิดบอร์ด Miro</a></p>':"")+'</div>'}).join(""):'<p class="empty">ยังไม่มีนิยาย</p>');
}
function vLog(){
  var ls=S.logs.slice().sort(function(a,b){return a.date<b.date?1:-1}).slice(0,40);
  return '<h2>จดคำ</h2>'+logForm()+'<h2>ประวัติล่าสุด</h2>'+(ls.length?ls.map(function(l){return '<div class="card"><div class="top"><div><b>'+esc(l.date)+'</b> · '+esc(novelName(l.novel))+'<div class="mut">'+fmt(l.words)+' คำ'+(l.mins?" · "+fmt(l.mins)+" นาที":"")+'</div>'+(l.note?'<div>'+esc(l.note)+'</div>':"")+'</div><button class="btn ghost" data-act="del" data-k="logs" data-id="'+esc(l.id)+'">'+(armed==="logs"+l.id?"ยืนยันลบ":"ลบ")+'</button></div></div>'}).join(""):'<p class="empty">ยังไม่มีบันทึก</p>');
}
function vIdeas(){
  return '<h2>จดไอเดีย</h2><div class="card"><div class="row"><label class="w">ไอเดีย<textarea id="iText" rows="2" maxlength="500"></textarea></label><label>ประเภท<select id="iType">'+ITYPE.map(function(t){return '<option>'+t+'</option>'}).join("")+'</select></label><label>ความน่าสนใจ<select id="iStar"><option>5</option><option>4</option><option selected>3</option><option>2</option><option>1</option></select></label><label>เรื่อง<select id="iNovel">'+novelOpts("")+'</select></label><label class="w">ลิงก์ภาพหรือบอร์ด (ถ้ามี)<input id="iLink" placeholder="https://..."></label><button class="btn" data-act="addIdea">เก็บไอเดีย</button></div></div>'
  +'<h2>กล่องไอเดีย</h2>'+(S.ideas.length?S.ideas.slice().reverse().map(function(i){var u=safeUrl(i.link);
   return '<div class="card"><div class="top"><div><div>'+esc(i.text)+'</div><div class="mut">'+esc(i.type)+' · '+"★".repeat(i.star)+' · '+esc(novelName(i.novel))+'</div>'+(u?'<div class="mut"><a href="'+esc(u)+'" target="_blank" rel="noopener">เปิดลิงก์</a></div>':"")+'</div><div class="row"><select data-is="'+esc(i.id)+'" aria-label="สถานะ">'+["ใหม่","กำลังพัฒนา","ใช้แล้ว","ทิ้ง"].map(function(s){return '<option'+(s===i.status?" selected":"")+'>'+s+'</option>'}).join("")+'</select><button class="btn ghost" data-act="del" data-k="ideas" data-id="'+esc(i.id)+'">'+(armed==="ideas"+i.id?"ยืนยันลบ":"ลบ")+'</button></div></div></div>'}).join(""):'<p class="empty">ยังไม่มีไอเดีย</p>');
}
var B={items:[]},bref=null,bd='',bt=null,zi=1,drag=null,ncol='#fff1a8';
var NC=['#fff1a8','#ffd1dc','#cde8ff','#d4f5d0','#e6d9ff','#ffe0b8'];
function bsave(){clearTimeout(bt);bt=setTimeout(function(){if(!bref)return;bref.set(JSON.parse(JSON.stringify(B))).then(function(){flash('บันทึกแล้ว')}).catch(function(){flash('บันทึกไม่ได้')})},500)}
function host(u){try{return new URL(u).hostname}catch(e){return u}}
function vIdeas(){
 return '<h2>บอร์ดไอเดีย</h2><div class="tools"><label>บอร์ดของเรื่อง<select id="bSel">'+novelOpts(bd).replace('ไม่ระบุเรื่อง','บอร์ดรวม')+'</select></label><div class="dots" role="group" aria-label="สีโพสอิท">'+NC.map(function(c){return '<button data-b="col" data-c="'+c+'" style="background:'+c+'" class="'+(c===ncol?'on':'')+'" aria-label="สี '+c+'"></button>'}).join('')+'</div><button class="btn" data-b="note">+ โพสอิท</button><input type="color" id="bCol" value="#c9a063" aria-label="เลือกสี" style="width:46px;padding:2px"><button class="btn ghost" data-b="sw">+ การ์ดสี</button><button class="btn ghost" data-b="img">+ รูป</button><input type="file" id="bFile" accept="image/*" hidden></div><div class="tools"><label style="flex:1 1 260px">ลิงก์ภาพหรือบอร์ด<input id="bUrl" placeholder="https://..."></label><button class="btn ghost" data-b="link">+ ลิงก์</button></div><div class="tools"><button class="btn ghost" data-b="zo" aria-label="ซูมออก">−</button><span id="zl" class="mut">100%</span><button class="btn ghost" data-b="zi" aria-label="ซูมเข้า">+</button><button class="btn ghost" data-b="zr">รีเซ็ตซูม</button></div><p class="mut" style="margin:0 0 8px">เลื่อนล้อเมาส์เพื่อซูม · คลิกขวาค้างแล้วลากเพื่อเลื่อนบอร์ด · คลุมดำข้อความในโพสอิทแล้วเลือกขนาด ฟอนต์ สี ได้เฉพาะส่วนนั้น</p><div class="tools" id="fmt" hidden><label style="flex:0 0 120px">ขนาดตัวอักษร<select id="fSize"><option>12</option><option>14</option><option>15</option><option>18</option><option>22</option><option>28</option><option>36</option></select></label><label style="flex:0 1 190px">ฟอนต์<select id="fFont"><option value="">มาตรฐาน</option><option value="Mali,cursive">ลายมือ</option><option value="Sarabun,sans-serif">เรียบ</option><option value="Noto Serif Thai,serif">มีหัว</option></select></label><label style="flex:0 0 90px">สีตัวอักษร<input type="color" id="fCol" value="#2b2a33" style="padding:2px"></label></div><div class="board"><div id="zw"><div class="canvas" id="cv"></div></div></div><p class="mut">ลากที่แถบด้านบนของการ์ดเพื่อย้าย พิมพ์ในโพสอิทได้เลย</p>';
}
function itemHtml(i){var b,bg='#fffdf9';
 if(i.t==='note'){bg=i.color;b='<div class="ed" contenteditable="true" role="textbox" data-tx="'+esc(i.id)+'" style="font-size:'+(i.fs||15)+'px;font-family:'+esc(i.ff||'')+';color:'+esc(i.tc||'#2b2a33')+';height:'+(i.h||120)+'px" aria-label="โพสอิท">'+(i.html!=null?clean(i.html):esc(i.text||''))+'</div>'}
 else if(i.t==='swatch'){b='<div style="height:90px;background:'+esc(i.color)+'"></div><div class="mut" style="padding:6px 8px">'+esc(i.color)+'</div>'}
 else if(i.t==='img'){b='<img src="'+esc(i.src)+'" alt="ภาพอ้างอิง" style="width:100%;display:block">'}
 else{b='<div style="padding:12px;word-break:break-all"><a href="'+esc(safeUrl(i.url))+'" target="_blank" rel="noopener">'+esc(host(i.url))+'</a></div>'}
 return '<div class="it" data-id="'+esc(i.id)+'" style="left:'+i.x+'px;top:'+i.y+'px;width:'+(i.w||190)+'px;background:'+esc(bg)+'"><div class="hd"><button data-b="del" data-id="'+esc(i.id)+'" aria-label="ลบ">×</button></div>'+b+'<div class="rz"></div></div>'}
var zm=1,sel=null,lr=null,led=null,pan=null;
function clean(h){var d=new DOMParser().parseFromString('<body>'+h,'text/html').body;
 (function w(n){Array.from(n.childNodes).forEach(function(c){if(c.nodeType===3)return;
  if(c.nodeType!==1||!/^(SPAN|B|I|BR|DIV|FONT)$/.test(c.tagName)){c.remove();return}
  var st=c.style,k={fontSize:st.fontSize,fontFamily:st.fontFamily,color:st.color,fontWeight:st.fontWeight,fontStyle:st.fontStyle};
  while(c.attributes.length)c.removeAttribute(c.attributes[0].name);
  Object.keys(k).forEach(function(p){if(k[p]&&/^[\w\s#,.()%'\"-]+$/.test(k[p]))c.style[p]=k[p]});
  w(c)})})(d);return d.innerHTML}
function saveEd(ed){var i=B.items.filter(function(x){return x.id===ed.dataset.tx})[0];if(i){i.html=clean(ed.innerHTML);bsave()}}
document.addEventListener('selectionchange',function(){var s=getSelection();if(!s.rangeCount)return;var n=s.anchorNode,el=n&&(n.nodeType===1?n:n.parentElement),ed=el&&el.closest&&el.closest('.ed');if(ed){led=ed;lr=s.getRangeAt(0).cloneRange()}});
function fmtChange(w){var i=B.items.filter(function(x){return x.id===sel})[0];if(!i)return;
 var val=w==='fSize'?$('fSize').value:w==='fFont'?$('fFont').value:$('fCol').value;
 if(led&&lr&&!lr.collapsed&&led.dataset.tx===sel&&document.contains(led)){
  led.focus();var s=getSelection();s.removeAllRanges();s.addRange(lr);document.execCommand('styleWithCSS',false,true);
  if(w==='fSize'){document.execCommand('fontSize',false,'7');led.querySelectorAll('span').forEach(function(sp){if(sp.style.fontSize==='xxx-large')sp.style.fontSize=val+'px'})}
  else if(w==='fFont')document.execCommand('fontName',false,val||'IBM Plex Sans Thai');
  else document.execCommand('foreColor',false,val);
  saveEd(led);return}
 var ed=document.querySelector('.it[data-id="'+sel+'"] .ed');
 if(w==='fSize'){i.fs=num(val)||15;if(ed)ed.style.fontSize=i.fs+'px'}else if(w==='fFont'){i.ff=val;if(ed)ed.style.fontFamily=val}else{i.tc=val;if(ed)ed.style.color=val}
 bsave()}
document.addEventListener('paste',function(e){var ed=e.target.closest&&e.target.closest('.ed');if(!ed)return;e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text'))});
document.addEventListener('contextmenu',function(e){if(e.target.closest&&e.target.closest('.board'))e.preventDefault()});
document.addEventListener('pointerdown',function(e){if(e.button!==2)return;var bx=e.target.closest&&e.target.closest('.board');if(!bx)return;pan={bx:bx,x:e.clientX,y:e.clientY,sl:bx.scrollLeft,st:bx.scrollTop};e.preventDefault()});
document.addEventListener('pointermove',function(e){if(!pan)return;pan.bx.scrollLeft=pan.sl-(e.clientX-pan.x);pan.bx.scrollTop=pan.st-(e.clientY-pan.y)});
document.addEventListener('pointerup',function(){pan=null});
document.addEventListener('pointercancel',function(){pan=null});
document.addEventListener('wheel',function(e){var bx=e.target.closest&&e.target.closest('.board');if(!bx)return;e.preventDefault();
 var r=bx.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top,px=(bx.scrollLeft+mx)/zm,py=(bx.scrollTop+my)/zm;
 zm=Math.min(2,Math.max(.4,Math.round(zm*(e.deltaY<0?1.1:1/1.1)*100)/100));applyZoom();bx.scrollLeft=px*zm-mx;bx.scrollTop=py*zm-my},{passive:false});
function applyZoom(){var cv=$('cv'),zw=$('zw');if(!cv)return;fitBoard();var bx=document.querySelector('.board');zm=Math.max(zm,bx.clientWidth/3200,bx.clientHeight/2000);cv.style.transform='scale('+zm+')';zw.style.width=Math.round(3200*zm)+'px';zw.style.height=Math.round(2000*zm)+'px';$('zl').textContent=Math.round(zm*100)+'%'}
function selItem(id){sel=id;document.querySelectorAll('.it').forEach(function(x){x.classList.toggle('sel',x.dataset.id===id)});var f=$('fmt');if(!f)return;var i=B.items.filter(function(x){return x.id===id})[0];if(i&&i.t==='note'){f.hidden=false;$('fSize').value=String(i.fs||15);$('fFont').value=i.ff||'';$('fCol').value=i.tc||'#2b2a33'}else f.hidden=true}
function fmtChangeOld(){var i=B.items.filter(function(x){return x.id===sel})[0];if(!i)return;i.fs=num($('fSize').value)||15;i.ff=$('fFont').value;i.tc=$('fCol').value;var ta=document.querySelector('.it[data-id="'+sel+'"] textarea');if(ta){ta.style.fontSize=i.fs+'px';ta.style.fontFamily=i.ff;ta.style.color=i.tc}bsave()}
document.addEventListener('change',function(e){if(/^f(Size|Font|Col)$/.test(e.target.id))fmtChange(e.target.id)});

function drawBoard(){var cv=$('cv');if(!cv)return;cv.innerHTML=B.items.filter(function(i){return (i.novel||'')===bd}).map(itemHtml).join('');
 $('bSel').onchange=function(){bd=this.value;drawBoard()};applyZoom();selItem(sel)}
function addItem(o){var bx=document.querySelector('.board'),n=B.items.length;o.id=nid();o.novel=bd;o.x=Math.round(bx.scrollLeft/zm)+30+(n%6)*34;o.y=Math.round(bx.scrollTop/zm)+30+(n%5)*34;B.items.push(o);bsave();drawBoard()}
document.addEventListener('click',function(e){var t=e.target.closest('[data-b]');if(!t)return;var a=t.dataset.b;
 if(a==='col'){ncol=t.dataset.c;document.querySelectorAll('[data-b="col"]').forEach(function(x){x.classList.toggle('on',x===t)})}
 if(a==='note')addItem({t:'note',color:ncol,text:''});
 if(a==='sw')addItem({t:'swatch',color:$('bCol').value});
 if(a==='link'){var u=$('bUrl').value.trim();if(!safeUrl(u)){flash('ลิงก์ต้องขึ้นต้นด้วย https://');return}addItem({t:'link',url:u});$('bUrl').value=''}
 if(a==='img')$('bFile').click();
 if(a==='zi'||a==='zo'||a==='zr'){zm=a==='zr'?1:Math.min(2,Math.max(.4,Math.round((zm+(a==='zi'?.1:-.1))*10)/10));applyZoom()}
 if(a==='del'){var id=t.dataset.id;if(t.dataset.arm!==id){t.dataset.arm=id;t.textContent='ลบ?';setTimeout(function(){t.dataset.arm='';t.textContent='×'},2000);return}B.items=B.items.filter(function(x){return x.id!==id});bsave();drawBoard()}
});
document.addEventListener('change',function(e){if(e.target.id!=='bFile')return;var f=e.target.files[0];e.target.value='';if(!f)return;
 var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var s=Math.min(1,220/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);var d=c.toDataURL('image/jpeg',.6);
  if(JSON.stringify(B).length+d.length>200000){flash('บอร์ดเต็ม ลบรูปบางอันก่อน');return}addItem({t:'img',src:d})};im.src=r.result};r.readAsDataURL(f)});
document.addEventListener('input',function(e){var ed=e.target.closest&&e.target.closest('.ed');if(ed)saveEd(ed)});
document.addEventListener('pointerdown',function(e){if(e.button===2)return;var it=e.target.closest('.it');if(it)selItem(it.dataset.id);else if(e.target.closest('.board'))selItem(null);
 var rzh=e.target.closest('.rz');if(rzh){var it2=rzh.parentNode,ta0=it2.querySelector('.ed');drag={rz:1,el:it2,id:it2.dataset.id,x0:e.clientX,y0:e.clientY,w0:it2.offsetWidth,h0:ta0?ta0.offsetHeight:0};rzh.setPointerCapture(e.pointerId);e.preventDefault();return}
 var h=e.target.closest('.hd');if(!h||e.target.closest('button'))return;var el=h.parentNode,r=$('cv').getBoundingClientRect();
 drag={el:el,id:el.dataset.id,dx:(e.clientX-r.left)/zm-el.offsetLeft,dy:(e.clientY-r.top)/zm-el.offsetTop};el.style.zIndex=++zi;h.setPointerCapture(e.pointerId);e.preventDefault()});
document.addEventListener('pointermove',function(e){if(!drag)return;
 if(drag.rz){var w=Math.max(110,Math.round(drag.w0+(e.clientX-drag.x0)/zm));drag.el.style.width=w+'px';drag.w=w;var ta=drag.el.querySelector('.ed');if(ta){var hh=Math.max(60,Math.round(drag.h0+(e.clientY-drag.y0)/zm));ta.style.height=hh+'px';drag.h=hh}return}
 var r=$('cv').getBoundingClientRect();drag.x=Math.max(0,Math.round((e.clientX-r.left)/zm-drag.dx));drag.y=Math.max(0,Math.round((e.clientY-r.top)/zm-drag.dy));drag.el.style.left=drag.x+'px';drag.el.style.top=drag.y+'px'});
document.addEventListener('pointerup',function(){if(!drag)return;
 if(drag.rz){B.items.forEach(function(i){if(i.id===drag.id){if(drag.w)i.w=drag.w;if(drag.h)i.h=drag.h}});bsave();drag=null;return}if(drag.x!=null){B.items.forEach(function(i){if(i.id===drag.id){i.x=drag.x;i.y=drag.y}});bsave()}drag=null});
function fitBoard(){var bx=document.querySelector('.board');if(!bx)return;$('app').classList.add('full');bx.style.height=Math.max(300,window.innerHeight-(bx.getBoundingClientRect().top+window.scrollY)-14)+'px'}
window.addEventListener('resize',function(){if($('cv'))applyZoom()});
function render(){$('app').classList.remove('full');
  var tabs=[["home","ภาพรวม"],["novels","นิยาย"],["log","บันทึกรายวัน"],["ideas","ไอเดีย"]];
  var v={home:vHome,novels:vNovels,log:vLog,ideas:vIdeas}[tab]();
  $("app").innerHTML='<h1>สมุดติดตามนิยาย</h1><p class="sub">'+subText()+'</p><nav>'+tabs.map(function(t){return '<button data-tab="'+t[0]+'" aria-current="'+(t[0]===tab)+'">'+t[1]+'</button>'}).join("")+'</nav>'+v;if(tab==='ideas')drawBoard();
}
document.addEventListener("click",function(e){
  var t=e.target.closest("[data-tab],[data-act]");if(!t)return;
  if(t.dataset.tab){tab=t.dataset.tab;armed=null;render();return}
  var a=t.dataset.act;
  if(a==="addLog"){var w=num($("lWords").value);if(!w){flash("ใส่จำนวนคำก่อน");return}
    S.logs.push({id:nid(),date:$("lDate").value||today(),novel:$("lNovel").value,words:w,mins:num($("lMins").value),note:$("lNote").value.trim()});save();render()}
  if(a==="addNovel"){var ti=$("nTitle").value.trim();if(!ti){flash("ใส่ชื่อเรื่องก่อน");return}
    S.novels.push({id:nid(),title:ti,status:"กำลังเขียน",goal:num($("nGoal").value),base:num($("nBase").value),miro:$("nMiro").value.trim()});save();render()}
  if(a==="addIdea"){var tx=$("iText").value.trim();if(!tx){flash("พิมพ์ไอเดียก่อน");return}
    S.ideas.push({id:nid(),text:tx,type:$("iType").value,star:num($("iStar").value)||3,novel:$("iNovel").value,link:$("iLink").value.trim(),status:"ใหม่"});save();render()}
  if(a==="del"){var key=t.dataset.k+t.dataset.id;
    if(armed!==key){armed=key;render();return}
    S[t.dataset.k]=S[t.dataset.k].filter(function(x){return x.id!==t.dataset.id});armed=null;save();render()}
});
document.addEventListener("change",function(e){var t=e.target;
  if(t.dataset.st){S.novels.forEach(function(n){if(n.id===t.dataset.st)n.status=t.value});save();render()}
  if(t.dataset.is){S.ideas.forEach(function(i){if(i.id===t.dataset.is)i.status=t.value});save()}
});
function gate(){$("app").innerHTML='<h1>สมุดติดตามนิยาย</h1><div class="card"><p>หน้านี้ใช้ได้เมื่อเข้าสู่ระบบ claude.ai ด้วยบัญชีที่ได้รับเชิญให้ร่วมใช้งาน ถ้าคุณเห็นข้อความนี้ทั้งที่ล็อกอินแล้ว ให้ขอลิงก์เชิญจากเจ้าของเว็บ</p></div>'}
var AUTH=null,USER_EMAIL='';
function subText(){return AUTH?('ล็อกอินเป็น '+esc(USER_EMAIL)+' · ข้อมูลซิงก์ทุกอุปกรณ์ · <button class="btn ghost" data-act="logout">ออกจากระบบ</button>'):'ข้อมูลเก็บไว้ในเบราว์เซอร์เครื่องนี้ ถ้าล้างข้อมูลเบราว์เซอร์ข้อมูลจะหาย (ยังไม่ได้ตั้งค่าล็อกอิน Google)'}
function showLogin(){$("app").innerHTML='<h1>สมุดติดตามนิยาย</h1><div class="card"><p>เข้าสู่ระบบด้วยบัญชี Google เพื่อเปิดข้อมูลนิยายของคุณได้ทุกอุปกรณ์</p><button class="btn" id="gBtn">เข้าสู่ระบบด้วย Google</button><p class="mut" id="gMsg"></p></div>'}
document.addEventListener('click',function(e){var t=e.target.closest('[data-act="logout"]');if(t&&AUTH)AUTH.signOut().then(function(){location.reload()})});
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
async function loadAll(){
  var migrated=false;
  try{var s=await ref.get();
    if(s.exists){var d=s.data();S.novels=d.novels||[];S.logs=d.logs||[];S.ideas=d.ideas||[]}
    else if(!LOCAL&&lsGet('wt:tracker')){var d2=JSON.parse(lsGet('wt:tracker'));S.novels=d2.novels||[];S.logs=d2.logs||[];S.ideas=d2.ideas||[];migrated=true}
  }catch(e){flash('โหลดข้อมูลไม่สำเร็จ')}
  try{var bs=await bref.get();
    if(bs.exists){B.items=bs.data().items||[]}
    else if(!LOCAL&&lsGet('wt:board')){B.items=JSON.parse(lsGet('wt:board')).items||[];migrated=true}
    else if(S.ideas.length){S.ideas.forEach(function(i,k){B.items.push({id:nid(),t:'note',color:NC[k%6],text:i.text,novel:i.novel||'',x:30+(k%5)*210,y:30+Math.floor(k/5)*180})});migrated=true}
  }catch(e){flash('โหลดข้อมูลไม่สำเร็จ')}
  if(migrated){save();bsave()}
}
(async function(){
  var cfg=window.FIREBASE_CONFIG;
  if(!cfg||!cfg.apiKey){LOCAL=true;ref=localDoc('wt:tracker');bref=localDoc('wt:board');await loadAll();render();return}
  var base='https://www.gstatic.com/firebasejs/10.12.2/',A,F,auth,fs;
  try{
    var fa=await import(base+'firebase-app.js');A=await import(base+'firebase-auth.js');F=await import(base+'firebase-firestore.js');
    var app0=fa.initializeApp(cfg);auth=A.getAuth(app0);fs=F.getFirestore(app0);
  }catch(e){$("app").innerHTML='<h1>สมุดติดตามนิยาย</h1><div class="card"><p>โหลดระบบล็อกอินไม่สำเร็จ ลองรีเฟรชหน้า หรือตรวจอินเทอร์เน็ต</p></div>';return}
  try{await A.getRedirectResult(auth)}catch(e){}
  var user=await new Promise(function(res){var un=A.onAuthStateChanged(auth,function(u){un();res(u)})});
  if(!user){
    showLogin();
    $('gBtn').onclick=function(){
      var p=new A.GoogleAuthProvider();
      A.signInWithPopup(auth,p).then(function(){location.reload()}).catch(function(err){
        if(err.code==='auth/popup-blocked'){A.signInWithRedirect(auth,p);return}
        $('gMsg').textContent='เข้าสู่ระบบไม่สำเร็จ ('+(err.code||err.message)+')'});
    };
    return;
  }
  AUTH={signOut:function(){return A.signOut(auth)}};USER_EMAIL=user.email||'';
  function cd(name){var d=F.doc(fs,'users',user.uid,'docs',name);
    return{get:function(){return F.getDoc(d).then(function(s){return{exists:s.exists(),data:function(){return s.data()}}})},
           set:function(o){return F.setDoc(d,o)}}}
  ref=cd('tracker');bref=cd('board');
  await loadAll();render();
})();
