import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import prisma from '@/lib/prisma';
import { calculateSLADeadline } from '@/lib/ai-service';

// GET all grievances (or filtered for the logged-in user)
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  
  if (!session || !session.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const ticketNumber = searchParams.get('ticket');

  try {
    if (ticketNumber) {
      const grievance = await prisma.grievance.findUnique({
        where: { ticketNumber },
        include: { statusHistory: true },
      });
      return NextResponse.json(grievance);
    }

    // Role-based filtering
    const role = (session.user as any).role;
    const userId = (session.user as any).id;

    let grievances;
    if (role === 'citizen') {
      grievances = await prisma.grievance.findMany({
        where: { citizenId: userId },
        orderBy: { createdAt: 'desc' },
      });
    } else {
      // Admin/Officer see all
      grievances = await prisma.grievance.findMany({
        orderBy: { createdAt: 'desc' },
      });
    }

    return NextResponse.json(grievances);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 });
  }
}

// POST create a new grievance
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  
  if (!session || !session.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const {
      title, description, category, severityLevel,
      latitude, longitude, address, ward, district,
      imageUrls, aiCategory, aiSeverity, aiConfidence
    } = body;

    const userId = (session.user as any).id;

    // Generate a human-readable ticket number (TKT + Timestamp)
    const ticketNumber = `TKT-${Date.now().toString().slice(-8)}`;

    const grievance = await prisma.grievance.create({
      data: {
        ticketNumber,
        title,
        description,
        category,
        severityLevel: severityLevel || 'MEDIUM',
        latitude,
        longitude,
        address,
        ward,
        district,
        imageUrls: imageUrls || [],
        aiCategory,
        aiSeverity,
        aiConfidence,
        citizenId: userId,
        status: 'PENDING',
        slaDeadline: calculateSLADeadline(severityLevel || 'MEDIUM'),
        statusHistory: {
          create: {
            status: 'PENDING',
            note: 'Complaint filed successfully.'
          }
        }
      }
    });

    return NextResponse.json(grievance);
  } catch (error: any) {
    console.error('Create grievance error:', error);
    return NextResponse.json({ error: error.message || 'Failed to create' }, { status: 500 });
  }
}
