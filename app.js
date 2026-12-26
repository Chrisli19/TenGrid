const $=s=>document.getElementById(s),names='区域划分 简单回路 数字金字塔 图像配对 数独 四方格数字拼图 铺火车轨道 破译密码 形状连线 图像记忆'.split(' '),icons=['A₆','↻','∑','◒','9','⊞','⇄','↟','◆','✿'],colors=['#9cddc8','#ffc79d','#b9d6ff','#ffe292','#d8bffe','#f7bad3','#b5e5f3','#e7eda5','#f6b6ac'],rules=[
'选色后点格子，再点擦除。每色上下左右连成一区，A 到 F 各一次。',
'从任意白格开始，滑动或逐格点选，走遍所有白格一次，再回到起点。只能横竖走。',
'点空砖，用下方数字键输入。每块砖等于下方相邻两块之和。',
'依次点两张图配成一对。只允许旋转，留意纹路。点已配对的图可拆开。',
'点空格后选数字。每行、每列和每个粗框内都要填入 1 至 9，各一次。',
'每行每列填 1 至 8，不重复。交点数字分给周围四格，重复数字也要保留。',
'从左下入口出发，滑动或逐格点选到下方出口。沿橙色轨道走，不能重复。边上数字为经过的格数。',
'观察箭头的方向和深浅，从四个选项中找出问号对应的两个字母。',
'从图形出发，滑动或逐格点选，横竖连接相同图形。线路不能重叠，可留空格。点线尾可续画，点起点重画。',
'先点「开始记忆」，记住九幅图后再开始回忆。从混合图中选回原来的九幅，顺序不限。']
const seq=n=>Array.from({length:n},(_,i)=>i),pad=i=>String(i).padStart(2,'0'),fmt=t=>pad(Math.floor(t/60))+':'+pad(t%60),btn=(s,f,c='')=>'<button class="'+c+'" onclick="'+f+'">'+s+'</button>',key=(i,j)=>i+'-'+j,all=seq(21),types=seq(10)
let db={},local=true
try{db=JSON.parse(localStorage.tenBook||'{}');for(let j of all){let r=JSON.parse(localStorage.getItem('letterPuzzle'+pad(j+1))||'[]');if(r.length&&!db[key(0,j)])db[key(0,j)]={r}}}catch{local=false}
function save(){try{localStorage.tenBook=JSON.stringify(db)}catch{local=false}}
const rec=(i,j)=>db[key(i,j)]||{},done=(i,j)=>!!rec(i,j).r?.length,count=i=>all.filter(j=>done(i,j)).length,total=()=>types.reduce((s,i)=>s+count(i),0),best=r=>fmt(Math.min(...r.r.map(x=>x.t)))
const order=types.map(i=>{
 let ids=seq(20).map(x=>x+1)
 function score(k){
  let [g,p]=D[i][k]
  if(i===1||i===6)return p[0].length
  if(i===8)return p.reduce((s,r)=>s+r.length-1-Math.abs(r[0]%10-r.at(-1)%10)-Math.abs(Math.floor(r[0]/10)-Math.floor(r.at(-1)/10)),0)
  if(i===2)return p[0]+g.slice(0,10).filter(Boolean).length*100
  return k
 }
 return ids.sort((x,y)=>score(x)-score(y)||x-y).concat(0)
})
const pos=(i,k)=>order[i].indexOf(k),tier=x=>x<7?0:x<14?1:x<20?2:3
const grade=x=>(en?['Easy','Medium','Hard','Original · Hard']:['入门','进阶','挑战','原题 · 挑战'])[tier(x)]
const groupTitle=x=>'<h3 style="margin:20px 0 8px"><span style="color:#99702b">'+['●','●●','●●●','★'][tier(x)]+'</span> '+grade(x)+' <small>'+['01–07','08–14','15–20','21'][tier(x)]+'</small></h3>'
function stage(i,k){
 const x=pos(i,k),d=tier(x),p=structuredClone(D[i][k])
 if(!k)return p
 let [g,r]=p
 const samples=(n,m)=>seq(n).sort((a,b)=>(a*23+k*11)%n-(b*23+k*11)%n).slice(0,m)
 if(i===0){
  p[2]=Array(30).fill(0)
  for(let c=1;c<=5;c++){
   let ids=seq(30).filter(v=>r[v]===c)
   for(let v of samples(6,[3,1,0][d]))p[2][ids[v]]=c
  }
 }
 if(i===2||i===4){
  let blank=seq(g.length).filter(v=>!g[v])
  for(let v of samples(blank.length,[i===4?14:9,i===4?6:4,0][d]))g[blank[v]]=r[blank[v]]
 }
 if(i===4&&d===2){
  for(let v of samples(81,81)){
   if(g.filter(Boolean).length<=29)break
   if(!g[v])continue
   let orig=g[v];g[v]=0
   if(!uniqueGrid(g))g[v]=orig
  }
 }
 if(i===5){
  let ids=seq(56).filter(v=>v%8<7&&!g[v])
  for(let z of samples(ids.length,[15,6,0][d])){
   let v=ids[z];g[v]=[0,1,8,9].map(n=>r[v+n]).sort().join('')
  }
 }
 if(i===6)p[2]=samples(r[0].length-2,[8,4,1][d]).map(v=>r[0][v+1])
 if(i===9){
  let pool=d===0?r.filter(v=>g.includes(v)||r.filter(y=>!g.includes(y)).indexOf(v)<3):r.slice()
  if(d===2)for(let v of seq(12).map(v=>(v+k*13)%60).concat(seq(60))){
    if(pool.length>=30)break
    if(!pool.includes(v))pool.splice((v*13+k)%pool.length,0,v)
  }
  p[1]=pool
 }
 return p
}
const difficulty=()=>!j||o.legacy?3:tier(pos(t,j))
function promptText(){
 let d=difficulty(),base=(en?englishRules:rules)[t]
 if(d===3)return base
 if(t===8&&d===2)return en?'Connect matching shapes horizontally or vertically. Cover every cell exactly once. Paths cannot overlap.':'横竖连接相同图形，线路不能重叠。挑战要求覆盖全部 100 格。'
 if(t===0&&d<2)return base+(en?' Dotted cells are fixed.':' 带点的格子已固定。')
 if(t===1&&d<2||t===8&&d<2)return base+(en?' Pale lines suggest a route. Trace them or find your own.':' 浅色线是参考路线，可以沿线画，也可以另找走法。')
 if(t===7&&d<3)return (en?'Match the arrow to its code. ':'观察箭头，选出对应的编码。')+(en?['The first letter gives direction, the second gives shade.','Work out which letter gives shade and which gives direction.','Three letters encode direction, shade and the dot. Infer their order.']:['第一位表示方向，第二位表示深浅。','判断哪一位代表深浅，哪一位代表方向。','三个字母分别表示方向、深浅和有无圆点，请推断顺序。'])[d]
 return base
}
function codePuzzle(b,show){
 let d=difficulty(),[codes,target,opts,win]=q
 let perm=d===0?[0,1]:d===1?(j%2?[1,0]:[0,1]):[[2,1,0],[1,0,2],[0,2,1]][j%3]
 let dot=i=>(Math.floor(i/2)+j)%2
 let encode=(s,z)=>perm.map(n=>[s[0],s[1],z?'K':'P'][n]).join('')
 let mark=1-dot(target),ans=opts[win]
 let choices=opts.map(s=>encode(s,mark))
 if(d===2)choices[(win+1)%4]=encode(ans,1-mark)
 if(d===2)choices[(win+2)%4]=encode(codes[target],mark)
 if(d===2)choices[(win+3)%4]=encode(codes[(target+1)%4],mark)
 const card=(i,l,z,txt)=>'<div class="tile"><svg viewBox="0 0 80 80"><path transform="rotate('+[0,180,270,90][i]+' 40 40)" fill="'+(l?'#939998':'#121918')+'" d="M40 6L57 34H43V73H37V34H23Z"/>'+(d===2&&z?'<circle cx="9" cy="9" r="6" fill="#e99c2e"/>':'')+'</svg><b>'+txt+'</b></div>'
 let explanation=perm.map(n=>(en?['Direction','Shade','Dot']:['方向','深浅','圆点'])[n]).join(' · ')
 return '<div class="tiles">'+codes.map((s,i)=>card(i,i%2,dot(i),encode(s,dot(i)))).join('')+'</div><div style="width:48%;margin:10px auto">'+card(target,1-target%2,mark,show?choices[win]:'?')+'</div><div class="tiles">'+choices.map((s,i)=>btn('abcd'[i]+'. '+s,'pick('+i+')',b===i?'primary':'')).join('')+'</div>'+(show?'<p>'+explanation+'</p>':'')
}

