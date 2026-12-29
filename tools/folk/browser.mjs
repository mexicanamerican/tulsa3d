import * as THREE from 'three';import{FBXLoader}from'three/examples/jsm/loaders/FBXLoader.js';
self.T=THREE;self.load=async u=>new FBXLoader().parse(await(await fetch(u)).arrayBuffer(),'');
self.info=o=>{const r=[];o.traverse(m=>{if(m.isMesh)r.push([m.name,m.type,m.geometry.attributes.position.count/3,(Array.isArray(m.material)?m.material:[m.material]).map(x=>x.name),m.geometry.groups.length,m.skeleton?.bones.length,m.visible])});return{r,anim:o.animations.map(a=>[a.name,a.duration,a.tracks.length]),scale:o.scale.toArray()}};
