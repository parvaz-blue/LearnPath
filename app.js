const main=document.querySelector('main'),modal=document.querySelector('dialog')
const arrow='<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12h19m-8-8 8 8-8 8"/></svg>'
const start='<button class="btn" onclick="begin()">Create my path '+arrow+'</button>'
const features=[
['Made for you','Your goals, experience, and schedule shape every step.','<circle cx="40" cy="40" r="36" fill="#e2ebcf"/><circle cx="40" cy="40" r="22"/><path fill="#589373" d="M51 24 45 44 29 56 35 36Z"/><path fill="white" d="M35 36 45 44 29 56Z"/>'],
['Small, clear steps','Turn a big dream into milestones you can manage.','<circle cx="40" cy="40" r="36" fill="#ffebc8"/><path d="M17 58Q58 49 32 43T43 31" stroke-dasharray="4 5"/><path d="M44 38V15l19 6-19 7" fill="#f49450"/><circle cx="18" cy="58" r="4" fill="#fff"/>'],
['Adapts with you','When life gets busy, your plan adjusts without the guilt.','<circle cx="40" cy="40" r="36" fill="#dcece7"/><path fill="#80b598" d="M39 47Q19 47 17 26Q40 26 39 47ZM40 38Q41 17 62 17Q61 38 40 38Z"/><path d="M40 61V38l11-11M40 48 28 37M27 61q13-7 26 0"/>']]
const items=features.map(([title,desc,svg])=>`<div class="feature"><svg viewBox="0 0 80 80" fill="none" stroke="#214c40" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${svg.replace('r="36"','r="36" stroke="none"')}</svg><div><h3>${title}</h3><p>${desc}</p></div></div>`).join('')
function home(){
main.innerHTML=`<div class="hero"><h1>Your dream.<br>Your pace.<br><em>Your path.</em></h1><p>A personalized learning plan that fits your life and adapts as you grow.</p><div class="actions">${start}<button class="watch" onclick="how()"><span>▶</span>See how it works</button></div></div>
<div class="features">${items}</div><section><small>Explore a sample</small><h2>From hello to a conversation</h2><p>See how a few minutes of Spanish practice a day can add up.</p><a href="#sample" class="btn">Explore sample path ${arrow}</a></section>
<footer id="faq"><h2>Common questions</h2>${[['Is LearnPath free?','Yes. Try this prototype without an account. Your plan is generated from sample activities and saved in this browser.'],['What if I miss a week?','Open your dashboard and choose Adjust my plan. You can move your target date or shorten your daily practice while keeping completed steps.'],['Can I change my goal?','Yes. Create a new path to replace your current plan. The sample path stays separate.']].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</footer>`
}
function popup(body,label='LearnPath'){
modal.innerHTML=`<div class="row"><small>${label}</small><button class="close" aria-label="Close" onclick="modal.close()">×</button></div>`+body
if(!modal.open)modal.showModal()
modal.scrollTop=0
}
function how(){
document.querySelector('nav').classList.remove('open')
popup(`<h2>How it works</h2><p id="story"></p><progress max="3"></progress>${start}`)
let i=0
function show(){modal.querySelector('#story').innerText=['1. Tell us what you want to learn and how much time you have.','2. Get four milestones with daily practice ideas tailored to your starting point.','3. Check off sessions and adjust your pace whenever life changes.'][i];modal.querySelector('progress').value=++i}
show();let timer=setInterval(()=>{if(i===3)clearInterval(timer);else show()},2800);modal.onclose=()=>clearInterval(timer)
}
const topics={
'Learn Spanish':['Introduce yourself','Ask simple questions','Order at a café','Have a conversation'],
'Learn Python':['Print a greeting','Store values in lists','Write a reusable function','Build a quiz'],
'Explore photography':['Frame a subject','Experiment with light','Capture movement','Create a photo story'],
'Play guitar':['Tune and strum','Play two chords','Practice chord changes','Record a short progression']}
const questions=[['What do you dream of learning?',Object.keys(topics)],['Where are you starting?',['Complete beginner','I know the basics','Intermediate','Advanced']],['How much time feels doable?',['10 minutes a day','20 minutes a day','30 minutes a day','60 minutes a day']],['When is your target?',['In 2 weeks','In 4 weeks','In 8 weeks','No fixed deadline']],['What tends to get in the way?',['A busy schedule','Losing motivation','Feeling overwhelmed','Not knowing where to start']]]
let answers,index,custom
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
function begin(){modal.close();answers=[];index=0;custom='';ask()}
function ask(){
let [q,opts]=questions[index]
popup(`<progress max="5" value="${index+1}"></progress><h2>${q}</h2><form>${opts.map((o,i)=>`<button type="button" class="option ${answers[index]===i?'selected':''}" onclick="choose(${i})">${o}</button>`).join('')}${index?'':`<input aria-label="Your own goal" placeholder="Or type your own goal" maxlength="70" value="${esc(custom)}">`}${index===4&&localStorage.plan?'<p>This will replace your saved plan.</p>':''}<button class="btn" ${answers[index]==null?'disabled':''}>${index===4?'Build my path':'Continue'} ${arrow}</button></form>${index?'<button style="margin-top:14px" onclick="index--;ask()">← Back</button>':''}`, 'Question '+(index+1)+' of 5')
if(!index)modal.querySelector('input').oninput=e=>{custom=e.target.value;choose(custom.trim()?4:null)}
modal.querySelector('form').onsubmit=e=>{e.preventDefault();if(answers[index]==null)return;if(++index<5)return ask()
let [g,l,t,d,o]=answers
localStorage.plan=JSON.stringify(make(g===4?custom.trim():Object.keys(topics)[g],l,[10,20,30,60][t],d,o))
modal.close();go('dashboard')}
}
function choose(i){answers[index]=i;modal.querySelectorAll('.option').forEach((b,n)=>b.classList.toggle('selected',n===i));modal.querySelector('.btn').disabled=i==null;if(!index&&i!==4&&i!=null)modal.querySelector('input').value=custom=''}
const day=86400000
function make(goal,l,min,d,o){let days=[14,28,56,28][d];return {goal,l,min,d,o,days,end:Date.now()+(days-1)*day,count:0}}
let plan,key
function save(){localStorage[key]=JSON.stringify(plan);board()}
function date(t){return new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric'})}
function board(){
const {goal,l,min,d,o,days,end,count}=plan, sample=key==='demo'
let steps=Object.hasOwn(topics,goal)?topics[goal]:['Choose a simple example','Practice one core skill','Try it independently','Create a small project']
const next=Math.floor(count*4/days),percent=Math.round(count*100/days)
let tip=['Split practice into two short breaks.','Keep a weekly snapshot of your best attempt.','Focus on just one example per session.','Follow one worked example before trying alone.'][o]
let remaining=Math.max(0,Math.ceil((end-Date.now())/day)+1)
main.innerHTML=`<div class="board"><div class="banner"><small>${sample?'Sample path':'My dashboard'}</small><h2>${esc(goal)}</h2><b>${min} min daily · ${d===3?'Check-in':'Target'} ${date(end)}</b></div><div class="grid"><div class="card"><h3>Your roadmap</h3><p>${questions[1][1][l]} · ${days} sessions</p>
${steps.map((s,i)=>{
let from=Math.ceil(i*days/4),to=Math.ceil((i+1)*days/4)
return `<div class="step ${i<next?'done':i===next?'active':''}" data-n="${i<next?'✓':i+1}"><details ${i===next?'open':''}><summary><small>Sessions ${from+1}–${to}</small>${s}</summary><p>${['Find a beginner demonstration and copy it slowly.','Start from memory, then check against an example.','Try a harder variation and identify one weak spot.','Work under a new constraint and teach your approach.'][l]} ${['Save your first attempt.','Repeat with a different example.','Compare two attempts and refine one detail.','Share your result and ask for feedback.'][i]}</p>${i===next?`<button class="btn" onclick="plan.history.push(plan.min);plan.time=(plan.time??plan.count*plan.min)+plan.min;plan.count++;save()">Complete session ${count+1} ✓</button>`:''}</details></div>`}).join('')}</div>
<aside><div class="card"><small>Your progress</small><h3>${percent}% complete</h3><progress max="${days}" value="${count}"></progress><p>${count} of ${days} sessions · ${plan.time??count*min} min practiced</p>${count===days?'You made it! Take a moment to celebrate.':tip}
${count?'<br><button style="margin-top:12px" onclick="undo()">Undo last session</button>':''}</div>
${count<days?`<div class="card"><h3>${remaining<days-count?'Let’s catch up gently':'Life got busy?'}</h3><p>Pick a pace that works for you. Your progress stays with you.</p><button class="btn outline" onclick="adjust()">Adjust my plan ${arrow}</button></div>`:''}${start}</aside></div></div>`
}
function undo(){plan.count--;plan.history?.pop();plan.time=plan.history?.reduce((a,b)=>a+b,0)??plan.count*plan.min;save()}
function adjust(){
const left=plan.days-plan.count
const revised=Math.max(plan.end+7*day,Date.now()+(left-1)*day)
popup(`<h2>Make room for life</h2><p>You have ${left} sessions left. What would help?</p><button class="option" id="extend">Give me more time<br>Resume at ${plan.min} min a day and finish by ${date(revised)}.</button>${plan.min>5?`<button class="option" id="short">Make sessions lighter<br>Practice one smaller example for ${Math.ceil(plan.min/2)} min a day.</button>`:''}`)
modal.querySelector('#extend').onclick=()=>{plan.end=revised;modal.close();save()}
if(plan.min>5)modal.querySelector('#short').onclick=()=>{plan.min=Math.ceil(plan.min/2);plan.end=Math.max(plan.end,Date.now()+(left-1)*day);plan.o=2;modal.close();save()}
}
function go(hash){if(location.hash==='#'+hash)render();else location.hash=hash}
function render(){
document.querySelector('nav').classList.remove('open')
modal.close()
let hash=location.hash.slice(1)
if(['sample','dashboard'].includes(hash)){
key=hash==='sample'||!localStorage.plan?'demo':'plan'
plan=localStorage[key]?JSON.parse(localStorage[key]):{...make('Learn Spanish',0,20,1,0),count:9,end:Date.now()+18*day}
plan.history??=Array(plan.count).fill(plan.min)
board()
}else home()
if(hash==='faq')document.querySelector('footer').scrollIntoView();else scrollTo({top:0,behavior:'instant'})
}
window.onhashchange=render;render()

