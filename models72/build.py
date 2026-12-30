"""Ringfall. Build the five skinned adventure miniatures.
From the project directory: blender -b -t 4 -P models72/build.py
"""
import bpy as b, os, sys
from math import *
from mathutils import Vector as V
ROOT=os.path.dirname(os.path.dirname(os.path.realpath(__file__)))
out=os.path.join(ROOT,'assets')

# Hand-modelled rings, profiles and chamfered hard edges. Coordinates in metres.
def add(points,polys,mat):
    index=len(vertices)
    vertices.extend(points)
    skin.setdefault(joint,[]).extend(range(index,index+len(points)))
    col=tuple((int(mat[j:j+2],16)/255)**2.2 for j in (1,3,5))
    for x,y,z in points:
        tint=.86+.094*min(1,z/1.6)+.05*sin(25*x+47*z+33*y)
        # Warm edge catches, cooler tarnish in the recesses of painted metal.
        if mat[0]=='m':
            wear=.5+.3*sin(47*z+11*x)+.2*sin(91*y-17*z)
            tint*=.79+.31*wear
            col86=tuple(v+(1-v)*.045*wear**4 for v in col)
        else:col86=col
        colors.append((*[v*tint for v in col86],1))
    for poly in polys:
        faces.append(tuple(index+i for i in poly))
        slots.append('sml'.index(mat[0]))
def loft(rings,c,cap=True):
    n=len(rings[0]);f=[]
    for i in range(len(rings)-1):
        for j in range(n):
            l=i*n+j;r=i*n+(j+1)%n
            f.append([l,r,r+n,l+n])
    if cap:f.extend([list(range(n-1,-1,-1)),list(range(n*(len(rings)-1),n*len(rings)))])
    add([p for ring in rings for p in ring],f,c)
def loop(x,y,z,rx,ry,n=12,rot=0):
    n=max(6,n//2) if lod=="map" else n*2 if lod=="studio" and n>=10 else n
    return [(x+rx*sin(a),y-ry*cos(a),z) for a in (2*pi*i/n+rot for i in range(n))]
def profile(x,y,rows,c,n=12):
    loft([loop(x,y,z,w,d,n) for z,w,d in rows],c)
def ball(p,w,d,h,c,n=10):
    x,y,z=p
    profile(x,y,[(z+h*sin(t),w*cos(t),d*cos(t)) for t in [-1.48,-.83,-.35,.24,.82,1.48]],c,n)
def tube(path,widths,c,n=7):
    points=list(map(V,path)); rings=[]
    a=(points[-1]-points[0]).normalized()
    ref=V((1,0,0)) if abs(a.x)<.85 else V((0,1,0))
    for i,p in enumerate(points):
        u=(points[min(i+1,len(points)-1)]-points[max(i-1,0)]).normalized()
        v=u.cross(ref).normalized();q=u.cross(v)
        rings.append([p+widths[i]*(v*cos(t)+q*sin(t)) for t in (tau*j/n for j in range(n))])
    loft(rings,c)
def rod(p,q,r,c,t=None,n=7):
    tube([p,q],[r,r if t is None else t],c,n)
def plate(path,c,d=.014):
    # Front polygon (positive winding as viewed from -Y)
    area=sum(x*p-v*z for (x,y,z),(v,w,p) in zip(path,path[1:]+path[:1]))
    a=path if area>0 else list(reversed(path))
    loft([[(x,y+d,z) for x,y,z in a],a],c)
def jewel(x,y,z,w,h,c):
    plate([(x-w,y,z),(x,y,z+h),(x+w,y,z),(x,y,z-h)],c)
def use(name):
    global joint
    joint=name
def pivot(name,parent,p):
    bones[name]=(parent,p)
    use(name)
bronze='m9c542e';gold='mf2ae4e';rim='mffe1a0'
iron='m35445e';steel='m8198b8';silver='mcbdff1';dark='s12111c'
hide='s542726';tan='s955335';glove='s291a22'
red='s96152d';scarlet='sdf3541';blue='s133885';aqua='l55f6ff'
bone='se5c790';boneHi='sfff0c1';green='s679943';skinHi='s96bd54'
def cape():
    pivot('Cape','Torso',(0,.17,1.55))
    pivot('Mantle','Cape',(0,.263,1.16))
    pivot('Hem','Mantle',(0,.365,.72))
    use('Cape')
    cols,steps={'map':(16,6),'battle':(24,10),'studio':(48,21)}[lod]
    def point(i,j):
        f=j/steps;t=2*i/cols-1
        z=.29+1.26*f+.083*t*t+(.089*(i%2) if sk and j==0 else .024*cos(t*11)*(1-f))
        w=.51-.21*f**1.5
        y=.151+.39*(1-f)**1.39+(.052-.024*f)*cos(t*pi*4+.55*f)-.109*t*t
        return (w*t,y,z)
    for j in range(steps):
        for i in range(cols):
            c=gold if kn and (i in (0,cols-1) or j==0) else fabric
            add([point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)],[[0,1,2,3]],c)
    if kn:
        for i in (-1,1):
            tube([(0,.383,1.294),(i*.146,.36,1.031),(0,.47,.691)],[.012,.016,.009],gold)
def legs():
    pivot('Pelvis',None,(0,0,.952))
    if not sk:
        profile(0,0,[(.879,.235,.161),(.95,.218,.14),(1.063,.19,.143)],glove)
    else:
        for i in (-1,1):
            ball((i*.106,.02,.962),.11,.115,.118,bone)
    for i in (-1,1):
        suf='L' if i>0 else 'R'
        x=i*.215
        hip=(i*.123,0,.952);k=(x,-.035,.518);a=(x,.016,.143)
        pivot('Thigh'+suf,'Pelvis',hip)
        rod(hip,k,.047 if sk else .13,bone if sk else glove,.036 if sk else .101)
        if not sk:
            tube([hip,(i*.168,-.016,.71),(x,-.03,.59)],[.142,.135,.107],iron if kn else hide,10)
            rod((x,-.03,.594),(x,-.029,.638),.112,gold if kn else bronze,.116)
        pivot('Shin'+suf,'Thigh'+suf,k)
        ball(k,.092 if sk else .116,.106,.106,bone if sk else iron)
        if sk:
            for j in [-1,1]:rod((x+j*.035,0,.5),(x+j*.021,.013,.13),.022,bone)
        else:
            profile(x,.01,[(.125,.094,.1),(.24,.093,.099),(.414,.11,.123),(.465,.126,.133)],steel if kn else tan,9)
            profile(x,.01,[(.398,.12,.136),(.426,.125,.139)],gold if kn else glove)
            jewel(x,-.145,.505,.096,.133,gold if kn else bronze)
            jewel(x,-.15,.505,.069,.101,steel if kn else iron)
            if kn:rod((x,-.096,.18),(x,-.124,.446),.013,silver)
        pivot('Foot'+suf,'Shin'+suf,a)
        if sk:
            for j in range(-2,3):rod(a,(x+j*.037,-.198,.032),.019,bone,.024)
        else:
            profile(x,-.076,[(.016,.114,.203),(.085,.124,.211),(.16,.103,.118)],glove)
            profile(x,-.166,[(.05,.126,.139),(.095,.12,.14),(.135,.107,.099)],iron if kn else skinHi)
            profile(x,-.076,[(.009,.12,.211),(.044,.12,.212)],bronze)
    use('Pelvis')
    if not sk:
        for i in range(10):
            a=tau*i/10
            coords=[]
            for z,w in [(.72,.335),(1.05,.243)]:
                for t in ([a-.3,a+.3] if z<1 else [a+.3,a-.3]):coords.append((w*sin(t),-w*.83*cos(t),z-.07*(i==0)))
            plate(coords,blue if i==0 and kn else (iron if kn else hide))
            rod(coords[0],coords[1],.017,gold)
    profile(0,0,[(.986,.245,.173),(1.097,.232,.17)],hide)
    jewel(0,-.183,1.043,.099,.085,gold);jewel(0,-.201,1.043,.058,.052,sea)
