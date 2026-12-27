const exampleGoals=[
  ['Languages','Learn Spanish','Order breakfast in Madrid','15 min · 3 mornings a week','Listen to a café exchange','Practice ordering two items','Try the exchange without notes'],
  ['Programming','Learn Python','Build a quiz for my study group','30 min · 3 evenings a week','Read and run a print example','Write a question with input()','Test a correct and a wrong answer'],
  ['Creative skills','Photography','Tell a story in three photos','20 min · 3 days a week','Frame a wide establishing shot','Capture one action in side light','Choose a detail to close the story'],
  ['Professional growth','Presentation skills','Lead my first team update','10 min · 3 lunch breaks a week','Write the one decision I need','Rehearse a two-minute summary','Record a take and check the timing']
]
const modeInfo=[
  ['sign','Follow courses, books or videos you choose. LearnPath suggests resources and helps you track the work.','Open a Python course suggestion, follow a worked example, then log what you tried.'],
  ['book','Stay here for short sample lessons, worked examples, practice prompts and quizzes.','Read how print() works, write a greeting and check your understanding with a quiz.'],
  ['fork','Pair outside resources with a guided exercise and a quick check here, all in one schedule.','Spend 10 minutes on an outside tutorial, then 10 minutes applying it in a LearnPath lesson.']
]
const questionsHome=[
  ['Is LearnPath free to try?','Yes. No account is needed. Some external resources may charge fees. Check the provider before signing up.'],
  ['How does the prototype personalize my plan?','Rules use your answers to schedule sample activities. Spanish, Python, photography and guitar have subject-specific examples. Other goals use illustrative practice prompts. The coach recognizes supported reports and asks for clarification. Open-ended AI coaching is a possible future feature.'],
  ['What if I fall behind?','Tell the coach which sessions you missed. You can review the proposed dates, edit them or decline the change. Completed work stays on your path.'],
  ['Can I change my goal?','The coach can help you revise your focus within a subject. Creating a new path replaces your saved plan after the final onboarding step.'],
  ['Where is my progress saved?','Your plan and coach history stay in this browser on this device. The sample dashboard has its own progress. Clearing site data removes both.']
]
function presentation(){
  return `<div class="presentation">
    <section class="moment split" aria-labelledby="moment-title">
      <div class="art desk" role="img" aria-label="A learner pauses over a desk full of books beside a mountain view"></div>
      <div><small>When life gets busy</small>
        <h2 id="moment-title">You still want to learn.<br><em>Where do you start?</em></h2>
        <p>Every tab has a different answer. You save another course, then spend your only free half hour deciding which one to open.</p>
        <p>A busy week breaks your routine. Now you’re behind, and the plan you made on Sunday feels impossible.</p>
        <p><b>Let’s start with the time you actually have.</b></p>
        <a class="textLink" href="#how">See how it works ${arrow}</a>
      </div>
    </section>
    <section id="how" class="journey" aria-labelledby="how-title">
      <small>How it works</small><h2 id="how-title">From a dream to <em>today’s next step.</em></h2>
      <ol>${[
        ['Describe your goal','Tell us what matters, what you already know and when you can study.'],
        ['Follow a plan','Open a daily activity with a time limit and a clear way to finish.'],
        ['Check in','Track quiz results, log your minutes and note what felt difficult, even on a partial day.'],
        ['Adjust your pace','Review the coach’s suggested changes and decide what fits.']
      ].map(([heading,copy])=>`<li><h3>${heading}</h3><p>${copy}</p></li>`).join('')}</ol>
      <div class="examples split"><div><small>Illustrative weekly plans</small><h2>What’s your dream?</h2>
        <div class="subjects" role="group" aria-label="Choose an example goal">${exampleGoals.map(([name],i)=>`<button aria-pressed="${i===0}" onclick="selectGoal(${i})">${name} ${arrow}</button>`).join('')}</div>
      </div><div id="goalExample" aria-live="polite">${goalExample(0)}</div></div>
    </section>
    <section class="ways" id="modes" aria-labelledby="modes-title"><small>Learning modes</small>
      <h2 id="modes-title">Three ways to <em>find your rhythm.</em></h2>
      <p>Switch modes as you go. Your progress comes with you.</p>
      <div class="waysGrid">${modeInfo.map(([art,copy,example],i)=>`<article><div class="art ${art}" aria-hidden="true"></div><div>
        <h3>${modes[i]}</h3><p>${copy}</p>
        <details><summary>See a Python example</summary><p>${example}</p></details>
      </div></article>`).join('')}</div>
    </section>
    <section class="demo split" id="demo" aria-labelledby="demo-title">
      <div><small>Interactive demo · Learning Coach</small>
        <h2 id="demo-title">Missed a few days?<br><em>Pick up from here.</em></h2>
        <p>It’s Friday. Work ran late twice this week, and you missed Tuesday and Thursday’s Spanish practice. Saturday was supposed to be your last lesson.</p>
        <p>Tell the coach what fits now. You’ll see the new dates before you decide.</p>
        <a class="textLink" href="#sample">Open the sample dashboard ${arrow}</a>
      </div>
      <div class="simulation"><div class="simHead">${coachIcon}<div>Learning Coach<span>Rule-based demo · Spanish</span></div></div>
        <div id="scenario" aria-live="polite">${scenario(0)}</div>
      </div>
    </section>
    <section class="parks" id="communities" aria-labelledby="parks-title">
      <div class="parkHead">
        <div><small>LearnPath for Communities</small><h2 id="parks-title">Learning has <em>no age limit.</em></h2></div>
        <p>Imagine stopping for a lesson on your morning walk. At a LearnPath Lifelong Learning Park, a familiar bench could become a place to meet a neighbor or try a new skill together.</p>
      </div>
      <figure><img src="learning-park.png" width="1672" height="941" loading="lazy" alt="A shaded pavilion with seated touchscreen stations, older adults sharing a lesson and a visitor using headphones.">
        <figcaption>Concept image · Proposed initiative</figcaption>
      </figure>
      <div class="parkNotes">
        <div><h3>A seat for everyone</h3><p>Shaded smart stations would offer seated access, large touch controls, language choices and read-aloud support.</p></div>
        <div><h3>Time to connect</h3><p>Visitors of all ages, especially older adults and retirees, could practice alone or share stories and skills across generations.</p></div>
        <div><h3>Designed with cities</h3><p>We’d invite municipalities, libraries and residents to choose accessible sites and shape local activities. No partnership is in place.</p></div>
      </div>
      <a class="btn" href="station.html">Try the Public Learning Station ${arrow}</a>
    </section>
    <section id="faq" class="answers split" aria-labelledby="faq-title">
      <div><small>Before you begin</small><h2 id="faq-title">Common questions</h2>
      <p>LearnPath is a working prototype. It uses sample lessons and planning rules. Live AI coaching isn’t available.</p></div>
      <div>${questionsHome.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
    </section>
    <section class="closing" aria-labelledby="closing-title"><h2 id="closing-title">Start with <em>one small step.</em></h2><p>Bring a goal. We’ll plan around your week.</p>${start}</section>
    <footer><a class="logo" href="#" aria-label="LearnPath home">${document.querySelector('header .logo').innerHTML}</a><a href="#how">How it works</a><a href="#sample">Sample path</a><a href="#communities">Communities</a><a href="#faq">FAQ</a><a href="#">Back to top ↑</a></footer>
  </div>`
}
function goalExample(i){
  const [,topic,outcome,time,...steps]=exampleGoals[i]
  return `<article><small>${topic}</small><h3>${outcome}</h3><p>${time}</p>
    ${steps.map((s,j)=>`<div><b>${['Mon','Wed','Fri'][j]}</b>${s}</div>`).join('')}
    <button class="textLink" onclick="begin()">Create my path ${arrow}</button></article>`
}
function selectGoal(i){
  document.querySelectorAll('.subjects button').forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)))
  document.getElementById('goalExample').innerHTML=goalExample(i)
}
function scenario(mins,approved=false){
  const titles=['Ask a question','Order a coffee','Practice a conversation']
  const before=['Tue','Thu','Sat'],after=['Sat','Next Tue','Next Thu']
  const rows=titles.map((title,i)=>`<div class="simRow"><span>${title}</span><span>${before[i]}</span><b>${mins?after[i]:i===2?'Planned':'Missed'}</b></div>`).join('')
  return `<div class="simBody">
    <p>${approved?'Demo plan updated. You’ve kept your earlier progress and given yourself five more days.':mins?'Let’s keep your three study days and move the finish to next Thursday. '+(mins===10?'Try just one example each time.':'No extra sessions this week.'):'Your earlier work still counts. How much time feels doable on each study day?'}</p>
        <div class="simRow"><b>${mins?'Study time':'20 min each'}</b><b>${mins?'Before':'Day'}</b><b>${mins?'After':'Status'}</b></div>
    ${mins?`<div class="simRow"><span>Per session</span><span>20 min</span><b>${mins} min</b></div>`:''}
    ${rows}
    <div class="simActions">${approved?'<a class="btn" href="#sample">Try the sample path →</a><button onclick="simulate(0)">Replay</button>':mins?
    `<button class="btn" onclick="simulate(${mins},true)">Approve demo plan</button><button onclick="simulate(0)">Change pace</button>`:
    '<button onclick="simulate(10)">I have 10 minutes</button><button onclick="simulate(20)">Keep 20 minutes</button>'}</div>
    <span>Preview only. Your saved plans won’t change.</span></div>`
}
function simulate(minutes,approved=false){
  const box=document.getElementById('scenario')
  box.innerHTML=scenario(minutes,approved)
  box.querySelector('.simActions > *').focus({preventScroll:true})
}
function toggleNav(show=!document.querySelector('nav').classList.contains('open')){
  document.querySelector('nav').classList.toggle('open',show)
  document.querySelector('.menu').setAttribute('aria-expanded',String(show))
  if(show)document.querySelector('nav a').focus()
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&document.querySelector('nav.open')){
    toggleNav(false)
    document.querySelector('.menu').focus()
  }
})
document.addEventListener('click',e=>{
  if(!e.target.closest('.menu'))toggleNav(false)
  if(e.target.closest('.skipLink')){
    e.preventDefault()
    document.querySelector('main').focus()
  }
})
