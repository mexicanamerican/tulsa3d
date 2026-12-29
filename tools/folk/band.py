"""The six players on the stage at Cain's, and the hockey players at the BOK Center (at the end). Nobody recorded them: each starts from a recorded way of standing or sitting, then the arms are bent until the hands
are where they belong on the instrument, a little further along for every step of four beats. Everything is written in the player's own space: forward, up, right."""
import numpy as np
N=['Pelvis','Spine','Spine1','Spine2','Neck','Head','L_Clavicle','L_UpperArm','L_Forearm','L_Hand','R_Clavicle','R_UpperArm','R_Forearm','R_Hand','L_Thigh','L_Calf','L_Foot','L_Toe0','R_Thigh','R_Calf','R_Foot','R_Toe0'];I={n:i for i,n in enumerate(N)}
W=lambda p:np.array([-p[2],p[1],p[0]],float)            # player space to the recordings' space
unit=lambda v:np.asarray(v,float)/np.linalg.norm(v)
def qm(a,b): x,y,z,w=a;X,Y,Z,S=b;return np.array([w*X+x*S+y*Z-z*Y,w*Y-x*Z+y*S+z*X,w*Z+x*Y-y*X+z*S,w*S-x*X-y*Y-z*Z])
def qr(q,v): u=q[:3];return v+2*np.cross(u,np.cross(u,v)+q[3]*v)
def turn(a,b):                                            # the shortest turn from one direction to another
    a,b=unit(a),unit(b);q=np.append(np.cross(a,b),1+a@b);return q/np.linalg.norm(q)
def axis(n,t): return np.append(unit(n)*np.sin(t/2),np.cos(t/2))
def mat2q(m):
    t=np.trace(m)
    if t>0: s=np.sqrt(t+1)*2;return np.array([(m[2,1]-m[1,2])/s,(m[0,2]-m[2,0])/s,(m[1,0]-m[0,1])/s,s/4])
    i=int(np.argmax(np.diag(m)));j,k=(i+1)%3,(i+2)%3;s=np.sqrt(1+m[i,i]-m[j,j]-m[k,k])*2;q=np.zeros(4);q[i]=s/4;q[j]=(m[j,i]+m[i,j])/s;q[k]=(m[k,i]+m[i,k])/s;q[3]=(m[k,j]-m[j,k])/s;return q
def spin(P,ids,c,q):                                     # turn some bones together about a point
    for i in ids: P[i,4:]=c+qr(q,P[i,4:]-c);P[i,:4]=qm(q,P[i,:4])
UP=list(range(1,14));ARM={'L':[7,8,9],'R':[11,12,13]}
class Hands:
    """which way the fingers point and the palm faces, in each hand bone's own axes, from the shape of the hand"""
    def __init__(s,verts):
        s.f={}
        for side,v in verts.items():
            c=v.mean(0);w,E=np.linalg.eigh(np.cov((v-c).T));long,thin=E[:,2],E[:,0];long=long*np.sign(long@c);t=(v-c)@long;tip=v[t>np.percentile(t,85)].mean(0);mid=v[t<np.percentile(t,50)].mean(0);thin=thin*np.sign(thin@(tip-mid));s.f[side]=(long,thin)
def arm(P,H,side,hand,elbow,fingers,palm):
    """bend one arm: the wrist goes to hand, the elbow leans toward elbow (a direction), and the hand turns"""
    a,b,c=ARM[side];S,E,T=P[a,4:].copy(),P[b,4:].copy(),W(hand);h=P[c,4:].copy();l1,l2=np.linalg.norm(E-S),np.linalg.norm(h-E);d=T-S;D=np.linalg.norm(d);m=min(D,(l1+l2)*.985);d/=D;T=S+d*m
    x=(l1*l1-l2*l2+m*m)/(2*m);r=np.sqrt(max(0,l1*l1-x*x));e=W(elbow);e=unit(e-d*(e@d));E2=S+d*x+e*r
    spin(P,[a],S,turn(E-S,E2-S));P[b,:4]=qm(turn(h-E,T-E2),P[b,:4]);P[b,4:]=E2
    lo,th=H.f[side];f=unit(W(fingers));n=W(palm);n=unit(n-f*(n@f));A=np.stack([lo,th,np.cross(lo,th)],1);B=np.stack([f,n,np.cross(f,n)],1);P[c,:4]=mat2q(B@np.linalg.inv(A));P[c,4:]=T
    # half of the hand's turning belongs to the forearm
