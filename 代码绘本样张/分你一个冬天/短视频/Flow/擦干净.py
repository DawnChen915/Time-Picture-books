# 把 Flow 片段擦干净再放进 片段/：画外白纸上飞的雪花、风线去掉（白纸部分一直用第一帧的）；加 --leaf 时绿叶子改成枯叶色。
#   在 短视频/ 里：python -X utf8 Flow/擦干净.py "Flow/下载/屋顶上的三下/小帆船_682bf8ba.mp4" 5-10 --leaf      做好的存成 Flow/片段/5-10.mp4
import glob, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageFilter
import imageio_ffmpeg

FF = imageio_ffmpeg.get_ffmpeg_exe(); src, name = sys.argv[1:3]; leaf = "--leaf" in sys.argv
tmp = tempfile.TemporaryDirectory(); T = tmp.name.replace("\\", "/") + "/"
subprocess.run([FF,"-loglevel","error","-i",src,"-an","-fps_mode","passthrough",T+"%04d.png"],check=True)
fs=sorted(glob.glob(T+"0*.png"));first=np.asarray(Image.open(fs[0]).convert("RGB")).astype(np.float32);h,w=first.shape[:2]
# 画的范围：第一帧里不是白纸的地方，填满洞，往里收一点再羽化
m=Image.fromarray(((first.min(2)<243)*255).astype("uint8")).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.MinFilter(25))
a=np.asarray(m)>0;ins=np.zeros_like(a)
rows=[y for y in range(h) if a[y].sum()>w*.2];L=np.full(h,w);R=np.zeros(h,int)
for y in rows: x=np.flatnonzero(a[y]);L[y],R[y]=x[0],x[-1]
for y in range(rows[0],rows[-1]+1):
    lo,hi=max(rows[0],y-45),min(rows[-1],y+45);e=min(y-rows[0],rows[-1]-y,45);lo,hi=y-e,y+e   # 某几行全是白雪，边就按上下几行的算
    ins[y,L[lo:hi+1].min():R[lo:hi+1].max()+1]=True
M=np.asarray(Image.fromarray((ins*255).astype("uint8")).filter(ImageFilter.GaussianBlur(5))).astype(np.float32)[...,None]/255
for f in fs:
    im=np.asarray(Image.open(f).convert("RGB")).astype(np.float32)
    if leaf:
        r,g,b=im[...,0],im[...,1],im[...,2]
        k=((g-r>-10)&(g-b>24)&((im@np.array([.3,.59,.11],np.float32))<204)&(np.abs(im-first).sum(2)>25)).astype("uint8")*255
        k=np.asarray(Image.fromarray(k).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(1.5))).astype(np.float32)[...,None]/255
        lum=(im@np.array([.3,.59,.11],np.float32))[...,None];br=np.clip(lum*np.array([1.22,.92,.58],np.float32)+8,0,255)
        gr=np.clip((g-r+22)/14,0,1)[...,None]
        im=im*(1-k*gr)+br*k*gr
    im=first*(1-M)+im*M
    Image.fromarray(im.clip(0,255).astype("uint8")).save(f,compress_level=1)
subprocess.run([FF,"-loglevel","error","-y","-framerate","24","-i",T+"%04d.png","-c:v","libx264","-crf","10","-pix_fmt","yuv420p","Flow/片段/"+name+".mp4"],check=True);print(name,len(fs))
