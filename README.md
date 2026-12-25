# shawnpan63

Personal blog on machine learning and systems engineering. [Read the blog](https://shawnpan63.github.io/).

**shawnpan63 is an English-only technical blog.** Write all posts, metadata, navigation, figures, captions, alt text, interactive controls, and code comments in English. Use English for repository documentation and new article templates as well.

Write in Markdown. Node.js builds static HTML, and GitHub Actions publishes the site to GitHub Pages when main changes. The sample article is public by default.

## Start writing

Use Node.js 24 or later. Run `npm ci` once after cloning.

```sh
npm ci
npm run new -- batch-invariance
npm run dev
```

Open [the local preview](http://127.0.0.1:4321/) and edit `posts/batch-invariance/index.md` beside it. Saving reloads the browser. Use the browser to check math and interactive figures. Restart the server after changing build scripts. Press Ctrl+C to stop it.

| Path | Purpose |
| --- | --- |
| site.json | Site name, optional byline, and introduction |
| template.md | Starting point for new drafts |
| posts/slug/index.md | Article source. Keep the slug stable after publication |
| posts/slug/assets/ | Figures, video, and interactive components |
| posts/slug/repro/ | Public scripts, raw results, and environment notes |
| theme/style.css | Typography, layout, and colors |
| scripts/ | Create, build, and preview posts |
| .github/workflows/pages.yml | Build pull requests and deploy main |
| .preview/ and dist/ | Generated files. Keep them out of Git |

## Rich text

Quote title, summary, and topic in the front matter. Use YYYY-MM-DD for date and true or false for draft. Dates control sorting only. A future date will not delay publication. Level-two headings generate the table of contents.

~~~~md
## A counterexample

An inline probability $p_i$ and a footnote.[^paper]

$$
p_i = \frac{e^{x_i}}{\sum_j e^{x_j}}
$$

```python
print("hello")
```

| Implementation | Latency (ms) |
| --- | ---: |
| Baseline | 12 |

![Latency by batch size](./assets/latency.svg)

<figure>
  <img src="./assets/latency.svg" alt="Latency stays flat at first, then rises with batch size">
  <figcaption>Figure 1. Specify hardware, units, trial count, and what the error bars measure.</figcaption>
</figure>

<details>
<summary>Experiment settings</summary>

List versions, random seeds, and commands here.

</details>

[Download the data](./repro/results.csv)

[^paper]: Author, year, section, and link to the original work.
~~~~

For interactive HTML, see the [softmax article](posts/softmax-shift/index.md) and its [shared browser and Node.js script](posts/softmax-shift/repro/demo.js). Include a static table of key results for readers with scripts disabled. Include only trusted code. Use relative paths such as ./assets/, ./repro/, and ../other-slug/ to support project sites.

## Editorial checklist

1. Open with a reproducible puzzle. Specify the inputs, expected behavior, and observation. See [Thinking Machines on inference determinism](https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/).
2. Design a test that distinguishes competing explanations. Separate measurements from inferences.
3. Compare fairly. Report hardware, versions, warmup, timing, and synchronization. For training runs, fix the budget and report variation across trials. Link figures to logs as in [Muon](https://kellerjordan.github.io/posts/muon/).
4. Explain tradeoffs, failure cases, and limits. Give long posts descriptive headings and move configuration details to an appendix. See [Anthropic on multi-agent research](https://www.anthropic.com/research/multi-agent-research-system).
5. Reproduce the key numbers in a clean environment. Check English copy, mobile layout, equations, links, figures, and footnotes. Date substantive corrections and preserve URLs.

## Deployment

The [Pages workflow](.github/workflows/pages.yml) builds pull requests and publishes the contents of dist/ when main changes. In [Pages settings](https://github.com/shawnpan63/shawnpan63.github.io/settings/pages), select GitHub Actions as the publishing source. Check the [workflow runs](https://github.com/shawnpan63/shawnpan63.github.io/actions/workflows/pages.yml) for deployment status.

Stop the development server before running `npm run preview` to review the production build. Use `npm run build` to build without serving. RSS uses localhost locally and the Pages URL in deployment.

**Drafts committed to a public repository are public.** The draft flag controls website and RSS visibility only. Keep private work outside the public repository. The build copies entire assets and repro directories for published posts. Check for private data, credentials, and image metadata.

## Publish a post

Check the date, set draft to false, and run `npm run preview`. Commit the article and push to main, or open a pull request for review. Merging deploys the site. To withdraw a post, set draft to true and push again. Git history remains available.

```sh
git add posts/batch-invariance
git diff --cached --stat
git commit -m "Publish batch invariance experiment"
git push
```
