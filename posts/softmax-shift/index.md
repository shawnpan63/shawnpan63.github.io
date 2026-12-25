---
title: "Why does adding 708 break softmax?"
date: 2026-12-25
topic: "Example · Numerical Computing"
summary: "Adding the same number to every score should leave the probabilities unchanged. In JavaScript, one more step takes the largest probability from 0.665241 to NaN."
draft: false
---

## Try the experiment

Start with three scores $[0,1,2]$. We’ll track the probability of the third score as we add the same number to all three. Select the slider and press the right arrow once to go from 707 to 708. Then try the far left end.

<figure>
<label for="shift">Shift <em>c</em> = <output id="offset">707</output></label>
<input type="range" min="-800" max="800" value="707" id="shift">
<div class="result">Direct <output>0.665241</output><div><b></b></div></div>
<div class="result">Subtract the max <output>0.665241</output><div><b></b></div></div>
<figcaption>Figure 1. Each bar shows the third probability on a scale from 0 to 1. NaN means the calculation failed to produce a number.</figcaption>
</figure>
<script src="./repro/demo.js" defer></script>

## Why the shift cancels

In exact arithmetic, adding a finite constant $c$ to each score multiplies every exponential by the same factor $e^c$. That factor cancels.

$$
p_i(x+c)=\frac{e^{x_i} e^c}{\sum_j e^{x_j} e^c}=p_i(x).
$$

The catch is **when we cancel the factor**. If we evaluate the exponentials first, we can run out of floating-point range before we divide.

## Where it breaks

In JavaScript, `Math.log(Number.MAX_VALUE)` is about 709.78. At $c=707$, the largest term is $e^{709}$. Even the sum of all three terms, about $1.23 \times 10^{308}$, still fits.

At $c=708$, the largest score reaches 710. Now `Math.exp(710)` returns `Infinity`. Both the numerator and denominator overflow, so the final division is `Infinity / Infinity`.[^zero]

| Shift | Direct | Subtract the max |
| ---: | ---: | ---: |
| −800 | NaN | 0.665241 |
| 0 | 0.665241 | 0.665241 |
| 707 | 0.665241 | 0.665241 |
| 708 | NaN | 0.665241 |
| 800 | NaN | 0.665241 |

[^zero]: At −800, all three exponentials round to zero. The division becomes 0 / 0, which also produces NaN.

## Subtract the maximum

For every shift on the slider, subtracting the largest score gives us $[-2,-1,0]$. The largest exponential is exactly 1, and the other two lie between 0 and 1. The denominator must therefore lie between 1 and 3.

```js
function softmax3(x) {
  const max = Math.max(...x)
  const e = x.map(v => Math.exp(v - max))
  const sum = e.reduce((a, b) => a + b, 0)
  return e.map(v => v / sum)
}
```

> Subtracting the maximum cannot recover precision lost before softmax runs. Try `1e20 + 1 === 1e20` in the console. JavaScript already sees the two scores as equal.

## Reproduce the results

Save the [script behind Figure 1](./repro/demo.js) and run `node demo.js`. The columns give the shift, the direct result, and the result after subtracting the maximum. The table rounds each probability to six decimal places. The threshold of 708 depends on these scores and the number format.

For further analysis, see [Accurately computing the log-sum-exp and softmax functions](https://doi.org/10.1093/imanum/draa038) by Blanchard, Higham, and Higham.
