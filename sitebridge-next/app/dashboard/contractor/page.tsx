import {requireRole} from '../../../lib/auth-server';import {LiveWorkspace} from '../../../components/live-workspace';
export default async function ContractorDashboard(){const user=await requireRole(['contractor']);return <LiveWorkspace user={user}/>}
