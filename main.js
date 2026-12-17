import '@fontsource-variable/inter/index.css'
import '@fontsource/instrument-serif/latin-400.css'
import {createIcons,Moon,Sun,GitMerge,Mail,ArrowUpRight,ArrowUp,ArrowRight} from 'lucide'

import {drawPrint} from './prints'
import {drawSand} from './scene'
import {animateMonogram} from './monogram'

drawSand(document.querySelector('canvas'))
animateMonogram(document.querySelector('.monogram'))
const projects=[
  ['Flagship','flag','Manage feature flags and evaluate targeting rules locally with a TypeScript SDK.','https://github.com/averif/flagship'],
  ['IdeaBird','bird','Turn a screenshot into a draft for your next social post.','https://ideabird.yasirk.me/'],
  ['Yagit','git-branch','A Git implementation written from scratch in TypeScript.','https://github.com/averif/yagit'],
  ['MediAssist','heart-pulse','A clinical decision support tool that explains its machine learning predictions.','https://github.com/averif/MediAssist']
]
const cards=document.querySelector('#cards')
cards.innerHTML=projects.map(([name,,description,url],i)=>`
  <a class="card" title="${description}" href="${url}" target="_blank" rel="noopener" ${i>=3?'hidden':''}>
    <canvas width="960" height="600" aria-hidden="true"></canvas>
    <h3>${name}</h3>
    <span>${url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
  </a>`).join('')
cards.querySelectorAll('canvas').forEach((canvas,i)=>drawPrint(canvas,projects[i][1]))
createIcons({icons:{Moon,Sun,GitMerge,Mail,ArrowUpRight,ArrowUp,ArrowRight}})
document.querySelectorAll('[aria-label]').forEach(el=>el.title=el.ariaLabel)
const more=document.querySelector('#more')
more.onclick=()=>{
  const expand=more.ariaExpanded!=='true'
  more.ariaExpanded=String(expand)
  more.firstElementChild.textContent=expand?'Show less':'View all'
  for(const card of [...cards.children].slice(3))card.hidden=!expand
}

const theme=document.querySelector('#theme')
function setTheme(dark){
  document.documentElement.classList.toggle('dark',dark)
  theme.ariaPressed=String(dark)
}
setTheme(localStorage.theme==='dark')
theme.onclick=()=>{
  setTheme(theme.ariaPressed==='false')
  localStorage.theme=theme.ariaPressed==='true'?'dark':'light'
}
const links = document.querySelectorAll('nav a')
const routes = new Map(['home', 'about', 'projects', 'open-source', 'desk'].map(id => [
  '/' + id, document.getElementById(id)
]))

function showSection(path, behavior = 'instant') {
  if (path === '/' || path === '/home') {
    window.scrollTo({top: 0, behavior})
  } else {
    routes.get(path)?.scrollIntoView({behavior})
  }
}

function restoreSection() {
  const legacy = '/' + location.hash.slice(1)
  if (routes.has(legacy)) {
    history.replaceState(null, '', legacy + location.search)
  }
  showSection(location.pathname.replace(/\/$/, '') || '/')
}

history.scrollRestoration = 'manual'
document.addEventListener('click', event => {
  const link = event.target.closest('a')
  if (!link || link.origin !== location.origin || !routes.has(link.pathname) ||
      link.target || event.defaultPrevented || event.button !== 0 ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  if (location.pathname !== link.pathname) history.pushState(null, '', link.pathname)
  showSection(link.pathname, 'auto')
})
window.addEventListener('popstate', restoreSection)
restoreSection()

function trackSection() {
  const end = window.innerHeight + window.scrollY >= document.body.offsetHeight - 2
  let current = '/home'
  if (routes.get('/projects').getBoundingClientRect().top < 150) current = '/projects'
  if (end || routes.get('/open-source').getBoundingClientRect().top < 150) current = '/open-source'
  for (const link of links) link.ariaCurrent = link.pathname === current ? 'location' : null
}
window.addEventListener('scroll', trackSection, {passive:true})
trackSection()

const clock=document.querySelector('.clock')
const time=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',second:'2-digit'})
document.querySelector('#ticks').innerHTML=Array.from({length:60},(_,i)=>{
  const angle=i*Math.PI/30
  const radius=95/Math.max(Math.abs(Math.cos(angle)),Math.abs(Math.sin(angle)))
  const major=i%5===0
  return `<path transform="rotate(${i*6})" d="M0 -${radius}v${major?18:11}" stroke="currentColor" stroke-width="${major?1.6:1}" opacity="${major?1:.17}"/>`
}).join('')
function updateClock(){
  const now=time.format(new Date())
  const [h,m,s]=now.split(':').map(Number)
  clock.setAttribute('aria-label','Lucknow time '+now)
  for(const [hand,angle] of Object.entries({hour:h*30+m/2,minute:m*6+s/10,second:s*6})){
    clock.querySelector('#'+hand).setAttribute('transform','rotate('+angle+')')
  }
}
updateClock()
setInterval(updateClock,1000)

const song=document.querySelector('.track audio')
const preview=document.querySelector('#preview')
const cover=document.querySelector('.cover img')
cover.onerror=()=>cover.remove()
if(cover.complete&&!cover.naturalWidth)cover.remove()
function playbackState(){
  preview.textContent=song.paused?'Play':'Pause'
  preview.ariaLabel=preview.textContent+' song preview'
  preview.classList.toggle('playing',!song.paused)
}
song.onplay=playbackState
song.onpause=playbackState
preview.onclick=async()=>{
  if(!song.paused)return song.pause()
  try{
    await song.play()
  }catch(error){
    if(error.name==='AbortError')return
    preview.textContent='Apple Music'
    preview.ariaLabel='Open in Apple Music'
    preview.onclick=()=>document.querySelector('.track a').click()
  }
}




