import { NextRequest, NextResponse } from 'next/server';
import { listStaffOrganisationRegister } from '@/lib/server/repositories';
import { verifyStaffHeader } from '@/lib/server/isolation';

export async function GET(req: NextRequest) {
  const providedKey = req.headers.get('x-workcircle-staff-key');
  if (!verifyStaffHeader(providedKey)) {
    return NextResponse.json(
      { error: 'Forbidden: staff-only register access requires valid staff authorization.' },
      { status: 403 }
    );
  }

  try {
    const organisations = listStaffOrganisationRegister();
    return NextResponse.json({
      visibility: 'staff_only',
      count: organisations.length,
      organisations,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to read organisation register.' },
      { status: 500 }
    );
  }
}
