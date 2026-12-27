import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const base=process.env.WP_URL||'http://localhost:8186'
const b=await chromium.launch({args:['--no-sandbox']})
try{
 const p=await b.newPage({viewport:{width:1440,height:960}})
 p.setDefaultTimeout(10000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const visit=async(path)=>{const r=await p.goto(base+path,{waitUntil:'domcontentloaded'});assert.equal(r.status(),200);await p.evaluate(()=>document.fonts.ready)}
 const shot=async(name)=>{await sharp(await p.screenshot()).resize({width:960,withoutEnlargement:true}).png().toFile('/tmp/imazh-'+name+'.png')}
 await visit('/')
 await p.locator('.waves button').first().click()
 assert.equal(await p.locator('.waves button').first().getAttribute('aria-pressed'),'true')
 await shot('home')
 await p.setViewportSize({width:390,height:844})
 await shot('mobile')
 await p.evaluate(()=>window.scrollTo(0,600))
 assert.equal(await p.locator('.mast').evaluate(el=>el.getBoundingClientRect().top),0)
 await p.click('.toggleNav')
 await p.locator('.expand').first().click()
 await p.locator('.expanded .sub-menu').waitFor()
 await visit('/erp/')
 await p.click('.courseDetail .btn')
 await p.waitForURL('**/contact-2/**')
 assert.equal(await p.inputValue('#request select'),'دوره‌ها')
 assert.match(await p.inputValue('#request textarea'),/ERP/)
 await visit('/category/رویدادها/')
 await p.click('.eventLead')
 await p.locator('.gallery a').first().click()
 await p.locator('.photoViewer[open]').waitFor()
 await p.keyboard.press('ArrowLeft')
 await p.keyboard.press('Escape')
 for(const url of ['/','/دوره-ها/','/services/','/contact-2/','/تیم-ایماژ/','/my-account/','/blog/','/shop/']){
 await visit(url)
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),390,url)
 assert.ok(await p.locator('h1').first().textContent())
 }
 await p.locator('ul.products li.product a').first().click()
 await p.locator('.single_add_to_cart_button').waitFor()
 await shot('book')
 await p.locator('.jacket').click()
 await p.locator('.photoViewer[open]').waitFor()
 await p.keyboard.press('Escape')
 await p.click('button[aria-label="افزایش تعداد"]')
 assert.equal(await p.inputValue('.qty'),'2')
 await p.click('button[aria-label="کاهش تعداد"]')
 assert.equal(await p.inputValue('.qty'),'1')
 await p.locator('.single_add_to_cart_button').click()
 await visit('/cart/')
 await shot('cart')
 await visit('/checkout/')
 await p.locator('#billing_first_name').waitFor()
 await p.waitForTimeout(1100)
 assert.deepEqual(errors,[])
 console.log('Navigation, galleries, courses, product and checkout passed.')
 await shot('checkout')
}finally{await b.close()}