def body():
    pivot('Torso','Pelvis',(0,0,1.05))
    if sk:
        rod((0,.05,.97),(0,.055,1.66),.044,bone)
        for i in range(6):
            z=1.168+i*.064
            w=.197+.084*sin(i*.5);d=.136+.049*sin(i*.55)
            for sign in (-1,1):
                tube([(sign*w*sin(t),-d*cos(t),z+.043*sin(t-.76)) for t in (0,.5,1.08,1.67,2.4,pi)],[.017,.023,.021,.022,.021,.014],bone)
        rod((0,-.183,1.45),(0,-.131,1.125),.042,boneHi,.019)
    else:
        profile(0,0,[(1.057,.196,.137),(1.21,.23,.157),(1.49,.323,.215),(1.583,.261,.16)],iron if kn else green)
        if kn:
            for j in range(3):
                z=1.102+j*.092
                profile(0,0,[(z,.216+j*.019,.163+j*.019),(z+.086,.245+j*.02,.175+j*.02)],steel)
            profile(0,0,[(1.292,.252,.189),(1.38,.312,.238),(1.507,.334,.221),(1.592,.25,.164)],iron)
            for i in (-1,1):
                for j in range(3):
                    a=(i*.008,-.25,1.325+.053*j);v=(i*.301,-.123,1.478+.038*j)
                    plate([a,v,(v[0]*.97,v[1],v[2]+.025),(a[0],a[1],a[2]+.043)],silver if j==2 else steel)
            jewel(0,-.257,1.439,.069,.132,gold)
            jewel(0,-.267,1.45,.038,.071,aqua)
        else:
            tube([(-.24,-.084,1.1),(0,-.201,1.303),(.231,-.158,1.493),(.283,0,1.539)],[.065,.063,.071,.062],hide)
            for i in range(4):ball((.071*i,-.268+.013*i,1.311+i*.053),.023,.014,.024,gold,6)
            profile(0,0,[(1.088,.217,.151),(1.127,.228,.158)],bronze)
    rod((0,0,1.473),(0,0,1.742),.109,bone if sk else dark)
    profile(0,0,[(1.493,.233,.185),(1.551,.285,.221),(1.619,.231,.196),(1.66,.15,.13)],fabric)
    profile(0,0,[(1.572,.283,.219),(1.598,.269,.213)],fold)
    for i in (-1,1):ball((i*.203,-.16,1.554),.049,.03,.044,gold)
    cape()
    pivot('Crest','Torso',(0,0,1.585))
    for j in (-1,1):
        a,b,c=(j*.142,-.134,1.624),(j*.427,.04,1.871),(j*.312,-.028,1.598)
        plate([a,b,c],gold)
        rod(a,b,.022,rim,.008)
        jewel(j*.252,-.085,1.674,.025,.048,aqua)
def warden():
    profile(0,-.04,[(1.57,.14,.15),(1.72,.21,.23),(1.93,.215,.23),(2.04,.148,.16),(2.1,.03,.06)],iron,16)
    for z in [1.71,1.93]:
        profile(0,-.04,[(z,.222,.24),(z+.026,.225,.245)],gold,16)
    for i in [-1,1]:
        tube([(i*.139,0,1.91),(i*.286,.04,2.025),(i*.341,.108,2.18),(i*.293,.18,2.37)],[.108,.084,.048,.002],bronze,10)
        rod((i*.25,.03,2),(i*.286,.04,2.046),.094,gold,.086)
        rod((i*.022,-.286,1.84),(i*.175,-.213,1.897),.022,'lff5a14',.008)
        for j in range(3):
            x=i*(.036+j*.045)
            rod((x,-.282+j*.014,1.81),(x,-.211+j*.01,1.61+j*.025),.014,bronze,.01)
    jewel(0,-.3,1.943,.046,.16,gold)
    jewel(0,-.323,1.958,.027,.063,'lff6714')
def pavise(x,y,z):
    for w,h,dy,c in [(1,1,0,bronze),(.94,.94,-.035,iron),(.8,.85,-.06,'s5a1324')]:
        plate([(x+w*a,y+dy,z+b*h) for a,b in [(0,-.71),(.337,-.433),(.36,.34),(0,.57),(-.36,.34),(-.337,-.433)]],c,.044)
    for i in [-1,1]:
        for j in range(3):
            a=.319-.084*j
            tube([(x+i*a,y-.108,z-.42+.067*j),(x+i*a,y-.108,z+.31-.052*j),(x,y-.108,z+.513-.112*j)],[.012,.02,.01],gold)
        for j in range(6):ball((x+i*.341,y-.054,z-.38+j*.132),.023,.022,.023,rim,7)
    jewel(x,y-.14,z,.14,.56,bronze)
    jewel(x,y-.18,z,.09,.26,gold)
    jewel(x,y-.204,z,.061,.14,'lff410e')
