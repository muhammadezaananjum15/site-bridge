import { NextRequest } from 'next/server';
import { forwardBackend } from '../../../../lib/attendance-client';
export const runtime = 'nodejs';
export const POST = (request: NextRequest) => forwardBackend(request, 'attendance/worker-token', 'POST');
