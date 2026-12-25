from PIL import Image, ImageDraw, ImageFont
import os, subprocess, shutil
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.path.join(ROOT,'promo'); os.makedirs(OUT,exist_ok=True)
W,H=1080,1350
BG=(244,248,246); INK=(25,35,31); GREEN=(23,74,59); MINT=(216,241,230); ACCENT=(44,168,121); MUTED=(113,128,122); WHITE=(255,255,255)
FONT='C:/Windows/Fonts/msyh.ttc'
def f(size): return ImageFont.truetype(FONT,size)
def rounded(d,box,fill,outline=None,width=2,r=20): d.rounded_rectangle(box,radius=r,fill=fill,outline=outline,width=width)
def base_canvas():
    im=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(im); rounded(d,(45,45,1035,1305),WHITE,(221,230,225),3,36); return im,d
def header(d,subtitle='钻石梗图生成器'):
    d.text((95,95),'◇',font=f(58),fill=GREEN); d.text((165,108),subtitle,font=f(30),fill=INK)
def promo_frame(t):
    im,d=base_canvas(); header(d)
    d.text((95,225),'一张图片，',font=f(74),fill=INK); d.text((95,315),'做出你的钻石梗图',font=f(74),fill=GREEN)
    d.text((100,425),'在线裁剪 · 修改数字 · 修改文案 · 一键下载',font=f(25),fill=MUTED)
    cards=[('01','上传方形钻石'),('02','填数字和文案'),('03','下载成品 PNG')]
    for i,(num,label) in enumerate(cards):
        x=95+i*300; y=520; active=t>i*2.5
        rounded(d,(x,y,x+260,y+118),MINT if active else (247,250,248),(181,213,198),2,18)
        d.text((x+22,y+21),num,font=f(20),fill=ACCENT if active else MUTED); d.text((x+22,y+62),label,font=f(23),fill=INK)
        if i<2:d.line((x+265,y+59,x+292,y+59),fill=ACCENT,width=4)
    rounded(d,(95,735,985,1135),(237,243,239),None,0,24)
    src=Image.open(os.path.join(ROOT,'assets','base.jpg')).convert('RGB'); src.thumbnail((360,410)); im.paste(src,(130,730+int((410-src.height)/2)))
    rounded(d,(530,800,930,1068),GREEN,None,0,20); d.text((575,850),'不需要服务器',font=f(32),fill=WHITE); d.text((575,912),'打开网页就能做',font=f(32),fill=MINT)
    d.text((575,990),'作者：TW的M4掉了',font=f(20),fill=MINT); d.text((575,1023),'——僵博小百科玩家社区',font=f(20),fill=MINT)
    d.text((95,1190),'shao-yuNB666.github.io/pvz-steal-meme',font=f(20),fill=MUTED); return im
def usage_frame(step):
    im,d=base_canvas(); header(d,'使用教程 · 3 步完成')
    d.text((95,215),f'第 {step} 步',font=f(26),fill=ACCENT); titles=['上传柠檬图片并裁剪','输入数字和底部文案','点击下载，完成！']; d.text((95,275),titles[step-1],font=f(55),fill=GREEN)
    rounded(d,(95,410,985,1120),(237,243,239),None,0,26)
    lemon=Image.open(os.path.join(ROOT,'assets','lemon-demo.jpeg')).convert('RGB')
    if step==1:
        lemon.thumbnail((330,330)); im.paste(lemon,(375,475)); rounded(d,(150,850,930,1030),WHITE,(181,213,198),3,18); d.text((325,900),'拖动图片 · 缩放构图',font=f(30),fill=GREEN)
    elif step==2:
        rounded(d,(170,500,910,720),WHITE,(221,230,225),2,15); d.text((210,545),'钻石上的数字（可不填）',font=f(22),fill=MUTED); d.text((210,600),'100860',font=f(30),fill=INK); d.line((210,660,870,660),fill=(221,230,225),width=2)
        rounded(d,(170,790,910,1010),WHITE,(221,230,225),2,15); d.text((210,835),'底部文案',font=f(22),fill=MUTED); d.text((210,890),'柠檬偷走自己',font=f(30),fill=INK)
    else:
        lemon.thumbnail((300,300)); im.paste(lemon,(145,515)); rounded(d,(520,520,930,820),GREEN,None,0,20); d.text((590,585),'柠檬偷走自己',font=f(31),fill=WHITE); d.text((590,650),'实时预览',font=f(31),fill=MINT); d.text((590,715),'点击下载 PNG',font=f(26),fill=MINT)
        rounded(d,(260,900,820,1035),ACCENT,None,0,16); d.text((415,942),'下载图片  ↓',font=f(34),fill=WHITE)
    d.text((95,1190),'不需要服务器，浏览器本地处理',font=f(22),fill=MUTED); return im
def make_video(path, frame_fn, seconds, fps=15):
    tmp=os.path.join(OUT,'_frames'); shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp)
    total=seconds*fps
    for i in range(total): frame_fn(i/fps).save(os.path.join(tmp,f'frame-{i:04d}.png'))
    subprocess.run(['ffmpeg','-y','-framerate',str(fps),'-i',os.path.join(tmp,'frame-%04d.png'),'-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart',path],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    shutil.rmtree(tmp)
def promo(t):
    # A 60-second sequence with distinct sections, not a short loop.
    t = t % 60
    if t < 12: return promo_frame(t)
    if t < 24: return usage_frame(1)
    if t < 36: return usage_frame(2)
    if t < 48: return usage_frame(3)
    return promo_frame(t - 48)
def usage(t):
    step=min(3,max(1,int(t//10)+1)); return usage_frame(step)
promo_frame(8).save(os.path.join(OUT,'promo-poster.png'))
make_video(os.path.join(OUT,'promo-video.mp4'),promo,60,15)
make_video(os.path.join(OUT,'usage-video.mp4'),usage,30,15)
print('created promo-video.mp4 (60s), usage-video.mp4 (30s), promo-poster.png')
