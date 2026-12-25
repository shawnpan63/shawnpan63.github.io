function compare(shift) {
  const x = [shift, shift + 1, shift + 2]
  function last(values) {
    const e = values.map(Math.exp)
    return e[2] / (e[0] + e[1] + e[2])
  }
  return [last(x), last(x.map(v => v - Math.max(...x)))]
}
if (typeof document === 'undefined') {
  for (const c of [-800,0,707,708,800]) console.log(c,...compare(c))
} else {
  const slider = document.querySelector('#shift')
  const render = () => {
    document.querySelector('#offset').textContent = slider.value
    compare(Number(slider.value)).forEach((p,i)=>{
      const col = document.querySelectorAll('.result')[i]
      col.querySelector('output').textContent = p.toFixed(6)
      col.querySelector('b').style.width = Number.isFinite(p) ? p*100+'%' : '0'
    })
  }
  slider.oninput = render
  render()
}
