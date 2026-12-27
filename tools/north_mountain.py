"""Build the North Mountain landmarks in Blender and bake vertex colours into the game.

Run:
  blender --background --factory-startup -P tools/north_mountain.py
"""
import bpy, math, struct, json, base64, random
from pathlib import Path
from mathutils import Vector
from math import cos, sin, pi, sqrt, atan2

root = Path(__file__).resolve().parents[1]
layout = json.loads((root / 'tools' / 'north_layout.json').read_text('utf8'))
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(724)
scene = bpy.context.scene

# ---------------------------------------------------------------------------
# Low level vertex-colour mesh builder. Coordinates are game units:
# x = east, y = up, z = south; they are packed back into the game unchanged.
# ---------------------------------------------------------------------------
colours, materials = [], []
def mat(c):
    if c not in colours:
        m = bpy.data.materials.new(c)
        m.diffuse_color = [((int(c[i:i+2],16)/255)**2.2) for i in (0,2,4)] + [1]
        materials.append(m); colours.append(c)
    return colours.index(c)

verts, faces, paint = [], [], []
def part(points, sides, c):
    offset = len(verts)
    verts.extend((x, -z, y) for x,y,z in points)
    faces.extend(tuple(i+offset for i in side) for side in sides)
    paint.extend([mat(c)]*len(sides))

def finish(name):
    if not verts: return
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    for m in materials: mesh.materials.append(m)
    mesh.polygons.foreach_set('material_index', paint)
    mesh.update()
    ob = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(ob)
    verts.clear(); faces.clear(); paint.clear()

cube = [(0,1,2,3),(4,7,6,5),(0,4,5,1),(2,6,7,3),(0,3,7,4),(1,5,6,2)]

def box(x,y,z,w,h,d,c,a=0):
    ca,sa = cos(a),sin(a)
    pts = []
    for k in (1,-1):
        for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]:
            lx,lz = i*w*.5,k*d*.5
            pts.append((x+lx*ca+lz*sa, y+j*h*.5, z-lx*sa+lz*ca))
    part(pts, cube, c)

