// Software fallback for WebGL-free browsers. Rasterize the same 3D
// scene with a depth buffer, texture maps and local contact shading.
import * as T from './lib/three.module.min.js'
const textures=new WeakMap()
function tex(map){
 if(!map?.image?.getContext)return
 if(textures.get(map)?.version!==map.version){const {width:w,height:h}=map.image;let rgba=map.image.getContext('2d').getImageData(0,0,w,h).data;textures.set(map,{w,h,rgba,version:map.version})}
 return textures.get(map)
}
// A soft overhead strip and a narrower rim read as reflections on turned metal.
// Evaluated once per triangle, only for the machined surfaces in the workshop.
function highlight(mat,x,y,z,inv){
 if(!mat.userData.machined)return 0
 const a=2*z*inv*inv,ry=a*y,rx=a*x
 return mat.metalness*(.46*Math.exp(-((ry-.699)**2)*22)+.23*Math.exp(-((rx+.83)**2)*39)-.128+.216*(1-z*inv)**2)
}
export class CanvasView{
 constructor(canvas){this.el=canvas;this.ctx=canvas.getContext('2d');this.mat=new T.Matrix4()
  this.queue=[];this.vp=new T.Matrix4();this.sun=new T.Vector3();this.c=new T.Color()
  this.vertices=new Float32Array(0);this.frustum=new T.Frustum()}
 setPixelRatio(n){this.ratio=n}
 setSize(w,h){this.w=w;this.h=h}
 setQuality(q){
  const ratio=q?Math.min(2,Math.sqrt(1750000/(this.w*this.h))):Math.min(1.12,this.ratio,Math.sqrt(355000/(this.w*this.h)))
  const w=Math.round(this.w*ratio),h=Math.round(this.h*ratio)
  if(w!==this.el.width||h!==this.el.height){this.el.width=w;this.el.height=h}
  this.hq=q
 }
 render(scene,cam){
  const w=this.el.width,h=this.el.height,inspect=scene.userData.inspection
  if(!w||!h)return
  if(this.im?.width!==w||this.im?.height!==h){
   this.im=this.ctx.createImageData(w,h);this.depth=new Float32Array(w*h)
  }
  const im=this.im,pixels=im.data,zbuf=this.depth,all=this.queue
  this.mood=scene.userData.ambience
  pixels.fill(0);zbuf.fill(Infinity);all.length=0
  const vp=this.vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  this.frustum.setFromProjectionMatrix(vp)
  scene.traverseVisible(m=>{if(m.isMesh&&(!m.frustumCulled||this.frustum.intersectsObject(m)))all.push(m)})
  all.sort((a,b)=>+(a.material.transparent)-(+b.material.transparent)||a.renderOrder-b.renderOrder)
  if(cam.isPerspectiveCamera){
   perspective(this,cam,all,w,h)
   all.length=0
   this.ctx.putImageData(im,0,0)
   return
  }
  const size=(cam.top-cam.bottom)/(cam.zoom*h),depthScale=(cam.far-cam.near)*.5/size
  const sun=this.sun.set(.42,1,.57).transformDirection(cam.matrixWorldInverse)
  for(const mesh of all){
   const mat=mesh.material,opacity=mat.opacity,geo=mesh.geometry,pos=geo.attributes.position.array,uv=geo.attributes.uv?.array,idx=geo.index?.array,c=this.c.copy(mat.color).convertLinearToSRGB().multiplyScalar(255),map=tex(mat.map)
   if(this.mood&&!mat.isMeshBasicMaterial){c.r*=this.mood==='night'?.84:1.04;c.g*=this.mood==='night'?.73:this.mood==='dusk'?.88:1;c.b*=this.mood==='night'?.62:this.mood==='dusk'?.75:.96}
   const m=this.mat.multiplyMatrices(vp,mesh.matrixWorld).elements
   if(this.vertices.length<pos.length)this.vertices=new Float32Array(pos.length)
   const A=this.vertices
   for(let i=0;i<pos.length;i+=3){
    const x=pos[i],y=pos[i+1],z=pos[i+2]
    A[i]=(1+m[0]*x+m[4]*y+m[8]*z+m[12])*w/2
    A[i+1]=(1-m[1]*x-m[5]*y-m[9]*z-m[13])*h/2
    A[i+2]=(m[2]*x+m[6]*y+m[10]*z+m[14]+(cam.far<1000?.45:0))*depthScale
   }
   for(let k=geo.drawRange.start,l=Math.min(idx?.length||pos.length/3,k+geo.drawRange.count);k+2<l;k+=3){
    const a=(idx?idx[k]:k)*3,b=(idx?idx[k+1]:k+1)*3,d=(idx?idx[k+2]:k+2)*3
    const X=A[a],Y=A[a+1],Z=A[a+2],u=A[b]-X,v=A[b+1]-Y,r=A[d]-X,s=A[d+1]-Y,den=u*s-v*r
    if(den>-.003)continue
    const uZ=A[b+2]-Z,vZ=A[d+2]-Z
    const L=Math.max(0,Math.floor(X+Math.min(0,u,r))),R=Math.min(w-1,Math.ceil(X+Math.max(0,u,r))),U=Math.max(0,Math.floor(Y+Math.min(0,v,s))),B=Math.min(h-1,Math.ceil(Y+Math.max(0,v,s)))
    if(U>B||L>R)continue
    let nx=v*vZ-uZ*s,ny=u*vZ-uZ*r,nz=-den,len=Math.sqrt(nx*nx+ny*ny+nz*nz)
    let sunDot=(nx*sun.x+ny*sun.y+nz*sun.z)/len
    let lum=mat.isMeshBasicMaterial?1:.675+.31*Math.max(0,sunDot)+.106*Math.max(0,ny/len)+.07*Math.max(0,nz/len)+highlight(mat,nx,ny,nz,1/len)
    // Two broad studio lights for the software inspection view. Leave
    // legends, emissive controls, contact shadows and printed labels untouched.
    const studio=inspect&&!mat.isMeshBasicMaterial&&!map,coating=studio&&mat.opacity===1
    let sheen=0,glint=0
    if(studio){
     const nz1=nz/len,vy=ny/len,vx=nx/len
     const v=2*nz1*vy,u=2*nz1*vx
     const spec=Math.max(0,1-((v-.73)**2)*5.6)**5+Math.max(0,1-((u+.935)**2)*4.7)**8
     sheen=(2.8+16*spec+15*(1-nz1)**3)*(1-mat.roughness*.63)
     glint=mat.metalness>.23?18:5.6
     if(coating)lum+=.073*vy-.031
    }
    const ta=a*2/3,tb=b*2/3,tc=d*2/3
    for(let y=U;y<=B;y++)for(let x=L;x<=R;x++){
     const x0=x+.5-X,y0=y+.5-Y,one=(x0*s-y0*r)/den,two=(y0*u-x0*v)/den
     if(one<-.00001||two<-.00001||one+two>1.00001)continue
     let point=y*w+x,z=Z+one*uZ+two*vZ
     if(mat.depthTest&&z>=zbuf[point])continue
     if(mat.depthWrite)zbuf[point]=z
     let i=point*4,alpha=opacity,red=c.r,green=c.g,blue=c.b
     if(map){
      const uu=uv[ta]*(1-one-two)+one*uv[tb]+two*uv[tc],vv=uv[ta+1]*(1-one-two)+one*uv[tb+1]+two*uv[tc+1]
      const mi=4*(Math.round((1-vv)*(map.h-1))*map.w+Math.round(uu*(map.w-1)))
      red=map.rgba[mi];green=map.rgba[mi+1];blue=map.rgba[mi+2];alpha*=map.rgba[mi+3]/255
      if(mat.userData.grain&&c.r<254){red*=c.r/255;green*=c.g/255;blue*=c.b/255}
     }
     if(studio){
      const strip=(x+y*.4)/w-.46+nx/len*.14
      let reflection=sheen+Math.max(0,1-strip*strip*22)**2*glint
      if(coating){
       const brushed=mat.metalness>.23
       const hash=((Math.imul(x+(y<<14),1103515245)>>>24)/255-.5)
       reflection+=(hash*(brushed?4.1:2.9)+(.56-y/h)*9)
       if(brushed)reflection+=2.48*(((y*677)%101)/50-1)
      }else{
       alpha=Math.min(.61,alpha+Math.max(0,1-(strip-.06)**2*370)*.153)
       reflection+=4.8
      }
      red+=reflection;green+=reflection*1.015;blue+=reflection*1.06
     }
     const aa=pixels[i+3]/255*(1-alpha),total=alpha+aa
     if(!total)continue
     pixels[i]=(red*lum*alpha+pixels[i]*aa)/total;pixels[i+1]=(green*lum*alpha+pixels[i+1]*aa)/total;pixels[i+2]=(blue*lum*alpha+pixels[i+2]*aa)/total;pixels[i+3]=total*255
    }
   }
  }
  all.length=0
  if(this.hq){
   const offsets=[1,w,w-1,w+1,3,3*w,5*w+5,5*w-5,12,12*w,14*w+14,14*w-14,32,32*w]
   for(let j=w*2;j<w*(h-2);j++){
    const z=zbuf[j]
    if(!Number.isFinite(z))continue
    let shade=0
    for(let k=0;k<offsets.length;k++){
     const a=z-zbuf[j+offsets[k]],b=z-zbuf[j-offsets[k]]
     const d=k<4?1:k<8?5:k<12?13:32
     if(a+b>d*.29&&a<d*9&&b<d*9)shade+=Math.min(1,.35*(a+b)/d)
    }
    let mul=1-(inspect?.051:.032)*shade,i=j*4
    pixels[i]*=mul;pixels[i+1]*=mul;pixels[i+2]*=mul
   }
  }
  this.ctx.putImageData(im,0,0)
 }
}

