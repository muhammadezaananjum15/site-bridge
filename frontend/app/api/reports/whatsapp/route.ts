import { NextRequest } from 'next/server';
import { handleReportRequest } from '../../../../lib/report-handler';

export async function POST(request: NextRequest) {
  return handleReportRequest(request, 'whatsapp');
}
