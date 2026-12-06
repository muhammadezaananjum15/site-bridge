"use client";
import {useEffect} from "react";import {animate,motion,useMotionValue,useSpring,useTransform,MotionValue} from "framer-motion";
const D=[.15,.5,1,1.9];
function L({i,x,y}:{i:number;x:MotionValue<number>;y:MotionValue<number>}){const tx=useTransform(x,[-1,1],[-D[i]*28,D[i]*28]),ty=useTransform(y,[-1,1],[-D[i]*12,D[i]*12]);return <motion.img src={`/img/scene-${i}.svg`} alt="" draggable={false} style={{x:tx,y:ty,scale:1.12,z:i*40}} className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom"/>}
export default function Scene({className=""}:{className?:string}){const x=useMotionValue(0),y=useMotionValue(0),sx=useSpring(x,{stiffness:60,damping:14}),sy=useSpring(y,{stiffness:60,damping:14}),rx=useTransform(sy,[-1,1],[6,-6]),ry=useTransform(sx,[-1,1],[-8,8]);
useEffect(()=>{if(!matchMedia("(hover:none)").matches)return;const a=animate(x,[-1,1],{duration:7,repeat:Infinity,repeatType:"reverse",ease:"easeInOut"}),b=animate(y,[-.5,.5],{duration:5,repeat:Infinity,repeatType:"reverse",ease:"easeInOut"});return()=>{a.stop();b.stop()}},[x,y]);
return <div className={`overflow-hidden ${className}`} style={{perspective:1000}} onPointerMove={e=>{if(e.pointerType!=="mouse")return;const b=e.currentTarget.getBoundingClientRect();x.set(((e.clientX-b.left)/b.width-.5)*2);y.set(((e.clientY-b.top)/b.height-.5)*2)}} onPointerLeave={e=>{if(e.pointerType==="mouse"){x.set(0);y.set(0)}}}>
<motion.div className="absolute inset-0" style={{rotateX:rx,rotateY:ry,transformStyle:"preserve-3d"}}>{[0,1,2,3].map(i=><L key={i} i={i} x={sx} y={sy}/>)}</motion.div></div>}