def regalia():
    if nox:return
    use('Head')
    if sk:
        profile(0,-.03,[(1.951,.203,.21),(1.999,.201,.217)],bronze)
        for j in range(11):
            a=tau*j/11
            x,y=.19*sin(a),-.21*cos(a)
            rod((x,y-.03,1.97),(x*1.25,y*1.18-.03,2.11+.086*cos(3*a)),.047,gold,.002,5)
            ball((x,y-.03,1.985),.03,.026,.03,'lff3914',6)
    if sk:
        for i in (-1,1):
            plate([(0,-.26,1.9),(i*.184,-.166,1.951),(i*.17,-.171,1.864),(i*.049,-.26,1.858)],iron,.03)
            tube([(i*.177,-.118,1.912),(i*.18,-.16,1.784),(i*.136,-.205,1.678)],[.042,.035,.003],bronze)
            tube([(i*.033,-.266,1.743),(i*.076,-.26,1.77),(i*.147,-.228,1.76)],[.017,.026,.008],bone)
            rod((i*.065,-.261,1.825),(i*.094,-.254,1.835),.009,'lff7f21',.004)
        jewel(0,-.256,1.912,.029,.095,bronze)
        use('Torso')
        for side in (-1,1):
            for j in range(3):
                tube([(0,-.168,1.125+j*.061),(side*.164,-.14,1.082+j*.059),(side*.229,0,1.115+j*.066)],[.024,.033,.019],iron if j%2==0 else bronze)
    if gb:
        for i in (-1,1):
            tube([(i*.12,-.231,1.68),(i*.139,-.308,1.744),(i*.12,-.317,1.812)],[.036,.022,.001],boneHi)
            plate([(0,-.389,1.763),(i*.166,-.297,1.793),(i*.222,-.195,1.757),(i*.122,-.249,1.568),(0,-.308,1.551)],hide,.027)
            for j in range(3):
                tube([(0,-.396+.022*j,1.761-.064*j),(i*.114,-.34+.017*j,1.752-.052*j),(i*.191,-.247,1.767-.038*j)],[.01,.021,.009],bronze if j==0 else iron)
            tube([(i*.154,-.307,1.644),(i*.189,-.333,1.721),(i*.17,-.362,1.807)],[.036,.022,.002],bone)
            for j in range(3):
                rod((i*(.18+.04*j),.01,1.93-j*.021),(i*(.27+.082*j),.235,2.19-j*.138),.045,'s8e1e23' if j%2 else scarlet,.002)
    for i,suf in [(1,'L'),(-1,'R')]:
        use('Arm'+suf)
        if kn or sk and i==1 or gb and i==-1:
            for j in range(3):
                x=(.386+.035*j)*i
                z=1.555-.035*j
                profile(x,0,[(z,.14,.165),(z+.054,.107,.144),(z+.08,.042,.076)],bronze if guard else steel if kn else iron)
                profile(x,0,[(z,.143,.171),(z+.014,.143,.174)],gold)
            for j in range(-2,3):
                a=j*.69
                x=.405*i+i*.137*cos(a);y=.177*sin(a)
                ball((x,y,1.527),.021,.021,.022,rim,6)
                if guard or sk or gb:rod((x,y,1.529),(x+i*.101*cos(a),y*1.47,1.721-.028*abs(j)),.036,bronze if guard else bone,.001)
        use('Elbow'+suf)
        for j in range(3):
            y=-.18-j*.057
            z=1.146+(.042 if i==1 else -.05)*(j+1)/3
            rod((i*.473,y,z),(i*.475,y-.026,z),.092-j*.004,bronze if j%2 else gold,.087-j*.004)
        use('Torso')
        for j in range(7):
            x=.293*i*(1-j/7)
            ball((x,-.167-.092*sin(j*pi/14),1.53-.15*sin(j*pi/14)),.022,.02,.025,gold,7)
        if kn:
            use('Cape')
            for j in range(3):
                tube([(0,.423,1.04-.092*j),(i*(.21-j*.046),.392,1.27-.097*j),(i*(.32-j*.045),.337,1.38-.098*j)],[.022,.017,.002],gold)
            rod((0,.47,.68),(i*.084,.45,.91),.009,rim,.018)
            rod((i*.084,.45,.91),(0,.394,1.16),.018,rim,.009)
    if kn:
        use('Cape');ball((0,.46,.91),.045,.033,.081,sea)

def helm():
    pivot('Head','Torso',(0,-.027,1.59))
    if guard:return warden()
    if kn:
        profile(0,-.033,[(1.619,.117,.118),(1.72,.18,.184),(1.889,.174,.19),(1.969,.138,.157),(2.035,.037,.063)],steel)
        for side in (-1,1):
            def pos(w,z,y):return (side*w,-y,z)
            A=pos(0,1.774,.286);B=pos(.157,1.847,.169)
            C=pos(.172,1.731,.129);D=pos(0,1.602,.191)
            plate([A,B,C,D],silver if side==1 else steel)
            for k in range(3):
                ball(pos(.025+k*.041,1.858+k*.011,.273-k*.037),.011,.012,.012,gold)
            rod(B,A,.013,gold,n=6);rod(A,D,.011,gold)
            for j in range(3):
                x=.04+.036*j
                rod(pos(x,1.777+j*.014,.272-.027*j),pos(x,1.69+j*.023,.226-.021*j),.009,dark,.007,n=5)
            plate([A,B,pos(.157,1.883,.175),pos(0,1.849,.289)],dark)
            rod(pos(.026,1.814,.28),pos(.119,1.844,.218),.009,aqua,.005)
            rod(pos(0,1.849,.296),pos(.175,1.893,.134),.018,rim)
            ball((side*.17,-.015,1.808),.042,.088,.097,bronze)
            rod(pos(.163,1.844,.104),pos(.233,2.017,-.097),.043,gold,.004)
        tube([(0,-.291,1.803),(0,-.214,1.946),(0,-.055,2.034),(0,.118,1.941)],[.013,.028,.03,.025],gold)
        jewel(0,-.289,1.857,.033,.052,aqua)
        # Horsehair crest, anchored by a chased brass socket.
        profile(0,.01,[(1.989,.059,.069),(2.07,.034,.046),(2.108,.063,.078)],bronze)
        profile(0,.01,[(2.067,.053,.065),(2.081,.061,.071)],gold)
        pivot('Plume','Head',(0,.01,2.079))
        for j in range(-4,5):
            path=[];width=[]
            for l in range(14):
                t=l/13
                path.append((j*(.009+.013*sin(pi*t))+.025*t*t,.01+.64*t*t-.041*sin(2*pi*t)+.014*sin(j*3)*t,2.077+1.01*t-1.42*t*t+.052*cos(j*2.7)*t+.055*sin(pi*t)))
                width.append(.001 if l==13 else (.019+.033*sin(t*pi))*(1-.09*abs(j)))
            tube(path,width,['s7f0a21','sc1132a','se9343a'][j%3],6)
    elif sk:
        ball((0,-.066,1.854),.174,.159,.178,bone)
        profile(0,-.148,[(1.688,.101,.072),(1.806,.136,.083)],boneHi)
        pivot('Jaw','Head',(0,-.107,1.744))
        profile(0,-.121,[(1.619,.076,.067),(1.686,.118,.098)],bone)
        use('Head')
        profile(0,-.172,[(1.653,.095,.075),(1.733,.103,.071)],dark)
        for i in range(-2,3):
            y=-.257+i*i*.005
            rod((i*.033,y,1.718),(i*.033,y,1.682+.009*(i%2)),.017,boneHi,.013,5)
            use('Jaw')
            rod((i*.033,y,1.648),(i*.033,y,1.675),.015,bone,.013,5)
            use('Head')
        for i in (-1,1):
            ball((i*.079,-.204,1.827),.073,.046,.069,dark)
            ball((i*.073,-.251,1.827),.014,.009,.017,sea)
            tube([(i*.024,-.238,1.804),(i*.065,-.246,1.77),(i*.132,-.222,1.792),(i*.155,-.189,1.83)],[.006,.012,.014,.006],bone)
            tube([(i*.029,-.244,1.861),(i*.085,-.235,1.888),(i*.143,-.205,1.917)],[.013,.018,.006],boneHi)
            rod((i*.006,-.237,1.851),(i*.151,-.198,1.909),.023,boneHi,.03)
            ball((i*.132,-.177,1.767),.038,.051,.041,boneHi)
        plate([(-.033,-.241,1.746),(0,-.254,1.801),(.033,-.241,1.746)],dark)
        profile(0,-.06,[(1.92,.166,.171),(1.984,.115,.129),(2.058,.033,.048)],iron)
        profile(0,-.06,[(1.907,.181,.183),(1.945,.174,.178)],bronze)
        jewel(0,-.251,1.936,.035,.048,gold)
    else:
        ball((0,-.075,1.813),.241,.207,.227,green)
        pivot('Jaw','Head',(0,-.149,1.759))
        ball((0,-.217,1.663),.136,.107,.068,green)
        use('Head')
        ball((0,-.184,1.702),.169,.145,.105,skinHi)
        for i in (-1,1):
            tube([(i*.169,-.027,1.813),(i*.296,.01,1.854),(i*.455,.087,1.993)],[.091,.072,.004],green)
            plate([(i*.227,-.101,1.798),(i*.294,-.077,1.827),(i*.392,.015,1.929)],'s954634')
            rod((i*.256,-.077,1.782),(i*.256,-.072,1.707),.018,gold,.03)
            ball((i*.094,-.264,1.841),.069,.023,.048,dark)
            ball((i*.093,-.281,1.846),.047,.015,.029,sea)
            rod((i*.079,-.296,1.816),(i*.087,-.299,1.878),.01,dark)
            rod((i*.013,-.27,1.84),(i*.205,-.222,1.933),.042,green,.042)
            rod((0,-.335,1.678),(i*.142,-.281,1.703),.011,dark)
            tube([(i*.043,-.283,1.82),(i*.097,-.285,1.808),(i*.171,-.218,1.842)],[.006,.014,.004],skinHi)
            tube([(i*.081,-.282,1.793),(i*.148,-.238,1.759),(i*.181,-.195,1.79)],[.009,.033,.014],green)
            ball((i*.068,-.337,1.75),.026,.018,.012,'s392224')
            ball((i*.108,-.298,1.853),.007,.005,.008,boneHi)
            use('Jaw')
            rod((i*.116,-.289,1.657),(i*.129,-.329,1.763),.029,boneHi,.002)
            use('Head')
        tube([(0,-.233,1.884),(0,-.309,1.777),(0,-.378,1.748)],[.025,.069,.021],green)
        profile(0,-.061,[(1.907,.235,.215),(1.976,.193,.164),(2.045,.086,.091)],hide)
        profile(0,-.069,[(1.904,.245,.224),(1.945,.237,.205)],red)
        if not nox:
            profile(0,-.038,[(1.914,.254,.243),(1.972,.249,.237),(2.102,.139,.161),(2.145,.044,.05)],iron)
            for i in (-1,1):
                tube([(0,-.29,1.907),(i*.181,-.226,1.966),(i*.242,-.084,1.962)],[.017,.022,.018],bronze)
            jewel(0,-.286,1.962,.045,.076,gold)
            return
        tube([(0,0,2.013),(0,.017,2.151),(0,.303,2.119),(0,.43,1.961)],[.057,.07,.051,.009],dark)