function state(i,j){let prev=order[i][pos(i,j)-1],o=rec(i,j);return done(i,j)?'won':o.skip?'skip':o.a?'busy':prev===undefined||o.open||done(i,prev)||rec(i,prev).skip?'':'locked'}
const labels={won:'已完成',skip:'已跳过',busy:'进行中',locked:'未解锁','':'已解锁'}
let t,j,q,o,a,sel,undo,redo,start,ref=false,active=-1,drag=false,last=-1
function tick(){if(start&&$('clock'))$('clock').textContent=fmt(Math.floor((Date.now()-start)/1000))}
setInterval(tick,250)
function persist(){if(!o)return;if(start)o.ms=Math.max(1,Date.now()-start);o.a=a;o.undo=o.win?[]:undo.slice(-60);o.redo=o.win?[]:redo.slice(-60);save()}
function go(h){$('pop').close();if(location.hash==='#'+h)route();else location.hash=h}
function modal(s){$('pop').innerHTML=tr(s);$('pop').showModal()}
function openQ(i,k){if(state(i,k)==='locked')return modal('<h2>提前解锁第 '+(pos(i,k)+1)+' 题？</h2><p>可以自由选题，之前的进度会保留。</p>'+btn('取消',"$('pop').close()")+btn('解锁并开始',"go('q/"+i+'/'+k+"')",'primary'));go('q/'+i+'/'+k)}
function route(){
 persist();o=null;start=0;drag=false;active=-1;$('pop').close();window.scrollTo(0,0)
 let [p,x,y]=location.hash.slice(1).split('/'),old=+new URLSearchParams(location.search).get('level')
 if(!p&&old>=1&&old<=21){p='q';x=0;y=old-1}
 t=types.includes(+x)?+x:0;j=all.includes(+y)?+y:0
 let n=total(),app=$('app'),lastQ=db.last&&db.tierStarted?db.last:[0,order[0][0]],hero='<div class="hero"><div class="row"><div><small>十格练习册　/　累计通关</small><h1>'+n+' <small>/ 210 题</small></h1>'+btn(db.last&&db.tierStarted?'继续练习 →':(en?'Start easy →':'从入门开始 →'),'openQ('+lastQ+')','gold')+'</div><div class="ring" style="background:conic-gradient(#ffda85 '+n/210*360+'deg,#ffffff26 0)"><b>'+Math.round(n/2.1)+'%</b></div></div></div>'
 if(p==='q')return play()
 if(p==='badges'){app.innerHTML=Growth.page();return}
 hero+=Growth.panel()
 if(p==='lib'){
 app.innerHTML=tr('<h1>'+names[t]+'</h1><p>'+count(t)+' / 21 已完成 · 可提前解锁任意题目</p>'+[0,7,14,20].map((x,z)=>groupTitle(x)+'<div class="library">'+order[t].slice(x,[7,14,20,21][z]).map((k,l)=>{let s=state(t,k);return btn(pad(x+l+1)+'<span>'+labels[s]+(s==='won'?' '+best(rec(t,k)):'')+'</span>','openQ('+t+','+k+')',s)}).join('')+'</div>').join(''));return}
 if(p==='map'){
 let unlocked=types.reduce((z,i)=>z+all.filter(k=>state(i,k)!=='locked').length,0)
 app.innerHTML=tr(hero+'<h2>成就导览</h2><div class="medals">'+[[n>0,'初次通关'],[types.every(i=>count(i)),'十项全能'],[types.some(i=>count(i)===21),'单项满贯'],[n>=105,'半程达人'],[n===210,'全题制霸']].map(([b,s])=>'<span class="'+(b?'gold':'locked')+'">'+(b?'★ ':'☆ ')+s+'</span>').join('')+'</div>已解锁 '+unlocked+' · 未解锁 '+(210-unlocked)+'<div class="medals">'+Object.keys(labels).map(s=>'<span class="'+s+'" style="'+(!s?'background:white':'')+'">'+labels[s]+'</span>').join('')+'</div>'+types.map(i=>'<div class="block"><div class="row">'+btn(names[i],"go('lib/"+i+"')",'link')+'<b>'+count(i)+' / 21</b></div><div class="map">'+order[i].map((k,x)=>btn(k?x+1:'★','openQ('+i+','+k+')',state(i,k))).join('')+'</div></div>').join(''));return}
 app.innerHTML=tr(hero+'<div class="row"><h2>题型目录</h2><small>每类 1 道原题 + 20 道练习</small></div><div class="cards">'+types.map(i=>btn('<div class="row"><span class="stamp" style="background:'+colors[i%9]+'">'+icons[i]+'</span><small>'+pad(i+1)+' ↗</small></div><h3>'+names[i]+'</h3><small>'+count(i)+' / 21 已完成</small><div class="bar"><div style="width:'+count(i)/21*100+'%"></div></div>',"go('lib/"+i+"')",'card')).join('')+'</div><p class="sub">进度保存在当前浏览器。'+(local?'':'当前无法长期保存。')+'</p>')
}
onhashchange=()=>{if(!$('welcome').open)route()};onpagehide=persist
const pathType=()=>[1,6,8].includes(t),empty=()=>pathType()?q[1].map(()=>[]):t===9?null:t===7?-1:t===0&&q[2]?q[2].slice():t===3?[]:Array(t===0?30:t===5?64:q[0].length).fill(0)
function play(){
 db.tierStarted=true;db.last=[t,j];o=db[key(t,j)]??={};o.open=true
 if(o.legacy===undefined)o.legacy=!!(j&&o.ms&&!o.win)
 q=o.legacy?D[t][j]:stage(t,j)
 if(o.win&&j&&!o.updated){o.a=null;o.ms=0;o.win=false;o.undo=[];o.redo=[];o.help=false}
 o.updated=true
 a=o.a??empty();if(t===1&&o.win)a.closed=true;if(t===8)active=a.findIndex((p,k)=>p.length&&!same(ends(p),ends(q[1][k])));sel=t===0?1:-1;undo=o.undo||[];redo=o.redo||[];start=o.ms&&!o.win?Date.now()-o.ms:0;save()
 drawGame()
}
function drawGame(){
 $('app').innerHTML=tr('<div id="game"><div class="row">'+btn('‹ 练习库',"go('lib/"+t+"')",'link')+'<b>'+(o.legacy?(en?'Classic':'旧版'):grade(pos(t,j)))+' · '+(pos(t,j)+1)+'/21</b>'+btn('跳过 ›','skipQ()','link')+'</div><div class="row"><h2>'+names[t]+'</h2><b id="clock">'+fmt(Math.floor((o.ms||0)/1000))+'</b></div><p class="sub">'+promptText()+'</p><div id="canvas"></div><div id="msg" role="status"></div><div class="row tools">'+btn('撤销','back(0)')+btn('重做','back(1)')+btn('重来','resetQ()')+btn('检查答案','check(true)','primary')+'</div><div class="row">'+btn('上一题',pos(t,j)?"openQ(t,order[t][pos(t,j)-1])":"go('lib/'+t)",'link')+btn('查看答案','answer()')+btn(j?'下一题':'练习库','advance()','link')+'</div><details id="records"></details></div>')
 paint()
}
function advance(){if(j)openQ(t,order[t][pos(t,j)+1]);else go('lib/'+t)}
function skipQ(){if(!done(t,j))o.skip=true;persist();advance()}
function resetQ(){if(!o.win&&!confirm(tr('清空这次作答并重新计时？历史成绩会保留。')))return
 o.legacy=false;q=stage(t,j);a=empty();undo=[];redo=[];start=o.ms=0;o.win=o.help=o.skip=false;active=-1;persist();play()}
