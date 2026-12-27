"""Build the shop in Blender and bake its vertex colours into the offline game."""
import bpy, math, struct, json, base64, random
from pathlib import Path
from mathutils import Vector
from math import cos, sin, pi

root = Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(78)
scene = bpy.context.scene
colours, materials = [], []
verts, faces, paint = [], [], []
ink, cedar, red, oak, gilt, ivory = '251827','5b2524','cf3527','b65a32','ffbf47','fff2bc'
navy, slate, tile, blue, shadow = '1a2137','344663','536987','233966','161629'

def mat(c):
    if c not in colours:
        m = bpy.data.materials.new(c)
        m.diffuse_color = [((int(c[i:i+2],16)/255)**2.2) for i in (0,2,4)]+[1]
        materials.append(m)
        colours.append(c)
    return colours.index(c)

def part(points,sides,c):
    offset = len(verts)
    verts.extend((x,-z,y) for x,y,z in points)
    faces.extend(tuple(i+offset for i in side) for side in sides)
    paint.extend([mat(c)]*len(sides))

def finish(name):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    for m in materials: mesh.materials.append(m)
    mesh.polygons.foreach_set('material_index',paint)
    mesh.update()
    obj = bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(obj)
    verts.clear()
    faces.clear()
    paint.clear()

cube = [(0,1,2,3),(4,7,6,5),(0,4,5,1),(2,6,7,3),(0,3,7,4),(1,5,6,2)]
def box(x,y,z,w,h,d,c,a=0):
    part([(x+i*w*.5*cos(a)-j*h*.5*sin(a),y+i*w*.5*sin(a)+j*h*.5*cos(a),z+k*d*.5)
          for k in (1,-1) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],cube,c)

