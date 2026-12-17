export function drawPrint(canvas, design) {
  const ctx = canvas.getContext('2d')
  ctx.scale(2, 2)
  // Sample a different curved surface on each staggered dot grid.
  function surface(x, y) {
    const u = x - 390, v = y - 135
    switch (design) {
      case 'flag':
        return Math.hypot((u - 28*Math.sin(v/36))/112, (v - 33*Math.sin(u/40))/124)
      case 'bird':
        return Math.min(Math.hypot((u+25-.6*v)/122, (v+.52*u-12)/84),
                        1.45*Math.hypot((x-330)/48, (y+6)/40))
      case 'git-branch':
        return Math.hypot(u/148, (v+49*Math.cos((u+18)/36)+10)/72)
      case 'heart-pulse':
        return Math.hypot((u+.42*v)/97, (v-25*Math.sin(u/33))/128)
    }
  }
  ctx.fillStyle = '#c7c6d1'
  for (let row = 0; row < 60; row++) {
    const y = row*5.2
    for (let x = 195 + 3*(row%2); x < 484; x += 6) {
      const d = surface(x,y)
      const edge = Math.max(0, Math.min(1, (1.06-d)*10))
      const radius = edge*(1.38 + 1.55*Math.exp(-(((d-.78)/.3)**2)))
      if (radius < .25) continue
      ctx.beginPath()
      ctx.arc(x,y,radius,0,Math.PI*2)
      ctx.fill()
    }
  }
}
