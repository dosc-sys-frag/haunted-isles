"""The marks James was shown on 26 December in place of the heart: a scratched witch's mark, the mark with an eye in it, an eye side on and an eye straight on. Writes _opt.html, a page that shows each one kept and not kept. Take the paths from here once he has chosen, then delete this file."""
import math,random
R=random.Random(4)
def blade(a,r0,r1,w):   # a sharp petal
    c=lambda r,b:(12+r*math.cos(b),12+r*math.sin(b));p0=c(r0,a);p1=c(r1,a);m1=c((r0+r1)*.46,a-w);m2=c((r0+r1)*.46,a+w)
    return 'M%.2f %.2fQ%.2f %.2f %.2f %.2fQ%.2f %.2f %.2f %.2fz'%(*p0,*m1,*p1,*m2,*p0)
def ring(r,j,n=26,a0=0,a1=2*math.pi):   # a ring scratched by hand
    P=[(12+(r+R.uniform(-j,j))*math.cos(a0+(a1-a0)*k/n),12+(r+R.uniform(-j,j))*math.sin(a0+(a1-a0)*k/n)) for k in range(n+1)]
    return 'M'+'L'.join('%.2f %.2f'%p for p in P)
A=[math.pi/3*k-math.pi/2 for k in range(6)]
line=lambda a,r0,r1,d=0:'M%.2f %.2fL%.2f %.2f'%(12+r0*math.cos(a),12+r0*math.sin(a),12+r1*math.cos(a+d),12+r1*math.sin(a+d))
petals=''.join(blade(a,0,10.6,.42) for a in A)
S=''.join(line(a,8.2,11.8,R.uniform(-.05,.05)) for a in A)
scr=f'<path d="{ring(9,.22)}"/><path d="{ring(8.5,.2,18,.6,4.9)}" stroke-width=".8"/>'
W1=scr+f'<path d="{petals}"/>'
W1on=scr+f'<path class="f" d="{petals}"/>'
sp=''.join(blade(a,4.700,11.6,.3) for a in A)
lid='M6.300 12.200C8.600 8.900 15.400 8.900 17.700 12.200 15.400 15.500 8.600 15.500 6.300 12.200z'
W2=f'<path d="{ring(9.2,.18)}"/><path d="{sp}"/><path d="M7.300 12.300C9.500 14.300 14.500 14.300 16.700 12.300"/>'
W2on=f'<path d="{ring(9.2,.18)}"/><path class="f" d="{sp}"/><path class="k" d="{lid}"/><path class="f" d="M12 8.900Q14.600 12.200 12 15.500 9.400 12.200 12 8.900z"/>'
E1off='<path d="M2.200 9.500C6.500 14.800 17.500 14.800 21.800 9.500M5.200 12.500 3.200 15.600M9.300 14.200 8.300 17.700M14.700 14.200 15.700 17.700M18.800 12.500 20.800 15.600"/>'
E1=f'<path d="M1.800 10.200C6.200 9 9 7.900 13 8.100 17.500 8.300 20 10.500 22.300 14 18 17.300 13.500 18 9.700 16.800 6 15.600 3.700 13.300 1.800 10.200z"/><circle class="f" cx="12.600" cy="12.700" r="4.300"/><path class="z" d="M12.600 8.600Q14.300 12.700 12.600 16.900 10.900 12.700 12.600 8.600z"/><path d="M1.500 7.200C6.500 5.200 14 4.200 21.500 9" stroke-width="1.900"/>'
E2=f'<path d="M1.500 12.500C6 7.300 18 7.300 22.500 12.500 18 17.700 6 17.700 1.500 12.500z"/><path class="f" d="M12 7.600Q16.400 12.500 12 17.400 7.600 12.500 12 7.600z"/><path class="z" d="M12 8.600Q12.900 12.500 12 16.400 11.100 12.500 12 8.600z"/><path d="M4 8.700 1.800 5.400M8 6.800 6.800 2.900M12 6.200V1.800M16 6.800 17.200 2.900M20 8.700 22.200 5.400M6.500 17.300 5.200 20M12 18.700V22M17.500 17.300 18.800 20"/>'
O=[("Witch's mark, scratched",'Cut into a door by hand. It fills with fire',W1,W1on),("Witch's mark with an eye",'Shut until you keep a place',W2,W2on),('Eye, side on','A slit pupil under a heavy brow',E1off,E1),('Eye, straight on','A slit pupil, with spikes for lashes',E1off,E2)]
im=['combwell','treasurer','berry','raynham_inside']
im=['wood_house4','treasurer','berry','gibbetoak']
s=lambda x,c='':f'<svg viewBox="0 0 24 24" class="{c}">{x}</svg>'
rows=''.join(f'<div class="r"><div class="b">{s(b,"on")}</div><div class="t"><b>{n}</b><span>{d}</span></div><div class="ph"><img src="img/{im[k]}_t.jpg">{s(a)}</div><div class="ph"><img src="img/{im[k]}_t.jpg">{s(b,"on")}</div></div>' for k,(n,d,a,b) in enumerate(O))
open('_opt.html','w').write('''<!DOCTYPE html><meta charset=utf-8><link href="https://fonts.googleapis.com/css2?family=IM+Fell+English&family=Spectral&display=swap" rel=stylesheet><style>body{margin:0;padding:14px 16px 18px;background:#0d100f;color:#e9e2d0;width:390px;box-sizing:border-box}.r{display:grid;grid-template-columns:74px 1fr 84px 84px;gap:9px;align-items:center;padding:11px 0;border-bottom:1px solid #26302c}.t b{font:400 1.08rem/1.15 "IM Fell English",serif;display:block;margin-bottom:3px}.t span{font:.8rem/1.3 Spectral,serif;color:#9da59b;display:block}.ph{position:relative;width:84px;height:84px;border-radius:9px;overflow:hidden}.ph img{width:100%;height:100%;object-fit:cover;filter:brightness(.75)}svg{fill:none;stroke:#fff;stroke-width:1.25;stroke-linecap:round;stroke-linejoin:round}.ph svg{position:absolute;top:6px;left:6px;width:28px;height:28px;filter:drop-shadow(0 0 3px #000) drop-shadow(0 0 2px #000)}.on{stroke:#ff7a3c}.on .f{fill:#e8381c;stroke:#ff8a3e;stroke-width:.7}.on .k{fill:#140504}.on .z{fill:#0a0202;stroke:none}.b svg{width:70px;height:70px;filter:drop-shadow(0 0 9px rgba(255,70,20,.55))}.ph .on{filter:drop-shadow(0 0 5px rgba(255,70,20,.95)) drop-shadow(0 0 2px #000)}.h{display:grid;grid-template-columns:74px 1fr 84px 84px;gap:9px;font:.8rem Spectral,serif;color:#9da59b}</style><div class=h><i></i><i></i><span>Not kept</span><span>Kept</span></div>'''+rows)
