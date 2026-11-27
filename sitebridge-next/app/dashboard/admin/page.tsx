import {requireRole} from '../../../lib/auth-server';import {LiveWorkspace} from '../../../components/live-workspace';
export default async function AdminDashboard(){const user=await requireRole(['admin']);return <LiveWorkspace user={user}/>}
