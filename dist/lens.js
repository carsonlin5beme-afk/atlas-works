import {Spherical,Vector3} from './lib/three.module.min.js'
// Parameterize the orbit, so even diametrically opposite shots keep a fixed roll
// and positive camera distance. Endpoints are copied once per transition.
export function flight(cam,old,target,position,zoom,duration=620){
 const a=new Spherical().setFromVector3(cam.position.clone().sub(old))
 const b=new Spherical().setFromVector3(position.clone().sub(target))
 // A fresh orthographic camera and its initial pivot both start at the origin.
 if(a.radius===0)a.copy(b)
 const dt=Math.atan2(Math.sin(b.theta-a.theta),Math.cos(b.theta-a.theta))
 const start=old.clone(),end=target.clone(),z=cam.zoom
 const pivot=new Vector3(),arm=new Spherical()
 return {start:performance.now(),duration,zoom,
  step(t){
   const x=Math.min(1,Math.max(0,t)),u=x*x*x*(10+x*(-15+6*x))
   pivot.lerpVectors(start,end,u)
   arm.set(a.radius*Math.pow(b.radius/a.radius,u),a.phi+(b.phi-a.phi)*u,a.theta+dt*u)
   cam.position.setFromSpherical(arm).add(pivot)
   old.copy(pivot)
   cam.zoom=z*Math.pow(zoom/z,u)
   cam.lookAt(pivot);cam.updateProjectionMatrix()
  }}
}
