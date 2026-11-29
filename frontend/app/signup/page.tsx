import { AuthForm } from '../../components/auth-form';
import { MotionPage } from '../../components/motion-page';
export default function SignUpPage(){return <MotionPage><section className="auth-layout"><div className="auth-story"><span className="eyebrow">SITEBRIDGE / JOIN YOUR TEAM</span><h1>Make site work<br/>flow <i>better.</i></h1><p>Create a workspace account as a contractor or a skilled worker.</p><span className="auth-footnote">ADMIN ACCESS IS ASSIGNED BY YOUR ORGANIZATION</span></div><div className="auth-form-wrap"><AuthForm mode="signup"/></div></section></MotionPage>}
