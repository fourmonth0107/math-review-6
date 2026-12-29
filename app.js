const $=s=>document.querySelector(s), player=$('video'), modal=$('dialog')
let unit, questions, current, done=new Set()
try{done=new Set(JSON.parse(localStorage.getItem('math-review-v1')||'[]'))}catch{}
function button(parent, title, action){
 const b=document.createElement('button')
 b.textContent=title
 b.onclick=action
 parent.append(b)
 return b
}
function update(){
 const n=questions.filter(q=>done.has(q[3])).length
 $('#status').textContent='已看完 '+n+' / '+questions.length+' 題　·　'+unit.note
 $('progress').max=questions.length
 $('progress').value=n
 document.querySelectorAll('.row').forEach(b=>{
  const watched=done.has(b.dataset.file)
  b.classList.toggle('done',watched)
  b.querySelector('.play').innerHTML=watched?'✓':'<svg width="20" height="20" viewBox="0 0 20 20"><path d="M6 3L17 10L6 17Z" fill="white"/></svg>'
  b.setAttribute('aria-label',(watched?'已看完，重播':'播放')+b.querySelector('.num').textContent+' '+b.querySelector('strong').textContent)
 })
}
function render(filter){
 $('nav').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===filter))
 $('#list').replaceChildren()
 unit.groups.forEach(([title,items],i)=>{
  if(filter && filter!==i+1)return
  const section=document.createElement('section')
  section.innerHTML='<h2></h2><div class="grid"></div>'
  section.querySelector('h2').textContent=title
  const num=document.createElement('small')
  num.textContent=items.length+' 題'
  section.querySelector('h2').append(num)
  $('#list').append(section)
  items.forEach(q=>{
   const b=button(section.lastChild,'',()=>play(questions.indexOf(q)))
   b.className='row'
   b.dataset.file=q[3]
   b.innerHTML='<span class="num"></span><strong></strong><time></time><span class="play" aria-hidden="true"></span>'
   b.children[0].textContent=q[0]
   b.children[1].textContent=q[1]
   b.children[2].textContent=Math.floor(q[2]/60)+':'+String(q[2]%60).padStart(2,'0')
  })
 })
 update()
}
function select(u){
 if(u.locked)return
 unit=u
 questions=u.groups.flatMap(g=>g[1])
 $('details').open=false
 $('#chapters').replaceChildren()
 units.forEach((v,i)=>{
  const btn=button($('#chapters'),'',()=>{location.hash='unit-'+(6+i);select(v)})
  btn.disabled=!!v.locked
  btn.setAttribute('aria-current',u===v)
  const tag=document.createElement('b')
  tag.textContent=v.label+' '
  btn.append(tag,v.title+(v.locked?'（尚未開放）':''))
 })
 $('aside').replaceChildren()
 units.forEach((v,i)=>{
  const btn=button($('aside'),v.label+'　'+v.title+(v.locked?'（尚未開放）':''),()=>{select(v);location.hash='unit-'+(6+i)})
  btn.disabled=!!v.locked
  btn.setAttribute('aria-current',u===v)
 })
 $('#unit').textContent=u.label
 $('h1').textContent=u.title
 document.title=u.title+'｜六上數學複習室'
 $('nav').replaceChildren()
 ;['全部題目',...unit.groups.map(g=>g[0])].forEach((s,i)=>button($('nav'),s,()=>render(i)))
 render(0)
}
function play(i){
 current=i
 const q=questions[i]
 $('#heading').textContent=q[0]+'　'+q[1]
 $('#count').textContent=(i+1)+' / '+questions.length
 $('#prev').disabled=i===0
 $('#next').disabled=i===questions.length-1
 if(!modal.open)modal.showModal()
 player.src=q[3]+'?v=tw2'
 player.play().catch(()=>{})
}
player.onended=()=>{
 done.add(questions[current][3])
 try{localStorage.setItem('math-review-v1',JSON.stringify([...done]))}catch{}
 update()
}
$('#prev').onclick=()=>play(current-1)
$('#next').onclick=()=>play(current+1)
$('#close').onclick=()=>modal.close()
modal.onclose=()=>player.pause()
document.addEventListener('click',e=>{if(!e.target.closest('details'))$('details').open=false})
function fromURL(){if(modal.open)modal.close();const requested=units[Number(location.hash.slice(6))-6];if(requested?.locked)history.replaceState(null,'',location.pathname+location.search);select(requested&&!requested.locked?requested:units[0])}
window.addEventListener('hashchange',fromURL)
fromURL()
