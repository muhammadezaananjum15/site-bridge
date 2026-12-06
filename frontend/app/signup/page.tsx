import AuthForm from "@/components/AuthForm";import AuthPanel from "@/components/AuthPanel";
export default function P(){return <section className="grid min-h-screen md:grid-cols-2"><div className="mesh flex flex-col justify-center px-6 pb-14 pt-10 md:pt-28 md:px-[7vw]"><AuthForm mode="signup"/></div><AuthPanel/></section>}