def rod(start,end,r,c,n=8,tail=None):
    a,b = Vector(start),Vector(end)
    axis = (b-a).normalized()
    u = axis.orthogonal().normalized()
    v = axis.cross(u)
    ring = [cos(i*2*pi/n)*u+sin(i*2*pi/n)*v for i in range(n)]
    pts = [a+t*r for t in ring] + [b+t*(tail if tail!=None else r) for t in ring]
    sides = [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    sides += [tuple(reversed(range(n))), tuple(range(n,2*n))]
    part([tuple(p) for p in pts], sides, c)

def disc(x,y,z,r,d,c,n=14):
    rod((x,y,z-d/2),(x,y,z+d/2),r,c,n)

def ball(x,y,z,rx,ry,rz,c,seg=10,rings=5):
    pts = [(x,y+ry,z)]
    for i in range(1,rings):
        th = pi*i/rings; rr = sin(th); yy = cos(th)*ry
        for j in range(seg):
            a = 2*pi*j/seg
            pts.append((x+rx*rr*sin(a), y+yy, z+rz*rr*cos(a)))
    bot = len(pts); pts.append((x,y-ry,z))
    sides = []
    for j in range(seg):
        sides.append((0,1+j,1+(j+1)%seg))
        sides.append((bot,1+(rings-2)*seg+(j+1)%seg,1+(rings-2)*seg+j))
    for i in range(rings-2):
        a0=1+i*seg; b0=a0+seg
        for j in range(seg):
            sides.append((a0+j,a0+(j+1)%seg,b0+(j+1)%seg,b0+j))
    part(pts, sides, c)

def multi(points, sides, c):
    part(points, sides, c)

# Shared palette -------------------------------------------------------------
ink='202033'; stone='747c88'; stone_d='59616d'; stone_l='a2aab2'
wood='8a5738'; wood_d='513225'; wood_l='c18855'; cream='f7e9c6'
roof='2b5266'; roof_d='1c3b4e'; roof_l='3e6d7d'; trim='7cd9df'
gold='ffc94d'; gold_l='ffe894'; red='d23c2d'; red_d='962a24'
snow='f2fbff'; pine='1c6265'; pine_d='14494f'; pine_l='2e7d79'
ocean='64d4df'; grey='8c97a3'

def roof_x(cx,cz,y,w,d,h):
    """Gabled tiled roof, ridge along x, centred at (cx,cz)."""
    divisions=max(4,int(w/.42)); rows=4
    def P(i,j,k):
        t=i/divisions; v=j/rows
        Y=y+h*(1-v)**1.55+.36*t**6*(.4+.6*v)
        return (cx+t*w,Y,cz+k*d*v)
    for k in (-1,1):
        for i in range(-divisions,divisions):
            for j in range(rows):
                a,b,c,e=[P(i+a,j+b,k) for a,b in [(0,0),(1,0),(1,1),(0,1)]]
                part([a,b,c,e],[(0,1,2,3)],roof if j%2==0 else roof_d)
        for i in range(-divisions,divisions+1,2):
            a,b=P(i,0,k),P(i,rows,k)
            rod((a[0],a[1]+.04,a[2]),(b[0],b[1]+.04,b[2]),.034,roof_l,5)
        a,b=P(-divisions,rows,k),P(divisions,rows,k)
        rod((a[0],a[1]+.03,a[2]),(b[0],b[1]+.03,b[2]),.075,trim,5)
    rod((cx-w,y+h+.07,cz),(cx+w,y+h+.07,cz),.14,roof_d)
    for s in (-1,1):
        rod((cx+s*(w-.85),y+h+.07,cz),(cx+s*(w+.16),y+h+.35,cz),.14,roof_d)
        ball(cx+s*(w+.16),y+h+.35,cz,.16,.19,.16,gold,8,4)

def stone_lantern(x,y,z,s=1.0):
    w=min(1.0,s)
    box(x,y+.11,z,.74*w,.22,.74*w,stone_d)
    box(x,y+.36,z,.45*w,.28,.45*w,stone)
    box(x,y+.69,z,.28*w,.42,.28*w,stone_d)
    box(x,y+.98,z,.52*w,.30,.52*w,'6d7680')
    for sx in (-1,1):
        box(x+sx*.265*w,y+.98,z,.04,.20,.28*w,'ffe07a')
        box(x,y+.98,z+sx*.265*w,.28*w,.20,.04,'ffe07a')
    ball(x,y+1.29,z,.43*w,.16,.43*w,stone_l,8,4)
    ball(x,y+1.48,z,.16*w,.14,.16*w,stone,8,4)
    ball(x,y+1.65,z,.06*w,.11,.06*w,gold,6,4)

def snow_pine(t):
    x,y,z=t['x'],t['y'],t['z']; s=t.get('s',1)
    rod((x,y-.5,z),(x+.12*s,y+3.2*s,z),.36*s,wood_d,8,.2*s)
    for dx in (-.55,.5):
        rod((x+.1*s,y+2.0*s,z),(x+dx*s,y+3.5*s,z-.1*s),.15*s,wood_d,6,.07*s)
    tiers=[(2.7,2.55,1.05),(4.3,2.2,.98),(5.8,1.8,.88),(7.1,1.38,.78)]
    for i,(cy,rad,ry) in enumerate(tiers):
        ox=.25*s*sin(i*1.7); oz=.2*s*cos(i*1.3)
        ball(x+ox,y+cy*s,z+oz,rad*s,ry*s,rad*s,pine if i%2 else pine_d,10,5)
        ball(x+ox,y+(cy+.43*ry)*s,z+oz,rad*.87*s,ry*.55*s,rad*.87*s,snow,10,4)
        for j in (-1,1):
            ball(x+ox+j*rad*.62*s,y+cy*s+.08*s,z+oz+.34*s,rad*.44*s,ry*.45*s,rad*.5*s,pine_l if j>0 else pine,8,4)
    ball(x+.12*s,y+8.1*s,z,.48*s,.25*s,.48*s,snow,10,4)

def rock(t):
    x,y,z=t['x'],t['y']-.24,t['z']
    s=random.uniform(.85,1.45)
    ball(x,y+.5*s,z,1.42*s,.92*s,1.18*s,stone,8,4)
    ball(x+.82*s,y+.28*s,z-.3*s,.77*s,.58*s,.71*s,stone_d,7,4)
    ball(x-.6*s,y+.22*s,z+.4*s,.64*s,.48*s,.6*s,stone_l,7,4)
    ball(x+.05*s,y+1.13*s,z+.02*s,.94*s,.23*s,.8*s,snow,8,3)

def trail_sign(anchor,label,width=3.3):
    x,y,z=anchor['x'],anchor['y']-.24,anchor['z']
    for s in (-1,1):
        rod((x+s*width*.34,y,z),(x+s*width*.34,y+2.72,z),.115,wood_d,7)
        ball(x+s*width*.34,y+2.76,z,.14,.14,.14,gold,7,4)
    box(x,y+2.36,z,width+.4,.92,.16,wood_d)
    box(x,y+2.84,z,width+.52,.12,.28,roof_d)
    box(x,y+1.88,z,width+.2,.08,.24,gold)
    sign_label(label,x,y+2.36,z+.105,width*.82)

font=None
def sign_label(body,x,y,z,width,color=gold_l):
    global font
    if font is None: font=bpy.data.fonts.load('C:/Windows/Fonts/msyhbd.ttc')
    curve=bpy.data.curves.new('Sign '+body,'FONT'); curve.font=font; curve.body=body
    curve.space_character=1.03; curve.align_x='CENTER'; curve.align_y='CENTER'; curve.resolution_u=2
    ob=bpy.data.objects.new('Sign | '+body,curve); scene.collection.objects.link(ob)
    ob.data.materials.append(materials[mat(color)])
    ob.rotation_euler.x=pi/2
    ob.location=(x,-z,y)
    bpy.context.view_layer.update()
    if ob.dimensions.x:
        ob.scale=(width/ob.dimensions.x,)*3
    for o in list(bpy.context.selected_objects): o.select_set(False)
    bpy.context.view_layer.objects.active=ob; ob.select_set(True)
    bpy.context.view_layer.update()
    bpy.ops.object.convert(target='MESH')
    ob.select_set(False)

def sign_post(anchor,label,width=3.3):
    trail_sign(anchor,label,width)

# ---------------------------------------------------------------------------
# 01 - Trailhead station (west of the outbound trail)
# ---------------------------------------------------------------------------
st=layout['station']; sx,sy,sz=st['x'],st['y'],st['z']; top=sy+.56
box(sx,sy+.12,sz,8.5,.86,7.25,stone_d)
box(sx,sy+.47,sz,8.72,.20,7.45,stone_l)
for i in range(3):
    box(sx+4.42+i*.43,sy+.37-i*.14,sz,.55,.30,3.1,stone)
# posts and beams
for px in (-3.22,3.22):
    for pz in (-2.62,2.62):
        rod((sx+px,top,sz+pz),(sx+px,top+2.7,sz+pz),.14,wood_d,8)
box(sx-.1,top+.05,sz,6.7,.12,5.5,wood_l)
box(sx-3.22,top+1.42,sz,.18,2.68,5.6,wood)
for s in (-1,1):
    zz=sz+s*2.67
    box(sx-.2,top+1.3,zz,6.2,2.35,.15,cream)
    box(sx-.2,top+.64,zz+s*.025,6.2,.78,.10,wood)
    for px in (-3.15,-1.05,1.05,3.15):
        box(sx+px,top+1.42,zz+s*.04,.15,2.38,.11,wood_d)
    for yy in (1.08,2.2):
        box(sx-.2,top+yy,zz+s*.04,6.15,.10,.11,wood_d)
    box(sx-.35,top+1.58,zz+s*.09,2.05,.98,.07,'ffd176' if s>0 else '7d5b4a')
    for j in range(4):
        box(sx-1.25+j*.6,top+1.58,zz+s*.135,.075,1.02,.05,wood_d)
    box(sx-.35,top+1.58,zz+s*.14,2.12,.075,.05,wood_d)
# warm back wall and bars
box(sx-3.1,top+1.42,sz,.06,1.35,3.15,'ffd176')
for pz in [-2.35,-1.78,-1.21,-.64,-.07,.5,1.07,1.64,2.21]:
    box(sx-3.045,top+1.42,sz+pz,.06,1.8,.065,wood_d)
    box(sx-3.07,top+.75,sz+pz,.07,.09,.05,wood)
# shop counter
box(sx+2.4,top+.63,sz,.62,1.05,4.3,wood)
box(sx+2.78,top+1.22,sz,.76,.13,4.55,cream)
box(sx+2.39,top+.24,sz,.56,.10,4.1,wood_d)
# door curtains
for i,pz in enumerate([-2.42,-1.35,-.28,.79,1.86]):
    box(sx+3.28,top+2.12,sz+pz,.08,.78,1.0,[ocean,cream,red,roof_l,gold][i%5])
box(sx+3.27,top+2.56,sz,.1,.13,5.25,wood_d)
# gables under the roof
for s in (-1,1):
    px=sx+s*3.20
    part([(px,top+2.94,sz-2.62),(px,top+2.94,sz+2.62),(px,top+4.12,sz)],[(0,1,2)],cream)
    box(px,top+3.22,sz,.08,.12,3.0,wood_d)
roof_x(sx,sz,top+2.92,4.55,3.6,1.2)
# paper lanterns at the entrance
for pz in (-2.32,2.32):
    rod((sx+3.5,top+2.7,sz+pz),(sx+3.5,top+2.42,sz+pz),.035,gold,5)
    ball(sx+3.5,top+2.08,sz+pz,.24,.35,.24,'ff5b3e',10,5)
    for yy in (-.27,.27): box(sx+3.5,top+2.08+yy,sz+pz,.3,.07,.3,gold)
# a little firewood stack behind
for i in range(4):
    for j in range(2):
        rod((sx-3.6,top+.18+j*.18,sz-2.2+i*.34),(sx-3.6,top+.18+j*.18,sz-1.95+i*.34),.085,wood,6)
# potted shrubs at the front step
for pz in (-2.9,2.9):
    ball(sx+4.1,top+.48,sz+pz,.42,.4,.42,pine_l,8,4)
    box(sx+4.1,top+.13,sz+pz,.67,.26,.67,wood_d)
finish('01 | 北山驿站')

# ---------------------------------------------------------------------------
# 02 - Listening Pine Pavilion, on the west high ridge
# ---------------------------------------------------------------------------
pv=layout['pavilion']; px,pz=pv['x'],pv['z']; gy=pv['y']-.24
rod((px,gy-.75,pz),(px,gy+.28,pz),3.55,stone_d,8)
rod((px,gy+.28,pz),(px,gy+.45,pz),3.28,wood_l,8)
# entry steps facing the trail (roughly east-south-east)
for i in range(3):
    box(px+3.55+i*.4,gy+.18-i*.11,pz-1.15,.5,.24,1.8,stone_l)
# pillars
posts=[]
for i in range(8):
    a=2*pi*i/8
    x=px+2.65*sin(a); z=pz+2.65*cos(a)
    posts.append((x,z))
    rod((x,gy+.45,z),(x,gy+3.32,z),.16,red_d,8)
    box(x,gy+.62,z,.38,.12,.38,gold)
# ring beam
for i in range(8):
    a=posts[i]; b=posts[(i+1)%8]
    rod((a[0],gy+3.24,a[1]),(b[0],gy+3.24,b[1]),.14,wood_d,7)
    if i!=2:
        rod((a[0],gy+1.0,a[1]),(b[0],gy+1.0,b[1]),.055,wood_d,6)
        rod((a[0],gy+1.36,a[1]),(b[0],gy+1.36,b[1]),.045,wood,6)
# little bench and bell
box(px-1.25,gy+.78,pz,.45,.12,2.4,wood)
rod((px-1.38,gy+.45,pz-1.0),(px-1.38,gy+.75,pz-1.0),.11,wood_d,6)
rod((px-1.38,gy+.45,pz+1.0),(px-1.38,gy+.75,pz+1.0),.11,wood_d,6)
rod((px,gy+3.55,pz),(px,gy+3.05,pz),.04,gold,6)
rod((px,gy+2.54,pz),(px,gy+3.05,pz),.34,'c88d36',10,.2)
ball(px,gy+2.45,pz,.13,.13,.13,gold_l,8,4)
# two-tier octagonal tiled roof
rod((px,gy+3.22,pz),(px,gy+4.28,pz),4.25,roof,8,.92)
rod((px,gy+4.15,pz),(px,gy+5.04,pz),2.74,roof_d,8,.55)
for i in range(8):
    a=2*pi*i/8; b=2*pi*(i+1)/8
    x1=px+4.23*sin(a); z1=pz+4.23*cos(a); x2=px+4.23*sin(b); z2=pz+4.23*cos(b)
    rod((x1,gy+3.24,z1),(x2,gy+3.24,z2),.095,gold,6)
    ball(x1,gy+3.36,z1,.17,.18,.17,gold,8,4)
    ball(px+2.74*sin(a),gy+4.16,pz+2.74*cos(a),.11,.12,.11,trim,7,4)
rod((px,gy+4.96,pz),(px,gy+6.02,pz),.26,gold,7,.045)
ball(px,gy+5.12,pz,.32,.21,.32,gold_l,9,4)
ball(px,gy+5.85,pz,.12,.17,.12,red,8,4)
# banners
for a,c in [(0.7,red),(2.05,ocean),(3.5,gold),(5.1,cream)]:
    x=px+3.55*sin(a); z=pz+3.55*cos(a)
    box(x,gy+2.7,z,.07,.95,.47,c,.35)
finish('02 | 听松亭')

# ---------------------------------------------------------------------------
# 03 - Beishan Shrine on the eastern terrace
# ---------------------------------------------------------------------------
bx,by,bz=52.0,43.60,-185.0
# tall retaining terrace following the mountain slope
box(bx,41.80,bz,8.3,3.6,8.9,stone_d)
box(bx,by-.02,bz,8.62,.26,9.2,stone_l)
for i in range(7):
    box(bx,41.9+i*.25,bz+4.45,.24,3.6,.12,stone if i%2 else stone_d)
# front stairs on the west face
for i in range(4):
    t=by-.18*(i+1)
    box(48.12-i*.56,t-.17,bz,.62,.36,3.25,stone_l if i%2 else stone)
# approach stepping slabs from the trail
for i,(xx,zz,t) in enumerate([(45.7,bz,43.08),(44.7,bz-.1,42.95),(43.7,bz+.1,42.88),(42.7,bz+.15,42.94)]):
    box(xx,t-.12,zz,1.05,.25,2.4,stone if i%2==0 else stone_l)
# torii gate over the approach
tx,ty,tz=44.2,42.82,-185.0
for s in (-1,1):
    rod((tx,ty,tz+s*1.62),(tx,ty+4.0,tz+s*1.62),.21,red,10)
    box(tx,ty+.35,tz+s*1.62,.62,.26,.62,red_d)
    box(tx,ty+4.05,tz+s*1.62,.72,.14,.52,roof_d)
box(tx,ty+4.12,tz,.42,.33,4.9,red_d)
box(tx,ty+4.31,tz,.58,.14,5.25,roof_d)
box(tx,ty+3.48,tz,.28,.24,4.35,red)
box(tx,ty+3.88,tz,.14,.55,.84,gold)
box(tx,ty+3.88,tz+.012,.075,.29,.48,red_d)
finish('03 | 北山神社 · 鸟居与石阶')

# shrine hall
# timber floor on stone terrace
box(bx,by+.14,bz,6.8,.28,7.2,wood)
box(bx,by+.34,bz,7.05,.14,7.45,wood_l)
# corner, front and rear vermilion pillars
for xx in (bx-2.8,bx+2.8):
    for zz in (bz-3.1,bz,bz+3.1):
        rod((xx,by+.4,zz),(xx,by+3.25,zz),.17,red,8)
        box(xx,by+.48,zz,.42,.10,.42,gold)
# back wall and side walls
box(bx+2.86,by+1.75,bz,.14,2.55,5.8,cream)
for i in range(6):
    box(bx+2.92,by+1.75,bz-2.4+i*.96,.06,2.55,.11,wood)
for zz in (bz-3.15,bz+3.15):
    box(bx,by+1.55,zz,5.5,2.2,.13,cream)
    for i in range(5):
        box(bx-2.0+i*.95,by+1.55,zz+(.075 if zz>bz else -.075),.09,2.2,.06,wood)
# front opening: lattice doors and inner golden altar
box(bx-2.86,by+1.45,bz,.08,2.2,2.15,'211b30')
box(bx-2.80,by+1.62,bz,.06,1.32,1.35,'d0922e')
box(bx-2.77,by+1.62,bz,.04,.78,.8,gold_l)
for zz in (bz-2.2,bz+2.2):
    box(bx-2.86,by+1.6,zz,.88,2.15,.08,wood)
    for j in range(3):
        box(bx-2.88,by+.72+j*.58,zz,.92,.095,1.02,red_d)
# shimenawa rope and paper streamers
rod((bx-2.94,by+2.83,bz-2.8),(bx-2.94,by+2.83,bz+2.8),.11,'e9d7a3',8)
for zz in (bz-1.8,bz-.6,bz+.6,bz+1.8):
    box(bx-2.96,by+2.45,zz,.05,.52,.25,'fff6d7')
    box(bx-2.96,by+2.20,zz+.12,.05,.14,.12,'fff6d7')
# hanging lanterns
for zz in (bz-2.55,bz+2.55):
    rod((bx-3.25,by+2.92,zz),(bx-3.25,by+2.62,zz),.03,gold,5)
    ball(bx-3.25,by+2.35,zz,.22,.30,.22,'ff6a42',9,5)
# offering box
box(bx-3.15,by+.62,bz,.62,.62,1.5,wood_d)
for j in range(5): box(bx-3.47,by+.95,bz-.48+j*.24,.05,.06,.07,gold)
# gables for the shrine roof
for s in (-1,1):
    gx=bx+s*3.12
    part([(gx,by+3.28,bz-3.3),(gx,by+3.28,bz+3.3),(gx,by+4.95,bz)],[(0,1,2)],cream)
    box(gx+s*.06,by+3.56,bz,.09,.13,4.1,wood_d)
    box(gx+s*.08,by+4.35,bz,.09,.10,.75,wood_d)
roof_x(bx,bz,by+3.25,4.65,4.2,1.68)
# ridge ornaments
for s in (-1,1):
    rod((bx+s*4.5,by+4.93,bz),(bx+s*4.82,by+5.15,bz),.11,gold,6)
finish('04 | 北山神社 · 本殿')

# guardian boars at the torii
def guardian(x,y,z,flip=1):
    # pedestal
    box(x,y+.28,z,1.45,.56,1.45,stone_d)
    box(x,y+.6,z,1.22,.12,1.22,stone_l)
    yy=y+.67
    # seated stone boar facing west (towards the trail)
    ball(x+.18,yy+.95,z,.62,.75,.64,stone,9,5)
    ball(x-.38,yy+1.38,z,.50,.51,.51,stone_l,9,5)
    ball(x-.82,yy+1.31,z,.30,.26,.32,stone_d,9,4)
    ball(x-.89,yy+1.41,z,.035,.04,.035,ink,6,3)
    for s in (-1,1):
        ball(x-.3,yy+1.82,z+s*.36,.17,.31,.15,stone_l,7,4)
        ball(x-.41,yy+1.46,z+s*.26,.05,.055,.05,gold,6,3)
        box(x+.22,yy+.25,z+s*.5,.24,.5,.25,stone_d)
    ball(x+.15,yy+1.7,z,.25,.18,.25,snow,8,3)
guardian(47.25,41.20,-187.6)
guardian(47.25,43.10,-182.4)

# a stone stele near the top of the stairs
box(49.2,by+.88,bz-3.95,.75,1.55,.25,stone_l)
box(49.2,by+.88,bz-3.78,.5,1.08,.06,stone_d)
finish('05 | 守护石猪与石碑')

# ---------------------------------------------------------------------------
# 04 - Lookout deck at the north bend (望北台)
# ---------------------------------------------------------------------------
mo=layout['monument']; mx,my,mz=mo['x'],mo['y']-.24,mo['z']
rod((mx,my-.55,mz),(mx,my+.22,mz),2.7,stone_d,6)
rod((mx,my+.22,mz),(mx,my+.42,mz),2.45,wood,6)
rod((mx,my+.42,mz),(mx,my+.47,mz),2.3,wood_l,6)
# six posts, opening facing south (toward the route)
for i in range(6):
    a=pi/6+i*pi/3
    x=mx+2.05*sin(a); z=mz+2.05*cos(a)
    rod((x,my+.45,z),(x,my+2.75,z),.12,red_d,7)
    box(x,my+.58,z,.3,.08,.3,gold)
for i in range(5):
    a=pi/6+i*pi/3; b=a+pi/3
    x1,z1=mx+2.05*sin(a),mz+2.05*cos(a); x2,z2=mx+2.05*sin(b),mz+2.05*cos(b)
    rod((x1,my+.45,z1),(x2,my+.45,z2),.15,wood_d,6)
    rod((x1,my+1.18,z1),(x2,my+1.18,z2),.05,wood_d,6)
    rod((x1,my+1.56,z1),(x2,my+1.56,z2),.045,wood,6)
    rod((mx+2.05*sin(a),my+1.15,mz+2.05*cos(a)),(mx+2.05*sin(b),my+1.15,mz+2.05*cos(b)),.035,red,5)
# telescope on tripod pointing north
rod((mx-.7,my+.52,mz-.55),(mx-.25,my+1.8,mz-1.35),.27,gold,8,.18)
rod((mx-.25,my+1.8,mz-1.35),(mx-.1,my+2.0,mz-2.0),.13,ocean,8,.11)
for a in (0,2.1,4.2):
    rod((mx-.55,my+1.02,mz-.55),(mx-.55+.45*sin(a),my+.48,mz-.55+.45*cos(a)),.035,wood_d,5)
# roof
rod((mx,my+2.72,mz),(mx,my+3.45,mz),2.95,roof_d,6,.38)
for i in range(6):
    a=pi/6+i*pi/3
    ball(mx+2.92*sin(a),my+2.82,mz+2.92*cos(a),.16,.16,.16,gold,7,4)
rod((mx,my+3.38,mz),(mx,my+4.22,mz),.22,gold,6,.04)
ball(mx,my+3.55,mz,.27,.18,.27,gold_l,8,4)
# a little flag signal pole
rod((mx+1.6,my+.42,mz+1.3),(mx+1.6,my+4.0,mz+1.3),.06,wood_d,5)
box(mx+2.0,my+3.55,mz+1.3,.82,.5,.05,ocean)
box(mx+2.0,my+3.55,mz+1.33,.22,.3,.05,gold)
finish('06 | 望北台')

# ---------------------------------------------------------------------------
# 05 - Trail lanterns, signs, snow pines and rocks
# ---------------------------------------------------------------------------
for l in layout['lanterns']:
    stone_lantern(l['x'],l['y']-.24,l['z'],1.0 if abs(l['s'])>7 else .88)
finish('07 | 山路石灯')

sign_post({'x':-6.6,'y':.27,'z':-18.4},'北山驿站',3.3)
sign_post(layout['signs'][1],'听松亭',3.3)
sign_post(layout['signs'][2],'望北台',3.3)

for t in layout['trees']:
    snow_pine(t)
finish('08 | 雪松')

for t in layout['rocks']:
    rock(t)
finish('09 | 雪岭岩')

# Snow tufts beside the lanterns (anchor heights come from the game route).
for l in layout['lanterns']:
    x,z=l['x'],l['z']; y=l['y']-.24
    for i in range(2):
        ox=random.uniform(-1.1,1.1); oz=random.uniform(-1.1,1.1)
        if abs(ox)<.4 and abs(oz)<.4: continue
        ball(x+ox,y+.22,z+oz,random.uniform(.14,.25),random.uniform(.1,.2),random.uniform(.14,.25),random.choice([snow,'dff9ff','b9efff']),7,3)
finish('10 | 雪绒草')

# ---------------------------------------------------------------------------
# Finish the scene, save the editable .blend, then bake and embed the mesh.
# ---------------------------------------------------------------------------
for ob in scene.objects:
    if ob.type=='MESH':
        ob.data.update()
bpy.context.view_layer.update()
if font is not None:
    bpy.data.fonts.remove(font)
for area in bpy.context.screen.areas if bpy.context.screen else []:
    if area.type=='VIEW_3D':
        space=area.spaces.active
        space.shading.color_type='MATERIAL'
        space.shading.show_cavity=True
        space.region_3d.view_distance=70
        space.region_3d.view_location=(0,120,-40)
scene['north_lap_meters']=round(layout['lap'],2)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'北山公路.blend'),compress=True)

