import type {Config} from "tailwindcss";
export default {content:["./app/**/*.tsx","./components/**/*.tsx"],theme:{extend:{colors:{ink:"#26231f",amber:"#FFAB00",soft:"#faf8f3"},fontFamily:{display:["var(--f-d)"],sans:["var(--f-b)"],mono:["var(--f-m)"]},keyframes:{mq:{to:{transform:"translateX(-50%)"}}},animation:{mq:"mq 30s linear infinite"}}},plugins:[]} satisfies Config;
