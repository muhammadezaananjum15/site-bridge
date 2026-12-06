"use client";
import {motion,useMotionValue,useSpring,useTransform} from "framer-motion";
export default function Tilt({children,className="",max=9}:{children:React.ReactNode;className?:string;max?:number}){
const x=useMotionValue(0),y=useMotionValue(0),o={stiffness:160,damping:16},sx=useSpring(x,o),sy=useSpring(y,o),rx=useTransform(sy,[-.5,.5],[max,-max]),ry=useTransform(sx,[-.5,.5],[-max,max]);
return <motion.div className="h-full" style={{transformPerspective:900}} initial={{opacity:0,y:60,rotateX:-22}} whileInView={{opacity:1,y:0,rotateX:0}} viewport={{once:true,margin:"-60px"}} transition={{duration:.9,ease:[.16,1,.3,1]}}>
<motion.div style={{rotateX:rx,rotateY:ry,transformPerspective:900,touchAction:"pan-y"}} onPointerMove={e=>{const b=e.currentTarget.getBoundingClientRect();x.set((e.clientX-b.left)/b.width-.5);y.set((e.clientY-b.top)/b.height-.5)}} onPointerLeave={()=>{x.set(0);y.set(0)}} className={className+" h-full"}>{children}</motion.div></motion.div>}
