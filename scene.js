export function drawSand(canvas) {
  const ctx = canvas.getContext('2d')
  const {width, height} = canvas
  // Low stepped dunes and sparse flecks below the fighters' feet.
  for (let x = 0; x < width; x++) {
    const edge = 91 + Math.round(2 * Math.sin(x / 38) - 2 * Math.cos(x / 23))
    ctx.fillStyle = '#f4dfb7'
    ctx.fillRect(x, edge, 1, height - edge)
    const ground = 98 + Math.round(1.5 * Math.sin(x / 47))
    ctx.fillStyle = '#ecca91'
    ctx.fillRect(x, ground, 1, height - ground)
  }
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = i % 3 ? '#d9b47d' : '#ffe7b8'
    ctx.fillRect((i * 137) % width, 100 + (i * i + 3 * i) % 11, 1 + i % 4, 1)
  }
}
