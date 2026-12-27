// Calendar dates are UTC ordinals derived from local date strings, independent of DST.
const names=['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
const ordinal=s=>Date.parse(s)/day
const todayNumber=()=>ordinal(localDay())
const weekday=n=>(n+4)%7
const fmt=(n,long=false)=>new Date(n*day).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:long?'numeric':undefined})
const total=(rows,k)=>rows.reduce((sum,r)=>sum+(r[k]||0),0)
const statuses=['Planned','Completed','Partial','Skipped']
let view,week,focusDay,activeMinutes
function resetView(){
  view=0;week=null;focusDay=null
}
function availabilityFields(){
  return `<details class="limits" ${Object.values(draft.caps||{}).some(Number)?'open':''}>
    <summary>Choose specific weekdays & minutes</summary>
    <p>Enter minutes only on study days. Leave all blank to spread sessions automatically. The daily limit always applies.</p>
    <div>${[1,2,3,4,5,6,0].map(i=>`<label>${names[i]}<input type="number" min="0" max="1440" placeholder="–" data-weekday="${i}" value="${esc(draft.caps?.[i]||'')}"></label>`).join('')}</div></details>`
}
function previewAvailability(form){
  const caps=Object.values(draft.caps||{}).map(Number).filter(Boolean)
  if(caps.length)form.querySelector('output').textContent=caps.length>+draft.frequency?'Too many study days selected':caps.reduce((s,n)=>s+Math.min(n,+draft.minutes),0)+' minutes per week on selected days'
}
function capacity(n){
  const p=plan.profile||{},caps=p.caps||{}
  const limit=plan.min
  if(!plan.frequency&&Object.values(caps).some(Number))return Math.min(limit,+caps[weekday(n)]||0)
  const f=plan.frequency||Number(p.frequency)||7
  const offset=(n-plan.startDay)%7
  return Math.ceil((offset+1)*f/7)>Math.ceil(offset*f/7)?limit:0
}
function slots(from,to){
  const list=[]
  for(let n=from;n<=to;n++){
    const mins=capacity(n)
    if(mins)list.push({n,mins,status:0})
  }
  return list
}
function prepare(){
  if(plan.rows)return
  const now=todayNumber(),legacy=plan.startDay==null
  const p=plan.profile
  const end=new Date(plan.end)
  const endDay=ordinal(!legacy&&p?.timing==='Choose a date'?p.deadline:new Date(+end-end.getTimezoneOffset()*60000).toISOString().slice(0,10))
  const f=Number(p?.frequency)||7
  plan.startDay??=Math.min(now,endDay-Math.floor((plan.days-1)*7/f))
  plan.until=plan.d===3?plan.startDay+27:endDay
  if(legacy)plan.until=Math.max(plan.until,endDay,plan.startDay+Math.floor(Math.max(0,plan.count-1)*7/f))
  // Long goals are planned one year at a time.
  plan.horizon=Math.min(plan.until,plan.startDay+Math.max(364,Math.ceil(plan.count*7/f)))
  plan.rows=slots(plan.startDay,plan.horizon)
  if(legacy)plan.rows=plan.rows.slice(0,Math.max(plan.days,plan.count))
  plan.rows.slice(0,plan.count).forEach((r,i)=>{
    r.status=1;r.actual=plan.history[i]??r.mins;r.imported=true
  })
  plan.days=plan.rows.length
  plan.rows.forEach((r,i)=>r.phase=Math.floor(i*Math.min(plan.days,4)/plan.days))
  plan.migrated=legacy&&key!=='demo'
  localStorage[key]=JSON.stringify(plan)
}
function phaseRows(i){return plan.rows.filter(r=>r.phase===i)}
function task(r){
  const p=plan.profile||{},i=r.phase,group=phaseRows(i),j=group.indexOf(r)
  const [concept,,practice,question]=lessons[subject()][i]
  const title=milestones()[i]
  const kind=r.kind??(j===0?0:j===group.length-1?3:1+(j-1)%2)
  const type=r.extra?'Extra practice':['Learn','Practice','Review','Assessment'][kind]+(kind===3&&group.length<4?' & review':'')
  const target=subject()==='general'?plan.goal:title
  const short=r.mins<5
  const guidance=['Follow the example once.','Start from memory before checking.','Try a different example.','Explain your reasoning to someone else.','Make one attempt to find your starting point.'][plan.l]
  const objective=short?'Identify one useful detail about '+target+'.':[
    'Explain this idea in your own words. '+concept,practice,'Recall the steps for “'+target+'” without looking. Check against your example.',
    'Test yourself without notes. '+question
  ][kind]
  const criteria=short?'Record one fact or one question to revisit.':[
    'Explain one key idea in your own words and save an example.',
    'Keep one attempt and name one thing you changed.',
    'Write down one difference between your recall and the reference.',
    'Save your answer, check it against the lesson or source and note one correction or reason.'
  ][kind]
  const prompt=[p.detail,p.experience,p.context,plan.focus||p.outcome][kind]
  return {title,type,kind,objective,criteria,guidance:(r.extra?'Retry the part you found tricky. '+r.extra+' ': '')+guidance+(prompt?' '+['Your focus','Build on','Keep in mind','Work toward'][kind]+' — '+prompt:'')}
}
function showView(next,n=null){
  view=next;focusDay=n
  board()
  document.querySelector(next===2&&n!=null?'#daily':'.tabs').scrollIntoView({block:'start'})
}
function changeWeek(delta){
  week+=delta;focusDay=null;board()
}
function showDay(n){
  focusDay=n;board()
  document.querySelector('#daily')?.scrollIntoView({block:'nearest'})
}
function openEntry(n){
  const r=plan.rows.find(x=>x.n===n)
  popup(`<h2>${task(r).title}</h2><form class="log">
    <label>Activity status<select name="status">${statuses.map((s,i)=>`<option value="${i}" ${(r.status||1)===i?'selected':''}>${s}</option>`).join('')}</select></label>
    <label>Actual minutes<input type="number" name="actual" required min="0" max="1440" value="${r.actual??r.mins}"></label>
    <label>Difficulties or notes<textarea name="note" rows="3" placeholder="What would help next time?">${esc(r.note||'')}</textarea></label>
    <p class="fine">Enter the total for this activity. Saving replaces your previous entry.</p>
    <button class="btn">Save activity ✓</button></form>`,fmt(n)+' · '+r.mins+' min planned')
  const f=modal.querySelector('form')
  f.elements.status.onchange=()=>{
    const status=+f.elements.status.value
    f.elements.actual.value=status===1?r.mins:status===2?Math.floor(r.mins/2):0
  }
  f.onsubmit=e=>{
    e.preventDefault()
    plan.lastEdit={n,before:{...r}}
    r.status=+f.elements.status.value
    r.actual=r.status?+f.elements.actual.value:0
    r.note=f.elements.note.value
    updateTotals()
    modal.close();save()
  }
}
function updateTotals(){
  plan.count=plan.rows.filter(r=>r.status===1).length
  plan.time=total(plan.rows,'actual')
  plan.history=plan.rows.filter(r=>r.status===1).map(r=>r.actual)
}
function undo(){
  const last=plan.lastEdit
  if(last)Object.assign(plan.rows.find(r=>r.n===last.n),last.before,{actual:last.before.actual,note:last.before.note})
  else{
    const r=plan.rows.findLast(x=>x.imported&&x.status===1)
    if(r){r.status=0;r.actual=0}
  }
  delete plan.lastEdit;updateTotals();save()
}
function adjust(){
  const now=todayNumber()
  const left=plan.rows.filter(r=>!r.status)
  const start=Math.max(now,plan.startDay)
  const revised=Math.max(plan.until+7,start+7)
  const occupied=new Set(plan.rows.filter(r=>r.status).map(r=>r.n))
  const dates=[]
  for(let n=start;dates.length<Math.max(left.length,1)&&n<=revised+7*left.length;n++){
    if(!occupied.has(n)&&capacity(n))dates.push(n)
  }
  const finish=Math.max(revised,dates.at(-1)??revised)
  popup(`<h2>Make room for life</h2><p>Keep all recorded activities and your weekly limits. Only unlogged sessions change.</p>
    ${left.length||!plan.days?`<button class="option" id="extend">Give me more time<br>Move the ${plan.d===3?'check-in':'target'} to ${fmt(finish,true)} and restart unlogged work on available days.</button>`:''}
    ${left.some(r=>r.mins>1)?'<button class="option" id="short">Make sessions lighter<br>Halve unlogged sessions, rounded up to a minute.</button>':''}
    ${plan.rows.some(r=>r.status>1)?'<p class="fine">To retry a partial or skipped activity, edit its log and choose Planned before moving it.</p>':''}`)
  const extend=modal.querySelector('#extend'),short=modal.querySelector('#short')
  if(extend)extend.onclick=()=>{
    plan.until=finish
    plan.horizon=Math.min(finish,Math.max(start+364,dates.at(-1)??start))
    if(!plan.days){
      plan.rows=slots(start,plan.horizon);plan.days=plan.rows.length
      plan.rows.forEach((r,i)=>r.phase=Math.floor(i*Math.min(4,plan.days)/plan.days))
    }else{
      left.forEach((r,i)=>{r.n=dates[i];r.mins=Math.min(r.mins,capacity(r.n))})
      plan.rows.sort((a,b)=>a.n-b.n)
    }
    delete plan.lastEdit
    resetView();modal.close();save()
  }
  if(short)short.onclick=()=>{
    left.forEach(r=>r.mins=Math.ceil(r.mins/2))
    plan.min=Math.ceil(plan.min/2)
    delete plan.lastEdit;modal.close();save()
  }
}
function daily(n){
  const r=plan.rows.find(x=>x.n===n)
  const next=plan.rows.find(x=>x.n>n&&x.status!==1)
  const earlier=plan.rows.find(x=>x.n<n&&x.status!==1)
  const label=names[weekday(n)]+' · '+fmt(n,true)
  if(!r)return `<div class="card" id="daily"><small>${label}</small><h3>${n>plan.horizon?'This cycle has ended':'Room to rest'}</h3>
    <p>No study time is scheduled. ${next?'Take the day off and come back refreshed.':'You can revisit your roadmap at any time.'}</p>
    ${next?`<button class="btn outline" onclick="showView(2,${next.n})">Next up · ${fmt(next.n)} →</button>`:''}
    ${earlier?`<p><button onclick="showView(2,${earlier.n})">Review unfinished work →</button></p>`:''}</div>`
  activeMinutes=r.mins
  const t=task(r),p=plan.profile||{}
  return `<article class="card" id="daily">
    <div class="row"><small>${label}</small><span class="state s${r.status}">${statuses[r.status]}</span></div>
    <h3>${t.title}</h3><b class="meta">${t.type} · ${r.mins} min total · Phase ${r.phase+1}</b>
    <p>${esc(t.objective)}</p><p class="fine">${esc(t.guidance)}</p>
    <div class="criterion"><b>Done when</b><br>${esc(t.criteria)}</div>
    ${r.mins<5?'<p class="fine">Use only a small excerpt. Stop when your time is up.</p>':''}
    ${activities(r.phase)}
    ${r.status||r.note?`<p class="record">${r.actual||0} min recorded · ${statuses[r.status]}<br>${esc(r.note||'')}</p>`:''}
    <button class="btn" onclick="openEntry(${n})">${r.status?'Edit log':'Log activity'} ${arrow}</button>
    ${p.schedule?`<p class="fine">Schedule reminder · ${esc(p.schedule)}</p>`:''}
  </article>`
}
function calendar(){
  const first=plan.startDay+week*7,last=Math.min(first+6,plan.horizon)
  const rows=plan.rows.filter(r=>r.n>=first&&r.n<=last)
  const phases=[...new Set(rows.map(r=>r.phase))]
  const n=focusDay??(todayNumber()>=first&&todayNumber()<=last?todayNumber():rows[0]?.n??first)
  return `<div class="card week">
    <div class="row"><button aria-label="Previous week" onclick="changeWeek(-1)" ${week===0?'disabled':''}>←</button>
    <b>Week ${week+1} · ${fmt(first)} – ${fmt(last)}</b>
    <button aria-label="Next week" onclick="changeWeek(1)" ${last>=plan.horizon?'disabled':''}>→</button></div>
    <p>${phases.length?'This week · '+phases.map(i=>rows.filter(r=>r.phase===i).every(r=>r.mins<5)?'Identify one detail for “'+milestones()[i]+'”.':lessons[subject()][i][2]).join(' '):'A recovery week. No study time planned.'}</p>
    <div class="dates">${Array.from({length:last-first+1},(_,i)=>{
      const d=first+i,r=rows.find(x=>x.n===d)
      return `<button onclick="showDay(${d})" aria-pressed="${n===d}" title="${r?task(r).type+' · '+statuses[r.status]:'Rest'}">
      ${names[weekday(d)]}<strong>${new Date(d*day).getUTCDate()}</strong>${r?r.mins+'m':'Rest'}<br>${['·','✓','◐','–'][r?.status||0]}</button>`
    }).join('')}</div>
    <div class="fine">${total(rows,'actual')} min logged · ${total(rows,'mins')} min planned</div>
    ${rows.map(r=>`<button class="agenda" onclick="showDay(${r.n})"><span>${names[weekday(r.n)]} · ${task(r).type}</span>${task(r).title} <em>${statuses[r.status]}</em></button>`).join('')}
  </div>${daily(n)}`
}
function roadmap(){
  const current=plan.rows.find(r=>r.n===focusDay)||plan.rows.find(r=>r.status!==1)||plan.rows.at(-1)
  return `<div class="card map"><h3>Your milestones</h3><p>Choose a date to explore the activity.</p>
    ${milestones().map((title,i)=>{
      const group=phaseRows(i),done=group.filter(r=>r.status===1).length
      return `<div class="step ${done===group.length?'done':i===current.phase?'active':''}" data-n="${done===group.length?'✓':i+1}">
      <details ${current.phase===i?'open':''}><summary><small>${['Foundations','Build fluency','Apply','Demonstrate'][i]} · ${done}/${group.length}</small>${title}</summary>
      <p>Milestone by ${fmt(group.at(-1).n)} · ${lessons[subject()][i][2]}</p>
      ${group.map(r=>`<button class="agenda" onclick="showView(2,${r.n})"><span>${fmt(r.n)} · ${task(r).type}</span>${r.mins} min <em>${statuses[r.status]}</em></button>`).join('')}</details></div>`
    }).join('')}</div>${focusDay!=null?daily(focusDay):''}`
}
function upcoming(now){
  const upcomingRows=plan.rows.filter(r=>r.n>now&&r.status!==1).slice(0,3)
  if(!upcomingRows.length)return ''
  return `<div class="card"><div class="row"><h3>Coming up</h3><button onclick="showView(1)">Calendar →</button></div>
    ${upcomingRows.map(r=>`<button class="agenda" onclick="showView(2,${r.n})"><span>${fmt(r.n)} · ${task(r).type}</span>${task(r).title} <em>${r.mins} min</em></button>`).join('')}</div>`
}
function planningNotes(){
  const p=plan.profile||{}
  const challenge=[2,3].includes(plan.l)?'Try a variation before checking the example.':'Keep the first attempt simple.'
  return `<details class="card"><summary>How your plan works</summary>
    <p>We spread sample activities over available days, with up to four phases. Each phase starts with an example. Longer phases add practice, recall and a final check. ${challenge}</p>
    <p>${plan.d===3?'No deadline. Start with a four-week cycle and review at the check-in.':'The target includes the last day.'} ${plan.horizon<plan.until?'This first cycle covers up to one year.':''} Unscheduled days are for rest. Logging partial work adds time without completing the activity.</p>
    ${plan.migrated?'<p>Earlier session dates are estimated from your saved plan. Recorded minutes are preserved.</p>':''}
    <p>For pacing, fewer than four sessions or 80 minutes triggers a smaller-goal suggestion. Ambitious goals like fluency also trigger it below 20 hours. These sample thresholds don?t predict proficiency.</p>
    <p>Daily cap · ${plan.min} min. Up to ${frequencyFor(plan)} days per week. Schedule notes are reminders only.</p>
    ${p.why?`<p><b>Your reason</b><br>${esc(p.why)}</p>`:''}
    ${p.experience?`<p>Compare each attempt with your starting point — ${esc(p.experience)}</p>`:''}
    ${p.context?`<p>Plan around this challenge — ${esc(p.context)}</p>`:''}
    ${p.resources||p.style?`<p>When choosing examples, keep these preferences in mind — ${esc([p.resources,p.style].filter(Boolean).join(' · '))}</p>`:''}
    <p>These are sample prompts in English. Resource searches use your language and budget preferences. Check fees and availability before committing.</p>
  </details>`
}
function board(){
  prepare()
  const rows=plan.rows,p=plan.profile||{},now=todayNumber()
  const maxWeek=Math.floor((plan.horizon-plan.startDay)/7)
  week??=Math.max(0,Math.min(maxWeek,Math.floor((now-plan.startDay)/7)))
  const actual=total(rows,'actual'),minutes=total(rows,'mins'),count=rows.filter(r=>r.status===1).length
  const next=rows.find(r=>r.status!==1),last=rows.at(-1)
  const tight=rows.length<4||minutes<80||(/fluent|master\b|professional|expert|job.ready|advanced|certif/i.test(plan.goal+' '+p.outcome)&&minutes<1200)
  const notice=!rows.length?'No selected study day fits before your target. Extend the date to make room without increasing your daily time.':
    tight&&next?`With ${minutes} minutes available, focus on one small example first. This sample can’t predict mastery. Consider a later target or a smaller outcome.`:''
  const frequency=plan.frequency||Object.values(p.caps||{}).filter(Number).length||Number(p.frequency)||7
  const remaining=next?phaseRows(next.phase).filter(r=>r.status!==1).length:0
  main.innerHTML=`<div class="board planner"><div class="banner"><small>${key==='demo'?'Sample path':'My dashboard'} · ${levels[plan.l]}</small>
    <h2>${esc(plan.goal)}</h2><b>${plan.min} min max · ${frequency} ${frequency===1?"day":"days"}/week · ${plan.d===3?'Check-in':'Target'} ${fmt(plan.until,true)}</b></div>
    ${coachEntry()}
    ${modeBar()}
    <div class="tabs">${['Today','Weekly Calendar','Full Roadmap'].map((v,i)=>`<button aria-pressed="${view===i}" onclick="showView(${i})">${v}</button>`).join('')}</div>
    <div class="grid"><div>
    <div class="intro"><small>${subject()==='general'?'Illustrative activities · General practice skills':'Sample plan · '+subject()}</small>
    ${plan.focus||p.outcome?`<p>${plan.focus?"Current focus · ":""}${esc(plan.focus||p.outcome)}</p>`:''}</div>
    ${notice?`<div class="caution">${notice} <button onclick="adjust()">Adjust my plan →</button></div>`:''}
    ${!rows.length?'':view===0?daily(now)+upcoming(now):view===1?calendar():roadmap()}
    </div><aside>
    <div class="card stats"><small>Your progress</small><h3>${rows.length?Math.floor(count*100/rows.length):0}% complete</h3>
    <progress max="${rows.length||1}" value="${count}"></progress>
    <p>${count} of ${rows.length} activities complete</p>
    <div class="pairStats"><div><strong>${actual}</strong> min logged</div><div><strong>${minutes}</strong> min planned</div></div>
    ${last?`<p>${!next?'Plan complete':last.n<now?'Planned finish passed':'Estimated finish'} · ${fmt(last.n,true)}</p>`:''}
    ${next?`<small>Next milestone · ${fmt(phaseRows(next.phase).at(-1).n)}</small><p><button onclick="showView(2,${next.n})">${task(next).title} →</button><br>${remaining} to go</p>`:''}
    ${plan.lastEdit||rows.some(r=>r.imported&&r.status===1)?'<button onclick="undo()">Undo last log</button>':''}
    ${studySummary()}</div>
    ${!rows.length||rows.some(r=>!r.status)?`<div class="card"><h3>${next?.n<now?'A fresh start':'Find your rhythm'}</h3><p>${p.mode?recommendation(p):'Keep a little space for breaks.'}</p><button class="btn outline" onclick="adjust()">Adjust my plan ${arrow}</button></div>`:''}
    ${planningNotes()}${plan.profile?profileSummary(p):''}${start}</aside></div></div>`

}
