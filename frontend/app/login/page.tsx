import Form from '@/components/Form';
import Hero3D from '@/components/Hero3D';

export default function LoginPage() {
  return <section className="grid min-h-screen pt-16 md:grid-cols-2">
    <div className="flex flex-col justify-center px-6 py-14 md:px-[7vw]">
      <h1 className="mb-8 text-5xl font-bold">Welcome back</h1>
      <Form mode="login" btn="Log in" fields={[["Email", "email", "email"], ["Password", "password", "password"]]} />
    </div>
    <div className="grain hidden flex-col items-center justify-center gap-4 overflow-hidden p-10 md:flex">
      <Hero3D />
      <h2 className="text-center text-3xl font-bold">Run the site. Hire the hands.</h2>
    </div>
  </section>;
}
