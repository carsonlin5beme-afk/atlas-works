// Orthographic software rendering for devices where a WebGL context is unavailable.
// Uses the same Three.js meshes, transforms, raycaster and orbit camera.
import * as T from '../lib/three.module.min.js'
export class CanvasView{
 constructor(canvas){this.el=canvas;this.ctx=canvas.getContext('2d');this.mat=new T.Matrix4();this.nm=new T.Matrix3()}
 setPixelRatio(n){this.ratio=Math.min(n,1.4)}
 setSize(w,h){this.el.width=w*this.ratio;this.el.height=h*this.ratio}
 render(scene,cam){
  let w=this.el.width,h=this.el.height,im=this.ctx.createImageData(w,h),pixels=im.data,zbuf=new Float32Array(w*h).fill(3),all=[]
  scene.traverseVisible(m=>{if(m.isMesh&&!m.userData.shade)all.push(m)})
  all.sort((a,b)=>a.material.transparent-b.material.transparent)
  let vp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  for(const mesh of all){
   const mat=mesh.material,opacity=mat.opacity,geo=mesh.geometry,pos=geo.attributes.position.array,idx=geo.index?.array,c=mat.color.clone().convertLinearToSRGB().multiplyScalar(255)
   const m=this.mat.multiplyMatrices(vp,mesh.matrixWorld).elements
   const A=new Float32Array(pos.length)
   for(let i=0;i<pos.length;i+=3){
    const x=pos[i],y=pos[i+1],z=pos[i+2]
    A[i]=(1+m[0]*x+m[4]*y+m[8]*z+m[12])*w/2
    A[i+1]=(1-m[1]*x-m[5]*y-m[9]*z-m[13])*h/2
    A[i+2]=m[2]*x+m[6]*y+m[10]*z+m[14]
   }
   const nz=(cam.top-cam.bottom)/(cam.zoom*h),zScale=(cam.far-cam.near)*.5/nz
   for(let k=0,l=idx?.length||A.length/3;k<l;k+=3){
    let a=(idx?idx[k]:k)*3,b=(idx?idx[k+1]:k+1)*3,d=(idx?idx[k+2]:k+2)*3
    const X=A[a],Y=A[a+1],Z=A[a+2],u=A[b]-X,v=A[b+1]-Y,r=A[d]-X,s=A[d+1]-Y,den=u*s-v*r
    if(den>-.005)continue
    let uZ=A[b+2]-Z,vZ=A[d+2]-Z
    const L=Math.max(0,Math.floor(X+Math.min(0,u,r))),R=Math.min(w-1,Math.ceil(X+Math.max(0,u,r))),U=Math.max(0,Math.floor(Y+Math.min(0,v,s))),B=Math.min(h-1,Math.ceil(Y+Math.max(0,v,s)))
    let nx=(v*vZ-uZ*s)*zScale,ny=(uZ*r-u*vZ)*zScale
    let lum=.8+.21*(nx*.55+ny*.85-den*.35)/Math.max(.0001,Math.sqrt(nx*nx+ny*ny+den*den))
    for(let y=U;y<=B;y++)for(let x=L;x<=R;x++){
     let x0=x+.5-X,y0=y+.5-Y,one=(x0*s-y0*r)/den,two=(y0*u-x0*v)/den
     if(one<-.00001||two<-.00001||one+two>1.00001)continue
     let point=y*w+x,z=Z+one*uZ+two*vZ
     if(z>=zbuf[point])continue
     zbuf[point]=z
     let i=point*4,alpha=pixels[i+3]?opacity:1
     pixels[i]=c.r*lum*alpha+pixels[i]*(1-alpha);pixels[i+1]=c.g*lum*alpha+pixels[i+1]*(1-alpha);pixels[i+2]=c.b*lum*alpha+pixels[i+2]*(1-alpha);pixels[i+3]=255
    }
   }
  }this.ctx.putImageData(im,0,0)
 }
}