def arms():
    for i in (-1,1):
        suffix='L' if i>0 else 'R'
        x=.351*i
        shoulder=(x,.0,1.473)
        elbow=(.457*i,-.058,1.146)
        wrist=(.482*i,-.398,1.063 if i<0 else 1.214)
        pivot('Arm'+suffix,'Torso',shoulder)
        rod(shoulder,elbow,.046 if sk else .088,bone if sk else steel if kn else green,.035 if sk else .082)
        if kn or sk and i==1 or gb and i==-1:
            for j in range(2):
                profile(x+j*.036*i,0,[(1.316+.104*j,.159,.186),(1.428+.109*j,.157,.183),(1.5+.11*j,.092,.101)],steel if kn and j==0 else iron)
                profile(x+j*.036*i,0,[(1.316+.104*j,.161,.191),(1.348+.104*j,.164,.196)],gold,10)
            for k in range(3):
                ball((x+.036*i+(k-1)*.084,-.196+abs(k-1)*.027,1.487),.019,.014,.019,rim,7)
            if gb:
                for q in range(3):rod((x-.037*q,0,1.59),(x-.098*q,.04,1.727-.024*q),.033,bone,.001)
        else:
            ball(shoulder,.118,.128,.112,bone if sk else green)
            rod((x+.027*i,-.036,1.377),(x+.062*i,-.041,1.282),.136 if gb else .066,red)
        pivot('Elbow'+suffix,'Arm'+suffix,elbow)
        ball(elbow,.07 if sk else .096,.08,.08,bone if sk else iron)
        if sk:
            for j in (-1,1):
                rod((elbow[0]+j*.017,*elbow[1:]),(wrist[0]+j*.015,*wrist[1:]),.02,bone)
        else:
            rod(elbow,wrist,.114,steel if kn else hide,.077)
        for t in (.26,.83):
            p=V(elbow).lerp(V(wrist),t)
            rod(p,p+V((0,-.045,0)),.126-.035*t if not sk else .062,gold if kn else bronze)
        pivot('Hand'+suffix,'Elbow'+suffix,wrist)
        ball(wrist,.1,.092,.096,bone if sk else glove)
        for j in range(3):
            ball((wrist[0],wrist[1]-.061,wrist[2]+(j-1)*.043),.084,.041,.03,iron if kn else bone if sk else green,7)
        if i<0:weapon(wrist)
        else:shield(wrist)
def shield(p):
    x,y,z=p;y-=.128;z-=.056
    if guard:return pavise(x,y,z)
    if nox:
        rod(p,(x,y,z),.03,gold)
        profile(x,y,[(z-.19,.095,.095),(z-.11,.166,.166),(z+.02,.145,.145),(z+.077,.058,.058)],aqua)
        rod((x,y,z+.055),(x,y,z+.144),.057,bronze)
        for h in (-.127,.019):rod((x,y,z+h),(x,y,z+h+.023),.161,gold)
        return
    if hero=='knight':pivot('Handle','HandL',p)
    if not sk:rod(p,(x,y-.025,z),.045,glove)
    if sk:
        rod((x-.095,y+.228,z-.219),(x+.218,y-.126,z+.521),.027,glove)
        rod((x+.116,y-.004,z+.32),(x+.231,y-.124,z+.554),.062,bronze)
        rod((x+.231,y-.124,z+.554),(x+.274,y-.155,z+.754),.061,silver,.004)
        return
    if gb:
        for i in (0,1):
            ring=[]
            for j in range(14):
                r=.327-.049*i;a=tau*j/14
                ring.append((x+r*sin(a),y-.05*i,z+r*cos(a)))
            plate(ring,iron if i else bronze,.071)
        for i in range(12):
            a=tau*i/12
            ball((x+.294*sin(a),y-.014,z+.294*cos(a)),.021,.02,.021,gold,6)
        rod((x,y-.04,z),(x,y-.109,z),.141,gold,.077,10)
        rod((x,y-.096,z),(x,y-.234,z),.082,silver,.006)
        return
    pivot('Kite','HandL',p)
    for j,c in enumerate([gold,iron,blue]):
        f=[1,.922,.816][j]
        path=[(x+f*a,y-.025*j,z+f*h) for a,h in [(0,.421),(.298,.284),(.242,-.119),(0,-.471),(-.242,-.119),(-.298,.284)]]
        plate(path,c,.044)
        for pos in path[:5] if j==0 else []:ball(pos,.016,.017,.016,rim,6)
    y-=.083
    for i in (-1,1):
        for j in range(3):
            plate([(x,y,z-.1+.087*j),(x+.205*i,y,z+.021+.083*j),(x+.17*i,y,z+.108+.073*j),(x,y,z-.055+.08*j)],gold if j==2 else silver)
    jewel(x,y-.027,z,.079,.297,gold)
    jewel(x,y-.044,z+.053,.044,.085,aqua)
