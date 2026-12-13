"""Offline sound design. Original march, insects, foley, room and radio synthesis."""
from pathlib import Path
import json, numpy as np, soundfile as sf
from scipy.signal import sosfilt,butter,fftconvolve,resample_poly
from scipy.ndimage import gaussian_filter1d
R=24000
V=Path('work/voice')
out=Path('game/audio')
out.mkdir(exist_ok=True)
rng=np.random.default_rng(19680718)
r=rng.uniform
def clock(sec):return np.arange(round(R*sec),dtype=float)/R
def sine(f,t,phi=0):return np.sin(2*np.pi*f*t+phi)
def norm(a):return a/max(.00001,abs(a).max())
def filt(a,lo,hi,n=2):return sosfilt(butter(n,[lo,hi],fs=R,btype='bandpass',output='sos'),a)
def noise(t,lo,hi):return norm(filt(rng.normal(size=len(t)),lo,hi))
def env(t,attack=.01,release=.05):return np.minimum(np.minimum(t/attack,(t[-1]-t)/release),1)
def voice(name):
 a,s=sf.read(V/(name+'.wav'))
 if a.ndim>1:a=a.mean(axis=1)
 a=resample_poly(a,R,s);p=np.flatnonzero(abs(a)>.004)
 return norm(a[max(0,p[0]-500):p[-1]+1800])
def put(a,b,sec,amp=1):
 j=int(sec*R)
 n=min(len(b),len(a)-j)
 if n>0:a[j:j+n]+=amp*b[:n]
def reverb(a,rt,wet=0.22,size=1):
 t=clock(rt)
 ir=noise(t,85,4100)*np.exp(-6.5*t/rt)*np.minimum(t/.03,1)
 ir[:round(.014*R*size)]=0
 ir=ir/np.sqrt(np.sum(ir**2))
 for ms,vol in [(23,.6),(41,.51),(65,.27),(89,.16),(117,.12),(166,.14)]:
  if ms/1000*size<rt:ir[int(ms*.001*R*size)]+=vol
 x=fftconvolve(a,ir)*wet;x[:len(a)]+=a
 return x
def save(n,a,peak=.84,q=.35):
 a=norm(a)*peak
 if len(a)>R*18:
  import subprocess
  sf.write(V/(n+'.wav'),a,R)
  subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(V/(n+'.wav')),'-c:a','libvorbis','-q:a','4',str(out/(n+'.ogg'))],check=True)
 else:sf.write(out/(n+'.ogg'),a,R,format='OGG',subtype='VORBIS',compression_level=1-q)
 print(n,round(len(a)/R,2),round(np.sqrt(np.mean(a*a)),3))
def stretch(a,s):
 return np.interp(np.arange(0,len(a),s),np.arange(len(a)),a)
def speaker(a,scale=1):
 a=stretch(a,scale)
 t=clock(len(a)/R)
 x=np.interp((t+.00038*sine(2.4,t)+.00012*sine(5.7,t)+.00002*sine(48,t))*R,np.arange(len(a)),a)
 x=norm(filt(x,305,3400,3))
 x=filt(np.tanh(x*2.9+filt(x,970,1470,2)*1.15),320,3670,3)
 drop=np.ones_like(t)
 for k in range(int(t[-1]*1.7)):
  u=r(0,t[-1]);drop*=1-r(.35,.96)*np.exp(-((t-u)/r(.001,.011))**2)
 x=x*drop+noise(t,260,4200)*.046+sine(100,t)*.007
 x=norm(x)
 xx=np.zeros(len(x)+round(.48*R));put(xx,x,.22)
 put(xx,filt(x,240,2650),.303,.19);put(xx,filt(x,380,2140),.409,.103)
 for s in [.001,t[-1]+.27]:
  z=clock(.16)
  put(xx,noise(z,350,3900)*np.exp(-23*z)+.4*sine(240,z)*np.exp(-40*z),s,.84)
 return reverb(xx,.99,.15,1.6)
for key in json.loads(Path('tools/voice.json').read_bytes()):
 if key in ['chantA','chantB','here']:continue
 save(key,speaker(voice(key),.932 if key=='meeting' else .975 if key in ['call','order'] else .956))
