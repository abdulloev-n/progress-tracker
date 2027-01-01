(function(){
const KEY='goal-tracker-v1',KEEP=['goals','tasks','seq','day','guide','week','lang'];
const standalone=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const iso=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const root=document.getElementById('root'),tpl=document.getElementById('tpl').content;
let app,saved=null,lastDay=iso(),reviewed='',toastTimer;
try{saved=JSON.parse(localStorage.getItem(KEY))}catch(e){}

class DCLogic{constructor(){this.props={}}setState(s){Object.assign(this.state,typeof s==='function'?s(this.state):s);save();render()}}
class Component extends DCLogic {
constructor(props){super(props);this.state={screen:'lang',sheet:null,goals:[],tasks:[],gid:'',tid:0,seq:10,text:'',when:'today',tg:'',period:'',parent:'',unit:'',now:'',target:'',day:'Воскресенье',guide:true,week:false,lang:'Русский',just:0,toast:'',backup:null}}
go(screen,extra){this.setState(Object.assign({screen:screen,just:0,sheet:null,toast:'',backup:null},extra||{}))}
open(sheet,extra){this.setState(Object.assign({sheet:sheet,just:0,toast:'',backup:null,text:''},extra||{}))}
done(msg,patch){const S=this.state;this.setState(Object.assign({sheet:null,text:'',toast:msg,backup:{goals:S.goals,tasks:S.tasks}},patch))}
demo(){this.go('today',{guide:false,week:true,seq:20,
goals:[{id:'a',parent:'',name:'1000 подписчиков',period:'Год',unit:'подписчиков',now:180,target:1000,status:''},{id:'b',parent:'a',name:'300 подписчиков',period:'3 месяца',unit:'',now:0,target:0,status:''},{id:'c',parent:'',name:'Получить права',period:'Полгода',unit:'',now:0,target:0,status:''}],
tasks:[{id:1,goal:'b',title:'Снять видео',when:'today',done:false},{id:2,goal:'',title:'Позвонить маме',when:'today',done:false},{id:3,goal:'c',title:'Выучить 20 знаков',when:'today',done:true},{id:4,goal:'b',title:'Придумать 5 тем',when:'week',done:false},{id:5,goal:'c',title:'Записаться в автошколу',when:'week',done:true}]})}
renderVals(){const S=this.state,sc=S.screen;
const set=k=>e=>this.setState({[k]:e.target.value});
const names={today:'Сегодня',tomorrow:'Завтра',week:'На неделе',later:'Когда-нибудь'};
const ids=id=>[id].concat(...S.goals.filter(g=>g.parent===id).map(g=>ids(g.id)));
const view=g=>{if(!g)return{};const all=ids(g.id),ts=S.tasks.filter(t=>all.indexOf(t.goal)>=0),d=ts.filter(t=>t.done).length;
let pct=0,info='Добавь первое дело',pace='';
if(g.target){pct=Math.min(100,Math.round(g.now/g.target*100));info=g.now+' из '+g.target+' '+g.unit;pace='Осталось '+Math.max(0,g.target-g.now)}
else if(ts.length){pct=Math.round(d/ts.length*100);info='Сделано дел: '+d+' из '+ts.length}
if(g.status==='Достигнута')pct=100;
return Object.assign({},g,{off:String(Math.round(201*(1-pct/100))),tile:'tile t'+(Math.max(0,S.goals.findIndex(x=>x.id===g.id))%4),pct:pct+'%',info:info,pace:pace,meta:[g.period,g.status].filter(x=>x).join(' · '),open:()=>this.go('goal',{gid:g.id})})};
const row=t=>{const g=S.goals.find(x=>x.id===t.goal);return Object.assign({},t,{row:'item'+(t.done?' done':'')+(t.done&&S.just===t.id?' just':''),
sub:[t.when==='today'?'':names[t.when],g?g.name:''].filter(x=>x).join(' · '),when:names[t.when],
toggle:()=>this.setState({just:t.id,tasks:S.tasks.map(x=>x.id===t.id?Object.assign({},x,{done:!x.done}):x)}),
menu:()=>this.open('menu',{tid:t.id})})};
const cur=view(S.goals.find(g=>g.id===S.gid));const parent=S.goals.find(g=>g.id===cur.parent);
const task=S.tasks.find(t=>t.id===S.tid)||{};
const move=(w,msg)=>()=>this.done(msg,{tasks:S.tasks.map(t=>t.id===S.tid?Object.assign({},t,{when:w}):t)});
const patch=(p,msg)=>this.done(msg,{goals:S.goals.map(g=>g.id===S.gid?Object.assign({},g,p):g)});
const chip=(on,name,pick)=>({name:name,pick:pick,cls:on?'chip on':'chip'});
const newTask=()=>this.open('task',{when:'today',tg:sc==='goal'?S.gid:''});
const newGoal=p=>()=>this.open('goal',{parent:p,period:''});
const today=S.tasks.filter(t=>t.when==='today').map(row),later=S.tasks.filter(t=>t.when!=='today').map(row);
const dn=today.filter(t=>t.done).length;const wk=S.tasks.filter(t=>t.when!=='later'),wt=wk.length,wd=wk.filter(t=>t.done).length;
const U=['подписчиков','$','кг','часов','штук','своё'];
const out={text:S.text,setText:set('text'),day:S.day,setDay:set('day'),unit:S.unit==='своё'?'':S.unit,setUnit:set('unit'),now:S.now,setNow:set('now'),target:S.target,setTarget:set('target'),
goInstall:()=>this.go('install'),goFirst:()=>this.go('first',{text:''}),
saveFirst:()=>{if(!S.text.trim()){this.setState({toast:'Напиши цель'});return}this.go('today',{goals:[{id:'g1',parent:'',name:S.text,period:'',unit:'',now:0,target:0,status:''}],text:'',toast:'Цель сохранена'})},
skip:()=>this.go('today',{text:''}),demo:()=>this.demo(),
goToday:()=>this.go('today'),goGoals:()=>this.go('goals'),goProgress:()=>this.go('progress'),goSettings:()=>this.go('settings'),
guide:S.guide,hideGuide:()=>this.setState({guide:false}),showGuide:()=>this.go('today',{guide:true}),
g1:S.goals.length?'tile g on':'tile g',g2:S.tasks.length?'tile g on':'tile g',g3:S.tasks.some(t=>t.done)?'tile g on':'tile g',
weekCard:S.week&&S.day!=='Не напоминать',openWeek:()=>this.open('week'),skipWeek:()=>this.setState({week:false}),
today:today,noToday:!today.length,hasToday:!!today.length,dayN:dn+'/'+today.length,ringOff:String(Math.round(201*(1-(today.length?dn/today.length:0)))),heroTitle:dn===today.length?'Всё сделано!':dn?'Хорошо идёшь':'Начни с одного',heroSub:dn===today.length?'Отдыхай, день закрыт':'Осталось дел: '+(today.length-dn),date:new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'}),
langs:['Тоҷикӣ','Русский','English','Türkçe'].map(l=>chip(S.lang===l,l,()=>this.setState({lang:l}))),
days:['Пятница','Суббота','Воскресенье','Не напоминать'].map(d=>chip(S.day===d,d,()=>this.setState({day:d}))),
weekPct:(wt?Math.round(wd/wt*100):0)+'%',weekOff:String(Math.round(201*(1-(wt?wd/wt:0)))),pill:sc==='today'?'0%':sc==='progress'?'200%':'100%',later:later,hasLater:!!later.length,
tops:S.goals.filter(g=>!g.parent).map(view),noGoals:!S.goals.length,addGoal:newGoal(''),
cur:cur,kids:S.goals.filter(g=>g.parent===S.gid).map(view),goalTasks:S.tasks.filter(t=>t.goal===S.gid).map(row),
backName:parent?parent.name:'Цели',back:()=>parent?this.go('goal',{gid:parent.id}):this.go('goals'),
addStep:newGoal(S.gid),addTask:newTask,
numberBtn:cur.target?'Обновить число':'Считать в цифрах',
openNumber:()=>this.open('number',{unit:cur.unit||'подписчиков',now:String(cur.now||0),target:cur.target?String(cur.target):''}),
units:U.map(u=>chip(u==='своё'?U.indexOf(S.unit)<0||S.unit==='своё':S.unit===u,u,()=>this.setState({unit:u}))),ownUnit:S.unit==='своё'||U.indexOf(S.unit)<0,
saveNumber:()=>Number(S.target)>0?patch({unit:S.unit==='своё'?'':S.unit,now:Number(S.now)||0,target:Number(S.target)},'Сохранено'):this.setState({toast:'Напиши, сколько хочешь'}),
whens:Object.keys(names).map(k=>chip(S.when===k,names[k],()=>this.setState({when:k}))),
hasGoals:!!S.goals.length,goalChips:S.goals.map(g=>chip(S.tg===g.id,g.name,()=>this.setState({tg:S.tg===g.id?'':g.id}))),
saveTask:()=>{if(!S.text.trim()){this.setState({toast:'Напиши, что сделать'});return}this.done('Добавлено: '+names[S.when],{seq:S.seq+1,tasks:S.tasks.concat({id:S.seq,goal:S.tg,title:S.text,when:S.when,done:false})})},
goalHint:S.parent?'Например: первые 10 клиентов':'Например: накопить на машину',
periods:['Год','Полгода','3 месяца','Месяц','Неделя'].map(p=>chip(S.period===p,p,()=>this.setState({period:S.period===p?'':p}))),
saveGoal:()=>{if(!S.text.trim()){this.setState({toast:'Напиши название'});return}this.done('Сохранено',{seq:S.seq+1,goals:S.goals.concat({id:'n'+S.seq,parent:S.parent,name:S.text,period:S.period,unit:'',now:0,target:0,status:''})})},
toToday:move('today','Перенесено на сегодня'),toTomorrow:move('tomorrow','Перенесено на завтра'),
editTask:()=>this.open('task',{text:task.title,when:task.when,tg:task.goal,editing:S.tid}),
delTask:()=>this.done('Дело удалено',{tasks:S.tasks.filter(t=>t.id!==S.tid)}),
goalMenu:()=>this.open('edit',{text:cur.name}),saveName:()=>patch({name:S.text||cur.name},'Сохранено'),
pauseName:cur.status==='На паузе'?'Продолжить':'Поставить на паузу',pause:()=>patch({status:cur.status==='На паузе'?'':'На паузе'},'Готово'),
finish:()=>patch({status:'Достигнута'},'Поздравляю! Цель достигнута'),
delGoal:()=>{const all=ids(S.gid);this.done('Цель удалена',{screen:'goals',goals:S.goals.filter(g=>all.indexOf(g.id)<0),tasks:S.tasks.map(t=>all.indexOf(t.goal)>=0?Object.assign({},t,{goal:''}):t)})},
doneN:S.tasks.filter(t=>t.done&&t.when!=='later').length,totalN:S.tasks.filter(t=>t.when!=='later').length,
carry:()=>this.done('Новая неделя готова',{week:false,tasks:S.tasks.filter(t=>!t.done).map(t=>t.when==='later'?t:Object.assign({},t,{when:'week'}))}),
dropRest:()=>this.done('Убрано',{week:false,tasks:S.tasks.filter(t=>t.when==='later')}),
saveCopy:()=>this.setState({toast:'Копия сохранена (в прототипе понарошку)',backup:null}),
toast:S.toast,canUndo:!!S.backup,undo:()=>this.setState({goals:S.backup.goals,tasks:S.backup.tasks,backup:null,toast:''}),
sheet:!!S.sheet,close:()=>this.setState({sheet:null,text:'',toast:'',editing:0}),
sheetTitle:{task:'Дело',goal:S.parent?'Новый шаг':'Новая цель',number:'Считать в цифрах',menu:task.title,edit:'Цель',week:'Итоги недели'}[S.sheet]||'',
tabs:['today','goals','goal','progress'].indexOf(sc)>=0,fab:sc==='today',
tabT:sc==='today'?'tab on':'tab',tabG:sc==='goals'||sc==='goal'?'tab on':'tab',tabP:sc==='progress'?'tab on':'tab'};
if(S.editing&&S.sheet==='task'){out.saveTask=()=>this.done('Сохранено',{editing:0,tasks:S.tasks.map(t=>t.id===S.editing?Object.assign({},t,{title:S.text||t.title,when:S.when,goal:S.tg}):t)})}
['task','goal','number','menu','edit','week'].forEach(k=>{out['sh'+k[0].toUpperCase()+k.slice(1)]=S.sheet===k});
['lang','install','first','today','goals','goal','progress','settings'].forEach(k=>{out['s'+k[0].toUpperCase()+k.slice(1)]=sc===k});
return out}
}

function valid(d){return d&&Array.isArray(d.goals)&&Array.isArray(d.tasks)
 &&d.goals.every(g=>g&&typeof g.id==='string'&&typeof g.name==='string')
 &&d.tasks.every(t=>t&&typeof t.id==='number'&&typeof t.title==='string')}
function data(){const o={onboarded:app.state.onboarded,lastDay:lastDay,reviewed:reviewed};KEEP.forEach(k=>o[k]=app.state[k]);return o}
function save(){const S=app.state;if(['today','goals','goal','progress','settings'].includes(S.screen))S.onboarded=true;
 try{localStorage.setItem(KEY,JSON.stringify(data()))}catch(e){}}
// new day: "tomorrow" becomes "today", finished tasks leave Today, weekly review shows up on the chosen day
function newDay(){const S=app.state,t=iso();
 if(t!==lastDay){S.tasks=S.tasks.map(x=>x.when==='tomorrow'?Object.assign({},x,{when:'today'}):x.when==='today'&&x.done?Object.assign({},x,{when:'week'}):x);S.backup=null;lastDay=t}
 const name=['Воскресенье','','','','','Пятница','Суббота'][new Date().getDay()];
 if(name&&name===S.day&&reviewed!==t&&S.tasks.length){S.week=true;reviewed=t}}

function exportCopy(){const file=new File([JSON.stringify(data(),null,2)],'goals-'+iso()+'.json',{type:'application/json'});
 const ok=()=>app.setState({toast:'Копия сохранена',backup:null});
 if(standalone&&navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file]}).then(ok,()=>{});return}
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);ok()}
function importCopy(){const i=document.getElementById('file');i.value='';
 i.onchange=()=>{const f=i.files[0];if(!f)return;f.text().then(txt=>{let d;try{d=JSON.parse(txt)}catch(e){}
  if(!valid(d)){app.setState({toast:'Этот файл не подходит',backup:null});return}
  const S=app.state,p={};KEEP.forEach(k=>{if(d[k]!==undefined)p[k]=d[k]});
  app.go('today',Object.assign(p,{toast:'Записи вернулись',backup:{goals:S.goals,tasks:S.tasks}}))})};
 i.click()}

