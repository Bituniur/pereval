from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/tmp/chromium',args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
 p=b.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,offline=True)
 p.set_default_timeout(5000)
 p.on('pageerror',lambda e: print(e))
 p.goto(Path('Pereval.html').resolve().as_uri())
 p.wait_for_timeout(450)
 p.screenshot(path='/tmp/g.png')
 p.locator('.go').tap()
 c=p.context.new_cdp_session(p)
 def hold():
  c.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=300,y=760)]))
  p.wait_for_function('s.x>4')
  c.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
 hold()
 print(p.evaluate('[s.x,s.v,gas]'))
 p.screenshot(path='/tmp/r.png')
