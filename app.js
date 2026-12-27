const main=document.querySelector('main'),modal=document.querySelector('dialog')
const arrow='<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12h19m-8-8 8 8-8 8"/></svg>'
const start='<button class="btn" onclick="begin()">Create my path '+arrow+'</button>'
const features=[
['Made for you','Your goals, experience, and schedule shape every step.','<circle cx="40" cy="40" r="36" fill="#e2ebcf"/><circle cx="40" cy="40" r="22"/><path fill="#589373" d="M51 24 45 44 29 56 35 36Z"/><path fill="white" d="M35 36 45 44 29 56Z"/>'],
['Small, clear steps','Turn a big dream into milestones you can manage.','<circle cx="40" cy="40" r="36" fill="#ffebc8"/><path d="M17 58Q58 49 32 43T43 31" stroke-dasharray="4 5"/><path d="M44 38V15l19 6-19 7" fill="#f49450"/><circle cx="18" cy="58" r="4" fill="#fff"/>'],
['Adapts with you','When life gets busy, your plan adjusts without the guilt.','<circle cx="40" cy="40" r="36" fill="#dcece7"/><path fill="#80b598" d="M39 47Q19 47 17 26Q40 26 39 47ZM40 38Q41 17 62 17Q61 38 40 38Z"/><path d="M40 61V38l11-11M40 48 28 37M27 61q13-7 26 0"/>']]
const items=features.map(([title,desc,svg])=>`<div class="feature"><svg viewBox="0 0 80 80" fill="none" stroke="#214c40" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${svg.replace('r="36"','r="36" stroke="none"')}</svg><div><h3>${title}</h3><p>${desc}</p></div></div>`).join('')
function home(){
main.innerHTML=`<div class="hero"><h1>Your dream.<br>Your pace.<br><em>Your path.</em></h1><p>A personalized learning plan that fits your life and adapts as you grow.</p><div class="actions">${start}<a class="watch" href="#how"><span aria-hidden="true">▶</span>See how it works</a></div></div>
<div class="features">${items}</div>${presentation()}`
}
function popup(body,label='LearnPath'){
modal.innerHTML=`<div class="row"><small>${label}</small><button class="close" aria-label="Close" onclick="modal.close()">×</button></div>`+body
if(!modal.open)modal.showModal()
modal.scrollTop=0
}
const topics={
'Learn Spanish':['Introduce yourself','Ask simple questions','Order at a café','Have a conversation'],
'Learn Python':['Print a greeting','Store values in lists','Write a reusable function','Build a quiz'],
'Explore photography':['Frame a subject','Experiment with light','Capture movement','Create a photo story'],
'Play guitar':['Tune and strum','Play two chords','Practice chord changes','Record a short progression']}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const day=86400000
function make(goal,l,min,d,o){let days=[14,28,56,28][d];return {goal,l,min,d,o,days,end:Date.now()+(days-1)*day,count:0}}
let plan,key
function save(){localStorage[key]=JSON.stringify(plan);board()}
function date(t){return new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric'})}
function go(hash){if(location.hash==='#'+hash)render();else location.hash=hash}
function render(){
toggleNav(false)
modal.close()
let hash=location.hash.slice(1)
if(['sample','dashboard'].includes(hash)){
key=hash==='sample'||!localStorage.plan?'demo':'plan'
plan=localStorage[key]?JSON.parse(localStorage[key]):{...make('Learn Spanish',0,20,1,0),count:9,end:Date.now()+18*day}
resetView();plan.history??=Array(plan.count).fill(plan.min)
board()
 }else if(!main.querySelector('.hero'))home()
const target=hash&&main.querySelector('.presentation')&&document.getElementById(hash)
if(target&&target.closest('.presentation')){
  target.tabIndex=-1
  target.focus({preventScroll:true})
  target.scrollIntoView()
}else scrollTo({top:0,behavior:'instant'})
}
window.onhashchange=render;render()