STEPS=24
def frame(o,x,z): x=unit(x);z=np.asarray(z,float);z=unit(z-x*(z@x));return dict(o=np.asarray(o,float),x=x,y=np.cross(z,x),z=z)
at=lambda F,a,b,c:F['o']+F['x']*a+F['y']*b+F['z']*c
def build(stand,stand_f,sit,H,Hf):
    """each player: which person, the rows, and where each thing they hold is and which bone it hangs on"""
    out=[]
    def play(name,k,base,fn,sway=.022,hold=None,lean=0,foot='R',head=0,look=0,tip=0):
        rows=[];h=H if k%2==0 else Hf
        for s in range(STEPS):
            P=base.copy();b=s/STEPS*4;w=2*np.pi
            if lean: spin(P,UP,P[0,4:].copy(),axis(W([0,0,1]),-lean))
            fn(P,h,b)
            c=P[0,4:].copy();spin(P,UP,c,axis(W([1,0,0]),sway*np.sin(w*b/4)));spin(P,[4,5],P[4,4:].copy(),axis(W([0,0,1]),-(.05*max(0,np.cos(w*b))+head)))
            if look or tip: spin(P,[4,5],P[4,4:].copy(),axis(W([0,1,0]),look));spin(P,[5],P[5,4:].copy(),axis(W([1,0,0]),tip))
            if foot: t=.24*max(0,np.sin(w*b));A=P[I[foot+'_Foot'],4:].copy();spin(P,[I[foot+'_Foot'],I[foot+'_Toe0']],A,axis(W([0,0,1]),t))
            rows.append(P)
        out.append(dict(name=name,k=k,rows=np.array(rows),hold=hold))
    base=stand.copy();base[:,4]-=base[0,4];base[:,6]-=base[0,6];bf=stand_f.copy();bf[:,4]-=bf[0,4];bf[:,6]-=bf[0,6];st=sit.copy();st[:,4]-=st[0,4];st[:,6]-=st[0,6]
    # guitars: x runs up the neck, z out of the top. The strumming hand crosses the strings down on the beat and up between beats
    def guitar(F,fret,strum):
        def f(P,h,b):
            u=np.sin(2*np.pi*b);arm(P,h,'R',at(F,strum-.045,.125-.035*u,.075),[-.55,-.35,.75],-F['y']*.80+F['x']*.60-F['z']*.10,-F['z'])
            arm(P,h,'L',at(F,fret,-.085,.005),[.25,-.8,-.45],F['y']*.75+F['z']*.45+F['x']*.25,F['z']*.35+F['y']*.5-F['x']*.2)
        return f
    G=frame([.205,1.09,.085],[.10,.36,-.93],[.97,.10,.14]);play('flattop',6,base,guitar(G,.50,-.05),hold=dict(guitar=(G,'Spine1')))
    G=frame([.215,1.12,.075],[.14,.30,-.94],[.96,.14,.16]);play('archtop',2,base,guitar(G,.42,-.02),sway=-.02,foot='L',hold=dict(guitar=(G,'Spine1')))
    # fiddle: tucked under the jaw on the left, the bow drawn across it, one stroke a beat
    V=frame([.150,1.392,-.140],[.80,.02,-.60],[-.10,.96,.26]);across=unit(V['y']*-1.0+V['x']*.04+V['z']*.12);cross=at(V,-.035,0,.055)
    def fid(P,h,b):
        s=.17*np.cos(np.pi*b);wr=cross+across*(.335+s)+V['z']*.03;arm(P,h,'R',wr-V['z']*-.02,[.2,-.75,.62],-across*.55+V['x']*.75-V['z']*.35,-V['z'])
        arm(P,h,'L',at(V,.30,-.035,-.055),[.35,-.9,-.05],V['z']*.55-V['x']*-.15+V['y']*.80,-V['x']*.7+V['z']*.3)
    play('fiddle',1,bf,fid,look=.42,tip=-.16,head=.10,hold=dict(fiddle=(V,'Spine2'),bow=(dict(cross=cross,across=across,up=V['z']),'R_Hand')))
    # upright bass: it leans back on him, its neck by his left ear
    B=frame([.42,.86,-.13],[-.17,.98,-.07],[.98,.16,.10])
    def bass(P,h,b):
        p=max(0,np.cos(np.pi*b*2))**3;arm(P,h,'R',at(B,.20,.125+.03*p,.12),[-.3,-.25,.9],-B['x']*.60-B['y']*.75-B['z']*.12,-B['z']*.8-B['y']*.3)
        arm(P,h,'L',at(B,.70,-.075,.035),[.1,-.55,-.85],B['z']*.75+B['y']*.45+B['x']*.45,B['y']*.9-B['z']*.3)
    play('bass',4,base,bass,sway=.012,foot='R',hold=dict(bass=(B,None)))
    # drums, seated: eighth notes on the hat with the right, the snare on two and four with the left
    def hit(b,o,every): t=((b-o)/every)%1;return min(1,abs(t-round(t))*every*3.2)
    def drums(P,h,b):
        r=hit(b,0,.5);l=hit(b,1,2);arm(P,h,'R',[.40,.83+.10*r,-.02],[-.2,-.6,.75],[.72,-.28+.55*r,-.62],[-.1,-1,-.1]);arm(P,h,'L',[.33,.735+.17*l,-.17],[-.2,-.6,-.75],[.92,-.30+.75*l,.24],[0,-1,.1])
    play('drums',0,st,drums,sway=.012,lean=.06,hold=dict(stickR=(None,'R_Hand'),stickL=(None,'L_Hand')))
    # pedal steel, seated: the left hand slides the bar, the right one picks
    def steel(P,h,b):
        s=.13*np.sin(2*np.pi*b/4);p=max(0,np.cos(2*np.pi*b*1.0))**2;arm(P,h,'L',[.34,.835,-.13+s],[-.3,-.45,-.8],[.80,-.30,.50],[0,-1,0]);arm(P,h,'R',[.33,.845+.018*p,.27],[-.3,-.45,.8],[.86,-.35,-.36],[0,-1,-.15])
    play('steel',8,st,steel,sway=.01,lean=.16,head=.22,hold=dict(bar=(None,'L_Hand')))
    return out

