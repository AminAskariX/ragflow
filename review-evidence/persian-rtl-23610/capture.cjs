const path=require('node:path'),fs=require('node:fs'),esbuild=require('esbuild'),{chromium}=require('playwright-core');
const core=require('@sparticuz/chromium');
const root=process.cwd();
async function bundle(variant){
 const src=path.join(root,variant==='before'?'before-src':'web/src');
 const result=await esbuild.build({entryPoints:['fixture.tsx'],bundle:true,write:false,platform:'browser',format:'iife',jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'},loader:{'.css':'empty'},plugins:[{name:'source-alias',setup(build){
  build.onResolve({filter:/^@\//},args=>{const rel=args.path.slice(2);return build.resolve(path.join(src,rel.startsWith('ee/')?'ee-stub/'+rel.slice(3):rel),{resolveDir:src,kind:args.kind})});
  build.onResolve({filter:/^\.\/banner-carousel$/},()=>({path:'fixture-carousel',namespace:'fixture'}));
  build.onLoad({filter:/.*/,namespace:'fixture'},()=>({contents:'export function BannerCarousel(){return null}',loader:'js'}));
 }}]});return result.outputFiles[0].text;
}
(async()=>{
 for(const variant of ['before','after']){
  const browser=await chromium.launch({headless:true,executablePath:await core.executablePath(),args:core.args});
  const page=await browser.newPage({viewport:{width:1000,height:680},deviceScaleFactor:1});
  await page.setContent('<html><head><meta charset="utf-8"><style>'+fs.readFileSync('fixture.css','utf8')+'</style></head><body><div class="fixture-caption"><span>RAGFlow · Isolated component evidence (fixture styles)</span><span>'+variant.toUpperCase()+' · fa</span></div><main class="fixture-area"><div id="app"></div></main></body></html>');
  await page.addScriptTag({content:await bundle(variant)});
  await page.locator('h1').waitFor();
  const banner=await page.locator('h1').getAttribute('dir');
  if(banner!==(variant==='before'?'ltr':'rtl'))throw new Error('banner mismatch '+variant+':'+banner);
  await page.screenshot({path:'evidence/'+variant+'-banner.png'});
  await page.evaluate(()=>window.showPortal());
  await page.getByRole('radiogroup').waitFor();
  const radio=await page.getByRole('radiogroup').getAttribute('dir'),select=await page.getByRole('combobox').getAttribute('dir');
  if(radio!==(variant==='before'?'ltr':'rtl')||select!==radio)throw new Error('modal mismatch '+variant+':'+radio+','+select);
  await page.screenshot({path:'evidence/'+variant+'-portal-modal.png'});
  // Same live DOM root must follow the language switch.
  await page.evaluate(()=>window.switchEnglish());
  await page.waitForFunction(()=>document.querySelector('[role=radiogroup]')?.getAttribute('dir')==='ltr');
  console.log(variant,'banner='+banner,'radio='+radio,'select='+select,'English switch=ltr');
  await browser.close();
 }
})().catch(e=>{console.error(e);process.exit(1)});
