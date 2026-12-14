import * as T from './lib/three.module.min.js'
import {freeTree} from './geometry.js'
import {initial} from './shop-data.js'
import {defaults} from './works-data.js'
import {analyze} from './routes.js'
import {sceneLayer} from './shop-scene.js'
import {CanvasView} from './software.js'
const scene=new T.Scene(),layer=sceneLayer(scene),p=defaults(),s=initial(),a=analyze(s,p)
const frames=[...document.querySelectorAll('#gallery canvas')]
function draw(){
 const target=frames.shift()
 if(!target){freeTree(layer.root);return}
 const camera=new T.PerspectiveCamera(64,1.5,.05,150),shelf=target.dataset.mood==='night'
 s.mood=target.dataset.mood;scene.userData.ambience=s.mood
 camera.position.set(...(shelf?[7.8,4.9,6.25]:[13,5.33,17.5]))
 camera.lookAt(...(shelf?[7.1,3.1,1.4]:[12,3.5,1]))
 camera.updateMatrixWorld()
 layer.refresh(s,p,a,'stock','walk',shelf?'storage':'layout',8)
 layer.walls(camera,true,s);scene.updateMatrixWorld()
 const renderer=new CanvasView(target)
 renderer.setPixelRatio(1)
 renderer.setSize(345,230)
 renderer.setQuality(true)
 renderer.render(scene,camera)
 requestAnimationFrame(draw)
}
requestAnimationFrame(draw)
