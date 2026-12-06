import Booking from "@/components/Booking";import Trust from "@/components/Trust";
import ImageBand from "@/components/ImageBand";import Trades from "@/components/Trades";import Form from "@/components/Form";import Faq from "@/components/Faq";import Tilt from "@/components/Tilt";import Split from "@/components/Split";import BigBand from "@/components/BigBand";import {Head} from "@/components/Bits";
const C=[["Email","hello@sitebridge.example"],["Hours","Mon–Sat, 9am–6pm"],["Office","Karachi, Pakistan"]];
export default function P(){return <><Head h="Talk to us." p="Questions about plans, moving your records or onboarding a crew? We reply within one working day."/>
<section className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.2fr_.8fr]"><Form btn="Send message" ok="Thanks. We will reply within one working day." fields={[["Name","text"],["Email","email"],["I am a","role"],["Message","area"]]}/>
<div className="grid content-start gap-5">{C.map(([t,d],i)=><Tilt key={t} className={`rounded-3xl border-2 border-ink p-6 ${i==0?"grain":"bg-white"}`}><h3 className="text-xl font-bold">{t}</h3><p className="mt-1 opacity-75">{d}</p></Tilt>)}</div></section>
<Booking/><Trades/><ImageBand set={1}/><Trust/><BigBand text="SAY HELLO · "/><section className="mx-auto max-w-3xl px-5 pb-24"><Split text="Quick answers" className="mb-6 text-4xl font-bold"/><Faq/></section></>}