a=voice('here')
save('here',reverb(stretch(a,.901),1.9,.39))
a=clock(5)*0
for j in range(24):put(a,stretch(voice('chantA' if j%3 else 'chantB'),r(.84,1.13)),r(0,.21),r(.26,1))
save('chant',reverb(filt(a,190,2700),2.1,.66))
# Individual palms and shoes have a short cavity resonance and a second contact.
x=clock(10)*0
for j in range(38):
 t=clock(.125)
 tone=r(620,1680)
 clap=(noise(t,370,8000)*.67+noise(t,tone,tone+420))*np.exp(-70*t)*env(t,.0004)
 s=r(0,.64);period=r(.23,.48)
 while s<9.92:
  put(x,clap,s,r(.22,.98));s+=period*r(.87,1.12)
save('applause',reverb(x,1.27,.52),.73)
for j in range(5):
 t=clock(.55)
 thump=sine(85+r(-10,10)+65*np.exp(-28*t),t)*np.exp(-25*t)
 a=.57*thump+1.43*noise(t,71,185)*np.exp(-18*t)
 for s in [0,.086,.13]:
  u=clock(.28)
  put(a,(noise(u,405,3054)*.375+.82*noise(u,130,640))*np.exp(-u*24)*env(u,.007),s,r(.43,.93))
 for i in range(42):
  z=clock(.036);tt=r(.012,.22);put(a,sine(r(800,6000),z)*np.exp(-320*z),tt,r(.008,.055))
 save('step'+str(j),a*env(t,.007),.82)
for j in range(3):
 t=clock(.65)
 x=noise(t,126,1000)*np.exp(-t*35)
 for f in [74,110,214,370,661,2008]:
  x+=r(.05,.4)*sine(f*r(.94,1.03),t)*np.exp(-r(13,36)*t)
 x=x*env(t,.002)
 put(x,x[:7000].copy(),r(.067,.15),.44)
 save('floor'+str(j),reverb(x,.48,.28))
t=clock(2.32)
f=102+45*np.sin(3*t)+25*np.sin(8*t)+3*sine(65,t)+16*noise(t,1,17)
phase=2*np.pi*np.cumsum(f)/R
y=sum(np.sin(phase*j)*r(.18,.84)/j**.65 for j in range(1,14))
y=(y+.22*noise(t,95,870))*(.43+.55*np.sin(t*6)**4)*np.maximum(0,np.sin(1.6*t))**.63
put(y,noise(t,40,320)*np.exp(-42*t),.024)
put(y,noise(t,40,230)*np.exp(-27*t),1.95,1.76)
save('door',reverb(y,.7))
for name,base,seconds in [('chink',1940,.98),('keys',3100,.93),('dial',430,.18),('latch',217,.44),('switch',675,.32),('stamp',79,.86),('clack',370,.65),('bowl',974,1.55)]:
 t=clock(seconds)
 metal=name in ['chink','keys','bowl']
 a=0*t
 for k in range(6 if name=='keys' else 2):
  p=0 if not k else r(.025,seconds*.33);b=base*r(.88,1.13)
  y=noise(t,b*.42,min(10000,b*4))*np.exp(-122*t)
  if not metal:y+=1.5*noise(t,65,3300)*np.exp(-93*t)
  for harm,g in zip([1,1.48,2.64,3.86],[.63,.24,.16,.08]):
   if harm*b<11000:y+=sine(harm*b,t)*g*np.exp(-(7 if metal else 47)*harm*t)
  put(a,y*env(t,.0006,.04),p,1 if not k else .62)
 save(name,reverb(a,.44,.135))
t=clock(.9)
paper=noise(t,650,7200)*np.abs(noise(t,.9,20))**.75*env(t,.15,.32)
for i in range(140):
 p=r(.04,.72);put(paper,noise(t,850,8200)*np.exp(-360*t),p,r(.015,.49))
