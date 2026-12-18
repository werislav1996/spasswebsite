"""Check the visible output of Rex.createDisplay after buffer and viewport changes."""
import base64
from playwright.sync_api import sync_playwright
from rex_browser import game_url, launch, monitor

# Change just the backing dimensions, then rotate twice. Repeat a size to
# check that transparent parts of the new frame erase the previous image.
sizes = [(320, 240, 1), (320, 240, .75), (240, 320, 1), (320, 240, 1), (320, 240, 1)]
red, green, blue = [255, 0, 0], [0, 255, 0], [0, 0, 255]

with game_url() as url, sync_playwright() as pw:
    for engine in ("webkit", "chrome", "firefox"):
        errors = []
        browser = launch(pw, engine)
        for alpha in (True, False):
            page = browser.new_page(viewport={"width": 320, "height": 240})
            monitor(page, errors)
            page.goto(url)
            direct = page.evaluate("""alpha=>{
              const panel=document.createElement('div'),canvas=document.createElement('canvas');
              panel.style.cssText='position:fixed;inset:0;z-index:99999;background:blue';
              canvas.style.cssText='display:block;width:100%;height:100%';
              panel.append(canvas);document.body.append(panel);
              const display=Rex.createDisplay(canvas,{alpha,antialias:true});
              const r=display.renderer;
              window.paintSample=(args)=>{
                const [width,height,scale,flip]=args;
                const w=width*scale,h=height*scale;
                if(canvas.width!==w||canvas.height!==h)r.setSize(w,h,false);
                r.setScissorTest(false);
                r.setClearColor(0x00ff00,alpha?0:1);r.clear();
                r.setScissor(flip?w/2:0,0,w/2,h);r.setScissorTest(true);
                r.setClearColor(0xff0000,1);r.clear();
                display.present();
                return canvas.width===w&&canvas.height===h;
              };
              return r.domElement===canvas;
            }""", alpha)
            if engine in ("chrome", "firefox"):
                assert direct, "Unexpected fallback on "+engine
            for i, (w, h, scale) in enumerate(sizes):
                page.set_viewport_size({"width": w, "height": h})
                page.wait_for_function("([w,h])=>innerWidth===w&&innerHeight===h", arg=[w,h])
                assert page.evaluate("paintSample", [w, h, scale, i%2])
                page.evaluate("async()=>{for(let i=0;i<4;i++)await new Promise(requestAnimationFrame)}")
                png = base64.b64encode(page.screenshot()).decode("ascii")
                colors = page.evaluate("""async data=>{
                  const image=new Image(); image.src='data:image/png;base64,'+data; await image.decode();
                  const c=document.createElement('canvas'),ctx=c.getContext('2d');
                  c.width=image.width;c.height=image.height;ctx.drawImage(image,0,0);
                  return [.25,.75].map(x=>[...ctx.getImageData(x*c.width,c.height/2,1,1).data].slice(0,3));
                }""",png)
                expected = [red, blue if alpha else green]
                if i % 2:
                    expected.reverse()
                # Allow 8-bit rounding during GPU and screenshot colour conversion.
                for pixel, target in zip(colors, expected):
                    assert max(abs(a-b) for a,b in zip(pixel, target)) <= 2, (engine, alpha, i, colors)
            print(engine, "alpha", alpha, "direct", direct, len(sizes), "frames OK", flush=True)
            page.close()
        assert not errors, errors
        browser.close()
