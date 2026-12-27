// Standalone station. No account, storage, URL parameters or network requests for lessons.
const main=document.querySelector('main')
const tools=document.querySelector('#tools')
const idle=document.querySelector('dialog')
const speech=window.speechSynthesis
const canRead=!!speech && typeof SpeechSynthesisUtterance==='function'
const languages=['en-US','zh-TW','es-ES']
const tr=(...values)=>values[lang]
let lang=0,large=false,contrast=false,reading=null
let mode=null,topic=null,step=0,answer=null,queue=[],finished=false
let warningTimer,endTimer
const paths=()=>[
 [tr('Guest learning','訪客學習','Como visitante'),tr('Try one short lesson. No sign-in.','試試一堂短課，免登入。','Prueba una lección sin registrarte.')],
 [tr('Personal learning','個人學習','Aprendizaje personal'),tr('Choose a skill and your own pace.','選一項技能，安排自己的步調。','Elige una habilidad y tu ritmo.')],
 [tr('Learn together','一起學習','En grupo'),tr('Share a challenge with a friend.','和朋友一起完成挑戰。','Comparte un reto con otra persona.')]
]
const icons=[
 '<path d="M16 27Q9 22 3 24V6Q10 4 16 9Q22 4 29 6V24Q23 22 16 27ZM16 9V27"/>',
 '<circle cx="16" cy="16" r="13"/><path d="M22 9L18 18L10 23L14 14Z"/>',
 '<circle cx="11" cy="11" r="5"/><path d="M2 27a9 9 0 0 1 18 0M21 6a5 5 0 1 1 0 10M22 19Q30 19 30 27"/>'
]
function lessonsHere(){
  return [
    [tr('Park photography','公園攝影','Fotografía en el parque'),
     tr('Make the subject stand out','讓主角更突出','Destaca el motivo'),
     tr('A simple background draws attention to your subject. Imagine a flower with a busy road behind it. Moving sideways can put green leaves behind it instead.','簡單的背景能凸顯主角。想像一朵花背後是繁忙的道路。往旁邊移動，讓綠葉成為花朵的背景。','Un fondo sencillo destaca el motivo. Imagina una flor frente a una calle transitada. Al moverte a un lado, puedes dejar hojas verdes detrás de la flor.'),
     tr('Pick a nearby object. Find a view with fewer distractions. No camera needed.','挑一個身邊的物品，找出背景較簡單的角度。不需要相機。','Elige un objeto cercano. Busca un ángulo con menos distracciones. No necesitas cámara.'),
     tr('Which background helps the flower stand out?','哪一種背景能讓花朵更突出？','¿Qué fondo destaca la flor?'),
     tr('A busy road','繁忙的道路','Una calle transitada'),tr('A few green leaves','幾片綠葉','Unas hojas verdes'),1,
     tr('Use side light','運用側光','Usa la luz lateral'),
     tr('Light from the side casts small shadows that reveal texture. Look for the ridges on a tree trunk or folds in a sleeve.','側光會形成細小的陰影，顯現物品的紋理。觀察樹皮或衣袖上的皺褶。','La luz lateral crea pequeñas sombras que revelan la textura. Observa la corteza de un árbol o los pliegues de una manga.')],
    [tr('Everyday Spanish','生活西班牙語','Español cotidiano'),
     tr('Introduce yourself','介紹自己','Preséntate'),
     tr('“Hola” means hello. To say your name, start with “Me llamo”. For example, “Hola, me llamo Ana.”','「Hola」是你好。「Me llamo」用來說自己的名字。例如「Hola, me llamo Ana.」','Para saludar, di “Hola”. Para presentarte, empieza con “Me llamo”. Por ejemplo, “Hola, me llamo Ana”.'),
     tr('Say the greeting aloud using a made-up name.','用一個虛構的名字，大聲練習打招呼。','Practica el saludo en voz alta con un nombre inventado.'),
     tr('How does Ana introduce herself?','Ana 如何介紹自己？','¿Cómo se presenta Ana?'),
     'Me llamo Ana.','¿Cómo te llamas?',0,
     tr('Meet a neighbor','認識鄰居','Conoce a un vecino'),
     tr('Ask “¿Cómo te llamas?” to learn someone’s name. Try both parts of the conversation using two imaginary names.','用「¿Cómo te llamas?」詢問對方的名字。用兩個虛構的名字練習對話。','Pregunta “¿Cómo te llamas?” para saber el nombre de alguien. Practica las dos partes de la conversación con nombres inventados.')],
    [tr('Listening skills','傾聽技巧','Saber escuchar'),
     tr('Invite a story','邀請對方分享故事','Invita a contar una historia'),
     tr('An open question invites more than a yes or no. Instead of “Did you enjoy the walk?” try “What did you notice on the walk?”','開放式問題讓對方能多說一些。與其問「散步開心嗎？」，可以問「散步時你注意到了什麼？」','Una pregunta abierta invita a responder algo más que sí o no. En vez de “¿Te gustó el paseo?”, pregunta “¿Qué notaste en el paseo?”.'),
     tr('Think of an open question about a favorite place.','想一個關於喜歡的地方的開放式問題。','Piensa en una pregunta abierta sobre un lugar favorito.'),
     tr('Which question invites a longer answer?','哪個問題能鼓勵對方多分享？','¿Qué pregunta invita a contar más?'),
     tr('Do you like this park?','你喜歡這個公園嗎？','¿Te gusta este parque?'),tr('What do you like about this park?','你喜歡這個公園的哪些地方？','¿Qué te gusta de este parque?'),1,
     tr('Reflect what you heard','回應聽到的內容','Refleja lo que escuchaste'),
     tr('Repeat one detail in your own words. If a friend likes the quiet paths, ask “So you enjoy the peaceful walks here?”','用自己的話重述一個細節。如果朋友喜歡安靜的小徑，可以問「所以你很享受在這裡悠閒散步嗎？」','Repite un detalle con tus palabras. Si a alguien le gustan los senderos tranquilos, pregunta “¿Disfrutas de la calma al caminar aquí?”.')]
  ]
}
function stopAudio(){
  if(reading)speech.cancel()
  reading=null
  const read=document.querySelector('#read')
  if(read)read.textContent=tr('Read aloud','朗讀','Leer en voz alta')
}
function speak(){
  if(reading){stopAudio();return}
  const voice=new SpeechSynthesisUtterance(main.innerText)
  voice.lang=languages[lang]
  voice.rate=.86
  reading=voice
  const read=document.querySelector('#read')
  read.textContent=tr('Stop audio','停止朗讀','Detener audio')
  voice.onend=()=>{if(reading===voice)stopAudio()}
  voice.onerror=()=>{
    if(reading!==voice)return
    stopAudio()
    document.querySelector('#audioStatus').textContent=tr('Audio unavailable for this language.','此語言目前無法朗讀。','Audio no disponible en este idioma.')
  }
  speech.speak(voice)
}
function controls(){
  const end=tr('End session','結束使用','Finalizar sesión')
  tools.innerHTML=`<select aria-label="Language · 語言 · Idioma" onchange="lang=+this.value;renderStation()">
    ${['English','繁體中文','Español'].map((s,i)=>`<option value="${i}" ${lang===i?'selected':''}>${s}</option>`).join('')}</select>
    <button aria-pressed="${large}" onclick="large=!large;resizeStation(this)">${tr('Larger text','放大文字','Texto grande')}</button>
    <button aria-pressed="${contrast}" onclick="contrast=!contrast;resizeStation(this)">${tr('High contrast','高對比','Alto contraste')}</button>
    ${canRead?`<button id="read" onclick="speak()"></button>`:''}
    ${mode===null?'':`<button class="end" onclick="endSession()">${end}</button>`}
    <span role="status" id="audioStatus"></span>`
  stopAudio()
}
function resizeStation(b){
  document.body.classList.toggle('large',large)
  document.body.classList.toggle('contrast',contrast)
  if(b)b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'))
}
function choose(label,description,action,i){
  return `<button class="choice" onclick="${action}"><svg width="45" height="45" viewBox="0 0 32 32" stroke="currentColor" fill="none" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icons[i]}</svg><strong>${label}</strong><span>${description}</span><b aria-hidden="true">→</b></button>`
}
const endLabel=()=>tr('End session & clear','結束並清除','Finalizar y borrar')
const stationName=()=>tr('Public Learning Station','公共學習站','Estación pública de aprendizaje')
function welcome(){
  return `<div class="welcome"><div class="eyebrow">${stationName()} · ${tr('Prototype','原型展示','Prototipo')}</div>
    <h1 tabindex="-1">${tr('Welcome to the park.','歡迎來到公園。','Te damos la bienvenida.')}</h1>
    <p>${tr('Take a seat. How would you like to learn today?','請坐。今天想怎麼學習呢？','Toma asiento. ¿Cómo quieres aprender hoy?')}</p></div>
    <div class="cards">${paths().map(([name,desc],i)=>choose(name,desc,`mode=${i};renderStation()`,i)).join('')}</div>
    <div class="bottom"><p>${tr('No personal details needed. Sessions clear after 5 minutes of inactivity.','不需提供個人資料。閒置五分鐘後自動清除。','No se necesitan datos personales. La sesión se borra tras 5 minutos sin actividad.')}</p>
    <a href="./#communities">${tr('About this project','認識這個計畫','Sobre el proyecto')} →</a></div>`
}
function pickTopic(i){
  topic=i
  if(mode!==1)startSession(false)
  else renderStation()
}
function startSession(long){
  queue=long?[0,1,2,3]:[0,2,3]
  step=0;answer=null;renderStation()
}
function goBack(){
  if(finished){finished=false;step=queue.length-1}
  else if(step>0){step--;answer=null}
  else if(queue.length){queue=[];if(mode!==1)topic=null}
  else if(topic!==null)topic=null
  else return endSession()
  renderStation()
}
function groupTask(){
  return [
    tr('One person chooses a subject. The other finds a quieter background. Swap roles.','一人挑選主角，另一人找出較簡單的背景。接著交換角色。','Una persona elige el motivo y la otra busca un fondo sencillo. Intercambien los roles.'),
    tr('Take turns greeting each other in Spanish. Use imaginary names.','輪流用西班牙語互相問候。請使用虛構的名字。','Salúdense por turnos en español con nombres inventados.'),
    tr('Ask each other about a favorite place. Listen for one detail and repeat it back. Then swap.','互相詢問喜歡的地方，聽出一個細節並重述。接著交換。','Pregunten por un lugar favorito. Escuchen un detalle y repítanlo. Luego cambien de rol.')
  ][topic]
}
function activity(){
  const t=lessonsHere()[topic],stage=queue[step]
  const next=tr('Continue','繼續','Continuar')
  if(finished)return `<h1 tabindex="-1">${tr('Session complete.','本次學習完成。','Sesión completada.')}</h1>
    <p>${tr('You practiced','練習主題','Has practicado')} · ${t[0]}</p>
    <p>${tr('End the session to clear this screen for the next visitor.','請結束使用，為下一位訪客清除畫面。','Finaliza la sesión para borrar la pantalla antes de que llegue otra persona.')}</p>
    <button class="primary" onclick="endSession()">${endLabel()}</button>`
  const correct=answer===t[7]
  const heading=stage===0?t[1]:stage===1?t[8]:stage===2?(mode===2?tr('Take turns','輪流練習','Por turnos'):tr('Try it yourself','動手練習','Practica')):t[4]
  const content=stage===0?t[2]:stage===1?t[9]:stage===2?(mode===2?groupTask():t[3]):''
  const done=stage===3
  return `<div class="count">${step+1} / ${queue.length}<progress max="${queue.length}" value="${step+1}" aria-label="${t[0]}"></progress></div>
    <h1 tabindex="-1">${heading}</h1>
    ${done?`<div class="answers">${[0,1].map(i=>`<button aria-pressed="${answer===i}" onclick="respond(${i})">${t[i+5]}</button>`).join('')}</div><div id="feedback" role="status"></div>`:`<p>${content}</p>`}
    <button class="primary" id="advance" ${done&&!correct?'hidden':''} onclick="advance()">${done?tr('Finish lesson','完成課程','Terminar lección'):next} →</button>`
}
function advance(){
  if(step+1===queue.length)finished=true
  else step++
  renderStation()
}
function feedback(){
  const t=lessonsHere()[topic]
  const right=answer===t[7]
  document.getElementById('feedback').textContent=right?tr('That’s right!','答對了！','¡Correcto!'):tr('Try again. ','再試一次。','Inténtalo de nuevo. ')+t[2]
  document.getElementById('advance').hidden=!right
}
function respond(i){
  stopAudio()
  answer=i
  document.querySelectorAll('.answers button').forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)))
  feedback()
}
function sessionPage(){
  const heading=paths()[mode][0]
  const back=`<div class="sessionNav"><button onclick="goBack()">← ${tr('Back','返回','Atrás')}</button><span>${heading} · ${tr('Prototype','原型展示','Prototipo')}</span></div>`
  if(topic===null){
    const hint=[
      tr('Try a short activity at your own pace.','按照自己的步調試試短課。','Prueba una actividad breve a tu ritmo.'),
      tr('Choose your own mini-plan for this visit. Your private dashboard stays separate.','為這次到訪選擇迷你計畫。此處不會開啟你的私人學習紀錄。','Elige un plan para esta visita. Tu panel privado se mantiene separado.'),
      tr('Share this screen with a neighbor. Take turns and decide on an answer together.','和身旁的朋友共用螢幕。輪流練習，一起選擇答案。','Comparte la pantalla con otra persona. Practiquen por turnos y elijan la respuesta juntos.')
    ][mode]
    return back+`<h1 tabindex="-1">${tr('Choose a topic','選擇主題','Elige un tema')}</h1><p>${hint}</p>
      <div class="cards">${lessonsHere().map((t,i)=>choose(t[0],t[1],`pickTopic(${i})`,i)).join('')}</div>`
  }
  if(!queue.length){
    return back+`<h1 tabindex="-1">${lessonsHere()[topic][0]}</h1>
      <p>${tr('Choose a pace. Take as long as you need.','選擇適合的步調，不用趕時間。','Elige tu ritmo. Tómate el tiempo que necesites.')}</p>
      <div class="cards pair">${choose(tr('About 3 minutes','約 3 分鐘','Unos 3 minutos'),tr('One idea, practice and a question.','一個概念、練習和問答。','Una idea, práctica y una pregunta.'),'startSession(false)',0)}
      ${choose(tr('About 5 minutes','約 5 分鐘','Unos 5 minutos'),lessonsHere()[topic][8]+' · '+tr('Includes an extra example.','包含額外範例。','Incluye otro ejemplo.'),'startSession(true)',1)}</div>`
  }
  return back+`<article><div class="eyebrow">${lessonsHere()[topic][0]}</div>${activity()}</article>`
}
function renderStation(){
  stopAudio()
  document.documentElement.lang=languages[lang]
  document.title=stationName()+' · LearnPath'
  controls()
  main.innerHTML=mode===null?welcome():sessionPage()
  if(document.querySelector('#feedback')&&answer!==null)feedback()
  main.querySelector('h1').focus({preventScroll:true})
  window.scrollTo(0,0)
  armTimer()
}
function armTimer(){
  clearTimeout(warningTimer);clearTimeout(endTimer)
  if(idle.open)return
  if(mode===null&&!large&&!contrast&&!lang)return
  warningTimer=setTimeout(()=>{
    stopAudio()
    idle.innerHTML=`<h2 id="idleTitle">${tr('Still learning?','還在學習嗎？','¿Sigues aquí?')}</h2>
      <p>${tr('The session will clear in one minute.','一分鐘後將自動清除本次紀錄。','La sesión se borrará en un minuto.')}</p>
      <button class="primary" onclick="idle.close();armTimer()">${tr('Keep learning','繼續學習','Seguir aprendiendo')}</button>
      <button onclick="endSession()">${endLabel()}</button>`
    idle.showModal()
    endTimer=setTimeout(endSession,60000)
  },240000)
}
function endSession(){
  stopAudio()
  if(idle.open)idle.close()
  idle.replaceChildren()
  lang=0;large=false;contrast=false;mode=null;topic=null;answer=null;step=0;queue=[];finished=false
  resizeStation()
  renderStation()
}
idle.addEventListener('cancel',e=>{e.preventDefault();idle.close();armTimer()})
for(const type of ['pointerdown','keydown','wheel','touchstart']){
  document.addEventListener(type,()=>{if(!idle.open)armTimer()},{passive:true})
}
window.addEventListener('pagehide',endSession)
window.addEventListener('pageshow',e=>{if(e.persisted)endSession()})
renderStation()