function move(b){
 if(o.win)return
 if(!start)start=Date.now()
 undo.push(a);redo=[];a=b;o.skip=false;persist();paint();check(false)
}
function back(f){let src=f?redo:undo;if(o.win||!src.length)return;(f?undo:redo).push(a);a=src.pop();active=t===8?a.findIndex((p,k)=>p.length&&!same(ends(p),ends(q[1][k]))):-1;persist();paint()}
const near=(i,k,n)=>Math.abs(i%n-k%n)+Math.abs(Math.floor(i/n)-Math.floor(k/n))===1
function counts(p){return [seq(8).map(i=>p.filter(x=>x%8===i).length),seq(8).map(i=>p.filter(x=>Math.floor(x/8)===i).length)]}
const ends=p=>[p[0],p.at(-1)],same=(x,y)=>[...x].sort().join(',')===[...y].sort().join(',')
function valid(b){
 if(t===0)return seq(5).every(k=>{let g=seq(30).filter(i=>b[i]===k+1);if(g.map(i=>q[0][i]).sort().join('')!=='ABCDEF')return false;let seen=new Set([g[0]]);for(let i of seen)for(let z of g)if(near(i,z,6))seen.add(z);return seen.size===6})
 if(t===2)return b.every((x,i)=>(q[0][i]||x)===q[1][i])
 if(t===3)return b.length===4&&b.every(([i,k])=>q[0][i]===q[0][k])
 if(t===7)return b===q[3]
 if(t===9)return b&&same(b,q[0])
 if(t===4||t===5){
 let n=t===4?9:8,g=b.map((x,i)=>t===4?q[0][i]||x:x)
 if(g.includes(0)||!seq(n).every(i=>[g.slice(i*n,i*n+n),seq(n).map(z=>g[z*n+i])].every(row=>new Set(row).size===n)))return false
 return t===4?g.every((x,i)=>x===q[1][i]):Object.entries(q[0]).every(([i,s])=>[0,1,8,9].map(k=>g[+i+k]).sort().join('')===s)
 }
 let p=b[0],r=q[1][0],flat=b.flat()
 if(new Set(flat).size!==flat.length||!b.every(x=>x.every((v,i)=>!i||near(v,x[i-1],q[0]))))return false
 if(t===1)return same(p,r)&&near(...ends(p),10)&&b.closed
 if(t===6)return p[0]===56&&p.at(-1)===62&&JSON.stringify(counts(p))===JSON.stringify(counts(r))&&q[2].every(i=>{let k=p.indexOf(i),h=r.indexOf(i);return k>0&&same([p[k-1],p[k+1]],[r[h-1],r[h+1]])})
 return (difficulty()!==2||flat.length===100)&&b.every((p,i)=>same(ends(p),ends(q[1][i])))
}
function check(explicit){
 if(o.win)return
 if(!valid(a)){if((explicit||t===7)&&readyXP())$('msg').innerHTML=Growth.submit(key(t,j),false)
 else if(explicit)$('msg').textContent=tr(t===7?'再看看箭头的方向和颜色。':'还没完成，请核对规则和已填内容。');return}
 const gain=Growth.submit(key(t,j),true);persist();start=0;o.win=true;let elapsed=Math.floor(o.ms/1000);(o.r??=[]).unshift({d:new Date().toLocaleString('zh-CN'),t:elapsed,help:o.help});persist();paint()
 modal('<h1>★ '+(total()===210?'全题制霸！':count(t)===21?'本题型全部通关！':'答对了！')+'</h1><p>用时 '+fmt(elapsed)+' · 已完成 '+total()+' / 210</p>'+gain+'<div class="row">'+btn('回顾',"$('pop').close()")+btn('成就导览',"go('map')")+btn(j?'下一题':'练习库','advance()','primary')+'</div>')
}
function pick(i){
 if(o.win)return
 if(t===0){if(q[2]?.[i])return;let b=a.slice();b[i]=b[i]===sel?0:sel;move(b)}
 else if(t===3){
 if(!start)start=Date.now();let k=a.findIndex(p=>p.includes(i))
 if(k>=0){sel=-1;move(a.filter((_,z)=>z!==k))}
 else if(sel===i){sel=-1;paint()}
 else if(sel<0){sel=i;paint()}
 else{let v=sel;sel=-1;move([...a,[v,i]])}
 }else if(t===7)move(i)
 else if(t===9){if(a===null)move([]);else if(a.includes(i))move(a.filter(x=>x!==i));else if(a.length<9)move([...a,i])}
 else if(t===5||!q[0][i]){sel=i;paint()}
}
function digit(x){if(sel<0||o.win)return;let b=a.slice();b[sel]=t===2&&x>=0?+(String(a[sel]||'')+x).slice(0,4):Math.max(0,x);move(b)}
function trace(i,first){
 if(o.win)return
 let b=a.map(p=>p.slice()),n=q[0],k=t===8?q[1].findIndex(p=>ends(p).includes(i)):0
 if(t===1&&!q[1][0].includes(i))return
 if(t===8&&first&&k<0){let z=b.findIndex(p=>p.at(-1)===i);if(z>=0){active=z;return}}
 if(t===8&&k>=0&&first&&(active<0||active!==k||b[k].includes(i)||!near(b[k].at(-1),i,n))){
 active=k;if(b[k].length===1&&b[k][0]===i)return;b[k]=[i];move(b);return}
 if(t!==8)active=0
 if(active<0||k>=0&&k!==active)return
 let p=b[active]
 if(t===8&&p.length>1&&same(ends(p),ends(q[1][active])))return
 if(!p.length){if(t===6&&i!==56)return;p.push(i)}
 else if(t===1&&i===p[0]&&p.length===q[1][0].length&&near(i,p.at(-1),n)){b.closed=true}
 else if(i===p.at(-2))p.pop()
 else if(!near(i,p.at(-1),n)||b.flat().includes(i))return
 else p.push(i)
 if(t===8&&k===active&&p.length>1)active=-1
 move(b)
}
function touch(e,first){
 if(!pathType()||!o||o.win||$('pop').open)return
 let el=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-step]')
 if(!el)return
 e.preventDefault();let i=+el.dataset.step
 if(first){drag=true;last=-1}
 if(i!==last){last=i;trace(i,first)}
}
document.onpointerdown=e=>touch(e,true);document.onpointermove=e=>{if(drag)touch(e,false)}
document.onpointerup=document.onpointercancel=()=>drag=false
const grid=(n,s,cls='',style='')=>'<div class="grid '+cls+'" style="grid-template-columns:repeat('+n+',1fr);'+style+'">'+s+'</div>'
function paths(b){
 let n=q[0],s='',svg='',r=q[1][0],xy=i=>(i%n+.5)+','+(Math.floor(i/n)+.5),line=(p,c,w)=>'<polyline points="'+p.map(xy).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
 for(let i of seq(n*n))s+='<div class="cell" data-step="'+i+'" style="background:'+(t===1&&!r.includes(i)?'#243c39':'white')+'"></div>'
 if(t===6){
 let target=counts(r),got=counts(b[0])
 for(let d of [0,1])for(let i of seq(8))s+='<span class="label" style="left:'+(d?-5:6.25+12.5*i)+'%;top:'+(d?6.25+12.5*i:-5)+'%;color:'+(got[d][i]>target[d][i]?'#ca3939':got[d][i]===target[d][i]?'#16a16e':'inherit')+'">'+target[d][i]+'</span>'
 for(let i of [56,62,...q[2]]){let h=r.indexOf(i),u=i%8+.5,v=Math.floor(i/8)+.5
 let pts=[r[h-1]??55,i,r[h+1]??70].map(k=>k===55&&i===56?'0,7.5':k===70?'6.5,8':(u+(k%8-i%8)/2)+','+(v+(Math.floor(k/8)-Math.floor(i/8))/2))
 svg+='<polyline points="'+pts.join(' ')+'" stroke="#f7b450" fill="none" stroke-width=".42"/>'}
 }
 let ink=['#007a68','#954cce','#cd5126','#384db4','#a73261','#257291','#8b5d21','#478420','#413357']
 if((t===1||t===8)&&difficulty()<2&&b===a){
 svg+='<g opacity=".24">'
 q[1].forEach((p,k)=>{let h=Math.ceil(p.length*(difficulty()===0?.55:.23));svg+=line(p.slice(0,h),ink[k],.15)})
 svg+='</g>'
 }
 b.forEach((p,k)=>{if(!p.length)return;svg+=line(b.closed?[...p,p[0]]:p,ink[k],.17);let [x,y]=xy(p.at(-1)).split(',');svg+='<circle cx="'+x+'" cy="'+y+'" r=".19" fill="'+ink[k]+'"/>'})
 if(t===8)q[1].forEach((p,k)=>ends(p).forEach(i=>{let m=[0,4,5,6,3,4,8,0,4][k],shape=m?'<polygon points="'+seq(m).map(z=>{let h=2*Math.PI*z/m+([1,6,8].includes(k)?Math.PI/m:0);return .36*Math.sin(h)+','+(-.36*Math.cos(h))}).join(' ')+'"/>':'<circle r=".28"/>'
 svg+='<g transform="translate('+xy(i)+')" stroke="'+ink[k]+'" stroke-width=".07" fill="'+(k>6?'white':ink[k])+'">'+shape+'</g>'}))
 return grid(n,s+'<svg viewBox="0 0 '+n+' '+n+'">'+svg+'</svg>','paths',t===6?'margin:34px 6px 18px 30px':'')
}
const emoji=Array.from('☕🍭🐟🍹🍿🍗🍸🍨🍩🍵🍬🐠🥤🍟🍖🥂🍦🍪🍎🍊🍋🍉🍇🍓🍑🥝🍍🥥🥕🍄🥐🍞🧀🍔🍕🌭🥨🥗🍜🍤🍣🍙🥟🍰🍫🍯🧁🥧🍮🍡🍒🍌🥭🍏🥑🥒🍅🫐🥜🍐')
function art(i){
 let v=q[0][i],rot=q[1][i]*45,h=''
 if(!j){
 h='<path d="M49 32Q33 9 18 38Q4 56 26 74Q44 94 63 75L91 81Q99 75 91 43L75 22Q64 13 49 32Z"/><path d="M55 63C74 27 25 23 26 55C28 79 62 69 49 48Q39 38 34 53'+(v===1?'':'Q34 63 44 57Q47 51 40 52')+'M18 38L29 40M26 74L28 65M49 32L46 24M71 49L84 34M68 66L58 74"/>'+(v===2?'':'<path d="M75 68L90 72M61 38L68 24M74 56L90 46"/>')+(v===0?'<path d="M32 29L41 34M21 54L14 62"/>':'')
 }else{
 let n=5+j%5
 if(difficulty()===0)n=4+v
 if(difficulty()===2)n=9+j%3
 for(let k=0;k<n;k++)h+='<g transform="rotate('+360*k/n+' 50 50)"><path d="M50 47 Q27 22 50 7 Q72 24 50 47Z" fill="'+(k===(j%2+1)&&v>=2?(difficulty()===2?'#e7cf9d':'#226c5a'):'#fff4d7')+'"/>'+(k===0||k===2+v%2?'<circle cx="50" cy="20" r="4" fill="#d88746"/>':'')+(k===(j%3+1)?'<path d="M43 30L57 30"/>':'')+'</g>'
 h+='<circle cx="50" cy="50" r="10" fill="#fff"/><path d="M50 50L'+(j%2?57:43)+' 45"/>'
 }
 return '<svg viewBox="0 0 100 100"><g fill="none" stroke="#203b35" stroke-width="2.1" transform="rotate('+rot+' 50 50)">'+h+'</g></svg>'
}
function board(b,show=false){
 if(pathType())return paths(b)
 if(t===3)return '<div class="tiles">'+seq(8).map(i=>{let k=b.findIndex(p=>p.includes(i));return '<button style="background:'+(colors[k]||'white')+'" class="'+(!show&&sel===i?'selected':'')+'" onclick="pick('+i+')"><i>'+'ABCDEFGH'[i]+'</i>'+art(i)+(k>=0?k+1:'')+'</button>'}).join('')+'</div>'
 if(t===7){
 if(difficulty()<3)return codePuzzle(b,show)
 let arrow=(i,light,txt)=>'<div class="tile"><svg viewBox="0 0 80 80"><path transform="rotate('+[0,180,270,90][i]+' 40 40)" fill="'+(light?'#939998':'#121918')+'" d="M40 6L57 34H43V73H37V34H23Z"/></svg><b>'+txt+'</b></div>'
 return '<div class="tiles">'+q[0].map((s,i)=>arrow(i,i%2,s)).join('')+'</div><div style="margin:12px auto;width:45%">'+arrow(q[1],1-q[1]%2,show?q[2][b]:'?')+'</div><div class="tiles">'+q[2].map((s,i)=>btn('abcd'[i]+'. '+s,'pick('+i+')',b===i?'primary':'')).join('')+'</div>'+(show?'<p>首字母对应方向，第二个字母对应深浅。</p>':'')
 }
 if(t===9&&!show&&!start&&!o.win&&b===null)return '<div class="tiles mem study">'+seq(9).map(()=>'<button class="locked" disabled>?</button>').join('')+'</div>'+btn('开始记忆','start=Date.now();o.ms=1;paint()','primary')
 if(t===9){let study=b===null||show;return '<div class="tiles mem '+(study?'study':'')+'">'+(study?q[0]:q[1]).map(i=>btn(emoji[i],study?'':'pick('+i+')',!study&&b.includes(i)?'selected':'')).join('')+'</div>'+(b===null?btn('记好了，开始回忆','pick(0)','primary'):'')}
 let n=[6,0,7,0,9,8][t],s=''
 b.forEach((x,i)=>{
 let f=t===4||t===2?q[0][i]:0,h=t===2?Math.floor((Math.sqrt(8*i+1)-1)/2)+1:0
 let style=t===2?'grid-column:span 2;aspect-ratio:1.25;font-size:clamp(13px,3.7vw,19px);'+(i===h*(h-1)/2?'grid-column:'+(8-h)+' / span 2;':''):t===4?(i%3===0&&i%9?'border-left:2px solid #243f38;':'')+(i%27<9&&i>=27?'border-top:2px solid #243f38;':''):t===0?'background:'+(colors[x-1]||'white')+';color:#183f38':''
 s+='<button class="cell '+(f?'fixed':!show&&sel===i&&t!==0?'selected':'')+'" style="'+style+'" onclick="pick('+i+')">'+(t===0?q[0][i]+(q[2]?.[i]?'<span style="position:absolute;right:5%;top:1%;font-size:11px">●</span>':'')+(x?'<sup>'+x+'</sup>':''):f||x||'')+'</button>'
 })
 if(t===5)for(let [i,v] of Object.entries(q[0]))s+='<span class="quad" style="left:'+((i%8+1)*12.5)+'%;top:'+((Math.floor(i/8)+1)*12.5)+'%">'+v+'</span>'
 return grid(t===2?14:n,s,'',t===2?'outline:none;background:none':'')
}
function paint(){
 let keys='',msg=''
 if(t===0)keys=seq(5).map(i=>'<button class="'+(sel===i+1?'selected':'')+'" style="background:'+colors[i]+'!important" onclick="sel='+(i+1)+';paint()">'+(i+1)+'<br><small>'+a.filter(x=>x===i+1).length+'/6</small></button>').join('')
 if([2,4,5].includes(t))keys=seq(t===5?8:9).map(i=>btn(i+1,'digit('+(i+1)+')')).join('')+(t===2?btn('0','digit(0)'):'')+btn('⌫','digit(-1)')
 if(t===1)msg=a[0].length+' / '+q[1][0].length+' 格 · 最后点起点闭合'
 if(t===6)msg='入口在左下角 · 出口在底行倒数第二格'
 if(t===8)msg=a.filter((p,k)=>p.length&&same(ends(p),ends(q[1][k]))).length+' / 9 对已连接'
 if(t===8&&difficulty()===2)msg+=' · '+a.flat().length+'/100'
 if(t===9&&a)msg='已选 '+a.length+' / 9'
 $('canvas').innerHTML=tr(board(a)+(keys?'<div class="keys">'+keys+'</div>':''))
 $('msg').textContent=tr(o.win?'✓ 已完成 · 用时 '+fmt(Math.floor(o.ms/1000))+' · 点重来可再练习':msg)
 $('records').innerHTML=tr('<summary>通关记录 · '+(o.r?.length||0)+' 次'+(o.r?.length?' · 最快 '+best(o):'')+'</summary>'+(o.r||[]).map(x=>'<div>'+x.d+'　'+fmt(x.t)+(x.help?' · 看过答案':'')+'</div>').join(''))
 tick()
}
function solution(){
 if(pathType()){let b=structuredClone(q[1]);if(t===1)b.closed=true;return b}
 if(t===3)return seq(4).map(k=>seq(8).filter(i=>q[0][i]===k))
 return t===7?q[3]:t===9?q[0]:q[1]
}
function answer(){if(!o.win){o.help=true;persist()}modal('<h2>'+names[t]+' · 参考答案</h2><div inert style="pointer-events:none">'+board(solution(),true)+'</div>'+btn('返回棋盘',"$('pop').close()",'primary'))}
// Rank only within fixed bands. Never change which clues a saved board receives.
for(const i of types){
 const previous=order[i].slice()
 function effort(k){
  let [g,r]=stage(i,k),d=tier(pos(i,k))
  switch(i){
   case 0:return r.reduce((n,c,v)=>n+Number(v%6>0&&c!==r[v-1])+Number(v>=6&&c!==r[v-6]),0)
   case 1:case 6:return r[0].length*3+r[0].filter((v,x,p)=>x&&x<p.length-1&&v-p[x-1]!==p[x+1]-v).length
   case 2:return r[0]+100*g.slice(0,10).filter(Boolean).length
   case 3:return (d===2?k%3:d===1?k%5:0)*100+seq(4).reduce((n,c)=>{let diff=Math.abs(r[g.indexOf(c)]-r[g.lastIndexOf(c)])%8;return n+Math.min(diff,8-diff)},0)
   case 4:return g.reduce((n,v,x)=>v?n:n+seq(9).filter(y=>!g.some((w,z)=>w===y+1&&(Math.floor(x/9)===Math.floor(z/9)||x%9===z%9||Math.floor(x/27)===Math.floor(z/27)&&Math.floor(x%9/3)===Math.floor(z%9/3)))).length,0)
   case 5:return -Object.keys(g).length*100-new Set(Object.keys(g).flatMap(x=>[0,1,8,9].map(v=>+x+v))).size
   case 7:return (d===1?k%2:d===2?[2,1,0][k%3]:0)*10+ D[i][k][2].filter(v=>v[0]===g[r][0]).length
   case 8:return previous.indexOf(k)
   case 9:return r.filter(v=>!g.includes(v)&&g.some(z=>Math.abs(v-z)===9||Math.floor(z/5)===Math.floor(v/5))).length
  }
 }
 const scores=previous.slice(0,20).map(k=>[k,effort(k)])
 for(let x of [0,7,14]){
  const m=x===14?6:7
  order[i].splice(x,m,...scores.slice(x,x+m).sort((a,b)=>a[1]-b[1]).map(p=>p[0]))
 }
 previous.forEach((k,x)=>{if(!x||done(i,previous[x-1])||rec(i,previous[x-1]).skip)(db[key(i,k)]??={}).open=true})
}
// Canonical first events. Derived totals are never added together on import.
const Growth=(()=>{
const thresholds=[0,100,500,1000,2000,5000,10000], category=[0,1,2,3,0,2,1,0,4,3]
const ids=types.flatMap(i=>all.map(k=>key(i,k))), bucket=id=>Math.min(2,tier(pos(...id.split('-').map(Number))))
const lang=(cn,us)=>en?us:cn
const titles=()=>lang('大脑觉醒者 神经探索者 专注训练生 认知进阶者 思维挑战者 前额叶大师 认知超进化'.split(' '),['Brain Awakener','Neural Explorer','Focus Trainee','Cognitive Climber','Mind Challenger','Prefrontal Master','Cognitive Evolution'])
const day=(date=new Date())=>[date.getFullYear(),pad(date.getMonth()+1),pad(date.getDate())].join('-')
const number=d=>Date.parse(d+'T00:00:00Z')/86400000
function historical(s){
 const m=String(s).match(/^(\d{4})[\/.-](\d{1,2})[\/.-](\d{1,2})/)
 if(m){let d=m[1]+'-'+pad(+m[2])+'-'+pad(+m[3]);if(Number.isFinite(number(d)))return d}
 return '0000-00-00'
}
const level=x=>thresholds.filter(v=>x>=v).length
function compute(events,today=day()){
 const qs={},days={},themes={},sets={},badges={},counts=[0,0,0,0,0],difficulty=[0,0,0],topics=types.map(()=>0)
 let base=0,wrong=0,n=0,longest=0,chain=0,prev=-Infinity
 const earn=(i,d)=>badges[i]??=d
 for(const id of ids.filter(id=>events[id]).sort((a,b)=>events[a].first.localeCompare(events[b].first)||a.localeCompare(b))){
  const e=events[id],i=+id.split('-')[0],d=e.first,b=bucket(id)
  qs[id]={question_id:id,correct:!!e.win,correctPaid:!!e.win,errorPaid:!!e.miss}
  if(e.win)base+=[10,15,20][b]
  if(e.miss)wrong+=5
  n++;counts[category[i]]++;difficulty[b]++
  if(n%5===0)sets[n/5]=d
  if(++topics[i]===21)themes[i]=d
  if(n===10)earn(0,d)
  if(counts[0]===20)earn(1,d)
  if(counts[1]===10)earn(2,d)
  if(Math.min(...counts)>=5)earn(4,d)
  if(d==='0000-00-00')continue
  if(!days[d]){
   chain=number(d)===prev+1?chain+1:1;prev=number(d)
   longest=Math.max(chain,longest)
   if(chain===7)earn(3,d)
  }
  days[d]=(days[d]||0)+1
 }
 const size=obj=>Object.keys(obj).length
 let current=0
 for(let x=number(today)-(days[today]?0:1);days[new Date(x*86400000).toISOString().slice(0,10)];x--)current++
 const xp=base+wrong+20*size(sets)+30*(size(themes)+size(days))
 return {events,questions:qs,xp,level:level(xp),base,wrong,sets,themes,days,badges,counts,difficulty,n,current,longest,today:days[today]||0}
}
const storeKey='tenGrowth1'
let memory={},available=true
function read(){
 try{return JSON.parse(localStorage.getItem(storeKey)||'{}').events||{}}catch{available=false;return {}}
}
function merge(...sources){
 const out={}
 for(let src of sources)for(let id of ids){
  const e=src[id];if(!e)continue
  let v=out[id]??={}
  for(let field of ['win','miss'])if(e[field]&&(!v[field]||e[field]<v[field]))v[field]=e[field]
  v.first=[v.win,v.miss].filter(Boolean).sort()[0]
  if(!v.first)delete out[id]
 }
 return out
}
function saveXP(events){
 memory=events
 const state=compute(events)
 try{localStorage.setItem(storeKey,JSON.stringify({version:1,...state}))}catch{available=false}
 return state
}
function migrate(){
 let events=merge(memory,read())
 for(let id of ids){
  let r=db[id]?.r
  if(r?.length&&!events[id]?.win){
   const win=historical(r.at(-1).d)
   events[id]={...events[id],win,first:[events[id]?.first,win].filter(Boolean).sort()[0]}
  }
 }
 return saveXP(events)
}
const snapshot=()=>compute(merge(memory,read()))
function submit(id,ok){
 const before=snapshot(),events=before.events,old=events[id],d=day()
 const delta=old?.win?0:ok?[10,15,20][bucket(id)]:old?0:5
 if(delta)events[id]={...old,first:old?.first||d,[ok?'win':'miss']:d}
 const after=saveXP(events)
 const bonus=[]
 if(after.n>before.n){
  if(after.n%5===0)bonus.push(lang('连练 5 题','Five puzzles')+' +20')
  if(!before.days[d])bonus.push(lang('今日达标','Daily goal')+' +30')
  if(Object.keys(after.themes).length>Object.keys(before.themes).length)bonus.push(lang('主题完成','Theme complete')+' +30')
 }
 let msg=old?.win?lang('复练不重复计分','Practice only'):!ok?old?lang('继续尝试，已领过鼓励分','Keep trying · credit already earned'):lang('没关系，再试一次！','Good effort!'):old?lang('终于攻克了！','You got it!'):lang(['答对了！','不错，继续保持！','挑战成功！'][bucket(id)],['Correct!','Nicely done!','Challenge cleared!'][bucket(id)])
 let awards=Object.keys(after.badges).filter(k=>!(k in before.badges)).map(k=>'✦ '+badgeNames()[k])
 if(after.level>before.level)awards.unshift('LV.'+before.level+' → LV.'+after.level+' '+titles()[after.level-1])
 return '<div class="gain"><b>'+msg+' +'+delta+' XP</b>'+(bonus.length?'<div>'+bonus.join(' · ')+' XP</div>':'')+(awards.length?'<div class="unlock">'+awards.join('<br>')+'</div>':'')+meter(after)+'</div>'
}
function meter(s){
 const l=s.level,next=thresholds[l],start=thresholds[l-1]
 return '<div class="row"><b>LV.'+l+' '+titles()[l-1]+'</b><b>'+s.xp+' XP</b></div><progress max="'+(next?next-start:1)+'" value="'+(next?s.xp-start:1)+'"></progress><small>'+(next?lang('距下一级还需 ','Next level in ')+(next-s.xp)+' XP':lang('已满级','Max level'))+'</small>'+(!available||!local?lang(' · 存储失败，请导出',' · Save failed, export now'):'')
}
const badgeNames=()=>lang(['专注力大师','逻辑思考者','策略大师','意志力战士','认知全能者'],['Focus Master','Logic Thinker','Strategy Master','Willpower Warrior','All-rounder'])
function panel(s=snapshot()){
 let stats=lang(['今日','累计训练','连续天数','历史最长','徽章'],['Today','Trained','Streak','Best days','Badges'])
 return '<section class="growth">'+meter(s)+'<div class="stats">'+[s.today,s.n,s.current,s.longest,Object.keys(s.badges).length+'/5'].map((v,k)=>'<div><b>'+v+'</b><small>'+stats[k]+'</small></div>').join('')+'</div><div class="row"><small>'+s.difficulty.map((v,k)=>grade(k*7)+' '+v+'/70').join(' · ')+'</small>'+btn(lang('徽章与存档 ›','Badges & saves ›'),"go('badges')",'link')+'</div></section>'
}
function page(){
 let s=snapshot(),goals=[10,20,10,7,5],progress=[s.n,s.counts[0],s.counts[1],s.longest,Math.min(...s.counts)]
 let cats=lang(['逻辑推理','策略规划','数字运算','视觉记忆','空间思维'],['Logic','Strategy','Numbers','Visual memory','Spatial reasoning'])
 let hints=lang(['连续训练 10 道不同题','逻辑推理 20 题','策略规划 10 题','连续训练 7 天','五类各 5 题'],['10 distinct puzzles in a row','20 logic puzzles','10 strategy puzzles','7 days in a row','5 puzzles in each skill'])
 return btn(lang('‹ 题型目录','‹ Home'),"go('home')",'link')+'<h1>'+lang('我的徽章','My badges')+'</h1><section class="growth">'+meter(s)+badgeNames().map((name,k)=>{
 let date=s.badges[k]
 return '<div class="award '+(date?'':'dim')+'"><i style="background:'+['#ffdf95','#a9dbc9','#bfcffa','#ffbb94','#ddc3ef'][k]+'">'+['◎','◇','♜','⚡','✤'][k]+'</i><div><b>'+name+'</b><br><small>'+hints[k]+'</small></div><small>'+(date?'✓ '+(date==='0000-00-00'?lang('历史记录','Legacy'):date):progress[k]+' / '+goals[k])+'</small></div>'
 }).join('')+'</section><section class="growth"><h3>'+lang('训练足迹','Training log')+'</h3>'+cats.map((v,i)=>'<div class="row"><div>'+v+' · '+s.counts[i]+'<br><small>'+types.filter(k=>category[k]===i).map(k=>tr(names[k])).join(' / ')+'</small></div></div>').join('')+'<p>'+lang('答对','Correct')+' '+s.base+' XP · '+lang('鼓励','Effort')+' '+s.wrong+' XP · '+lang('奖励','Bonus')+' '+(s.xp-s.base-s.wrong)+' XP</p><small>'+lang('首次完整提交即训练，答对才通关。简单、中等、困难（含原题）分别得 10、15、20 XP，答对前首次答错另得 5 XP。每 5 道不同新题 +20，可跨天累积。每主题练完 21 题 +30。按当地日期每天练 1 道新题 +30。','First full submission counts as training. Solve to clear. Easy / medium / hard (including originals) earn 10 / 15 / 20 XP. First miss before solving adds 5. Every five new puzzles across days +20, all 21 in a theme +30, first new puzzle each local day +30.')+'</small></section><section class="growth"><h3>'+lang('成长存档','Growth backup')+'</h3><p class="sub">'+lang('仅保存在本机。换设备前导出，之后在新设备合并。包含积分、打卡和通关时间，不含未完成的棋盘。','Local only. Export before switching devices and merge on arrival. Includes XP, streaks and solve times, not unfinished boards.')+'</p>'+btn(lang('导出','Export'),'Growth.download()')+' '+btn(lang('合并存档','Merge backup'),"document.getElementById(\'backup\').click()")+'<input hidden id="backup" type="file" accept=".json" onchange="Growth.upload(this.files[0])"></section>'
}
function pack(){
 return {version:1,events:snapshot().events,times:Object.fromEntries(ids.filter(id=>db[id]?.r?.length).map(id=>[id,db[id].r]))}
}
function restore(data){
 if(data.version!==1||!data.events||!data.times)throw Error()
 const records={}
 for(let id of Object.keys(data.events)){
  if(!ids.includes(id))throw Error()
  let e=data.events[id]
  if(!e||typeof e!=='object'||!e.win&&!e.miss||['win','miss'].some(f=>f in e&&typeof e[f]!=='string'))throw Error()
  for(let d of [e.win,e.miss].filter(Boolean))if(typeof d!=='string'||!/^\d{4}-\d\d-\d\d$/.test(d)||d!=='0000-00-00'&&(!Number.isFinite(number(d))||new Date(number(d)*86400000).toISOString().slice(0,10)!==d))throw Error()
  if(e.win){
   let rows=new Map()
   for(let r of [...(db[id]?.r||[]),...(data.times[id]||[])]){
    if(typeof r.d!=='string'||!/^[-0-9., /:年月日上下午夜晚早\sAPM]+$/.test(r.d)||!Number.isFinite(r.t)||r.t<0)throw Error()
    rows.set(r.d+'|'+r.t,{d:r.d,t:r.t,help:!!r.help})
   }
   if(!rows.size)throw Error()
   records[id]=[...rows.values()]
  }
 }
 for(let id in records)(db[id]??={}).r=records[id]
 save();return saveXP(merge(memory,read(),data.events))
}
function download(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(pack())],{type:'application/json'}))
 a.download='TenGrid-'+day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
