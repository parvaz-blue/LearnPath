const levels = ['Complete beginner','I know the basics','Intermediate','Advanced',"I'm not sure"]
const barriers = ['A busy schedule','Losing motivation','Feeling overwhelmed','Not knowing where to start','Cost of resources','Fear of mistakes']
const modes = ['External Learning','Learn with LearnPath','Hybrid Learning']
const descriptions = [
  'Follow courses, books or videos elsewhere. Track your milestones here.',
  'Stay here for guided practice prompts and small projects on your roadmap.',
  'Pair outside resources with guided practice and check-ins here.'
]
const prompts = [
  ['Your goal','What do you want to learn?','Start with an idea, even if it’s still taking shape.'],
  ['Your motivation','What makes this worth learning?','Picture a moment when you’ll use this skill.'],
  ['Starting point','Where are you starting?','An estimate is enough. You can also describe it in your own words.'],
  ['Your rhythm','What fits into your week?','Choose a typical study day. Leave a little room for life.'],
  ['Timing','Do you have a deadline?','A date can help you focus, but it’s fine to keep things open.'],
  ['Support','What’s gotten in the way?','Choose as many as you like, write your own, or skip this step.'],
  ['Resources','What works for you?','Tell us what you’d like to spend and which language feels most comfortable.'],
  ['Learning style','How would you like to learn?','Choose where you’d like to spend your study time.']
]
let draft, index
function begin(){
  modal.close()
  draft = JSON.parse(localStorage.getItem('learningDraft') || 'null') ||
    {step:0, obstacles:[], minutes:'20', frequency:'3', timing:'No deadline', language:'English'}
  index = draft.step
  ask()
}
function persist(){
  draft.step = index
  localStorage.learningDraft = JSON.stringify(draft)
}
function localDay(){
  const now = new Date()
  return new Date(now - now.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
function field(name,label,placeholder='',type='text',attrs=''){
  const value = esc(draft[name] || '')
  const props = `name="${name}" placeholder="${placeholder}" ${attrs}`
  return `<label>${label}${type==='area'
    ? `<textarea ${props} rows="3">${value}</textarea>`
    : `<input type="${type}" ${props} value="${value}">`}</label>`
}
function choices(name,options){
  return `<div class="picks ${name}">${options.map((item,i)=>
    `<button type="button" data-name="${name}" value="${esc(item)}">${esc(item)}${name==='mode'?`<span>${descriptions[i]}</span>`:''}</button>`).join('')}</div>`
}
function content(){
  switch(index){
    case 0: return field('goal','Learning goal','e.g. Design my first mobile app','text','required')+
      choices('goal',Object.keys(topics))+field('detail','Tell us more (optional)','Topics, interests or a project you have in mind…','area')
    case 1: return field('why','Why is this important to you?','Write your own reason or choose one below','area','required')+
      choices('why',['Career growth','For fun','A personal project','An exam'])+
      field('outcome','What would success look like?','I want to be able to…','area','required')
    case 2: return choices('level',levels)+field('experience','Knowledge and gaps (optional)','What feels easy? Where do you get stuck?','area')
    case 3: return `<div class="pair">${field('minutes','Minutes per study day','','number','required min="1" max="1440"')}${field('frequency','Study days per week','','number','required min="1" max="7"')}</div>
      <output></output>${availabilityFields()}`+field('schedule','Schedule notes (optional)','Reminders only. Set time limits above.','area')
    case 4: return choices('timing',['No deadline','Choose a date'])+`<div id="calendar">${field('deadline','Target date','','date',`min="${localDay()}" max="9999-12-31"`)}</div>`
    case 5: return choices('obstacles',barriers)+field('context','Anything else? (optional)','What made it hard to keep going last time?','area')
    case 6: return field('budget','Learning budget','Any amount, currency or limit')+
      choices('budget',['Free only','Up to $20 / month','Flexible'])+
      field('language','Preferred learning language','Any language','text','required')+
      field('resources','Resource preferences (optional)','e.g. English audio with Mandarin subtitles')
    case 7: return choices('mode',modes)+field('style','Anything to tailor? (optional)','e.g. Short videos and hands-on exercises')+
      (localStorage.plan?'<p class="notice">Building this path will replace your saved plan and its progress.</p>':'')
  }
}
function ask(){
  persist()
  const [section,title,hint] = prompts[index]
  popup(`<div class="track">${prompts.map((_,n)=>`<i class="${n<=index?'filled':''}"></i>`).join('')}</div>
    <form id="journey"><h2 id="question" tabindex="-1">${title}</h2><p>${hint}</p>
    ${content()}<p role="alert"></p>
    <div class="row controls">${index?'<button type="button" id="back">← Back</button>':'<span>Saved on this device</span>'}
    <button class="btn">${index===7?'Build my path':'Continue'} ${arrow}</button></div></form>`,
    `Step ${index+1} of 8 &nbsp; · &nbsp; ${section}`)
  const form = modal.querySelector('form')
  const error = form.querySelector('[role=alert]')
  function refresh(){
    error.textContent=''
    for(const b of form.querySelectorAll('[data-name]')){
      const value = draft[b.dataset.name]
      b.setAttribute('aria-pressed',Array.isArray(value)?value.includes(b.value):value===b.value)
    }
    if(index===3) form.querySelector('output').textContent = form.checkValidity()?
      `${draft.minutes*draft.frequency} minutes of practice per week`:'Enter your usual study time'
    if(index===3) previewAvailability(form)
    if(index===4){
      const hidden = draft.timing==='No deadline'
      form.querySelector('#calendar').hidden=hidden
      form.elements.deadline.disabled=hidden
      form.elements.deadline.required=!hidden
    }
    persist()
  }
  form.oninput = ({target})=>{
    if(target.dataset.weekday){
      draft.caps??={}
      draft.caps[target.dataset.weekday]=target.value
    }else draft[target.name]=target.value
    target.setCustomValidity('')
    refresh()
  }
  for(const b of form.querySelectorAll('[data-name]')){
    b.onclick=()=>{
      const name=b.dataset.name, value=b.value
      if(name==='obstacles'){
        const set=new Set(draft.obstacles)
        if(set.has(value)) set.delete(value)
        else set.add(value)
        draft.obstacles=[...set]
      }else{
        draft[name]=name==='level' && draft.level===value?'':value
        const input=form.elements.namedItem(name)
        if(input){input.value=value;input.setCustomValidity('')}
      }
      refresh()
    }
  }
  if(index) form.querySelector('#back').onclick=()=>{index--;ask()}
  form.onsubmit=e=>{
    e.preventDefault()
    for(const input of form.querySelectorAll('[required]')){
      if(!input.value.trim()){input.setCustomValidity('Please enter a response.');input.reportValidity();return}
    }
    if(index===2&&!draft.level&&!draft.experience?.trim()){
      error.textContent='Choose a starting point or describe your experience.'
      return
    }
    if(index===3 && Object.values(draft.caps||{}).filter(Number).length>Number(draft.frequency)){
      error.textContent='Choose fewer weekdays or increase your days per week.'
      return
    }
    if(index===7&&!draft.mode){error.textContent='Choose a learning style to get started.';return}
    if(index<7){index++;ask();return}
    buildPlan()
  }
  refresh()
  form.querySelector('h2').focus({preventScroll:true})
}
function buildPlan(){
  const fixed=draft.timing==='Choose a date'
  const span=fixed?1+(Date.parse(draft.deadline)-Date.parse(localDay()))/day:28
  if(span<1){index=4;ask();return}
  const result=make(draft.goal.trim(),levels.indexOf(draft.level||levels[4]),+draft.minutes,fixed?0:3,barriers.indexOf(draft.obstacles[0]))
  result.days=Math.ceil(span*draft.frequency/7)
  result.end=fixed?new Date(draft.deadline+'T23:59:59').getTime():result.end
  result.profile=draft
  result.startDay=todayNumber()
  localStorage.plan=JSON.stringify(result)
  localStorage.removeItem('learningDraft')
  modal.close()
  go('dashboard')
}
function profileSummary(p){
  const entries=[
    ['Goal details',p.detail],['Motivation',p.why],['Desired outcome',p.outcome],
    ['Experience',p.experience],['Schedule',p.schedule],['Obstacles',p.obstacles.join(', ')],
    ['Additional context',p.context],['Budget',p.budget],['Language',p.language],
    ['Resources',p.resources],['Learning style',p.mode],['Preferences',p.style]
  ]
  return `<details class="card profile"><summary>Your learning preferences</summary>${entries.filter(([,v])=>v?.trim()).map(([title,v])=>`<p><b>${title}</b><br>${esc(v)}</p>`).join('')}</details>`
}
function recommendation(p){
  const tips=[
    'Split practice into two short breaks.',
    'Keep a weekly snapshot of your best attempt.',
    'Focus on just one example per session.',
    'Follow one worked example before trying alone.',
    'Start with a free library or open course.',
    'Practice privately before sharing a first draft.'
  ]
  const resource=p.budget==='Free only'?'a free tutorial':'a tutorial'
  const language=esc(p.language)
  const strategy=[
    `Choose ${resource} in ${language} and track each exercise here.`,
    `Use the roadmap prompts to practice in ${language}.`,
    `Pair ${resource} in ${language} with each roadmap exercise.`
  ][modes.indexOf(p.mode)]
  return [strategy,...p.obstacles.map(v=>tips[barriers.indexOf(v)])].join(' ')
}