def weapon(p):
    x,y,z=p
    def at(w,h,dy=0):
        return (x+w-.37*h,y-.47*h+dy,z+h+.37*w)
    if kn:pivot('Hilt','HandR',p)
    rod(at(0,-.265),at(0,.177),.036,glove)
    ball(at(0,-.239),.066,.062,.062,gold)
    if kn:
        if not guard:
            pivot('Hammer','HandR',p)
            rod(at(0,.15),at(0,.936),.047,iron)
            for h in (.18,.29,.4,.51,.86):rod(at(0,h),at(0,h+.047),.063,gold)
            def slab(w,h,b,y,d,c):
                plate([at(i,.716+j,y) for i,j in [(-w+b,h),(w-b,h),(w,h-b),(w,-h+b),(w-b,-h),(-w+b,-h),(-w,-h+b),(-w,h-b)]],c,d)
            slab(.308,.152,.04,-.119,.238,bronze)
            slab(.275,.119,.03,-.13,.26,iron)
            for i in (-1,1):
                for x1 in (.21,.29):
                    rod(at(i*x1,.583),at(i*x1,.851),.047,gold)
                for j in (-1,1):
                    rod(at(0,.716,j*.14),at(i*.209,.81,j*.14),.013,rim)
                    rod(at(0,.716,j*.14),at(i*.209,.62,j*.14),.013,rim)
            ball(at(0,.716),.128,.168,.126,gold)
            jewel(*at(0,.716,-.18),.085,.106,aqua)
        pivot('Mace','HandR',p)
        rod(at(0,.15),at(0,.74),.052,iron)
        for h in (.18,.55,.72):rod(at(0,h),at(0,h+.052),.077,gold)
        for side in (-1,1):
            plate([at(side*w,h) for w,h in [(0,.46),(.15,.55),(.19,.729),(0,.833)]],steel,.16)
            rod(at(.144*side,.568,-.112),at(.172*side,.72,-.112),.031,gold)
        jewel(*at(0,.65,-.13),.082,.139,aqua)
        pivot('Axe','HandR',p)
        rod(at(0,.15),at(0,.86),.045,tan)
        for h in (.18,.47,.74):rod(at(0,h),at(0,h+.06),.068,gold)
        for side in (-1,1):
            plate([at(side*w,h) for w,h in [(0,.51),(.293,.318),(.232,.568),(.319,.898),(0,.77)]],iron,.092)
            plate([at(side*w,h,-.058) for w,h in [(.15,.449),(.293,.318),(.232,.568),(.319,.898),(.175,.792),(.133,.58)]],gold)
        jewel(*at(0,.62,-.09),.079,.145,aqua)
        pivot('Sword','HandR',p)
    if nox:
        rod(at(0,-.72),at(0,.84),.048,tan)
        for sign in (-1,1):
            tube([at(0,.53),at(.162*sign,.74),at(.14*sign,.91),at(.044*sign,1.02)],[.035,.059,.036,.01],gold)
        jewel(*at(0,.832,-.062),.117,.18,aqua)
        return
    if gb:
        rod(at(0,-.26),at(0,.689),.04,tan)
        for side in (-1,1):
            blade=[(.02,.409),(.241,.309),(.19,.465),(.244,.689),(.029,.616)]
            plate([at(side*w,h) for w,h in blade],iron,.081)
            plate([at(side*w,h,-.009) for w,h in [(.191,.361),(.241,.309),(.19,.465),(.244,.689),(.176,.613),(.137,.461)]],silver)
        rod(at(0,.399),at(0,.623),.073,bronze)
        rod(at(0,.619),at(0,.808),.061,bone,.001)
    else:
        for i in (-1,1):
            path=[at(0,.143,-.039),at(i*.079,.166),at(i*.075,.324),at(i*.037,.836),at(0,.966,-.008)]
            if sk:path=[at(0,.143,-.043),at(i*.104,.173),at(i*.071,.445),at(i*.141,.558),at(i*.133,.867),at(0,.799,-.017)]
            plate(path,silver if i==1 else steel,.045)
            tube([at(0,.154,-.041),at(i*.143,.157,-.043),at(i*.236,.234,-.048)],[.047,.042,.016],bronze if sk else gold)
        jewel(*at(0,.162,-.09),.056,.088,rim)
        rod(at(0,.262,-.059),at(0,.759,-.046),.014,iron,.003)
    pivot('Sigil','HandR',p)
    for i in (-1,1):
        tube([at(.025*i,.17,-.079),at(.118*i,.293,-.079),at(.129*i,.462,-.079)],[.031,.02,.002],gold)
    rod(at(0,.21,-.087),at(0,.811,-.084),.024,aqua,.002)
    jewel(*at(0,.17,-.105),.047,.071,aqua)

def harness():
    if hero!='knight':return
    p=(-.482,-.398,1.063);q=(.482,-.398,1.214)
    x,y,z=p
    pivot('Bow','HandR',p)
    for i in (-1,1):
        a=[(x-.32*i*t,y-.07-.32*sin(pi*t)+.145*t,z+i*.84*t) for t in (0,.18,.39,.66,.85,1)]
        tube(a,[.044,.056,.045,.03,.021,.009],bronze)
        tube([(u,v-.031,w) for u,v,w in a],[.015,.031,.023,.014,.011,.003],gold)
        rod(a[-1],(x,y+.24,z),.005,rim)
        jewel(*a[1],.045,.074,aqua)
    pivot('Staff','HandR',p)
    rod((x+.255,y+.126,z-.93),(x-.197,y-.128,z+.77),.036,bronze,.047)
    for i in (-1,1):
        tube([(x-.18,y-.12,z+.66),(x-.18+.117*i,y-.129,z+.822),(x-.228+.157*i,y-.14,z+.957),(x-.25+.053*i,y-.164,z+1.084)],[.035,.035,.02,.004],gold)
    jewel(x-.221,y-.16,z+.88,.085,.136,aqua)
    for side,suf,grip in ((-1,'R',p),(1,'L',q)):
        u,v,w=grip
        pivot('Knife'+suf,'Hand'+suf,grip)
        rod((u,v,w-.164),(u,v,w+.159),.034,glove)
        rod((u-.139,v,w+.121),(u+.139,v,w+.121),.023,gold)
        for i in (-1,1):
            plate([(u,v-.044,w+.122),(u+.075*i,v,w+.206),(u+.055*i+.061*side,v-.051,w+.397),(u+.16*side,v-.138,w+.587)],silver if i<0 else steel,.029)
        jewel(u,v-.061,w+.15,.048,.077,aqua)
        pivot('Wing'+suf,'Arm'+suf,(side*.356,0,1.5))
        for j in range(3):
            a=.391+.065*j
            tube([(side*a,.012,1.55-.056*j),(side*(a+.098),.033,1.685-.06*j),(side*(a+.19),.162,1.818-.105*j)],[.081,.061,.003],gold if j==0 else silver,6)
        pivot('Cuff'+suf,'Elbow'+suf,(side*.469,-.228,1.15))
        for j in range(3):
            u=.47*side;v=-.282+.056*j;w=1.15+side*.046
            rod((u,v,w),(u,v+.061,w),.115,bronze if j==1 else gold,.13)
            jewel(u,v-.01,w+.115,.048,.041,aqua)
        pivot('Spur'+suf,'Shin'+suf,(side*.215,0,.26))
        for j in range(3):
            rod((side*.215,.01,.14+.066*j),(side*.215,.01,.198+.066*j),.122,bronze if j==1 else gold,.131)
        jewel(side*.215,-.129,.25,.066,.136,iron)
        jewel(side*.215,-.144,.25,.034,.081,aqua)
    pivot('Diadem','Head',(0,0,1.951))
    for i in (-1,1):
        tube([(i*.11,-.077,1.942),(i*.249,-.015,2.053),(i*.286,.125,2.243),(i*.233,.265,2.318)],[.063,.055,.034,.001],gold)
    jewel(0,-.214,1.949,.044,.108,gold)
    pivot('Round','HandL',q)
    x,y,z=q
    for j,r in enumerate([.367,.343,.285,.246,.13]):
        rod((x,y-.134-j*.015,z),(x,y-.164-j*.015,z),r,[bronze,iron,gold,blue,bronze][j],n=24)
    for j in range(12):
        a=j*tau/12
        ball((x+.303*sin(a),y-.206,z+.303*cos(a)),.022,.025,.022,rim,6)
    jewel(x,y-.24,z,.095,.169,aqua)
    pivot('Chest','Torso',(0,0,1.35))
    for i in (-1,1):
        plate([(0,-.276,1.117),(i*.201,-.16,1.279),(i*.281,-.171,1.493),(0,-.266,1.359)],iron,.025)
        for j in range(3):
            tube([(0,-.28,1.143+j*.071),(i*.138,-.226,1.251+j*.068),(i*.226,-.186,1.332+j*.067)],[.008,.014,.004],gold)
    jewel(0,-.29,1.357,.066,.163,gold)
    jewel(0,-.299,1.357,.038,.102,aqua)

