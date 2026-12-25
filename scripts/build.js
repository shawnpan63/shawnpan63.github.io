import fs from 'node:fs'
import MarkdownIt from 'markdown-it'
import footnote from 'markdown-it-footnote'
import { katex } from '@mdit/plugin-katex'
import hljs from 'highlight.js'
import { parse } from 'yaml'

const md = new MarkdownIt({
  html: true,
  highlight: (code, lang) => hljs.getLanguage(lang) ? hljs.highlight(code, {language:lang}).value : ''
}).use(footnote).use(katex, {throwOnError:true})
const esc = md.utils.escapeHtml
const read = path => fs.readFileSync(path,'utf8')
const write = (path, data) => fs.writeFileSync(path, data)
const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/
export function build(drafts=false) {
  const out = drafts ? '.preview' : 'dist'
  const site = JSON.parse(read('site.json'))
  const base = (process.env.SITE_URL || 'http://localhost:4321').replace(/\/$/,'')
  const posts = []
  for (const entry of fs.readdirSync('posts',{withFileTypes:true})) {
    if (!entry.isDirectory()) continue
    const slug = entry.name
    const dir = 'posts/'+slug
    const file = dir+'/index.md'
    if (!slugPattern.test(slug)) throw Error(dir)
    const parts = read(file).replaceAll('\r\n','\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
    if (!parts) throw Error(file+' is missing front matter')
    const {title, date, summary, draft, topic} = parse(parts[1])
    if (![title,summary,topic,date].every(x=>typeof x==='string' && x.trim()) ||
        typeof draft !== 'boolean' || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        new Date(date).toISOString().slice(0,10)!==date) throw Error(file+' has invalid metadata. Check title, summary, topic, date, and draft.')
    if (draft && !drafts) continue
    const env = {}
    const tokens = md.parse(parts[2],env)
    const toc = []
    tokens.forEach((token,i)=>{
      if (token.type==='heading_open' && token.tag==='h2') {
        const heading = tokens[i+1].content
        const id = heading.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-') || 'section'
        let key=id, n=1
        while (toc.some(t=>t.key===key)) key=id+'-'+(++n)
        token.attrSet('id',key)
        toc.push({key,heading})
      }
    })
    const body = md.renderer.render(tokens,md.options,env)
    posts.push({title,date,summary,topic,slug,dir,draft,body,toc})
  }
  posts.sort((a,b)=>b.date.localeCompare(a.date))
  fs.rmSync(out,{recursive:true,force:true})
  fs.mkdirSync(out)
  fs.cpSync('theme',out+'/theme',{recursive:true})
  for (const family of ['inter','jetbrains-mono']) {
    const source = 'node_modules/@fontsource-variable/'+family
    fs.copyFileSync(source+'/LICENSE',out+'/theme/'+family+'-LICENSE.txt')
    for (const style of ['normal','italic']) {
      const file = family+'-latin-wght-'+style+'.woff2'
      fs.copyFileSync(source+'/files/'+file,out+'/theme/'+file)
    }
  }
  const katexDir = 'node_modules/katex/dist/'
  fs.copyFileSync(katexDir+'katex.min.css',out+'/theme/katex.css')
  fs.cpSync(katexDir+'fonts',out+'/theme/fonts',{recursive:true})
  fs.copyFileSync('node_modules/highlight.js/styles/github.css',out+'/theme/code.css')
  function page(content,post) {
    const root = post ? '../../' : './'
    const name = esc(site.name)
    return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${post?esc(post.title)+' · ':''}${name}</title>
<meta name="description" content="${esc(post?.summary||site.description)}">
<link rel="preload" href="${root}theme/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="alternate" type="application/rss+xml" href="${root}feed.xml">
${(post?['katex','code','style']:['style']).map(s=>`<link rel="stylesheet" href="${root}theme/${s}.css">`).join('')}
</head><body><header><a class="brand" href="${root}"><i></i>${name}</a>
<nav><a href="${root}">Posts</a><a href="${root}feed.xml">RSS ↗</a></nav></header>
<main>${content}</main><footer>${esc(site.author||site.name)}<a href="#">Back to top ↑</a></footer></body></html>`
  }
  const meta = p=>`<div class="meta">${p.draft?'Draft · ':''}${esc(p.topic)} <time>${p.date}</time></div>`
  for (const p of posts) {
    const target=out+'/'+p.dir
    fs.mkdirSync(target,{recursive:true})
    for(const sub of ['assets','repro']) {
      if(fs.existsSync(p.dir+'/'+sub)) fs.cpSync(p.dir+'/'+sub,target+'/'+sub,{recursive:true})
    }
    const toc = p.toc.map(({key,heading})=>`<a href="#${key}">${esc(heading)}</a>`).join('')
    write(target+'/index.html',page(`<article>${meta(p)}<h1>${esc(p.title)}</h1>
<p class="lead">${esc(p.summary)}</p>${site.author?'<small>'+esc(site.author)+'</small>':''}
<div class="layout">${toc?'<aside>On this page'+toc+'</aside>':''}<section>${p.body}</section></div>
<a href="../../">← All posts</a></article>`,p))
  }
  write(out+'/index.html',page(`<div class="intro"><span>RESEARCH NOTES</span><h1>${esc(site.description)}</h1></div>
${posts.map(p=>`<a class="entry" href="./${p.dir}/">${meta(p)}<h2>${esc(p.title)} ↗</h2><p>${esc(p.summary)}</p></a>`).join('')||'No posts yet.'}`))
  write(out+'/feed.xml',`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><language>en</language><title>${esc(site.name)}</title><link>${esc(base)}/</link>
<description>${esc(site.description)}</description>
${posts.filter(p=>!p.draft).map(p=>`<item><title>${esc(p.title)}</title><link>${esc(base)}/${p.dir}/</link>
<guid>${esc(base)}/${p.dir}/</guid><pubDate>${new Date(p.date).toUTCString()}</pubDate><description>${esc(p.summary)}</description></item>`).join('\n')}
</channel></rss>`)
  console.log(out,posts.length,'posts')
  return out
}
if (import.meta.main) build()
