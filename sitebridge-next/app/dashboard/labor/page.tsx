import {requireRole} from '../../../lib/auth-server';import {LiveWorkspace} from '../../../components/live-workspace';
export default async function LaborDashboard(){const user=await requireRole(['labor']);return <LiveWorkspace user={user}/>}
