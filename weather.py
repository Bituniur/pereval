from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/tmp/chromium',args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
 p=b.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,offline=True)
 p.set_default_timeout(5000)
 errors=[]
 p.on("console",lambda m:errors.append(m.text) if m.type=="error" else None)
 p.on('pageerror',lambda e: errors.append(e.stack))
 p.goto(Path('Pereval.html').resolve().as_uri())
 for i in range(4):
  p.select_option('#weather',index=i+1)
  p.locator('.go').tap()
  assert p.evaluate('season(s,0)')==i
  p.wait_for_timeout(450)
  p.screenshot(path='/tmp/weather%d.png'%i)
  p.locator('#menu').tap()
  p.get_by_text('В гараж').tap()
 assert not errors,errors
 print('4 seasons OK')