def rod(start,end,r,c,n=10,tail=None):
    a,b = Vector(start),Vector(end)
    axis = (b-a).normalized()
    u = axis.orthogonal().normalized()
    v = axis.cross(u)
    ring = [cos(i*2*pi/n)*u+sin(i*2*pi/n)*v for i in range(n)]
    points = [a+t*r for t in ring]+[b+t*(tail if tail!=None else r) for t in ring]
    sides = [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    sides += [tuple(reversed(range(n))),tuple(range(n,2*n))]
    part(points,sides,c)

def disc(x,y,z,r,d,c,n=16):
    rod((x,y,z-d/2),(x,y,z+d/2),r,c,n)

def paw(x,y,z,s,c):
    disc(x,y-.1*s,z,.19*s,.035,c)
    for k in range(4):
        a = (k-1.5)*.73
        disc(x+sin(a)*s*.28,y+cos(a)*s*.25,z,.072*s,.04,c,8)

# Stone foundation, cedar deck and a staggered approach.
box(0,.1,0,10.6,.55,6.9,'695c60')
for i in range(-6,7):
    box(i*.805,.41,0,.79,.16,6.94,oak)
box(0,.24,3.63,6,.4,.58,cedar)
box(0,.15,4.03,5.55,.25,.47,'b79b82')
for k in range(7):
    for j in range(-2,3):
        box(j*.89+.08*(k%2),.014,4.65+k*.74,.864,.07,.7,random.choice(['bdac9e','cdbba8','aa9390']))
finish('01 | 石板道と縁側')

box(0,2.49,-2.82,9.98,4.18,.32,cedar)
box(0,2.55,-2.64,8.8,3.65,.08,ink)
for i in range(-8,9):
    box(i*.52,2.3,-2.52,.06,3.63,.09,oak)
for s in (-1,1):
    box(s*4.85,2.55,0,.24,4.16,5.9,cedar)
    box(s*3.64,2.55,2.48,2.28,4.15,.18,'ffb44d')
    box(s*3.64,1,2.6,2.28,1.06,.15,cedar)
    for i in range(-4,5):
        box(s*3.64+i*.264,2.59,2.67,.053,3.98,.105,cedar)
        box(s*3.64+i*.264,1.04,2.69,.15,.89,.056,oak)
    for j in range(7):
        box(s*3.64,1.59+j*.42,2.7,2.29,.06,.12,cedar)
    for x in (s*4.89,s*2.44):
        box(x,2.56,2.8,.29,4.26,.37,red)
        box(x-.08,2.6,3,.04,3.54,.035,'ff8851')
        for y in (.62,4.3):
            box(x,y,2.8,.392,.33,.45,navy)
            box(x,y+.17,2.8,.41,.075,.46,gilt)
        for j in range(3):
            box(x,4.29+j*.19,2.9,.55+.38*j,.155,.78,cedar if j==1 else red)
box(0,1.02,2.47,4.81,1.21,1,cedar)
for i in range(-8,9):
    box(.272*i,1.015,3,.251,.98,.084,oak)
box(0,1.59,2.71,5.07,.19,1.34,'ed9858')
box(0,1.46,2.97,4.93,.075,.79,gilt)
disc(0,1.01,3.08,.432,.13,gilt)
disc(0,1.01,3.16,.377,.08,ink)
paw(0,1.02,3.215,1,gilt)
finish('02 | 朱塗りの柱と格子戸')

# Curved kirizuma roofs, individual ridge caps, under-eave brackets.
def roof(w,d,y,h):
    divisions = int(w/.31)
    def p(i,j):
        t = i/divisions
        return (t*w,y+h*(1-j)**1.54+.42*t**6*(.4+.6*j),j*d)
    for k in (-1,1):
        for i in range(-divisions,divisions):
            for j in range(5):
                a,b,c,e = [p(m,n/5) for m,n in [(i,j),(i+1,j),(i+1,j+1),(i,j+1)]]
                pts = [(x,Y,z*k) for x,Y,z in (a,b,c,e)]
                part(pts+[(x,Y-.16,z) for x,Y,z in pts],cube,slate if j%2==0 else '394d69')
                rod(pts[0],pts[3],.073,tile,6)
                if i==divisions-1: rod(pts[1],pts[2],.1,tile,6)
            x,Y,z=p(i,1)
            disc(x,Y,k*z,.099,.14,navy,8)
            disc(x,Y,k*(z+.078),.046,.028,'8498ac',8)
            a=p(i+1,1)
            for dy,r,c in [(-.142,.093,ink),(-.255,.043,gilt)]:
                rod((x,Y+dy,k*z),(a[0],a[1]+dy,k*z),r,c,4)
            if i%2==0: box(x,Y-.3,k*(d-.63),.16,.16,1.12,red)
    rod((-w,y+h+.07,0),(w,y+h+.07,0),.185,navy,10)
    for s in (-1,1):
        rod((s*(w-.8),y+h+.07,0),(s*(w+.12),y+h+.37,0),.19,slate,8)
        disc(s*w,y+h+.37,.07,.157,.29,gilt)
box(0,4.62,0,10.9,.29,6.43,cedar)
roof(6.03,3.95,4.95,1.24)
box(0,6.38,0,7.14,1.63,3.35,cedar)
box(0,6.58,1.7,7.15,1.11,.08,'ffb252')
for i in range(-13,14):
    box(i*.266,6.55,1.77,.12,1.06,.09,cedar)
for k in (-1,1):
    box(k*3.51,6.5,1.75,.22,1.28,.21,red)
    box(0,6.55+k*.41,1.83,7.8,.126,.14,red)
roof(4.56,2.53,7.26,1.11)
finish('03 | 二段瓦屋根')

def lantern(x,y,z,s):
    rod((x,y+s*.55,z),(x,4.68,z),.027,ink,6)
    rr = [.208,.312,.36,.374,.36,.312,.208]
    for i in range(6):
        h=y+(i-3)*.157*s
        rod((x,h,z),(x,h+.157*s,z),rr[i]*s,'ff4d28' if i in (0,5) else 'ff7834',12,rr[i+1]*s)
        rod((x,h-.012,z),(x,h+.01,z),rr[i]*s+.006,'ba2523',12)
    for k in (-1,1):
        rod((x,y+k*.445*s,z),(x,y+k*.555*s,z),.218*s,ink)
    rod((x,y-.56*s,z),(x,y-.87*s,z),.045*s,gilt,7,.08*s)
    paw(x,y,z+.38*s,.82*s,ink)

for s in (-1,1):
    lantern(3.68*s,3.31,3.52,1.31)
    lantern(5.19*s,3.83,3.45,.82)
for i in range(-2,3):
    x = i*.92
    box(x,4.075,3.06,.892,.97,.065,blue)
    box(x,3.69,3.1,.893,.052,.021,'85cad7')
    paw(x,4.095,3.12,.81,ivory)
box(0,4.57,3.02,5.38,.094,.13,oak)
box(0,5.175,4.11,5.71,1.43,.24,ink)
box(0,5.175,4.24,5.54,1.29,.06,gilt)
box(0,5.175,4.29,5.4,1.17,.084,'762324')
for s in (-1,1):
    for t in (-1,1):
        disc(2.53*s,5.175+.425*t,4.35,.055,.05,gilt)
finish('04 | 藍染暖簾と提灯')
font=bpy.data.fonts.load('C:/Windows/Fonts/msyhbd.ttc')
curve=bpy.data.curves.new('吼吼虎車舗','FONT')
curve.font=font
curve.body='吼吼虎车铺'
curve.space_character=1.09
curve.align_x='CENTER'
curve.align_y='CENTER'
curve.resolution_u=2
sign=bpy.data.objects.new('05 | 吼吼虎车铺',curve)
scene.collection.objects.link(sign)
sign.data.materials.append(materials[mat('fff0a0')])
sign.rotation_euler.x=pi/2
sign.location=(0,-4.37,5.175)
bpy.context.view_layer.update()
sign.scale=(4.67/sign.dimensions.x,)*3
bpy.context.view_layer.objects.active=sign
sign.select_set(True)
bpy.ops.object.convert(target='MESH')
sign.select_set(False)

for s in (-1,1):
    # Painted wheel rims, axle and spokes.
    x=s*3.75
    for z,r,c in [(3.1,.93,shadow),(3.26,.826,navy),(3.3,.677,gilt),(3.32,.61,ink)]:
        disc(x,1.28,z,r,.17,c,24)
    for i in range(6):
        box(x,1.28,3.435,1.23,.069,.062,gilt,i*pi/6)
    disc(x,1.28,3.48,.21,.14,red)
    disc(x,1.28,3.55,.136,.115,gilt)
    # Stone toro lanterns flanking entrance.
    x=s*5.38
    for y,w,h,c in [(.12,.98,.24,'6d6470'),(.32,.73,.18,'aaa0a1'),(.87,.416,1.1,'736b76'),(1.4,.89,.16,'b2a49e'),(1.77,.61,.68,'ffe587'),(2.14,1,.13,'777489')]:
        box(x,y,4.58,w,h,w,c)
    for i in (-1,1):
        box(x+i*.299,1.81,4.9,.068,.69,.066,slate)
    rod((x,2.2,4.58),(x,2.52,4.58),.78,slate,4,.19)
    rod((x,2.48,4.58),(x,2.78,4.58),.17,'858295',8,.035)
finish('06 | 車輪と石灯籠')

# Keep a freely orbitable, self-contained source file. Export directly from the scene.
scene.display.shading.color_type='MATERIAL'
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        space=area.spaces.active
        space.shading.color_type='MATERIAL'
        space.shading.show_cavity=True
        space.shading.cavity_type='BOTH'
        from mathutils import Euler
        space.region_3d.view_rotation=Euler((1.33,0,.32)).to_quaternion()
        space.region_3d.view_distance=20
        space.region_3d.view_location=(0,0,3.8)
bpy.data.fonts.remove(font)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'吼吼虎车铺.blend'),compress=True)
points, triangles = [], []
sun=Vector((-.48,-.65,.8)).normalized()
for ob in scene.objects:
    mesh=ob.data
    mesh.calc_loop_triangles()
    base=len(points)
    for v in mesh.vertices:
        x,y,z=ob.matrix_world@v.co
        points.append(struct.pack('<hhh',round(x*1000),round(z*1000),round(-y*1000)))
    for t in mesh.loop_triangles:
        n = ob.matrix_world.to_3x3()@t.normal
        shade = .76+max(0,n.normalized().dot(sun))*.34
        colour=colours.index(ob.material_slots[t.material_index].material.name)
        triangles.append(struct.pack('<HHHBB',*(base+i for i in t.vertices),colour,round(shade*200)))
payload = struct.pack('<H',len(points))+b''.join(points+triangles)
asset=json.dumps([colours,base64.b64encode(payload).decode('ascii')],separators=(',',':'))
page=root/'index.html'
html=page.read_text('utf8')
start=html.find('const tigerMesh=')
if start!=-1:
    end=html.index('\n',start)
    page.write_text(html[:start]+'const tigerMesh='+asset+';'+html[end:],encoding='utf8')
else:
    (root/'tools'/'tiger.json').write_text(asset,encoding='utf8')
print('Shop exported:',len(points),'vertices,',len(triangles),'triangles')
