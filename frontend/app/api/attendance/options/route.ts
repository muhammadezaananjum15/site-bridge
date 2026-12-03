import { NextRequest } from 'next/server';
import { forwardBackend } from '../../../../lib/attendance-client';
export const runtime = 'nodejs';
export const GET = (request: NextRequest) => forwardBackend(request, 'attendance/options', 'GET');
