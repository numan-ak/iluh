# Sehir dokulari: cephe katmanlari, dukkan katmanlari, tabelalar, parke, asfalt.  python3 arac/doku2.py <cephe.py ciktisi>
import sys,os,math,random,numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
T=sys.argv[1];O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','varlik');R=np.random.default_rng(5);rr=random.Random(11)
def oku(p):
    x=cv2.imread(p,-1)
    return None if x is None else x[...,2::-1].astype(np.float32)/65535
def gurultu(n,b,s=1):
    f=np.fft.fftfreq(n)*n;f=np.hypot(f[:,None],f[None]);a=np.where(f>=s,1/np.maximum(f,1)**b,0);r=np.real(np.fft.ifft2(np.fft.fft2(R.standard_normal((n,n)))*a));return (r/r.std()).astype(np.float32)
def serit(on,n,ad):
    C=[];M=[];Dp=[]
    for i in range(n):
        c,m,d=[oku(f'{T}/{on}_{k}_{i:02d}.png') for k in 'cmn']
        c=cv2.resize(c,(512,512),interpolation=cv2.INTER_AREA);m=cv2.resize(m,(512,512),interpolation=cv2.INTER_AREA);d=cv2.resize(d,(512,512),interpolation=cv2.INTER_NEAREST)[...,0]
        # denizlik ve klima altindan akan kir
        g=np.clip(gurultu(512,1.1)*.018,-.06,.06);y=np.arange(512)[:,None];kir=np.zeros((512,512),np.float32);kol=(gurultu(512,.6,6)[0]+.3)
        kn=(m[...,0]<.5).astype(np.float32);alt=np.zeros(512,np.float32)
        for q in range(512): alt=np.where(kn[q]>0,1,alt*.988);kir[q]=alt*(1-kn[q])
        kir*=np.clip(cv2.GaussianBlur(np.tile(kol,(4,1)),(9,1),0)[0],0,1.4)[None]*.17
        c=np.clip(c*(1+g[...,None]*m[...,:1])*(1-kir[...,None]*m[...,:1]*np.array([.8,.9,1.])),0,1)
        C.append(c**(1/2.2));M.append(m);Dp.append(d)
    for a,k,q in((C,'c',88),(M,'m',84)): Image.fromarray((np.vstack(a)*255+.5).astype(np.uint8)).save(f'{O}/{ad}_{k}.webp',quality=q,method=6)
    Image.fromarray((np.vstack(Dp)*255+.5).astype(np.uint8)).save(f'{O}/{ad}_d.webp',quality=90,method=6)
