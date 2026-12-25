import browserSync from 'browser-sync'
import {watch} from 'chokidar'
import {build} from './build.js'
const dev = process.argv.includes('--drafts')
const bs = browserSync.create()
bs.init({server:build(dev),port:4321,listen:'127.0.0.1',ui:false,open:false,notify:false,online:false})
if(dev) watch(['site.json','theme','posts'],{ignoreInitial:true,awaitWriteFinish:{stabilityThreshold:150}}).on('all',()=>{
  try {build(true);bs.reload()} catch(e){console.error(e.message)}
})