// tiny template renderer: {{ holes }}, sc-if, sc-for, patched by key so focus and animations survive
const get=(s,p)=>p.split('.').reduce((a,k)=>a==null?a:a[k],s);
const hole=/\{\{\s*([\w.]+)\s*\}\}/g,only=/^\{\{\s*([\w.]+)\s*\}\}$/;
const text=(s,v)=>s.replace(hole,(m,p)=>{const x=get(v,p);return x===undefined?'':x});
function build(node,v,path,out){let n=0;for(const ch of node.childNodes){const key=path+'.'+n++;
 if(ch.nodeType===3){out.push({key:key,text:text(ch.textContent,v)});continue}
 if(ch.nodeType!==1)continue;const tag=ch.localName;
 if(tag==='sc-if'){if(get(v,ch.getAttribute('value').replace(/[{}\s]/g,'')))build(ch,v,key,out);continue}
 if(tag==='sc-for'){const list=get(v,ch.getAttribute('list').replace(/[{}\s]/g,''))||[],as=ch.getAttribute('as');
  list.forEach((it,i)=>build(ch,Object.assign({},v,{[as]:it}),key+':'+(it.id!==undefined?it.id:it.name!==undefined?it.name:i),out));continue}
 const el={key:key,tag:tag,ns:ch.namespaceURI,attrs:{},on:{},kids:[]};
 for(const a of ch.attributes){if(a.name.startsWith('hint'))continue;
  if(a.name.startsWith('on')){const m=a.value.match(only);if(m)el.on[a.name==='onchange'?'input':a.name.slice(2)]=get(v,m[1])}
  else el.attrs[a.name]=text(a.value,v)}
 build(ch,v,key,el.kids);out.push(el)}}
