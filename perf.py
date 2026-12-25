from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/tmp/chromium',args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
 p=b.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,offline=True)
 p.set_default_timeout(5000)
 p.on('pageerror',lambda e: print(e))
 p.goto(Path('Pereval.html').resolve().as_uri())
 p.wait_for_timeout(450)
 c=p.context.new_cdp_session(p)
 for rate in [1,4]:
  p.evaluate('onresize();run();s=start(7);gas=true')
  c.send('Emulation.setCPUThrottlingRate',{'rate':rate})
  print(rate,p.evaluate("""async()=>{let f=[],t=performance.now(),last=t;do{await new Promise(requestAnimationFrame);let n=performance.now();f.push(n-last);last=n}while(last-t<6500);return [f.length*1000/(last-t),f.sort((a,b)=>a-b)[floor(f.length*.95)],s.t,s.x,mode,renderer.getPixelRatio(),renderer.info.render.triangles]}"""))
