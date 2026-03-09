import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '../../../../lib/prisma';
import { encryptCitizenId, hashPhoneNumber } from '../../../../lib/security';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { role, fullName, phone, email, password, aadhaar, employeeId, department, zone, officialEmail } = body;

    // Validate
    if (!password || password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters long.' }, { status: 400 });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    if (role === 'citizen') {
      if (!phone || !fullName) {
        return NextResponse.json({ error: 'Missing required fields for citizen.' }, { status: 400 });
      }
      
      const pHash = hashPhoneNumber(phone);
      const existing = await prisma.citizen.findUnique({ where: { phoneHash: pHash } });
      if (existing) {
        return NextResponse.json({ error: 'Citizen with this phone number already exists.' }, { status: 400 });
      }

      const newCitizen = await prisma.citizen.create({
        data: {
          name: fullName,
          phoneHash: pHash,
          encryptedNid: encryptCitizenId(aadhaar || `MOCK-NID-${Date.now()}`),
          email: email || null,
          passwordHash,
        },
      });

      return NextResponse.json({ success: true, citizen: { id: newCitizen.id, name: newCitizen.name } });
    }

    if (role === 'department' || role === 'fieldman') {
      const emailToUse = role === 'department' ? officialEmail : email;
      const empId = employeeId;
      
      if (!emailToUse || !fullName || !empId) {
        return NextResponse.json({ error: 'Missing required fields for officials.' }, { status: 400 });
      }

      const existing = await prisma.adminUser.findUnique({ where: { email: emailToUse } });
      if (existing) {
        return NextResponse.json({ error: 'User with this email already exists.' }, { status: 400 });
      }

      const newAdmin = await prisma.adminUser.create({
        data: {
          name: fullName,
          email: emailToUse,
          passwordHash,
          department: role === 'department' ? (department as any) || 'OTHER' : 'PWD',
          role: role === 'fieldman' ? 'FIELD_OFFICER' : 'DEPARTMENT_OFFICER',
        },
      });

      return NextResponse.json({ success: true, user: { id: newAdmin.id, name: newAdmin.name } });
    }

    return NextResponse.json({ error: 'Invalid role.' }, { status: 400 });
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
