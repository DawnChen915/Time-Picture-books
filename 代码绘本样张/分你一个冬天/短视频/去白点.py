# 小驯鹿身上长出白斑点时用，不用排队重画：
#
#   from 去白点 import despot
#   despot("候选/6-39….jpg", "候选/6-39…-2.jpg", [[(0.24, 0.61), (0.36, 0.58), …]], size=55, th=4)   # 多边形是占宽、高的比例；size 要比斑点大一倍以上
#
# 只抹掉多边形里又小又亮的点：和周围的中位色比，亮出来的小块换成周围的颜色，线条和笔触不动
import sys; from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
def despot(src,dst,polys,size=41,th=5):
    im=Image.open(src).convert('RGB'); W,H=im.size; out=im.copy()
    for p in polys:
        xs=[int(x*W) for x,_ in p]; ys=[int(y*H) for _,y in p]; bx=(min(xs)-60,min(ys)-60,max(xs)+60,max(ys)+60)
        c=im.crop(bx); m=Image.new('L',c.size,0); ImageDraw.Draw(m).polygon([(x*W-bx[0],y*H-bx[1]) for x,y in p],fill=255)
        m=np.asarray(m.filter(ImageFilter.GaussianBlur(4))).astype(float)/255
        med=np.asarray(c.filter(ImageFilter.MedianFilter(size)).filter(ImageFilter.GaussianBlur(3))).astype(float); a=np.asarray(c).astype(float)
        hit=((a-med).mean(2)>th).astype('uint8')*255
        hit=Image.fromarray(hit).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(2.5))
        k=(np.asarray(hit).astype(float)/255*m)[...,None]
        grain=a-np.asarray(c.filter(ImageFilter.GaussianBlur(3))).astype(float)   # 留一点纸纹
        out.paste(Image.fromarray((a*(1-k)+(med+grain*.35)*k).clip(0,255).astype('uint8')),bx[:2])
    out.save(dst,quality=95)
