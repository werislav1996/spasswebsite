"""Blender 4.3 im Hintergrund. Lokales Modell für die beiden Docks und den Shuttle-Verkehr."""
import math
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
# Längsachse X mit Nase bei +8, Steuerbord +Y und Höhe Z. glTF dreht Y nach oben.
palette = dict(keel="172130", shell="a9afab", trim="485a6a", obsidian="10151b",
               enamel="e5692f", canopy="125271", gold="d39746", light="a9f4ff", burner="47ccff")
meshes = {name: bmesh.new() for name in palette}

def loft(mat, rings, edge=0.03):
    bm=meshes[mat]
    vs=[[bm.verts.new(p) for p in ring] for ring in rings]
    faces=[bm.faces.new(vs[0][::-1]),bm.faces.new(vs[-1])]
    for a,b in zip(vs,vs[1:]):
        for i in range(len(a)):
            faces.append(bm.faces.new([a[i-1],a[i],b[i],b[i-1]]))
    if edge:
        bmesh.ops.bevel(bm, geom=list(set(e for face in faces for e in face.edges)),
                        offset=edge, segments=1, affect='EDGES', clamp_overlap=True)

def hull(mat, sections, y=0, edge=.032):
    shape=[(-.76,-1),(.76,-1),(1,-.5),(1,.42),(.61,1),(-.61,1),(-1,.42),(-1,-.5)]
    loft(mat,[[(x,y+d*w,z+e*h) for d,e in shape] for x,z,w,h in sections],edge)

def panel(mat, points, bottom, top, edge=.024):
    loft(mat,[[(x,y,h) for x,y in points] for h in (bottom,top)],edge)

def block(mat,x,y,z,w,d,h,edge=.016):
    panel(mat,[(x-w/2,y-d/2),(x+w/2,y-d/2),(x+w/2,y+d/2),(x-w/2,y+d/2)],z-h/2,z+h/2,edge)

def engine(mat,x,length,y,z,a,b,detail=12):
    loft(mat,[[(p,y+rad*math.cos(i*math.tau/detail),z+rad*math.sin(i*math.tau/detail))
               for i in range(detail)] for p,rad in ((x,a),(x+length,b))],.008)

hull("keel",[(-6.45,1.94,1.26,.89),(-3.6,1.93,1.87,1.13),(2.1,1.96,1.43,.97),
             (5.6,1.71,1.15,.61),(7.96,1.49,.32,.29)],edge=.074)
hull("shell",[(-6.6,2.21,1.31,.66),(-3.6,2.18,1.9,.93),(-1.12,2.29,1.68,.91),
              (1.58,2.19,1.53,.81)],edge=.065)
hull("trim",[(1.63,2.15,1.52,.84),(4.67,2.01,1.27,.63),(7.96,1.55,.31,.25)])
hull("shell",[(4.71,2.21,1.23,.48),(6.7,1.79,.69,.32),(7.81,1.59,.43,.28)])
hull("enamel",[(6.4,2.16,.31,.064),(7.86,1.89,.13,.051)])
hull("keel",[(.09,2.9,1.14,.24),(1.58,3.04,1.12,.86),(3.12,3.02,.96,.67),(5.36,2.3,.72,.28)])
hull("canopy",[(.62,3.26,1.03,.18),(1.57,3.26,1.07,.59),(2.23,3.18,1.04,.57)])
hull("canopy",[(2.37,3.14,1,.58),(3.21,3.03,.97,.53),(4.99,2.55,.79,.27)])
for i in range(8):
    block("trim",-5.84+i*.52,0,3.02+.023*i,.4,1.74,.21)
    block("obsidian",-5.84+i*.52,0,3.13+.023*i,.23,1.44,.04,.005)
for s in (-1,1):
    def wing(mat,points,bot,top):
        panel(mat,[(x,y*s) for x,y in (points if s>0 else points[::-1])],bot,top)
    wing("keel",[(-6.6,1), (4.16,1),(-2.03,3.94),(-6.98,3.65)],1.48,1.85)
    wing("shell",[(-6.48,1.1),(3.67,1.13),(-2.22,3.9),(-6.76,3.53)],1.84,2.02)
    wing("enamel",[(-6.67,3.15),(-1.77,3.36),(-2.34,3.84),(-6.69,3.51)],1.63,2.08)
    wing("gold",[(-4.8,2.91),(-2.37,2.91),(-2.58,3.14),(-4.92,3.12)],2.025,2.064)
    # Feste Ausgleichsflosse mit diagonaler Vorderkante.
    loft("trim", [[(-6.94,s*3.12,1.8),(-4.02,s*3.12,1.8),(-4.02,s*3.32,1.8),(-6.94,s*3.32,1.8)],
                  [(-7.37,s*3.56,3.95),(-6.13,s*3.56,3.95),(-6.13,s*3.65,3.95),(-7.37,s*3.65,3.95)]])
    block("light",-6.8,s*3.6,3.95,.96,.115,.075)
    y=s*2.25
    engine("obsidian",-7.8,7.65,y,2.16,.79,.59)
    engine("burner",-7.86,.123,y,2.16,.65,.67)
    engine("light",-7.9,.05,y,2.16,.42,.44)
    engine("trim",-7.55,1.29,y,2.16,.82,.91)
    for i in range(5):
        engine("keel" if i%2==0 else "gold",-7.49+.24*i,.135,y,2.16,.87+.014*i,.86+.014*i)
    engine("shell",-6.24,3.19,y,2.16,.93,.95)
    engine("enamel",-3.01,.62,y,2.16,.965,.962)
    engine("trim",-2.37,2.84,y,2.16,.956,.69)
    engine("keel",.47,.32,y,2.16,.67,.71)
    engine("obsidian",.78,.07,y,2.16,.63,.6)
    engine("trim",.85,.32,y,2.16,.3,.13)
    for i in range(6):
        block("obsidian",-5.9+.43*i,y+s*.89,2.28,.24,.079,.32)
    for x in (-4.8,3.5):
        gy=s*(2.2 if x<0 else .72)
        block("keel",x,gy,.79,.4,.43,1.28,.045)
        block("trim",x,gy,.51,.59,.56,.67)
        block("obsidian",x,gy,.125,1.59,.83,.25)
        block("gold",x,gy,.27,1.33,.73,.12)
    hull("enamel",[(1.67,2.02,.16,.23),(3.96,1.96,.13,.22),(5.31,1.85,.075,.15)],1.34*s)
    block("light",5.34,1.31*s,1.9,.16,.15,.12)
    hull("trim",[(-3.2,1.35,.22,.36),(1.44,1.28,.23,.19)],3.32*s)
    engine("obsidian",1.4,2.36,3.32*s,1.27,.156,.117)
    engine("gold",3.36,.53,3.32*s,1.27,.21,.17)
    for i in range(4):
        block("keel",-1.03+i*.42,1.68*s,2.05,.21,.17,.62)

for name,bm in meshes.items():
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    mesh=bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=tuple((c/255)**2.2 for c in bytes.fromhex(palette[name]))+(1,)
    obj.data.materials.append(mat)
target = Path(__file__).resolve().parents[1]/"miaulennium"/"dominion"/"kestrel.glb"
bpy.ops.export_scene.gltf(filepath=str(target),export_format="GLB",export_yup=True,
                          export_normals=True,export_texcoords=False,export_animations=False)
print(target,target.stat().st_size)