save('paper',paper,.68,.5)
t=clock(1.6)
save('static',noise(t,850,6700)*np.maximum(.02,noise(t,2,15)+.31)*env(t,.035,.58)+.087*sine(970+19*sine(7,t),t)*np.exp(-3*t))
# Layered stridulation. Slightly different positions, trill rates and phrases.
t=clock(16)
x=noise(t,60,610)*.09+noise(t,940,5400)*.023
for i in range(13):
 f=r(3200,6410);phase=2*np.pi*np.cumsum(f+20*sine(.7,t,i)+77*noise(t,.4,26))/R
 rr=r(53,120)
 syll=np.maximum(0,sine(rr,t+r(.0004,.0015)*sine(.84,t)+.016*noise(t,.25,2)))**.44
 loud=np.clip(.39+.54*np.sin(t*r(.66,2.17)+i)+.14*noise(t,.1,2.3),0,1)
 x+=(.45*np.sin(phase)+1.2*noise(t,f-400,f+430))*(.28+syll)*loud*r(.02,.049)
def loop(x,fade=1):
 n=int(fade*R);a=x[:-n].copy();k=np.linspace(0,1,n);a[:n]=x[-n:]*(1-k)+x[:n]*k;return a
save('cicadas',loop(x),.83,.45)
t=clock(14);x=noise(t,86,880)*(.5+.5*noise(t,.5,3))+.05*noise(t,1900,2900)
for i in range(22):
 f=r(2380,3700)
 x+=.055*sine(f,t)*np.maximum(0,sine(r(10,19),t))**3*np.maximum(0,sine(r(.12,.75),t,i))**4
save('night',loop(x),.71,.37)
t=clock(9)
x=.15*noise(t,920,5100)+.13*noise(t,185,930)+.13*sine(100,t)+.12*sine(50,t)+.023*sine(2300,t)*sine(.25,t)
for _ in range(85):put(x,noise(t[:800],285,6600)*np.exp(-260*t[:800]),r(0,8.9),r(.005,.33))
save('hum',loop(x),.48,.2)
t=clock(3.9)
x=sum(sine(u,t)*r(.25,.72) for u in [39,40.7,60,79,80.4,122.8])
save('toll',reverb((x+.53*noise(t,26,93))*np.exp(-t)*env(t,.055,.5),2.3,.31),.77)
# Brass, bowed reeds, a small drum and cymbal. A new five-note march, narrow-band on the line.
mel=[(0,1),(4,1),(7,1.5),(9,.5),(7,1),(4,1),(2,2),(4,1),(7,1),(9,.5),(12,1),(9,.5),(7,3),(2,1),
 (4,1.5),(2,.5),(0,1),(2,1),(4,1),(7,1),(2,1),(0,1),(2,.5),(4,.5),(7,1),(4,1),(2,1),(0,3),(7,1),
 (9,1),(9,.5),(7,.5),(9,1),(12,1),(14,1.5),(12,.5),(9,2),(7,1),(4,1),(7,1),(9,1),(7,3),(4,1),
 (2,1),(4,.5),(7,.5),(9,1),(7,1),(4,1.5),(2,.5),(0,1),(4,1),(2,1),(4,.5),(2,.5),(0,1),(-3,1),(0,4)]
beat=.448;dur=beat*sum(i for n,i in mel);music=clock(dur+1)*0
for layer,pitch,volume in [(0,1,.87),(1,2,.32),(2,.5,.51)]:
 s=0
 for i,(note,k) in enumerate(mel):
  f=330*2**(note/12)*pitch*r(.998,1.002)
  t=clock(k*beat*.97+.044)
  vib=.008*sine(r(4.8,6.4),t)*np.clip(t*4,0,1)
  phase=2*np.pi*np.cumsum(f*(1+vib-.06*np.exp(-52*t)))/R
  wave=sum(np.sin(phase*h)*amp for h,amp in enumerate([0,1,.57,.35,.305,.18,.10,.049,.018]) if h*f<10300)
  put(music,env(t,.044,.091)*wave*(1+.2*np.exp(-15*t)),s+r(.0,.014),volume)
  s+=k*beat
for i in range(round(dur/beat)):
 t=clock(.38);z=clock(.74)
 if i%2==0:
  put(music,sine(91+48*np.exp(-19*t),t)*np.exp(-12*t),i*beat,2)
  put(music,sine(165*(1.5 if i%4>0 else 1),t)*env(t,.02,.1),i*beat,1.3)
 else:put(music,noise(t,217,5600)*np.exp(-19*t),beat*i,.94)
 if i%8==0:put(music,noise(z,1600,9700)*np.exp(-5*z),beat*i,2.3)
save('march',speaker(reverb(norm(music),1.3,.34)),.65,.4)



