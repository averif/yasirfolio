import {projectDetails} from './project-details'
import {createIcons, ArrowUpRight, GitMerge, GitPullRequest, GitPullRequestClosed} from 'lucide'
import {pullRequests} from './github'
import snapshot from './github-data.json'

const icons = {ArrowUpRight, GitMerge, GitPullRequest, GitPullRequestClosed}

function row(url, title, detail, icon, badge) {
  const link = document.createElement('a')
  link.className = 'contribution'
  link.href = 'https://github.com/' + url
  link.target = '_blank'
  link.rel = 'noopener'
  link.innerHTML = '<i></i><span></span><i data-lucide="arrow-up-right"></i>'
  link.firstElementChild.dataset.lucide = icon
  const label = link.querySelector('span')
  label.textContent = title
  if (detail) {
    const description = document.createElement('small')
    description.textContent = detail
    label.append(description)
  }
  if (badge) {
    const tag = document.createElement('span')
    tag.className = 'merged'
    tag.textContent = badge
    link.insertBefore(tag,link.lastElementChild)
  }
  return link
}

const selectedProjects = ['flagship', 'IdeaBird', 'yagit', 'MediAssist', 'kjhwr', 'wheelconvt']

function renderProjects() {
  const list = document.querySelector('#repositories')
  list.replaceChildren(...selectedProjects.map(repo => {
    const [name, description] = projectDetails[repo.toLowerCase()]
    const item = document.createElement('article')
    item.className = 'project-entry'
    const title = document.createElement('h2')
    title.textContent = name
    const button = document.createElement('a')
    button.className = 'repo-link'
    button.href = 'https://github.com/averif/' + repo
    button.target = '_blank'
    button.rel = 'noopener'
    button.setAttribute('aria-label', 'View ' + name + ' repository on GitHub')
    button.innerHTML = 'Repo <i data-lucide="arrow-up-right"></i>'
    const text = document.createElement('p')
    text.textContent = description
    item.append(title, button, text)
    return item
  }))
  createIcons({icons, root:list})
}

function renderPulls(prs) {
  const list = document.querySelector('#pulls')
  const symbols = {Merged:'git-merge', Open:'git-pull-request', Closed:'git-pull-request-closed'}
  document.querySelector('#pr-summary').textContent = Object.keys(symbols)
    .map(status => `${prs.filter(pr => pr.status === status).length} ${status.toLowerCase()}`)
    .join(', ')
  list.replaceChildren(...prs.map(pr => {
    const link = row(pr.repo + '/pull/' + pr.number, pr.title, pr.repo + ' · #' + pr.number, symbols[pr.status], pr.status)
    link.dataset.status = pr.status
    return link
  }))
  createIcons({icons, root:list})
}

export function loadArchive(page) {
  if (page === 'projects') return renderProjects()
  renderPulls(snapshot.prs)
  pullRequests().then(renderPulls).catch(() => {
    document.querySelector('#offline').hidden = false
  })
}
