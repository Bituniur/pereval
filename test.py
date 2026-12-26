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
 p.get_by_text('В гараж').tap()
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
 p.evaluate('s.x=0;s.y=6;s.v=0;s.u=0;s.a=0;s.w=0;s.air=0')
 cash=p.evaluate('data.cash')
 p.wait_for_function('s.air>.22')
 assert p.evaluate('data.cash')==cash
 p.wait_for_function('s.air===0')
 p.wait_for_function('!s.pending')
 assert p.evaluate('data.cash')>cash
 seed=p.evaluate('s.seed')
 p.locator('#menu').tap()
 p.get_by_text('Новый заезд').tap()
 assert p.evaluate('s.seed')!=seed
 p.evaluate('s.y=-18')
 p.wait_for_function('mode=="dead"')
 p.get_by_text('В гараж').tap()
 p.evaluate('data.cash=30;screenMode("garage")')
 p.get_by_text('Тяга').tap()
 p.reload()
 p.get_by_text('В гараж').tap()
 assert p.evaluate('[data.cash,data.L[0]]')==[6,1]
 p.get_by_text('Полигон').tap()
 for j in range(50):
  p.select_option('#region',index=j%8)
  p.select_option('#trial',index=j)
  p.get_by_text('Испытать').tap()
  assert p.evaluate('[s.id,s.b]')==[j+1,j%8]
  p.evaluate('s.x=24;s.cx=24;s.y=road(s,24)+1;paint(s,data.L);screenMode("lab")')
 print('offline 50/50')
 assert not errors,errors
