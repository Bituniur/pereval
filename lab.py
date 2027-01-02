from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/tmp/chromium',args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
 p=b.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,offline=True)
 p.set_default_timeout(5000)
 errors=[]
 p.on("console",lambda m:errors.append(m.text) if m.type=="error" else None)
 p.on('pageerror',lambda e: print(e))
 p.goto(Path('Pereval.html').resolve().as_uri())
 p.get_by_text('Испытания V4').tap()
 p.screenshot(path='/tmp/menu.png')
 for i in [0,6,7,8,9,10,11,1,2,3,4,5]:
  p.select_option('#drill',index=i)
  p.select_option('#tune',index=i%6)
  p.get_by_text('На старт →').tap()
  assert p.evaluate('[s.id,ready]')==[51+i,True]
  p.locator('#rate').tap()
  p.locator('#startRig').tap()
  p.wait_for_function('s.t>.06')
  if i==0:
   p.screenshot(path='/tmp/start.png')
   p.get_by_text('↻ Снова').tap()
   assert p.evaluate('ready&&s.t==0')
  p.get_by_text('Тесты',exact=True).tap()
 assert p.evaluate('data.cash===0 && data.best===0')
 assert not errors,errors
 print('12 ready, start, slow motion, restart, no save changes')
