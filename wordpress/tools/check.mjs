import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const base=process.env.WP_URL||'http://localhost:8186'
const b=await chromium.launch({args:['--no-sandbox']})
try{
 const p=await b.newPage({viewport:{width:1440,height:960}})
 p.setDefaultTimeout(10000)
 p.on('pageerror',e=>console.log('Page error',e.message))
 const visit=async(path)=>{const r=await p.goto(base+path,{waitUntil:'domcontentloaded'});assert.equal(r.status(),200);await p.evaluate(()=>document.fonts.ready)}
 const shot=async(name)=>{await sharp(await p.screenshot()).resize({width:960,withoutEnlargement:true}).png().toFile('/tmp/imazh-'+name+'.png')}
 await visit('/')
 await p.locator('.waves button').first().click()
 assert.equal(await p.locator('.waves button').first().getAttribute('aria-pressed'),'true')
 await shot('home')
 await p.setViewportSize({width:390,height:844})
 await shot('mobile')
 for(const url of ['/','/services/','/contact-2/','/تیم-ایماژ/','/my-account/','/blog/','/shop/']){
 await visit(url)
 console.log(url,await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('h1')?.textContent.trim(),document.title]))
 }
 await p.locator('ul.products li.product a').first().click()
 await p.locator('.single_add_to_cart_button').waitFor()
 await shot('book')
 await p.locator('.single_add_to_cart_button').click()
 await visit('/cart/')
 await shot('cart')
 await visit('/checkout/')
 await p.locator('#billing_first_name').waitFor()
 await p.waitForTimeout(1100)
 console.log('checkout',await p.locator('main').innerText(),await p.locator('main input,main select').evaluateAll(xs=>xs.map(el=>el.id)))
 await shot('checkout')
}finally{await b.close()}
