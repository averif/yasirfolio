async function collect(url, entries) {
  const items = []
  for (let page = 1; ; page++) {
    const response = await fetch(url + '&per_page=100&page=' + page)
    if (!response.ok) throw new Error('GitHub ' + response.status)
    const data = await response.json()
    if (data.incomplete_results) throw new Error('Incomplete GitHub search')
    const batch = entries(data)
    items.push(...batch)
    if (batch.length < 100 || items.length === data.total_count) return items
  }
}

export async function repositories() {
  const repos = await collect('https://api.github.com/users/averif/repos?type=owner&sort=pushed', data => data)
  return repos.map(({name,description,language,fork}) => ({name,description,language,fork}))
}

export async function pullRequests() {
  const pulls = await collect('https://api.github.com/search/issues?q=author%3Aaverif+is%3Apr&sort=created&order=desc', data => data.items)
  return pulls.map(pr => ({
    repo: pr.repository_url.split('/').slice(-2).join('/'),
    number: pr.number,
    title: pr.title,
    status: pr.pull_request.merged_at ? 'Merged' : pr.state === 'open' ? 'Open' : 'Closed'
  }))
}
