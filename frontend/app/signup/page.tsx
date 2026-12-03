import Form from '@/components/Form';
import Hero3D from '@/components/Hero3D';

export default function SignupPage() {
  return <section className="grid min-h-screen pt-16 md:grid-cols-2">
    <div className="flex flex-col justify-center px-6 py-14 md:px-[7vw]">
      <h1 className="mb-8 text-5xl font-bold">Create your account</h1>
      <Form mode="signup" btn="Create account" fields={[["Full name", "text", "name"], ["I am a", "role", "role"], ["Contractor account type", "contractorType", "contractorType"], ["Company name", "text", "companyName"], ["Email", "email", "email"], ["Password (12 characters minimum)", "password", "password"]]} />
    </div>
    <div className="grain hidden flex-col items-center justify-center gap-4 overflow-hidden p-10 md:flex">
      <Hero3D />
      <h2 className="text-center text-3xl font-bold">Run the site. Hire the hands.</h2>
    </div>
  </section>;
}