async function upload(file){
 if(!file)return
 try{restore(JSON.parse(await file.text()));route();modal(lang('已合并成长记录','Growth merged'))}catch{modal(lang('无法读取存档，请检查文件','Invalid backup'))}
}
async function sync(adapter){return restore(await adapter.exchange(pack()))}
return {submit,migrate,panel,page,snapshot,compute,pack,restore,sync,download,upload,level,day}
})()
Growth.migrate()
function readyXP(){
 switch(t){
 case 0:case 5:return a.every(Boolean)
 case 1:return a[0].length===q[1][0].length||a.closed
 case 2:case 4:return a.every((v,k)=>v||q[0][k])
 case 3:return a.length===4
 case 6:return a[0].at(-1)===62
 case 7:return a>=0
 case 8:return a.every((p,k)=>p.length&&same(ends(p),ends(q[1][k])))
 case 9:return a?.length===9
 }
}

const growthStyle=document.createElement('style')
growthStyle.textContent=`.growth,.gain{background:#fffef9;color:#183f38;border:1px solid #dfe6dc;border-radius:18px;padding:16px;margin:12px 0}
.growth progress,.gain progress{display:block;width:100%;height:8px;accent-color:#248268;margin:8px 0 3px;border:0;border-radius:8px;overflow:hidden;background:#e5eee7}
progress::-webkit-progress-bar{background:#e5eee7}
progress::-webkit-progress-value{background:#248268}
.stats{display:grid;grid-template-columns:repeat(5,1fr);text-align:center;background:#eff5eb;padding:10px 0;border-radius:12px;margin:10px 0}
.stats b{display:block;font-size:19px}
.growth .link{color:#176250;flex-shrink:0;padding:5px}
.award{display:flex;align-items:center;gap:12px;border-top:1px solid #e6ebe3;margin-top:12px;padding-top:12px}
.award i{font:26px/44px system-ui;width:44px;text-align:center;border-radius:50%;flex-shrink:0}
.award small:last-child{margin-left:auto}
.dim{filter:grayscale(1);color:#717872}
.gain{background:#edf6ec;padding:10px;animation:rise .35s ease-out}
.gain .row{margin-top:7px}
.unlock{background:#ffdf95;padding:9px;border-radius:9px;animation:rise .65s ease-out}
@keyframes rise{from{opacity:0;transform:translateY(7px) scale(.96)}}
@media(prefers-reduced-motion:reduce){.gain,.unlock{animation:none}}
@media(max-width:500px){.growth{padding:10px}.growth small,.stats small{font-size:11px}.award{gap:7px;font-size:13px}.growth .link{font-size:12px}}
`
document.head.append(growthStyle)
// Preserve records from other tabs without overwriting an active board.
window.addEventListener('storage',e=>{
 if(e.key==='tenBook'&&e.newValue){
  const fresh=JSON.parse(e.newValue)
  if(o){
   let id=key(t,j)
   if(fresh[id]?.r?.length)o.r=fresh[id].r
   fresh[id]=o
  }
  db=fresh
 }
})
let growthDate=Growth.day()
setInterval(()=>{
 const now=Growth.day()
 if(growthDate!==now){
  growthDate=now
  if(!o&&!$('welcome').open&&!$('pop').open)route()
 }
},30000)
headerLang()


