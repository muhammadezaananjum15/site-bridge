"use client";
import {motion} from "framer-motion";
export default function T({children}:{children:React.ReactNode}){return <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.6,ease:[.16,1,.3,1]}}>{children}</motion.div>}
