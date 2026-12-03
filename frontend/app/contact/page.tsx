import { Head, Cta } from '@/components/Bits';
import Form from '@/components/Form';
import Faq from '@/components/Faq';
import Tilt from '@/components/Tilt';
import Split from '@/components/Split';
import BigBand from '@/components/BigBand';

const details = [['Email', 'hello@sitebridge.example'], ['Hours', 'Mon–Sat, 9am–6pm'], ['Office', 'Karachi, Pakistan']];

export default function ContactPage() {
  return <>
    <Head h="Talk to us." p="Questions about plans, moving your records or onboarding a crew? We reply within one working day." />
    <section className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.2fr_.8fr]">
      <Form mode="contact" btn="Send message" fields={[["Name", "text", "name"], ["Email", "email", "email"], ["Phone", "tel", "phone"], ["I am a", "role", "subject"], ["Message", "area", "message"]]} />
      <div className="grid content-start gap-5">{details.map(([title, value], index) => <Tilt key={title} className={`rounded-3xl border-2 border-ink p-6 ${index === 0 ? 'grain' : 'bg-white'}`}><h3 className="text-xl font-bold">{title}</h3><p className="mt-1 opacity-75">{value}</p></Tilt>)}</div>
    </section>
    <BigBand text="SAY HELLO · " />
    <section className="mx-auto max-w-3xl px-5 pb-24"><Split text="Quick answers" className="mb-6 text-4xl font-bold" /><Faq /></section>
    <Cta />
  </>;
}