def atelier():
    # The travelling pieces keep their silhouette; finer filigree only appears up close.
    if not kn or lod=='map':return
    use('Torso')
    for j in range(3):
        z=1.106+j*.092
        arc=[((.221+j*.019)*sin(t),-(.167+j*.019)*cos(t),z+.035*abs(sin(t))) for t in [i*.115 for i in range(-10,11)]]
        tube(arc,[.009]*len(arc),bronze,6)
    for i in (-1,1):
        suf='L' if i>0 else 'R'
        use('Shin'+suf)
        x=.215*i
        for sign in (-1,1):
            tube([(x,-.096,.175),(x+.057*sign,-.093,.335),(x+.079*sign,-.097,.41)],[.005,.011,.003],gold)
        use('Foot'+suf)
        for j in range(3):
            y=-.245+.048*j
            tube([(.115*sin(a)+x,y,.04+(.088+.014*j)*cos(a)) for a in [-1.34,-.86,-.38,0,.38,.86,1.34]],[.012]*7,steel if j!=2 else bronze)
        use('Arm'+suf)
        for j in range(4):
            a=.21+j*.34
            tube([(.39*i+.055*i*sin(a),-.072*cos(a),1.632),(.397*i+.138*i*sin(a),-.168*cos(a),1.564),(.426*i+.152*i*sin(a),-.174*cos(a),1.51)],[.004,.012,.003],gold)
    if not guard:
        use('Kite')
        for i in (-1,1):
            for j in range(7):
                t=j/7
                ball((.482+i*(.259-.052*t),-.553,1.41-.353*t),.013,.014,.013,rim,7)
            tube([(.482+i*x,-.596,1.158+z) for x,z in [(.028,-.331),(.114,-.208),(.141,-.099),(.094,-.036),(.067,-.095),(.099,-.117)]],[.003,.011,.01,.009,.007,.002],gold)
        for j in range(24):
            a=tau*j/24
            rod((.482+.181*sin(a),-.589,1.215+.181*cos(a)),(.482+.201*sin(a),-.589,1.215+.201*cos(a)),.006,gold)
        for radius in (.175,.202):
            tube([(.482+radius*sin(a),-.588,1.215+radius*cos(a)) for a in [tau*i/36 for i in range(19)]],[.006]*19,bronze)
            tube([(.482-radius*sin(a),-.588,1.215+radius*cos(a)) for a in [tau*i/36 for i in range(19)]],[.006]*19,bronze)
        use('Sword')
        for i in (-1,1):
            for j in range(5):
                h=.318+.065*j
                x=-.482-.37*h
                tube([(x+i*.042,-.398-.47*h-.041,1.063+h),(x-.014+i*.013,-.421-.47*h-.045,1.098+h)],[.006,.002],gold,5)
    if lod!='studio':return
    # Interlocking metal links below the separate faulds.
    use('Pelvis')
    for j in range(3):
        for i in range(32):
            a=(i-15.5+.5*(j%2))*.095
            z=.715-j*.033-.062*exp(-16*a*a)
            path=[(.316*sin(a+.059*cos(t)),-.256*cos(a+.059*cos(t))+.006*sin(t),z+.023*sin(t)) for t in [k*pi/4 for k in range(9)]]
            tube(path,[.005]*9,iron if j%2 else steel,4)

def finish(body,me):
    import bmesh
    from mathutils.bvhtree import BVHTree
    # Keep crisp rims on plate edges. Weld the continuous cloth only.
    bm=bmesh.new();bm.from_mesh(me)
    bm.verts.ensure_lookup_table()
    bmesh.ops.remove_doubles(bm,verts=[bm.verts[i] for i in skin['Cape']],dist=.0001)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    for f in bm.faces:f.smooth=True
    for e in bm.edges:e.smooth=e.calc_face_angle(2)<1.02
    bm.to_mesh(me);bm.free();me.update()
    uv=me.uv_layers.new(name='Etching')
    for f in me.polygons:
        axis=max(range(3),key=lambda j:abs(f.normal[j]))
        for li in f.loop_indices:
            p=me.vertices[me.loops[li].vertex_index].co
            uv.data[li].uv=(p[(axis+1)%3]*2.2,p[(axis+2)%3]*2.2)
    # Bake short-range ambient occlusion into the hand-painted vertex palette.
    tree=BVHTree.FromPolygons([v.co for v in me.vertices],[tuple(f.vertices) for f in me.polygons])
    paint=me.color_attributes['Paint'].data
    rays=[V((sqrt(1-t*t)*cos(i*2.4),sqrt(1-t*t)*sin(i*2.4),t)) for i in range(16) for t in [(i+.5)/8-1]]
    for v in me.vertices:
        p=v.co+v.normal*.003
        occ=0
        for r in rays:
            dot=v.normal.dot(r)
            if dot<=0:continue
            d=tree.ray_cast(p,r,.16)[3]
            if d!=None:occ+=dot*(1-d/.16)
        c=paint[v.index].color
        paint[v.index].color=(*[k*max(.19,1-.197*occ) for k in c[:3]],1)
    if lod=='map':
        dec=body.modifiers.new('Distance','DECIMATE');dec.ratio=.72
    if lod=='studio':
        bevel=body.modifiers.new('Chanfreins','BEVEL')
        bevel.width=.006;bevel.segments=2;bevel.angle_limit=1.04
        bevel.use_clamp_overlap=False;bevel.harden_normals=True
        bevel.offset_type='PERCENT';bevel.width_pct=8
        normal=body.modifiers.new('Reflets','WEIGHTED_NORMAL');normal.keep_sharp=True

