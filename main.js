import '@fontsource-variable/inter/index.css'
import '@fontsource/instrument-serif/latin-400.css'
import {createIcons,Moon,Sun,GitMerge,Mail,ArrowUpRight,ArrowUp,ArrowRight} from 'lucide'

import {drawPrint} from './prints'
import {drawSand} from './scene'
import {animateMonogram} from './monogram'

import {loadArchive} from './archive'

const legacy = location.hash.slice(1)
if (['home','projects','open-source','about','desk'].includes(legacy)) {
  history.replaceState(null, '', '/' + legacy + location.search)
}
const page = location.pathname.split('/')[1]
const archive = page === 'projects' || page === 'open-source'
const active = archive ? page : 'home'
document.querySelector('nav a[href="/' + active + '"]').ariaCurrent = 'page'
if (archive) {
  const title = page === 'projects' ? 'Projects' : 'Open Source'
  document.title = title + ' — Yasir Khan'
  const main = document.querySelector('main')
  main.className = 'archive'
  main.innerHTML = `
    <h1>${title}</h1>

    ${page === 'projects'
      ? '<div id="repositories"></div>'
      : '<p id="pr-summary"></p><p id="offline" hidden>Showing a saved copy while GitHub is unavailable.</p><section id="pulls" aria-label="Pull requests"></section>'}
  `
  const top = document.querySelector('footer a:last-child')
  top.href = '/' + page
  top.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    window.scrollTo({top:0})
  }
}
const projects=[
  ['Flagship','flag','Manage feature flags and evaluate targeting rules locally with a TypeScript SDK.','https://github.com/averif/flagship'],
  ['IdeaBird','bird','Turn a screenshot into a draft for your next social post.','https://ideabird.yasirk.me/'],
  ['Yagit','git-branch','A Git implementation written from scratch in TypeScript.','https://github.com/averif/yagit'],
  ['MediAssist','heart-pulse','A clinical decision support tool that explains its machine learning predictions.','https://github.com/averif/MediAssist']
]
if (!archive) {
const cards=document.querySelector('#cards')
cards.innerHTML=projects.slice(0,3).map(([name,,description,url])=>`
  <a class="card" title="${description}" href="${url}" target="_blank" rel="noopener">
    <canvas width="960" height="600" aria-hidden="true"></canvas>
    <h3>${name}</h3>
    <span>${url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
  </a>`).join('')
cards.querySelectorAll('canvas').forEach((canvas,i)=>drawPrint(canvas,projects[i][1]))
}
if (archive) loadArchive(page)
createIcons({icons:{Moon,Sun,GitMerge,Mail,ArrowUpRight,ArrowUp,ArrowRight}})
document.querySelectorAll('[aria-label]').forEach(el=>el.title=el.ariaLabel)
const theme=document.querySelector('#theme')
function setTheme(dark){
  document.documentElement.classList.toggle('dark',dark)
  theme.ariaPressed=String(dark)
}
setTheme(localStorage.theme==='dark')
let darkMode = theme.ariaPressed === 'true'
theme.onclick = () => {
  darkMode = !darkMode
  const dark = darkMode
  const apply = () => setTheme(dark)
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    apply()
  } else {
    const {left, top, width, height} = theme.getBoundingClientRect()
    const x = left + width / 2
    const y = top + height / 2
    const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)))
    const style = document.documentElement.style
    style.setProperty('--theme-origin', `${x}px ${y}px`)
    style.setProperty('--theme-radius', `${radius}px`)
    document.startViewTransition(apply)
  }
  localStorage.theme = dark ? 'dark' : 'light'
}
if (!archive) {
  drawSand(document.querySelector('.banner canvas'))
  animateMonogram(document.querySelector('.monogram'))
  if (page === 'about' || page === 'desk') {
    document.getElementById(page).scrollIntoView({behavior:'instant'})
  }
  const ageYears = document.getElementById('age-years')
  // Measure the fraction between birthdays at midnight in Lucknow.
  const birthday = year => Date.parse(`${year}-03-09T00:00:00+05:30`)
  function updateAge() {
    const now = Date.now()
    let year = new Date(now).getUTCFullYear()
    if (now < birthday(year)) year--
    const start = birthday(year)
    const fraction = (now - start) / (birthday(year + 1) - start)
    ageYears.textContent = (year - 2004 + fraction).toFixed(9)
  }
  updateAge()
  setInterval(updateAge, 32)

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
}
