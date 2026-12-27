const coachPrompts=['I fell behind','This lesson is too difficult','I have more time now','Change my deadline']
const reasons={log:'Record progress',miss:'Catch up',hard:'Extra practice',time:'Change availability',date:'Change deadline',motivation:'Gentler pace',goal:'Revise my goal'}
const frequencyFor=q=>q.frequency||Object.values(q.profile?.caps||{}).filter(Number).length||Number(q.profile?.frequency)||7
const nextRow=()=>plan.rows.find(r=>r.status!==1)
const coachIcon='<svg width="32" height="32" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2"><path d="M30 17a13 12 0 1 1-24 6L4 32l9-3a13 12 0 0 0 17-12Z" opacity="0"/><path d="M5 29l2-7a12 12 0 1 1 6 6Z" stroke-linejoin="round"/><path d="M11 20q7 6 14 0"/><circle cx="28" cy="7" r="5" fill="#f39d46" stroke="#fffdf7"/></svg>'
function coachEntry(){
  return `<button class="coachEntry" onclick="openCoach()"><span>${coachIcon}</span><span>Learning Coach<small>${plan.coach?.pending?'Review your proposal':'Check in or adjust your plan'}</small></span>${arrow}</button>`
}
function openCoach(){
  plan.coach??={messages:[],versions:[]}
  drawCoach()
}
function tell(text,user=false){
  plan.coach.messages.push({text,user})
}
function storeChat(){
  localStorage[key]=JSON.stringify(plan)
  const badge=main.querySelector('.coachEntry small')
  if(badge)badge.textContent=plan.coach.pending?'Review your proposal':'Check in or adjust your plan'
  drawCoach()
}
function contextCard(){
  const p=plan.profile||{},r=nextRow()
  const attempts=Object.values(plan.study||{}).flatMap(s=>s.scores)
  const notes=plan.rows.filter(r=>r.note).slice(-3)
  return `<details class="context"><summary>${esc(plan.goal)} · ${plan.count}/${plan.days} complete</summary>
    <p>${modes[modeIndex()]} · ${levels[plan.l]} · ${plan.min} min × ${frequencyFor(plan)} days/week<br>${plan.d===3?'Check-in':'Deadline'} · ${fmt(plan.until,true)}</p>
    <p>${plan.days-plan.count} remaining · ${total(plan.rows,'actual')} min logged · ${attempts.filter(Boolean).length}/${attempts.length} quiz answers correct</p>
    ${r?`<p>Next · ${task(r).title}, ${fmt(r.n)}</p>`:''}
    ${[plan.focus,p.outcome,p.why,p.experience,p.schedule,p.obstacles?.join(', '),p.context,p.language,p.budget,p.style,p.resources].filter(Boolean).map(v=>`<p>${esc(v)}</p>`).join('')}
    ${notes.map(r=>`<p>${fmt(r.n)} · ${esc(r.note)}</p>`).join('')}
    </details>`
}
function drawCoach(){
  const c=plan.coach,r=nextRow()
  const welcome=r?`How did “${task(r).title}” go? Tell me what you finished, what felt hard, or how much time you have now.`:'How did your plan go? You can change your focus or deadline here.'
  const reviewing=c.pending&&!c.editing
  modal.innerHTML=`<div class="coach">
    <div class="coachHead"><span>${coachIcon}</span><div><strong>Learning Coach</strong><div>Simulated · Rule-based prototype</div></div>
    <button onclick="showVersions()">History (${c.versions.length})</button><button class="close" aria-label="Close" onclick="modal.close()">×</button></div>
    <div class="thread">${contextCard()}${coachBrief()}<div class="bubble">${welcome}</div>
    ${c.messages.map(m=>`<div class="bubble ${m.user?'mine':''}">${esc(m.text)}</div>`).join('')}
    ${c.pending?(c.editing?coachForm(c.pending):comparison(c.pending)):''}</div>
    ${reviewing?'':`<div class="compose"><div class="quick">${coachPrompts.map((s,i)=>`<button onclick="report(coachPrompts[${i}])">${s}</button>`).join('')}</div>
    <form id="report"><textarea required maxlength="1200" rows="2" placeholder="Tell me about your day…" aria-label="Message the coach"></textarea><button class="btn" aria-label="Send message">${arrow}</button></form>
    <div class="foot"><button onclick="clarify()">Choose a topic</button> · Saved on this device</div></div>`}
  </div>`
  if(!modal.open)modal.showModal()
  const form=modal.querySelector('#report')
  if(form){
    form.onsubmit=e=>{e.preventDefault();report(form.querySelector('textarea').value.trim())}
    form.querySelector('textarea').onkeydown=e=>{
      if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit()}
    }
  }
  const editor=modal.querySelector('#proposal')
  if(editor)wireForm(editor)
  const thread=modal.querySelector('.thread')
  thread.scrollTop=thread.scrollHeight
  if(c.pending)thread.scrollTop=Math.max(0,modal.querySelector('.sheet').offsetTop-100)
}
function baseRequest(reason='time'){
  const r=nextRow()
  return {reason,minutes:plan.min,frequency:frequencyFor(plan),until:plan.until,open:plan.d===3,
    start:todayNumber(),target:r?.n,actual:r?.actual??r?.mins??0,status:1,note:'',focus:plan.focus||plan.profile?.outcome||'',practice:reason==='hard'}
}
function clarify(message='Which change would help? Choose a topic and fill in the details. I’ll show a preview first.',req=baseRequest()){
  tell(message)
  plan.coach.pending=req;plan.coach.editing=true;storeChat()
}
function report(s){
  if(!s)return
  const c=plan.coach
  tell(s,true)
  const prior=c.editing?c.pending:null
  const minutes=s.match(/\b(\d{1,4})\s*(?:minutes?|mins?|m)\b/i)
  const freq=s.match(/\b([1-7])\s*(?:days?|times?)\s*(?:per|a|each|\/)\s*week/i)
  const date=s.match(/\b\d{4}-\d\d-\d\d\b/)?.[0]
  const goal=s.match(/(?:my (?:new )?goal is|change (?:my )?goal to|focus on)\s+(.+)/i)
  const log=/\b(completed|finished|studied|practiced|partially|halfway|worked on|done)\b/i.test(s)
  const missed=/\b(missed|behind|skipped|catch up|fell back)\b/i.test(s)
  const hard=/\b(difficult|hard|confus\w*|stuck|struggl\w*|extra practice)\b/i.test(s)
  const intent=goal||/\bgoal\b/i.test(s)?'goal':log?'log':missed?'miss':hard?'hard':
    /motivat|burnt? out|tired|discouraged|overwhelmed/i.test(s)?'motivation':
    /deadline|due date|target date/i.test(s)||date?'date':
    /more time|less time|availability|schedule/i.test(s)||minutes||freq?'time':null
  const reason=prior&&((minutes&&prior.reason==='log')||(date&&prior.reason==='date'))?prior.reason:intent
  if(!reason)return clarify('I couldn’t match that to a supported report. Pick a topic below so I don’t guess.')
  const req=prior?.reason===reason?{...prior}:baseRequest(reason)
  if(/\btoday\b/i.test(s)&&['log','hard'].includes(reason)){
    const current=plan.rows.find(x=>x.n===todayNumber()&&x.status!==1)
    if(!current)return clarify('I don’t see an unfinished session today. Which activity do you mean?',req)
    req.target=current.n
  }
  if(/\b(did not|didn.t|haven.t|not finished|not done|not completed|not difficult|not hard|don.t)\b/i.test(s))
    return clarify('I’m not sure what to change. Can you specify the activity or adjustment?',req)
  const r=plan.rows.find(x=>x.n===req.target)
  if(reason==='goal'){
    if(!goal)return clarify('What outcome would you like to work toward? I can revise your focus within this subject. Your original goal stays saved.',req)
    req.focus=goal[1]
  }else if(reason==='date'){
    if(/no deadline|remove.*deadline/i.test(s)){req.open=true;req.until=Math.max(todayNumber()+27,plan.until)}
    else if(date&&Number.isFinite(ordinal(date))&&new Date(ordinal(date)*day).toISOString().startsWith(date)&&ordinal(date)>=todayNumber()){
      req.until=ordinal(date);req.open=false
    }else return clarify('Which date works for you? Pick a future date below or reply with YYYY-MM-DD.',req)
  }else if(reason==='time'){
    if(minutes)req.minutes=+minutes[1]
    if(freq)req.frequency=+freq[1]
    if((!minutes&&!freq)||/weekends?|weekdays?|monday|tuesday|wednesday|thursday|friday|saturday|sunday|hours?|minutes? (per|a) week/i.test(s))
      return clarify('How many minutes per study day and days per week? I support evenly spaced days or your existing weekday limits.',baseRequest('time'))
  }else if(reason==='motivation'){
    req.minutes=Math.max(1,Math.ceil(plan.min/2))
  }else{
    if(!r)return clarify('There’s no unfinished activity to match. Would you like to change your focus or target instead?',baseRequest('goal'))
    if(reason==='log'){
      req.status=/partial|half|studied|practiced|worked on/i.test(s)&&!/completed|finished/i.test(s)?2:1
      if(minutes)req.actual=+minutes[1]
      req.note=prior?.note||s
      if(!minutes||/yesterday|last week|didn.t|not |never|\d+ (lessons|sessions)/i.test(s)||missed||hard)
        return clarify('Which activity and how many total minutes should I record? Confirm the status too. I can handle one activity at a time.',req)
    }
    if(reason==='hard'){req.note=s;req.practice=true}
    if(reason==='miss'){
      req.start=todayNumber()+1
      if(/\d+|yesterday|last week/i.test(s))return clarify('I can move unfinished activities together. When would you like to restart? Existing logs stay saved.',req)
    }
  }
  propose(req)
}
const iso=n=>new Date(n*day).toISOString().slice(0,10)
function coachForm(req){
  const dateField=(name,title,n)=>`<label>${title}<input type="date" name="${name}" required min="${localDay()}" max="9999-12-31" value="${iso(Math.max(n,todayNumber()))}"></label>`
  const number=(name,title,max,min=1)=>`<label>${title}<input type="number" name="${name}" min="${min}" max="${max}" required value="${req[name]}"></label>`
  const select=(name,title,items)=>`<label>${title}<select name="${name}">${items.map(([k,v])=>`<option value="${k}" ${String(req[name])===String(k)?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`
  const unfinished=plan.rows.filter(r=>r.status!==1)
  const {reason}=req
  const activity=select('target','Unfinished activity',unfinished.map(r=>[r.n,fmt(r.n)+' · '+task(r).title+' · '+statuses[r.status]]))
  const note=`<label>Difficulty or details<textarea name="note" rows="2">${esc(req.note)}</textarea></label>`
  return `<form class="sheet log" id="proposal">
    ${select('reason','What changed?',Object.entries(reasons))}
    ${reason==='goal'?`<label>New focus within ${esc(plan.goal)}<textarea name="focus" required>${esc(req.focus)}</textarea></label>`:
      reason==='log'?activity+select('status','Progress',[[1,'Completed'],[2,'Partial'],[3,'Skipped']])+number('actual','Total minutes on this activity',1440,0)+note:
      reason==='date'?dateField('until','Target or check-in',req.until)+`<label class="toggle"><input type="checkbox" name="open" ${req.open?'checked':''}> No fixed deadline</label>`:
      (reason==='hard'?activity+note:'')+dateField('start','Resume on or after',req.start)+
      `<div class="coachPair">${number('minutes','Minutes / day',1440)}${number('frequency','Days / week',7)}</div>
      <label class="toggle"><input type="checkbox" name="practice" ${req.practice?'checked':''}> Add one practice activity</label>
      <p>Changing days per week replaces custom weekdays with evenly spaced days.</p>`}
    <div class="choices"><button class="btn">Preview changes</button><button type="button" onclick="rejectCoach()">Cancel</button></div></form>`
}
function wireForm(form){
  form.elements.reason.onchange=e=>{
    plan.coach.pending=baseRequest(e.target.value)
    storeChat()
  }
  form.onsubmit=e=>{
    e.preventDefault()
    const req={...plan.coach.pending}
    for(const [k,v] of new FormData(form)){
      if(['minutes','frequency','actual','status','target'].includes(k))req[k]=Number(v)
      else if(['start','until'].includes(k))req[k]=ordinal(v)
      else req[k]=v.trim()
    }
    for(const k of ['open','practice'])if(form.elements[k])req[k]=form.elements[k].checked
    propose(req)
  }
}
const planFields=['rows','days','phaseCount','until','horizon','min','frequency','d','focus','lastEdit','end']
function snapshot(){
  return JSON.parse(JSON.stringify(Object.fromEntries(planFields.map(k=>[k,plan[k]]))))
}
function restore(q){
  for(const k of planFields)plan[k]=q[k]
  updateTotals()
  resetView()
}
function buildChange(req){
  const q=snapshot(),now=todayNumber(),changes=[]
  const row=q.rows.find(r=>r.n===req.target&&r.status!==1)
  const why=req.reason
  if(why==='goal'){
    if(!req.focus.trim())return {error:'What outcome would you like to aim for?'}
    q.focus=req.focus.trim()
  }else if(why==='log'){
    if(!row)return {error:'Choose an unfinished activity. Completed entries are protected.'}
    if(req.actual<0||req.actual>1440||req.actual<(row.actual||0))return {error:'Enter the total time, including any minutes you already logged.'}
    changes.push(fmt(row.n)+' · '+task(row).title+' · '+statuses[row.status]+' → '+statuses[req.status]+' · '+req.actual+' min')
    row.actual=req.actual;row.status=req.status
    row.note=[row.note,req.note].filter(Boolean).join('\n')
    delete q.lastEdit
  }else{
    if(!Number.isInteger(req.minutes)||req.minutes<1||req.minutes>1440)return {error:'Choose between 1 and 1,440 minutes per study day.'}
    if(why==='date'&&req.until<now)return {error:'Pick today or a later date.'}
    if(req.practice&&!row)return {error:'Extra practice needs an unfinished milestone. Pick another topic below.'}
    if(!q.rows.length)return {error:'There are no scheduled activities yet. Use Adjust my plan on the dashboard to create the first available sessions.'}
    q.min=req.minutes
    if(req.frequency!==frequencyFor(plan))q.frequency=req.frequency
    q.phaseCount=milestones().length
    const open=q.rows.filter(r=>r.status!==1)
    const fixed=q.rows.filter(r=>r.status===1)
    const occupied=new Set(fixed.map(r=>r.n))
    q.rows.forEach(r=>r.kind=task(r).kind)
    if(req.practice){
      open.splice(open.indexOf(row),0,{mins:Math.min(10,req.minutes),status:0,phase:row.phase,kind:1,extra:req.note||row.note||'Try one smaller example.'})
    }
    let n=Math.max(now,req.start)
    const caps=plan.profile?.caps||{}
    const custom=!q.frequency&&Object.values(caps).some(Number)
    const f=req.frequency
    for(const item of open){
      while(true){
        const offset=(n-plan.startDay)%7
        const allowed=custom?+caps[weekday(n)]:Math.ceil((offset+1)*f/7)>Math.ceil(offset*f/7)
        if(allowed&&!occupied.has(n))break
        n++
      }
      const old=item.n
      const oldMinutes=item.mins
      item.n=n
      const requested=item.extra?Math.min(10,item.mins):req.minutes!==plan.min?req.minutes:item.mins
      item.mins=Math.min(requested,custom?+caps[weekday(n)]:q.min,q.min)
      if(old!==n||item.mins!==oldMinutes){
        const from=old==null?'New practice':fmt(old)+' · '+oldMinutes+' min'
        changes.push(milestones()[item.phase]+' — '+from+' → '+fmt(n)+' · '+item.mins+' min')
      }
      if(item.status===3){item.status=0;item.note=[item.note,'Previously skipped on '+fmt(old)].filter(Boolean).join('\n')}
      n++
    }
    q.rows=[...open,...fixed].sort((a,b)=>a.n-b.n)
    q.days=q.rows.length
    const earliest=q.rows.at(-1).n
    if(why==='date'&&req.until<earliest&&!req.open)return {error:'The remaining work fits by '+fmt(earliest,true)+' at this pace. Choose that date or later, or change availability first.'}
    q.until=Math.max(req.until,earliest)
    q.d=req.open?3:0
    q.end=q.until*day
    q.horizon=Math.max(earliest,Math.min(q.until,now+364))
    delete q.lastEdit
  }
  return {q,changes}
}
function propose(req){
  const {q,error}=buildChange(req)
  if(error)return clarify(error,req)
  const r=plan.rows.find(x=>x.n===req.target)
  const score=plan.study?.[r?.phase]?.scores?.at(-1)
  const message={
    time:'Let’s fit the remaining work around your updated availability.',
    hard:'It’s okay to slow down.'+(score===0?' Your last quiz here was a useful signal to revisit the example.':'')+(req.practice?' Try one short practice round before moving on.':''),
    motivation:'A small start counts. Try a shorter session and stop when the timer rings.',
    miss:'A missed day doesn’t erase your work. Here’s a fresh starting point.',
    date:'Here’s how your target fits the remaining activities.',
    goal:'This updates your working focus. Your original subject and learning history stay in place.',
    log:'Thanks for checking in. Is this the right activity and total time?'
  }
  tell(message[req.reason])
  plan.coach.pending=req
  plan.coach.editing=false
  plan.coach.previewDay=todayNumber();plan.coach.base=JSON.stringify(snapshot())
  storeChat()
}
function comparison(req){
  const {q,changes,error}=buildChange(req)
  if(error||plan.coach.previewDay!==todayNumber()||plan.coach.base!==JSON.stringify(snapshot()))return `<div class="sheet">The plan changed. Please refresh this preview.<button class="btn" onclick="editCoach()">Edit proposal</button><button onclick="rejectCoach()">Reject</button></div>`
  const line=(name,a,b)=>`<div><b>${name}</b><span>${esc(String(a))}</span><span>${esc(String(b))}</span></div>`
  const pace=x=>x.min+' min × '+frequencyFor(x)+' days'
  const finish=x=>(x.d===3?'Check-in ':'')+fmt(x.until,true)
  const left=x=>x.rows.filter(r=>r.status!==1)
  const practice=x=>x.rows.filter(r=>r.extra).length
  const moved=q.rows.filter(r=>r.status!==1).length
  const after={...q,profile:plan.profile}
  return `<div class="sheet"><small>Proposed changes · Not applied</small><div class="compare">
    ${line('Plan','Before','After')}${line('Weekly pace',pace(plan),pace(after))}
    ${line('Remaining',total(left(plan),'mins')+' min',total(left(q),'mins')+' min')}
    ${line('Activities left',left(plan).length,moved)}
    ${line('Next session',left(plan).length?fmt(left(plan)[0].n):'None',moved?fmt(left(q)[0].n):'None')}
    ${line('Target',finish(plan),finish(q))}
    ${line('Practice added',practice(plan),practice(q))}
    ${req.reason==='goal'?line('Focus',plan.focus||plan.profile?.outcome||plan.goal,q.focus):''}
    ${req.reason==='log'?line('Logged',total(plan.rows,'actual')+' min',total(q.rows,'actual')+' min'):''}
    </div>
    ${changes.length?`<details ${changes.length<=3?'open':''}><summary>${req.reason==='log'?'Activity update':changes.length+' activity changes'}</summary>${changes.map(s=>`<p>${esc(s)}</p>`).join('')}</details>`:''}
    ${req.note?`<p>${esc(req.note)}</p>`:''}
    ${q.until>req.until?'<p><b>More time needed.</b> Approval also extends your target to fit the remaining work.</p>':''}
    ${q.frequency!==plan.frequency?'<p>Custom weekday limits will be replaced by evenly spaced study days.</p>':''}
    ${plan.rows.some(r=>r.status===3)&&!['log','goal'].includes(req.reason)?'<p>Skipped work returns to the plan with its notes.</p>':''}
    <div class="choices"><button class="btn" onclick="approveCoach()">Approve</button><button onclick="editCoach()">Edit</button><button onclick="rejectCoach()">Reject</button></div></div>`
}
function editCoach(){
  plan.coach.editing=true;storeChat()
}
function rejectCoach(){
  const c=plan.coach
  tell('Set aside. Your plan is unchanged.')
  delete c.pending;delete c.base;c.editing=false
  save();drawCoach()
}
function approveCoach(){
  const c=plan.coach
  const before=snapshot()
  if(c.previewDay!==todayNumber()||c.base!==JSON.stringify(before))return drawCoach()
  const {q,error}=buildChange(c.pending)
  if(error)return clarify(error,c.pending)
  const label=reasons[c.pending.reason]
  restore(q)
  c.versions.push({label,before,after:JSON.stringify(snapshot()),date:new Date().toLocaleString('en-US')})
  tell('Applied · '+label+'. You can undo the latest change in History.')
  delete c.pending;delete c.base
  save();drawCoach()
}
function showVersions(){
  const versions=plan.coach.versions
  const recent=versions.findLast(v=>!v.undone)
  const safe=recent?.after===JSON.stringify(snapshot())
  modal.querySelector('.coach').innerHTML=`<div class="coachHead"><button onclick="drawCoach()">← Chat</button><strong>Plan history</strong><button class="close" onclick="modal.close()">×</button></div>
    <div class="thread"><p>Each approval saves the previous plan here. Lesson notes and quiz scores stay with you.</p>
    ${recent&&!safe?'<p>Your activity records or schedule have changed since approval. Undo is paused to protect newer work.</p>':''}
    ${!versions.length?'<p>No approvals yet.</p>':''}
    ${versions.slice().reverse().map(v=>`<div class="sheet"><small>${v.date}</small><h4>${v.label}${v.undone?' · Undone':''}</h4>
    <p>Previous plan · ${v.before.min} min per day · ${v.before.days} activities · ${fmt(v.before.until,true)}</p>
    <details><summary>Previous schedule</summary>${v.before.rows.map(r=>`<p>${fmt(r.n)} · ${milestones()[r.phase]} · ${r.mins} min · ${statuses[r.status]}</p>`).join('')}</details>
    ${v===recent&&safe?`<button class="btn" onclick="undoCoach()">Undo latest change</button>`:''}</div>`).join('')}</div>`
}
function undoCoach(){
  const v=plan.coach.versions.findLast(v=>!v.undone)
  if(!v||v.after!==JSON.stringify(snapshot()))return showVersions()
  restore(v.before)
  v.undone=true
  tell('Undone · '+v.label+'. Your earlier plan is restored.')
  save();drawCoach()
}
function coachBrief(){
  const r=nextRow(),latest=plan.rows.findLast(x=>x.note)
  if(!r)return ''
  const hint=plan.study?.[r.phase]?.scores?.at(-1)===0?'Your last check on this lesson was tricky. We can add a short practice round.':
    latest?'From your notes · '+latest.note.slice(0,120):
    plan.profile?.why?'Your motivation · '+plan.profile.why:
    'Try “I studied for 15 minutes” or “I have 20 minutes a day, 3 days a week.”'
  return `<div class="brief"><small>${modes[modeIndex()]}</small><h4>${task(r).title}</h4>
    ${fmt(r.n)} · ${r.mins} min · ${plan.days-plan.count} remaining
    <progress value="${plan.count}" max="${plan.days}"></progress>
    <p>${esc(hint)}</p></div>`
}
window.addEventListener('storage',event=>{
  if(event.key!==key||!main.querySelector('.planner')||!event.newValue)return
  const showing=modal.open&&modal.querySelector('.coach')
  render()
  if(showing)openCoach()
})