def build():
    me=b.data.meshes.new('Effigie')
    me.from_pydata(vertices,[],faces);me.update()
    body=b.data.objects.new(hero,me)
    b.context.scene.collection.objects.link(body)
    for i,name in enumerate(('Tissu','Métal','Opale')):
        m=b.data.materials.new(name);m.use_nodes=True;m.use_backface_culling=False
        n=m.node_tree.nodes.get('Principled BSDF')
        n.inputs['Base Color'].default_value=(1,1,1,1)
        n.inputs['Metallic'].default_value=[.03,.39,.17][i]
        n.inputs['Roughness'].default_value=[.78,.41,.19][i]
        if i==2:
            n.inputs['Emission Color'].default_value=(.01,.44,.7,1) if kn and not guard else (.84,.092,.007,1)
            n.inputs['Emission Strength'].default_value=.67
        me.materials.append(m)
    for i,f in enumerate(me.polygons):f.material_index=slots[i]
    color=me.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='POINT')
    for i,r in enumerate(color.data):r.color=colors[i]
    arm=b.data.armatures.new('Rig')
    rig=b.data.objects.new('Porteur',arm)
    b.context.scene.collection.objects.link(rig)
    b.context.view_layer.objects.active=rig
    b.ops.object.mode_set(mode='EDIT')
    for name,(parent,p) in bones.items():
        bone=arm.edit_bones.new(name);bone.head=p;bone.tail=V(p)+V((0,.112,0))
        if parent:bone.parent=arm.edit_bones[parent]
    b.ops.object.mode_set(mode='OBJECT')
    for name,ids in skin.items():body.vertex_groups.new(name=name).add(ids,1,'REPLACE')
    for i in skin['Cape']:
        z=vertices[i][2]
        lower=max(0,min(1,(.925-z)/.41))
        upper=max(0,min(1,(z-.93)/.43))
        for name,value in [('Cape',upper),('Mantle',1-upper-lower),('Hem',lower)]:
            group=body.vertex_groups.get(name) or body.vertex_groups.new(name=name)
            group.add([i],value,'REPLACE')
    finish(body,me)
    b.context.view_layer.objects.active=body
    for modifier in list(body.modifiers):
        b.ops.object.modifier_apply(modifier=modifier.name)
    b.context.view_layer.objects.active=rig
    body.data.validate(clean_customdata=False)
    body.parent=rig
    body.modifiers.new('Armature','ARMATURE').object=rig
    rig.animation_data_create()
    return rig
def animate(rig,name,end):
    action=b.data.actions.new(name);action.use_fake_user=True
    rig.animation_data.action=action
    for frame in sorted(set(range(0,end+1,2))|{end}):
        f=frame/end
        positions={}
        a=f*tau;t=sin(a);u=cos(a)
        def pulse(k,w):return exp(-((f-k)/w)**2)*sin(f*pi)**.2
        def rot(j,x=0,y=0,z=0):positions[j]=tuple(radians(v) for v in (x,y,z))
        root=0,0,.013*t
        rot('Torso',1.33*t,.77*t,3*t)
        rot('Head',-2*t,0,-6*t)
        rot('Cape',-4+3*t,0,2*u)
        rot('ArmR',3*t,2,1.8*t);rot('ElbowR',-3*t)
        if name=='idle':
            # A planted lead foot, a trailing heel and a shield held across the body.
            root=.015*t,-.014,-.056+.008*t
            rot('Torso',(14 if gb else 7 if sk else 4)+1.4*t,3+u,13+2*t)
            rot('Head',-6-2*t,2*u,-12-4*t)
            rot('ThighL',-26,-6);rot('ShinL',21);rot('FootL',5,6)
            rot('ThighR',3,6);rot('ShinR',16);rot('FootR',-19,-6)
            rot('ArmL',-13+2*u,-5,-25);rot('ElbowL',12,0,-6);rot('HandL',2,0,16)
            rot('ArmR',-8+2*t,12,-9);rot('ElbowR',-6-3*t)
            rot('HandR',23+2*u,-8,0)
        elif name=='walk':
            root=.029*t,0,-.038-.028*cos(2*a)
            rot('Torso',6,-2*t,-7*u);rot('Head',-6,0,5*u)
            rot('Cape',7+6*sin(2*a),-6*t,-5*u)
            for i,suf in [(1,'L'),(-1,'R')]:
                # Alternating stance and swing with bent knees during recovery.
                hip=-23*i*u-9-9*max(0,-i*t)
                knee=15+31*max(0,-i*t)+4*max(0,i*t)
                rot('Thigh'+suf,hip)
                rot('Shin'+suf,knee)
                rot('Foot'+suf,-hip-knee+12*max(0,-i*t))
                rot('Arm'+suf,i*u*18,0,i*u*5)
                rot('Elbow'+suf,-3-5*i*u)
                rot('Hand'+suf,-8*i*u)
        elif name=='sprint':
            root=.037*t,0,-.077-.065*cos(2*a)
            rot('Torso',17,-5*t,-13*u);rot('Head',-14,0,9*u)
            rot('Cape',34+9*sin(2*a),-7*t,-12*u)
            for i,suf in [(1,'L'),(-1,'R')]:
                hip=-39*i*u-18-17*max(0,-i*t)
                knee=25+58*max(0,-i*t)+7*max(0,i*t)
                rot('Thigh'+suf,hip)
                rot('Shin'+suf,knee)
                rot('Foot'+suf,-hip-knee+28*max(0,-i*t))
                rot('Arm'+suf,i*u*29,0,i*u*9)
                rot('Elbow'+suf,-17-9*i*u)
                rot('Hand'+suf,-13*i*u)
        elif name=='attack':
            wind=pulse(.19,.132);strike=pulse(.42,.151)
            root=.041*wind,-.169*strike+.061*wind,-.043*wind-.079*strike
            rot('Torso',-9*wind+18*strike,10*wind-9*strike,-28*wind+36*strike)
            rot('Head',6*wind-10*strike,0,19*wind-23*strike)
            rot('ArmR',-97*wind-57*strike,34*wind-24*strike,8*wind+21*strike)
            rot('ElbowR',30*wind+41*strike,-12*wind)
            rot('HandR',12*wind+77*strike,-13*wind+17*strike,10*wind)
            rot('ArmL',14*strike,-21*strike,-8*wind)
            rot('ThighR',-17*wind-24*strike);rot('ShinR',22*wind+21*strike)
            rot('ThighL',-5*wind-8*strike);rot('ShinL',21*strike)
            rot('Cape',19*strike,-15*strike,9*wind)
        elif name in ('heavy','thrust','cast'):
            w=pulse(.206,.124);k=pulse(.423,.143);r=pulse(.62,.185)
            heavy=name=='heavy';cast=name=='cast'
            root=.065*w,.085*w-.184*k,-.079*w-.115*k
            rot('Torso',-15*w+24*k+6*r,9*w-6*k,-34*w+42*k+13*r)
            rot('Head',10*w-17*k,0,25*w-30*k)
            rot('ArmR',-(133 if heavy else 76)*w-(65 if heavy else 86)*k-18*r,28*w-17*k,20*k)
            rot('ElbowR',19*w+39*k+14*r)
            rot('HandR',-25*w+(99 if heavy else 84)*k+47*r,16*k)
            rot('ArmL',26*k-21*w,-22*k,-8*w)
            rot('ThighR',-33*k-17*w);rot('ShinR',43*k+19*w)
            rot('ThighL',-22*w-7*k);rot('ShinL',24*w+28*k)
            rot('Cape',38*k+20*r,-16*k,14*w)
            if cast:
                rot('ArmR',-105*k-32*w,47*k);rot('HandR',43*k)
                rot('ArmL',-57*k,-31*k);rot('Torso',-16*k,0,9*w)
        elif name in ('guard','dodge'):
            p=pulse(.427,.251);d=p if name=='dodge' else 0
            root=.217*d,.086*p,-.124*p
            rot('Torso',13*p-35*d,23*d,32*p);rot('Head',-9*p,0,-28*p)
            rot('ArmL',-34*p,-8*p,-48*p);rot('ElbowL',27*p,0,-12*p)
            rot('HandL',10*p,0,24*p);rot('ArmR',18*p,24*p)
            for suf in ('L','R'):
                rot('Thigh'+suf,-32*p,-21*d);rot('Shin'+suf,54*p);rot('Foot'+suf,-22*p)
            rot('Cape',16*p,0,-21*p)
        elif name=='fall':
            p=1-(1-f)**3;q=sin(pi*f)
            root=.08*p,.27*p,-.773*p
            rot('Torso',-86*p,16*q,17*p);rot('Head',-20*q,0,35*p)
            rot('ArmR',24*q,55*p);rot('ArmL',-33*q,-51*p)
            rot('ThighR',-72*p);rot('ShinR',18*q);rot('ThighL',-90*p);rot('ShinL',41*q)
            rot('Cape',-66*p)
        elif name=='hit':
            p=pulse(.3,.18)
            root=.042*p,.19*p,-.04*p
            rot('Torso',-24*p,-10*p,-12*p);rot('Head',-19*p)
            rot('ArmR',-13*p,27*p);rot('ArmL',-16*p,-23*p)
            rot('ThighL',-14*p);rot('ThighR',-18*p);rot('ShinL',13*p);rot('ShinR',19*p)
        elif name=='interact':
            p=sin(pi*f)**2
            root=0,0,-.28*p
            rot('Torso',32*p,0,13*p);rot('Head',8*p)
            rot('ThighR',-45*p);rot('ShinR',91*p);rot('FootR',-46*p)
            rot('ThighL',-49*p);rot('ShinL',94*p);rot('FootL',-45*p)
            rot('ArmR',-42*p,18*p);rot('HandR',36*p,-17*p)
            rot('ArmL',-16*p,-8*p);rot('Cape',-21*p)
        # Wrists, torso and the free arm settle at different times after contact.
        def offset(key,x,y,z):
            positions[key]=tuple(a+radians(b) for a,b in zip(positions.get(key,(0,0,0)),(x,y,z)))
        if name in ('attack','heavy','thrust'):
            brace=pulse(.11,.084); snap=pulse(.425,.059); settle=pulse(.595,.1); relax=pulse(.79,.106)
            mass=1.48 if name=='heavy' else .52 if name=='thrust' else 1
            offset('HandR',mass*(-21*brace+15*snap-10*settle+6*relax),-19*brace+12*settle,8*snap-6*relax)
            offset('Torso',-5*brace+4*settle,-4*settle,9*settle-5*relax)
            offset('ElbowL',-13*brace+19*settle,0,18*settle)
            offset('Head',-4*settle,0,-13*settle+7*relax)
            offset('FootL',-16*brace+17*snap,0,9*settle)
        elif name=='guard':
            recoil=pulse(.485,.064)
            offset('ElbowL',-12*recoil,0,12*recoil)
            offset('Torso',-8*recoil,0,-9*recoil)
            offset('Head',5*recoil,0,7*recoil)
        elif name=='hit':
            offset('HandR',32*pulse(.47,.13),-18*pulse(.52,.15),0)
            offset('Head',9*pulse(.61,.15),0,17*pulse(.44,.16))
        if name=='fall' and sk:
            offset('Torso',43*f,18*f,-67*f);offset('Head',46*f,20*f,17*f)
            offset('ArmR',82*f,0,0);offset('ArmL',-47*f,0,0)
        if name=='fall' and gb:
            offset('Torso',137*f,48*f,32*f);offset('ThighL',46*f,0,0)
        if 'Jaw' in bones:
            gape={'hit':21,'heavy':18,'attack':13,'cast':15,'thrust':10,'guard':6}.get(name,0)
            rot('Jaw', (1+t)*1.5 if name=='idle' else 24*f if name=='fall' else gape*pulse(.32 if name=='hit' else .41,.21))
        if name=='idle':
            # Shoulders and wrists settle out of phase with the breath.
            breathe=sin(a-.47)
            offset('ArmL',1.9*breathe,1.3*u,0)
            offset('ElbowR',-2*sin(a-.79),0,1.7*u)
            offset('Head',1.35*sin(a-.96),0,2.4*sin(2*a+.55))
        if 'Plume' in bones:
            bend=3 if name=='idle' else 9 if name in ('walk','sprint') else 16*sin(f*pi)
            rot('Plume',bend*sin(2*a),bend*.74*sin(a),-bend*.66*sin(2*a))
        flow=positions.get('Cape',(0,0,0))
        for idx,key in enumerate(('Mantle','Hem')):
            lag=.09*(idx+1)
            wave=sin(a-lag*7)
            k=sin(pi*f)**2
            bend={'walk':9,'sprint':17,'idle':2.6}.get(name,0)
            if bend:rot(key,bend*(.5+.42*wave),bend*.25*cos(a-idx),bend*.23*wave)
            elif name=='fall':rot(key,-11*f)
            else:rot(key,degrees(flow[0])*.29+12*k*sin(2*a-lag*9),8*k*wave,7*k*cos(a-lag))
        for pb in rig.pose.bones:
            pb.rotation_mode='XYZ'
            if pb.name=='Pelvis':
                pb.location=root;pb.keyframe_insert('location',frame=frame+1)
            if pb.name in positions:
                pb.rotation_euler=positions[pb.name];pb.keyframe_insert('rotation_euler',frame=frame+1)
            else:pb.rotation_euler=(0,0,0)
    rig.animation_data.action=None
    for p in rig.pose.bones:p.matrix_basis.identity()
