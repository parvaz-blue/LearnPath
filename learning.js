// Each sample has a concept, worked example, practice task and a knowledge check.
const lessons = {
  'Learn Spanish': [
    ['Use “Me llamo” before your name. Use “¿Cómo te llamas?” to ask a new friend for theirs.','Hola, me llamo Ana. ¿Cómo te llamas?','Introduce yourself, then ask for the other person’s name.','Which introduces you?',['Me llamo Alex.','¿Cómo te llamas?'],0],
    ['Dónde asks about a place. Cuándo asks about a time. Both carry an accent in questions.','¿Dónde está el café? asks where the café is.','Ask where the station is. Use “la estación”.','Which asks about time?',['¿Dónde?','¿Cuándo?'],1],
    ['Quisiera means “I would like”. Follow it with what you want and add “por favor” to be polite.','Quisiera un té, por favor.','Order a coffee and a sandwich using “un café” and “un sándwich”.','How do you order tea?',['¿Dónde está el té?','Quisiera un té.'],1],
    ['Answer a question and pass it back with “¿Y tú?” to keep a casual conversation going.','¿Cómo estás? — Muy bien, gracias. ¿Y tú?','Write both sides of a four-line conversation between new friends.','What does “¿Y tú?” do?',['Returns the question','Ends the conversation'],0]
  ],
  'Learn Python': [
    ['print() displays a value. Quotes tell Python to treat the characters inside as text.','print("Hello") displays Hello.','Write a print statement that greets you by name.','What does print("2 + 3") display?',['5','2 + 3'],1],
    ['A list keeps values in order. Index zero selects the first entry.','colors = ["red", "blue"]\nprint(colors[0])  # red','Make a list of three cities and print the second.','Which selects the second city?',['cities[1]','cities[2]'],0],
    ['A function receives inputs through parameters. The return statement gives a value back to the caller.','def double(n):\n    return n * 2\n\nprint(double(4))  # 8','Write a function that triples its input. Test it mentally with 5.','What does double(6) return?',['6','12'],1],
    ['Use == to compare values. A matching answer can trigger a score increase. Indent the instructions inside the condition.','score = 0\nif input("2 + 2? ") == "4":\n    score += 1','Add a second question and print the final score.','Which tests for equality?',['==','='],0]
  ],
  'Explore photography': [
    ['A clear subject helps the eye settle. Try moving until a busy background falls outside the frame.','Shift sideways until a tree no longer appears to grow out of a portrait subject’s head.','Describe two framings of one object and what you would remove.','What simplifies a distracting background?',['Change your viewpoint','Add more objects'],0],
    ['Side light reveals texture by casting small shadows across uneven surfaces.','Window light from the side brings out the folds in a towel.','Compare the same object facing a window and turned sideways.','Which light usually emphasizes texture?',['Straight-on flash','Side light'],1],
    ['Shorter exposure times record less movement. Keep the camera still to isolate subject motion.','At the same speed, a cyclist moves less during 1/1000 s than 1/30 s.','Plan two pictures of a moving subject, one sharp and one blurred.','Which better freezes movement?',['1/30 s','1/1000 s'],1],
    ['Vary shot size to create a sequence. Establish a location, show an action, then isolate a meaningful detail.','A market square, a vendor weighing fruit, a close-up of the scale.','Outline a three-frame story about your morning.','Which frame establishes location?',['A wide view','A tight crop of a hand'],0]
  ],
  'Play guitar': [
    ['Standard tuning runs from the thickest string to the thinnest. Strum slowly to hear each string separately.','E A D G B E, from low to high.','Write the strings in order, then try a gentle downstroke.','Which follows the low E?',['D','A'],1],
    ['A chord shape uses fretted and open strings. In low-to-high notation, 0 means open and x means skip.','E minor is 0 2 2 0 0 0. A minor is x 0 2 2 1 0.','Describe which strings change when moving from E minor to A minor.','What does x mean?',['Skip the string','Play it open'],0],
    ['Practice a chord change slowly enough to keep the pulse steady. Count aloud while moving your fingers.','Play E minor for four beats, then A minor for four.','Write a count for two rounds. Try the change slowly.','What helps if the beat breaks?',['Speed up','Slow down'],1],
    ['A progression is an ordered sequence of chords. Repeating a short loop makes uneven timing easier to hear.','Four beats of Em and four of Am repeated twice gives 16 beats.','Plan and record two loops. Note one change to improve.','How long are three eight-beat loops?',['24 beats','16 beats'],0]
  ],
  general: [
    ['Turn a broad goal into one observable action. Decide how you will know it worked before you begin.','“Improve writing” becomes “Draft a 100-word opening that introduces one character.”','Define one small task for your goal and a way to check it.','Which target is easier to check?',['Get better','Complete one example without hints'],1],
    ['Isolate one difficult part. Keep the rest of the task the same so you can tell what helped.','A sketcher draws the same cup three times, changing only the shading.','Describe one part of your skill to repeat and what you will keep constant.','What helps isolate a weak spot?',['Change one variable','Change the entire task'],0],
    ['Recall a process before checking your notes. Compare the steps and retry the first missing one.','A presenter rehearses from memory, then checks the outline for missed points.','List the steps from memory. Mark one that needs another attempt.','What tests independent recall?',['Reading along','Trying without notes'],1],
    ['A small project tests whether you can transfer a skill to a new situation. Pick a real audience and a finish line.','A new designer creates an invitation for a friend and checks that guests can find the date.','Describe your finished project and one way to ask for feedback.','Which tests transfer?',['Using the skill in a new situation','Copying the same example'],0]
  ]
}
function subject(){
  const match=[/spanish|español|西班牙/i,/python/i,/photograph|camera|攝影/i,/guitar|吉他/i].findIndex(r=>r.test(plan.goal))
  return Object.keys(topics)[match] || 'general'
}
function modeIndex(){
  const i=modes.indexOf(plan.profile?.mode || plan.mode)
  return i<0?2:i
}
function switchMode(i){
  if(plan.profile)plan.profile.mode=modes[i]
  else plan.mode=modes[i]
  save()
  document.querySelectorAll('.switcher button')[i].focus({preventScroll:true})
}
function modeBar(){
  return `<div class="switcher" role="group" aria-label="Learning mode">${modes.map((m,i)=>
    `<button aria-pressed="${i===modeIndex()}" onclick="switchMode(${i})">${m}</button>`).join('')}</div>`
}
const providers={
 'Learn Spanish':['SpanishDictionary.com','https://www.spanishdict.com/','Spanish–English dictionary and lessons','Free basics','Look up two phrases for this milestone. Read the examples aloud and substitute your own words.'],
 'Learn Python':['Harvard CS50P','https://cs50.harvard.edu/python/','Python programming course in English','Free course materials','Choose the closest lecture topic. Pause after one example and recreate it without the video.'],
 'Explore photography':['Nikon Learn & Explore','https://www.nikonusa.com/learn-and-explore','Photography articles in English','Public articles','Pick a related technique article. Take two pictures changing just one setting.'],
 'Play guitar':['GuitarLessons.com','https://www.guitarlessons.com/','Guitar video lessons in English','Free videos','Watch one technique demonstration. Pause and play it slowly three times.'],
 general:['OpenLearn','https://www.open.edu/openlearn/','Open University course search in English','Free courses','Search the catalog. If you find a match, try one section and summarize it in your own words.']
}
function resources(title){
  const p=plan.profile || {}, language=p.language||'English'
  const free=/free|no budget|^\D*0(\D|$)/i.test(p.budget||'')
  const advanced=[2,3].includes(plan.l)
  const topic=subject()
  const direct=advanced && topic==='Learn Python'?
    ['The Python Tutorial','https://docs.python.org/3/tutorial/','Official Python guide in English','Free documentation','Read a related section. Change an input and predict the result before running it.']:providers[topic]
  const query=esc([plan.goal,topic==='general'?'tutorial':title,plan.l===4?'introduction':levels[plan.l],language,free?'free':''].filter(Boolean).join(' '))
  const books=topic==='Learn Python'?['Think Python','https://allendowney.github.io/ThinkPython/','Introductory book in English','Free web edition']:free?['Project Gutenberg','https://www.gutenberg.org/','Free ebook catalog','Free ebooks']:['Google Books','https://books.google.com/','Book search and previews','Prices vary']
  const suggestions=[
    [...books,topic==='Learn Python'?'Choose the chapter closest to this milestone. Trace an example by hand and try the exercise with different values.':'Search for a related title. Read an available passage and turn one idea into a practice task.'],
    ['Anki','https://apps.ankiweb.net/','Flashcard app for your own materials','Free desktop version','Make three cards in '+esc(language)+' from your last attempt. Review the hardest one tomorrow.'],
    ['Meetup','https://www.meetup.com/','Groups and practice events','Fees vary','Look for '+(free?'a free ':'an ')+'online practice group. Check the language and fee before joining. Bring one question about this milestone.']
  ]
  const search=['Google Search','https://www.google.com/','Find tutorials in your preferred language','Search only','Use the suggested terms below. Check the author, level and cost, then follow one worked example.']
  const cards=/^english/i.test(language)&&topic!=='general'?[direct,search,...suggestions]:[search,direct,...suggestions]
  return {cards,query,free}
}
function milestones(){
  return (topics[subject()] || ['Choose a simple example','Practice one core skill','Try it independently','Create a small project']).slice(0,plan.days)
}
function resourceCard(i,j,all=false){
  const title=milestones()[i]
  const {cards,query}=resources(title)
  const [name,url,desc,price,task]=cards[j]
  const mins=modeIndex()===2?Math.floor(plan.min/2):plan.min
  return `<article class="activity outside">
    <small>↗ External · ${mins?mins+' min suggested':'Quick preview'}</small>
    <h4>${name}</h4><span>${desc} · ${price}</span>
    <p>${task}</p>
    ${['Google Search','OpenLearn','Google Books','Project Gutenberg','Meetup'].includes(name)?`<p><b>Search for</b> “${query}”</p>`:''}
    <div class="links"><a href="${url}" target="_blank" rel="noopener noreferrer">Visit site ↗</a>
    ${all?`<button onclick="pickResource(${i},${j})">${(plan.picks?.[i]??0)===j?'Selected ✓':'Use this resource'}</button>`:`<button onclick="library(${i})">All resources (${cards.length})</button>`}</div>
  </article>`
}
function library(i){
  const title=milestones()[i],p=plan.profile
  popup(`<h2>${title}</h2><p>${levels[plan.l]} · ${esc(p?.language||'English')} · ${esc(p?.budget||'Open budget')}</p>
    <p class="fine">Sample suggestions. Search results, language options and fees vary. Check the provider before signing up. Times are practice estimates.</p>
    ${resources(title).cards.map((_,j)=>resourceCard(i,j,true)).join('')}`,'Resource library')
}
function pickResource(i,j){
  plan.picks??={}
  plan.picks[i]=j
  modal.close()
  save()
  document.querySelectorAll('.step details')[i].open=true
}
function activities(i){
  const mode=modeIndex(),record=plan.study?.[i]
  const mins=mode===2?Math.ceil(plan.min/2):plan.min
  return (mode===1?'':resourceCard(i,plan.picks?.[i]??0))+
    (mode===0?'':`<article class="activity inside">
    <small>LearnPath · ${mins} min · Sample lesson</small>
    <h4>${record?.done?'Lesson complete ✓':'Practice & quiz'}</h4>
    <p>${lessons[subject()][i][0]}</p>
    <button onclick="lesson(${i})">${record?.done?'Review lesson':record?.note?'Resume lesson':'Start lesson'} →</button>
    ${record?.scores?.length?`<p>Last quiz · ${record.scores.at(-1)}/1 · Best ${Math.max(...record.scores)}/1</p>`:''}</article>`)
}
function lesson(i){
  plan.study??={}
  const entry=plan.study[i]??={scores:[],note:''}
  const [concept,example,practice,question,answers,correct]=lessons[subject()][i]
  const focus=subject()==='general'?esc(plan.goal)+' · Practice skills':milestones()[i]
  popup(`<div class="lesson"><h2>${focus}</h2><p>${concept}</p>
    <div class="activity inside"><small>Example</small><pre>${esc(example)}</pre></div>
    <h4>Your turn</h4><p>${practice} ${[2,3].includes(plan.l)?'Try a second version without referring to the example.':''}</p>
    <textarea aria-label="Practice notes" placeholder="Your attempt or notes (optional, saved locally)" rows="3">${esc(entry.note)}</textarea>
    <h4>Quick check</h4><p>${question}</p>
    ${answers.map((a,j)=>`<button class="option" data-answer="${j}">${esc(a)}</button>`).join('')}
    <div role="status"></div></div>`,`Sample lesson · ${i+1} of ${milestones().length}`)
  modal.querySelector('textarea').oninput=e=>{
    entry.note=e.target.value
    localStorage[key]=JSON.stringify(plan)
  }
  const status=modal.querySelector('[role=status]')
  const buttons=modal.querySelectorAll('[data-answer]')
  buttons.forEach((button,j)=>button.onclick=()=>{
    const pass=j===correct
    entry.scores.push(Number(pass))
    if(pass)entry.done=true
    buttons.forEach((b,n)=>{b.disabled=true;b.classList.toggle('selected',n===correct)})
    const wasOpen=document.querySelectorAll('.step details')[i].open
    save()
    if(wasOpen)document.querySelectorAll('.step details')[i].open=true
    status.innerHTML=`<p><b>${pass?'1/1 · Lesson complete':'0/1 · Let’s review'}</b><br>${concept}</p>
    <p class="fine">Quiz saved. Log study time separately with Complete session on your roadmap.</p>
    <button class="btn">${pass?'Back to roadmap':'Try again'}</button>`
    status.querySelector('button').onclick=()=>pass?modal.close():lesson(i)
    status.scrollIntoView({block:'nearest'})
  })
}
function studySummary(){
  const records=Object.values(plan.study||{})
  if(!records.length&&modeIndex()===0)return ''
  const scores=records.flatMap(r=>r.scores)
  return `<div class="studySummary"><b>${records.filter(r=>r.done).length} / ${milestones().length} lessons completed</b><br>${scores.length?scores.filter(Boolean).length+' correct in '+scores.length+' quiz attempts':'Pass a quick check to finish a lesson.'}</div>`
}