function uniqueGrid(g){
 const r=Array(9).fill(0),c=r.slice(),b=r.slice()
 let left=[],solutions=0,steps=0
 g.forEach((v,i)=>{let x=i%9,y=Math.floor(i/9),z=3*Math.floor(y/3)+Math.floor(x/3)
 if(v){r[y]|=1<<v;c[x]|=1<<v;b[z]|=1<<v}else left.push([x,y,z])})
 function solve(k){
  if(++steps>25000||solutions>1)return
  if(k===left.length){solutions++;return}
  let best=10,id=k,mask=0
  for(let i=k;i<left.length;i++){
   let [x,y,z]=left[i],m=1022&~(r[y]|c[x]|b[z]),n=0
   for(let a=m;a;a&=a-1)n++
   if(!n)return
   if(n<best){best=n;id=i;mask=m;if(n===1)break}
  }
  ;[left[k],left[id]]=[left[id],left[k]]
  let [x,y,z]=left[k]
  for(let a=mask;a;a&=a-1){let bit=a&-a;r[y]|=bit;c[x]|=bit;b[z]|=bit;solve(k+1);r[y]^=bit;c[x]^=bit;b[z]^=bit}
  ;[left[k],left[id]]=[left[id],left[k]]
 }
 solve(0);return solutions===1&&steps<=25000
}