if os.path.exists(T+'/h_n_15.png'): serit('h',16,'cephe')
if os.path.exists(T+'/d_n_11.png'): serit('d',12,'dukkan')
# ---- tabelalar: 4 x 16. Adlar uydurmadir, yer adlari gercektir
AD=['GÜLİSTAN KURUYEMİŞ','DİCLE ECZANESİ','BATMAN DÖNER','HASANKEYF KUYUMCULUK','MEZOPOTAMYA KİTABEVİ','SASON BAL EVİ','RAMAN ELEKTRONİK','ZANA BERBER','MALABADİ LOKANTASI','İLUH ÇAY OCAĞI','NUR GİYİM','YARASA SPOR','BEŞİRİ FIRINI','KOZLUK YÖRESEL','GERCÜŞ ÜZÜMCÜSÜ','ROJDA MODA',
'TİLLO TATLICISI','PETROL OTO','BAHAR ÇİÇEKÇİLİK','AY OPTİK','CİĞERCİ SEDAT USTA','RONAHÎ AYDINLATMA','GÜNEŞ MARKET','DOĞU HALI','ÇINAR EMLAK','BERFİN KUAFÖR','ANADOLU TELEKOM','HEVAL KAFE','SELAM KEBAP','ZÎN GELİNLİK','KAR DONDURMA','MERETO OUTDOOR',
'SEVGİ OYUNCAK','ATA KIRTASİYE','UMUT TERZİ','ŞARK SOFRASI','DEMİR ÇELİK KAPI','LALE ÇEYİZ','CAN PETSHOP','DENGBÊJ MÜZİK EVİ','BÜRYANCI HASAN','VADİ TURİZM','YILDIZ AYAKKABI','NEHİR BUTİK','KARDEŞLER TEKSTİL','BİLGİ KURS','SAFRAN BAHARAT','ŞİFA MEDİKAL',
'EV GEREÇLERİ','GÖKKUŞAĞI ANAOKULU','TAŞ FIRIN SİMİT','PAMUK ÇOCUK','DİYAR HAVLU','İKİ NEHİR KAHVE','SABAH KAHVALTI','ÖZ BATMAN PİDE','ÇARŞI SAAT','ŞEHİR SİGORTA','MAVİ TUR','GÜL PASTANESİ','EKİN MANAV','TOROS NALBUR','AKDENİZ BALIK','ELİF TUHAFİYE']
ZE=[((176,20,24),(255,255,255)),((15,50,120),(255,255,255)),((245,243,238),(170,20,25)),((18,18,20),(240,200,90)),((10,95,60),(255,255,255)),((250,205,30),(20,20,24)),((240,240,240),(20,60,130)),((235,95,20),(255,255,255)),((60,22,70),(255,255,255)),((12,120,150),(255,255,255)),((30,30,34),(255,255,255)),((120,14,30),(250,220,150))]
F=[f for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf','/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf','/usr/share/fonts/truetype/liberation/LiberationSerif-BoldItalic.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'] if os.path.exists(f)]
S=Image.new('RGB',(2048,1600))
for i,a in enumerate(AD):
    z,y=ZE[(i*7+i//5)%len(ZE)];k=Image.new('RGB',(1024,200),z);d=ImageDraw.Draw(k);n=130
    if i%5==1: d.rectangle([0,150,1024,200],fill=tuple(int(c*.7) for c in y))
    sol=0
    if i%3==0: sol=170;d.ellipse([30,30,170,170],fill=y);d.ellipse([52,52,148,148],fill=z);d.polygon([(100,62),(135,130),(65,130)],fill=y)
    f=F[i%len(F)]
    while n>30:
        ft=ImageFont.truetype(f,n);b=d.textbbox((0,0),a,font=ft)
        if b[2]-b[0]<1024-sol-70: break
        n-=4
    yy=88 if i%4 else 78;d.text((sol+(1024-sol)/2,yy+8),a,font=ft,fill=y,anchor='mm')
    if i%4==0: d.text((sol+(1024-sol)/2,168),'0488 000 00 %02d'%i,font=ImageFont.truetype(F[1],34),fill=y,anchor='mm')
    if i%6==2: d.rectangle([6,6,1017,193],outline=y,width=6)
    S.paste(k.resize((512,100),Image.LANCZOS),((i%4)*512,(i//4)*100))
S.save(O+'/tabela.webp',quality=88,method=6)
# ---- parke: 2 metre, sasirtmali kucuk beton taslar.  asfalt: 4 metre
def yaz(ad,h,c,g):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*g;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*g;l=np.sqrt(dx*dx+dy*dy+1);p=np.clip(.62+.3*(1-h),0,1)
    Image.fromarray((np.stack([-dx/l*.5+.5,dy/l*.5+.5,p],-1)*255).astype(np.uint8)).save(f'{O}/{ad}_n.webp',quality=86);Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)).save(f'{O}/{ad}_c.webp',quality=84)
n=1024;yy,xx=np.mgrid[0:n,0:n];th,tw=n//10,n//5;sa=yy*10//n;xo=(xx+(sa%2)*tw//2)%n;id_=(xo*5//n)+sa*5;fx=(xo*5/n)%1*tw;fy=(yy*10/n)%1*th;ke=np.minimum(np.minimum(fx,tw-fx),np.minimum(fy,th-fy));der=np.clip((ke-2.2)/3.5,0,1)
to=R.uniform(-1,1,60)[id_];sc=R.uniform(-1,1,60)[id_];ga=gurultu(n,.5,8);gb=gurultu(n,1.7);h=der*.7+ga*.035+to*.05;c=np.stack([.56+sc*.015,.55+0*sc,.525-sc*.015],-1)*(1+to*.085+ga*.05+gb*.05)[...,None];c*=(.42+.58*der)[...,None];leke=np.clip(gurultu(n,1.3,3)-1.6,0,1);c*=(1-.28*leke)[...,None];yaz('parke',h.astype(np.float32),c,7)
ga=gurultu(n,.25,60);gb=gurultu(n,1.8);cak=np.clip(ga*.5+.2,-1,1.4);cat=np.abs(cv2.GaussianBlur(gurultu(n,1.5,2),(5,5),0));cat=np.clip(1-cat/.028,0,1)*(gurultu(n,1.8)>.55);c=np.stack([.265]*3,-1)*(1+cak*.17+gb*.10-.45*cat)[...,None]*np.array([1.,.99,.97]);yaz('asfalt',(cak*.2-.6*cat+.5).astype(np.float32),c,4)