lod=next((k for k in ('studio','map') if '--'+k in sys.argv),'battle')
suffix={'map':'-map','studio':'-studio','battle':''}[lod]
for hero in ('knight','skeleton','goblin','nox','guardian'):
    if '--nox' in sys.argv and hero!='nox':continue
    if '--85' in sys.argv and hero not in ('knight','skeleton','goblin'):continue
    if '--others' in sys.argv and hero=='knight':continue
    if '--knight' in sys.argv and hero!='knight':continue
    b.ops.wm.read_factory_settings(use_empty=True)
    s=b.context.scene;s.render.fps=60
    guard=hero=='guardian';kn=guard or hero=='knight';sk=hero=='skeleton';nox=hero=='nox';gb=hero=='goblin' or nox
    vertices=[];faces=[];slots=[];colors=[];bones={};skin={}
    sea=aqua if kn or nox else 'lff5b12'
    fabric,fold=(blue,'s255194') if kn else (red,scarlet) if sk else (hide,tan)
    green,skinHi,bone,boneHi='s679943','s96bd54','se5c790','sfff0c1'
    if hero=='goblin':green,skinHi,fabric,fold='s627044','s8d8a53','s351e19','s563022'
    if sk:bone,boneHi,fabric,fold='sc3a273','sdfcea9','s510f1d','s6d1a26'
    if nox:fabric,fold=('s008886','s42dddd')
    if guard:fabric,fold,sea='s550f24',red,'lff5211'
    legs();body();helm();arms();regalia();atelier();harness()
    rig=build()
    for name,length in [('walk',24),('sprint',16),('attack',20),('hit',16),('interact',36),('idle',72),('heavy',29),('thrust',22),('cast',29),('guard',24),('dodge',20),('fall',22)]:
        animate(rig,name,length*2)
    rig.animation_data.action=b.data.actions['idle']
    s.frame_set(1);s.frame_end=145
    if '--blend' in sys.argv:b.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(__file__),hero+'.blend'),compress=True)
    b.ops.export_scene.gltf(filepath=os.path.join(out,hero+suffix+'.glb'),export_format='GLB',export_apply=True,export_animations=True,export_vertex_color='ACTIVE',export_skins=True,export_force_sampling=True,export_optimize_animation_size=True,export_optimize_animation_keep_anim_armature=False,export_cameras=False,export_yup=True)
    print(hero,len(vertices),len(faces))
