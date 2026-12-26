from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/tmp/chromium',args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
 p=b.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,offline=True)
 p.set_default_timeout(5000)
 p.on('pageerror',lambda e: print(e))
 p.goto(Path('Pereval.html').resolve().as_uri())
 p.get_by_text('В гараж').tap()
 p.wait_for_timeout(450)
 p.evaluate('()=>{crypto.getRandomValues=a=>{a[0]=1;return a}}')
 p.locator('.go').tap()
 c=p.context.new_cdp_session(p)
 c.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=300,y=760)]))
 p.wait_for_function('data.cash>=24',timeout=25000)
 c.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
 p.locator('#menu').tap()
 p.get_by_text('В гараж').tap()
 cash=p.evaluate('data.cash')
 p.get_by_text('Тяга').tap()
 p.reload()
 assert p.evaluate('[data.cash,data.L[0]]')==[cash-24,1]
 print('seed 1',cash,'purchase saved')
