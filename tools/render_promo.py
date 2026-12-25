from PIL import Image, ImageDraw, ImageFont
import os, subprocess, math
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.path.join(ROOT,'promo')
os.makedirs(OUT,exist_ok=True)
W,H=1080,1350
bg=(244,248,246); ink=(25,35,31); green=(23,74,59); mint=(216,241,230); accent=(44,168,121); muted=(113,128,122)
font_path='C:/Windows/Fonts/msyh.ttc'
def f(size): return ImageFont.truetype(font_path,size)
def frame(t, total=5):
    im=Image.new('RGB',(W,H),bg); d=ImageDraw.Draw(im)
    d.rounded_rectangle((45,45,1035,1305), radius=36, fill=(255,255,255), outline=(221,230,225), width=3)
    d.text((95,95),'◇',font=f(58),fill=green); d.text((165,108),'钻石梗图生成器',font=f(30),fill=ink)
    d.text((95,225),'一张图片，',font=f(74),fill=ink); d.text((95,315),'做出你的钻石梗图',font=f(74),fill=green)
    d.text((100,425),'在线裁剪 · 修改数字 · 修改文案 · 一键下载',font=f(25),fill=muted)
    # card flow
    cards=[('01','上传方形钻石'),('02','填数字和文案'),('03','下载成品 PNG')]
    for i,(num,label) in enumerate(cards):
        x=95+i*300; y=520
        active=(t>i*1.1)
        fill=mint if active else (247,250,248)
        d.rounded_rectangle((x,y,x+260,y+118),radius=18,fill=fill,outline=(181,213,198),width=2)
        d.text((x+22,y+21),num,font=f(20),fill=accent if active else muted)
        d.text((x+22,y+62),label,font=f(23),fill=ink)
        if i<2: d.line((x+265,y+59,x+292,y+59),fill=accent,width=4)
    # preview card
    d.rounded_rectangle((95,735,985,1135),radius=24,fill=(237,243,239))
    base=Image.open(os.path.join(ROOT,'assets','base.jpg')).convert('RGB'); base.thumbnail((360,410))
    im.paste(base,(130,730+int((410-base.height)/2)))
    d.rounded_rectangle((530,800,930,1068),radius=20,fill=green)
    d.text((575,850),'不需要服务器',font=f(32),fill=(255,255,255))
    d.text((575,912),'打开网页就能做',font=f(32),fill=(216,241,230))
    d.text((575,990),'作者：TW的M4掉了',font=f(20),fill=(216,241,230))
    d.text((575,1023),'——僵博小百科玩家社区',font=f(20),fill=(216,241,230))
    d.text((95,1190),'shao-yuNB666.github.io/pvz-steal-meme',font=f(20),fill=muted)
    return im

poster=frame(3);poster.save(os.path.join(OUT,'promo-poster.png'))
frames=[]
for i in range(150):
    im=frame(i/30); p=os.path.join(OUT,f'frame-{i:04d}.png'); im.save(p); frames.append(p)
subprocess.run(['ffmpeg','-y','-framerate','30','-i',os.path.join(OUT,'frame-%04d.png'),'-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart',os.path.join(OUT,'promo-video.mp4')],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
for p in frames: os.remove(p)
print('created',os.path.join(OUT,'promo-poster.png'),os.path.join(OUT,'promo-video.mp4'))