points, triangles = [], []
sun=Vector((-.48,-.65,.8)).normalized()
for ob in scene.objects:
    if ob.type!='MESH': continue
    mesh=ob.data
    mesh.calc_loop_triangles()
    base=len(points)
    for v in mesh.vertices:
        x,y,z=ob.matrix_world@v.co
        # Blender (x,y,z) -> game (x,z,-y), in centimetres.
        points.append(struct.pack('<hhh',round(x*100),round(z*100),round(-y*100)))
    for t in mesh.loop_triangles:
        n=ob.matrix_world.to_3x3()@t.normal
        shade=.76+max(0,n.normalized().dot(sun))*.34
        ci=colours.index(ob.material_slots[t.material_index].material.name)
        triangles.append(struct.pack('<HHHBB',*(base+i for i in t.vertices),ci,round(shade*200)))
assert len(points)<65536, f'too many vertices: {len(points)}'
payload=struct.pack('<H',len(points))+b''.join(points+triangles)
asset=json.dumps([colours,base64.b64encode(payload).decode('ascii')],separators=(',',':'))
(root/'tools'/'north_mesh.json').write_text(asset,encoding='utf8')
page=root/'index.html'
html=page.read_text('utf8')
start=html.find('const northMesh=')
if start!=-1:
    end=html.index('\n',start)
    html=html[:start]+'const northMesh='+asset+';'+html[end:]
else:
    marker=html.index('const northTrail=[]')
    html=html[:marker]+'const northMesh='+asset+';\n'+html[marker:]
page.write_text(html,encoding='utf8')
print('North exported:',len(points),'vertices,',len(triangles),'triangles, asset chars',len(asset))