# ---- on the ice ----  one full stride, left then right, for everyone who skates, and a goalie's crouch
def leg(P,side,ankle,knee,yaw,pitch,rest):
    """bend one leg: the ankle goes to a spot, the knee leans toward knee, and the foot keeps its shape, turned and tipped"""
    a,b,c,t=[I[side+n] for n in('_Thigh','_Calf','_Foot','_Toe0')];S,E,h=P[a,4:].copy(),P[b,4:].copy(),P[c,4:].copy();T=W(ankle);l1,l2=np.linalg.norm(E-S),np.linalg.norm(h-E);d=T-S;D=np.linalg.norm(d);m=min(D,(l1+l2)*.99);d/=D;T=S+d*m
    x=(l1*l1-l2*l2+m*m)/(2*m);r=np.sqrt(max(0,l1*l1-x*x));e=W(knee);e=unit(e-d*(e@d));E2=S+d*x+e*r;spin(P,[a],S,turn(E-S,E2-S));P[b,:4]=qm(turn(h-E,T-E2),P[b,:4]);P[b,4:]=E2
    q=qm(axis(W([0,1,0]),yaw),axis(W([0,0,1]),pitch));off=rest[t,4:]-rest[c,4:];P[c,:4]=qm(q,rest[c,:4]);P[c,4:]=T;P[t,:4]=qm(q,rest[t,:4]);P[t,4:]=T+qr(q,off)
def hold(P,H,side,at_,along,elbow,flip):
    """a hand closed around a shaft that runs along a direction"""
    d=unit(along);out=unit(np.cross(d,[0,1,0]))*flip;arm(P,H,side,at_,elbow,unit(out*.75+d*.45),unit(np.cross(d,out))*flip*-1)
def hockey(stand,H):
    base=stand.copy();base[:,4]-=base[0,4];base[:,6]-=base[0,6];ay=base[I['L_Foot'],5];skate=[];goal=[];sticks={}
    def crouch(down,lean,side=0,hips=.22):
        P=base.copy();P[:,5]-=down;P[:,4]-=side;c=P[0,4:].copy();q=axis(W([0,0,1]),-hips);spin(P,[0]+UP+[14,15,16,17,18,19,20,21],c,q);spin(P,UP,P[1,4:].copy(),axis(W([0,0,1]),-lean));spin(P,[4,5],P[4,4:].copy(),axis(W([0,0,1]),(lean+hips)*.42));spin(P,[5],P[5,4:].copy(),axis(W([0,0,1]),(lean+hips)*.40));return P
    ez=lambda t:t*t*(3-2*t)
    for s in range(STEPS):
        b=s/STEPS;P=crouch(.215+.02*np.cos(4*np.pi*b),.50,side=.055*np.cos(2*np.pi*b))
        for side,sg,ph in(('L',-1,b),('R',1,(b+.5)%1)):
            if ph<.55: t=ez(ph/.55);f,r,u,yaw,pit=.16-.54*t,.075+.30*t,0,.15+.50*t,-.04*t
            else: t=ez((ph-.55)/.45);f,r,u,yaw,pit=-.38+.54*t,.375-.30*t,.15*np.sin(np.pi*t),.65-.50*t,-.34*np.sin(np.pi*t)
            leg(P,side,[f,ay+u,sg*r],[1,.15,sg*.22],-sg*yaw,pit,base)
        top=np.array([.36,.985,-.10+.02*np.sin(2*np.pi*b)]);tip=np.array([1.12,.02,.42+.13*np.sin(2*np.pi*b)]);d=unit(tip-top)
        hold(P,H,'L',top+d*.03,d,[-.4,-.2,-.9],-1);hold(P,H,'R',top+d*.36,d,[-.5,-.1,.9],1);skate.append(P)
        if s==0: sticks['skate']=dict(top=top.tolist(),tip=tip.tolist())
    for s in range(STEPS):
        w=2*np.pi*s/STEPS;P=crouch(.30+.012*np.sin(2*w),.42,side=.03*np.sin(w),hips=.30)
        for side,sg in(('L',-1),('R',1)): leg(P,side,[.02,ay,sg*.36],[1,0,sg*.02],-sg*.42,0,base)
        top=np.array([.50,.80,.40]);tip=np.array([.80,.05,.10]);d=unit(tip-top);arm(P,H,'L',[.46,.80+.02*np.sin(w),-.52],[-.3,-.5,-.9],[.10,.93,-.35],[.95,-.05,.25]);hold(P,H,'R',top+d*.22,d,[-.4,-.1,.9],1);goal.append(P)
        if s==0: sticks['goal']=dict(top=top.tolist(),tip=tip.tolist())
    return dict(skate=np.array(skate),goal=np.array(goal)),sticks
