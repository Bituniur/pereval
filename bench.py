from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/tmp/chromium',args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
 p=b.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,offline=True)
 p.set_default_timeout(5000)
 errors=[]
 p.on("console",lambda m:errors.append(m.text) if m.type=="error" else None)
 p.on('pageerror',lambda e: print(e))
 import sys
 p.add_init_script('window.raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=()=>0')
 p.goto(Path(sys.argv[1] if len(sys.argv)>1 else 'Pereval.html').resolve().as_uri())
 print(b.version,p.evaluate("""()=>{let gl=renderer.getContext();return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}"""))
 for gpu in [False,True,True]:
  print(p.evaluate("""async gpu=>{
   let render=renderer.render,submit=0,prep=0,physics=0,frames=[],now=()=>performance.now()
   renderer.render=function(...args){if(gpu){let t=now();render.apply(this,args);submit+=now()-t}}
   run();s=start(7);renderer.setPixelRatio(.8)
   let last=now()
   for(let j=0;j<100;j++){
    await new Promise(raf)
    if(j==10){submit=prep=physics=0;last=now()}
    let a=now()
    for(let i=0;i<7;i++)tick(s,1,data.L,award)
    let b=now(),u=submit
    paint(s,data.L)
    physics+=b-a;prep+=now()-b-(submit-u)
    if(j>=10){let end=now();frames.push(end-last);last=end}
   }
   renderer.render=render
   return {gpu,fps:90000/frames.reduce((a,b)=>a+b),p95:frames.sort((a,b)=>a-b)[85],physics:physics/90,prep:prep/90,submit:submit/90,x:s.x,draws:renderer.info.render.calls,tri:renderer.info.render.triangles}
  }""",gpu))
 assert not errors,errors