function patch(parent,list){const old=new Map([...parent.childNodes].map(c=>[c._key,c]));
 const keep=new Set(list.map(x=>x.key));old.forEach((c,k)=>{if(!keep.has(k))c.remove()});
 list.forEach((x,i)=>{let el=old.get(x.key);
  if(!el){el=x.tag?document.createElementNS(x.ns,x.tag):document.createTextNode('');el._key=x.key;el._on={}}
  if(x.tag){for(const k in x.attrs){const val=x.attrs[k];
     if(k==='value'){if(el.value!==val){el.setAttribute(k,val);el.value=val}}else if(el.getAttribute(k)!==val)el.setAttribute(k,val)}
   for(const ev in x.on){if(!(ev in el._on))el.addEventListener(ev,e=>el._on[ev]&&el._on[ev](e));el._on[ev]=x.on[ev]}
   patch(el,x.kids)}
  else if(el.textContent!==x.text)el.textContent=x.text;
  if(parent.childNodes[i]!==el)parent.insertBefore(el,parent.childNodes[i]||null)})}
let shown='';
function render(){const v=app.renderVals();v.demo=importCopy;v.saveCopy=exportCopy;if(standalone)v.goInstall=v.goFirst;
 const out=[];build(tpl,v,'r',out);patch(root,out);
 if(shown!==app.state.screen){shown=app.state.screen;const s=root.querySelector('.scroll');if(s)s.scrollTop=0}
 clearTimeout(toastTimer);if(app.state.toast)toastTimer=setTimeout(()=>app.setState({toast:'',backup:null}),5000)}

app=new Component({});
if(saved&&valid(saved)){KEEP.forEach(k=>{if(saved[k]!==undefined)app.state[k]=saved[k]});lastDay=saved.lastDay||lastDay;reviewed=saved.reviewed||'';
 if(saved.onboarded){app.state.screen='today';app.state.onboarded=true}}
newDay();render();
document.addEventListener('visibilitychange',()=>{if(!document.hidden){newDay();save();render()}});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
})();
