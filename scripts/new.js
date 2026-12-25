import fs from 'node:fs'
const slug=process.argv[2]
if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug||'')) throw Error('Usage npm run new -- my-topic')
const dir='posts/'+slug
fs.mkdirSync('posts',{recursive:true})
fs.mkdirSync(dir)
for(const sub of ['assets','repro']) fs.mkdirSync(dir+'/'+sub)
const date=new Date().toLocaleDateString('sv-SE')
fs.writeFileSync(dir+'/index.md',fs.readFileSync('template.md','utf8').replace('YYYY-MM-DD',date))
console.log(dir+'/index.md')
