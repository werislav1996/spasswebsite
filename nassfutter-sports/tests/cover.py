"""Katalogmotiv aus der gerenderten Startszene in beiden Kataloggrössen."""
import base64
from browser import page, browser, ROOT, OUT, size, run, errors, pw, server
size(1600,900)
page.add_style_tag(content="""
nav,.hero button{display:none}
.hero{top:49%;left:2.8vw}
.hero .logo{font-size:8.35vw}
#menu{background:linear-gradient(to top,#0477aa50,transparent 21%,transparent 89%,#02599021)}
""")
run("document.fonts.ready")
run("qa.freeze()")
page.wait_for_timeout(200)
run("qa.freeze();qa.step(0)")
png=page.screenshot()
for width in (1600,720):
    data=page.evaluate("""async ([b64,width])=>{
      const pic=new Image()
      pic.src="data:image/png;base64,"+b64
      await pic.decode()
      const c=document.createElement('canvas')
      c.width=width;c.height=width*9/16
      const g=c.getContext('2d')
      g.imageSmoothingQuality='high'
      g.drawImage(pic,0,0,c.width,c.height)
      return c.toDataURL('image/webp',.94).split(',')[1]
    }""",[base64.b64encode(png).decode(),width])
    folder=ROOT/"assets"/"thumbnails"
    if width==720:folder=folder/"720"
    (folder/"nassfutter-sports.webp").write_bytes(base64.b64decode(data))
assert not errors,errors
browser.close()
pw.stop()
server.shutdown()