// Clip in eye space before dividing by depth. Temporary vertices hold
// x, y, positive distance and UV. Both color and depth use reciprocal Z.
function perspective(view,cam,all,w,h){
 const {depth:zbuf,im:{data:pixels}}=view
 const P=view.poly??=new Float64Array(20)
 const fx=w*.5*cam.projectionMatrix.elements[0],fy=h*.5*cam.projectionMatrix.elements[5],near=cam.near
 const sun=view.sun.set(.42,1,.57).transformDirection(cam.matrixWorldInverse)
 for(const mesh of all){
  const mat=mesh.material,geo=mesh.geometry,pos=geo.attributes.position.array,uv=geo.attributes.uv?.array,idx=geo.index?.array
  const c=view.c.copy(mat.color).convertLinearToSRGB().multiplyScalar(255),map=tex(mat.map)
  if(view.mood&&!mat.isMeshBasicMaterial){c.r*=view.mood==='night'?.84:1.04;c.g*=view.mood==='night'?.73:view.mood==='dusk'?.88:1;c.b*=view.mood==='night'?.62:view.mood==='dusk'?.75:.96}
  const m=view.mat.multiplyMatrices(cam.matrixWorldInverse,mesh.matrixWorld).elements
  if(view.vertices.length<pos.length)view.vertices=new Float32Array(pos.length)
  const A=view.vertices
  for(let i=0;i<pos.length;i+=3){
   const x=pos[i],y=pos[i+1],z=pos[i+2]
   A[i]=m[0]*x+m[4]*y+m[8]*z+m[12]
   A[i+1]=m[1]*x+m[5]*y+m[9]*z+m[13]
   A[i+2]=-(m[2]*x+m[6]*y+m[10]*z+m[14])
  }
  for(let k=geo.drawRange.start,n=Math.min(idx?.length||pos.length/3,k+geo.drawRange.count);k+2<n;k+=3){
   const a=(idx?idx[k]:k)*3,b=(idx?idx[k+1]:k+1)*3,d=(idx?idx[k+2]:k+2)*3
   if(A[a+2]<near&&A[b+2]<near&&A[d+2]<near)continue
   const ax=A[b]-A[a],ay=A[b+1]-A[a+1],az=A[a+2]-A[b+2],bx=A[d]-A[a],by=A[d+1]-A[a+1],bz=A[a+2]-A[d+2]
   const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx
   if(nx*A[a]+ny*A[a+1]-nz*A[a+2]>=0)continue
   const inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz)
   const lum=mat.isMeshBasicMaterial?1:.695+.31*Math.max(0,(nx*sun.x+ny*sun.y+nz*sun.z)*inv)+.13*Math.max(0,ny*inv)+.05*Math.max(0,nz*inv)+highlight(mat,nx,ny,nz,inv)
   let length=0
   for(let j=0,prev=d;j<3;j++){
    const curr=j===0?a:j===1?b:d,i=curr*2/3,old=prev*2/3
    const z=A[curr+2],zp=A[prev+2]
    if((z<near)!==(zp<near)){
     const f=(near-zp)/(z-zp)
     P[length]=A[prev]+f*(A[curr]-A[prev]);P[length+1]=A[prev+1]+f*(A[curr+1]-A[prev+1]);P[length+2]=near
     if(map){P[length+3]=uv[old]+f*(uv[i]-uv[old]);P[length+4]=uv[old+1]+f*(uv[i+1]-uv[old+1])}
     length+=5
    }
    if(z>=near){
     P[length]=A[curr];P[length+1]=A[curr+1];P[length+2]=z
     if(map){P[length+3]=uv[i];P[length+4]=uv[i+1]}
     length+=5
    }
    prev=curr
   }
   for(let j=0;j<length;j+=5){
    const iz=1/P[j+2]
    P[j]=w*.5+fx*P[j]*iz;P[j+1]=h*.5-fy*P[j+1]*iz;P[j+2]=iz
    if(map){P[j+3]*=iz;P[j+4]*=iz}
   }
   for(let j=5;j<length-5;j+=5){
    const X=P[0],Y=P[1],Z=P[2],u=P[j]-X,v=P[j+1]-Y,r=P[j+5]-X,s=P[j+6]-Y,den=u*s-v*r
    if(den>-.002)continue
    const lo=Math.max(0,Math.floor(X+Math.min(0,u,r))),hi=Math.min(w-1,Math.ceil(X+Math.max(0,u,r))),top=Math.max(0,Math.floor(Y+Math.min(0,v,s))),bottom=Math.min(h-1,Math.ceil(Y+Math.max(0,v,s)))
    if(lo>hi||top>bottom)continue
    const uz=P[j+2]-Z,vz=P[j+7]-Z
    for(let y=top;y<=bottom;y++)for(let x=lo;x<=hi;x++){
     const one=((x+.5-X)*s-(y+.5-Y)*r)/den,two=((y+.5-Y)*u-(x+.5-X)*v)/den
     if(one<-.000001||two<-.000001||one+two>1.000001)continue
     const point=y*w+x,iz=Z+one*uz+two*vz
     if(mat.depthTest&&-iz>=zbuf[point])continue
     if(mat.depthWrite)zbuf[point]=-iz
     let i=point*4,alpha=mat.opacity,red=c.r,green=c.g,blue=c.b
     if(map){
      const uu=(P[3]*(1-one-two)+one*P[j+3]+two*P[j+8])/iz,vv=(P[4]*(1-one-two)+one*P[j+4]+two*P[j+9])/iz
      const mi=4*(Math.round((1-vv)*(map.h-1))*map.w+Math.round(uu*(map.w-1)))
      red=map.rgba[mi];green=map.rgba[mi+1];blue=map.rgba[mi+2];alpha*=map.rgba[mi+3]/255
      if(mat.userData.grain&&c.r<254){red*=c.r/255;green*=c.g/255;blue*=c.b/255}
     }
     const aa=pixels[i+3]/255*(1-alpha),total=alpha+aa
     if(!total)continue
     pixels[i]=(red*lum*alpha+pixels[i]*aa)/total;pixels[i+1]=(green*lum*alpha+pixels[i+1]*aa)/total;pixels[i+2]=(blue*lum*alpha+pixels[i+2]*aa)/total;pixels[i+3]=total*255
    }
   }
  }
 }
}
