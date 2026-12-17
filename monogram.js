export function animateMonogram(svg) {
  const outline = svg.querySelector('path')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const dots = []
  const group = document.createElementNS(svg.namespaceURI, 'g')
  group.setAttribute('fill', '#ff0000')
  group.setAttribute('pointer-events', 'none')

  // Sample the original four-unit grid in the Y's own viewBox.
  for (let y = 2; y < 200; y += 4) {
    for (let x = 2; x < 200; x += 4) {
      if (!outline.isPointInFill(new DOMPoint(x, y))) continue
      const node = document.createElementNS(svg.namespaceURI, 'circle')
      node.setAttribute('r', '1.86')
      // Stagger the light by resting position, independently of pointer physics.
      node.style.animationDelay = (.1 + (x + y) * .0045) + 's'
      node.cx.baseVal.value = x
      node.cy.baseVal.value = y
      group.append(node)
      dots.push({node, x, y, homeX: x, homeY: y, vx: 0, vy: 0})
    }
  }
  outline.replaceWith(group)

  let pointer = null
  let frame = 0
  let previous = 0
  function update(now) {
    const dt = Math.min(1.5, (now - previous) / (1000 / 60))
    previous = now
    const damping = .72 ** dt
    let moving = false
    for (const dot of dots) {
      let ax = (dot.homeX - dot.x) * .105
      let ay = (dot.homeY - dot.y) * .105
      if (pointer) {
        const dx = dot.x - pointer.x
        const dy = dot.y - pointer.y
        const distance = Math.hypot(dx, dy)
        if (distance < 43) {
          const force = (43 - distance) * .42
          ax += distance ? dx / distance * force : force
          ay += distance ? dy / distance * force : 0
        }
      }
      dot.vx = (dot.vx + ax * dt) * damping
      dot.vy = (dot.vy + ay * dt) * damping
      if (reduced.matches || (!pointer && Math.abs(dot.x-dot.homeX) + Math.abs(dot.y-dot.homeY) + Math.abs(dot.vx) + Math.abs(dot.vy) < .08)) {
        dot.x = dot.homeX
        dot.y = dot.homeY
        dot.vx = dot.vy = 0
      } else {
        dot.x += dot.vx * dt
        dot.y += dot.vy * dt
        if (!pointer || Math.abs(dot.vx) + Math.abs(dot.vy) > .005) moving = true
      }
      dot.node.cx.baseVal.value = dot.x
      dot.node.cy.baseVal.value = dot.y
    }
    frame = moving ? requestAnimationFrame(update) : 0
  }
  function schedule() {
    if (!frame) {
      previous = performance.now() - 10
      frame = requestAnimationFrame(update)
    }
  }
  function repel(event) {
    if (reduced.matches || !event.isPrimary) return
    pointer = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse())
    schedule()
  }
  function release() {
    pointer = null
    schedule()
  }
  for (const type of ['pointerenter', 'pointermove', 'pointerdown']) svg.addEventListener(type, repel)
  for (const type of ['pointerleave', 'pointercancel']) svg.addEventListener(type, release)
  svg.addEventListener('pointerup', event => {
    if (event.pointerType !== 'mouse') release()
  })
  reduced.addEventListener('change', release)
}
