import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { connectDB } from '@/lib/mongodb';
import Contact from '@/models/Contact';

export async function GET(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user.workspace) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await connectDB();

        const contacts = await Contact.find({ workspace: session.user.workspace })
            .sort({ createdAt: -1 })
            .limit(100);

        return NextResponse.json({ contacts });
    } catch (error) {
        console.error('Get contacts error:', error);
        return NextResponse.json({ error: 'Failed to fetch contacts' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user.workspace) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { name, email, phone, source } = await request.json();

        await connectDB();

        const contact = await Contact.create({
            workspace: session.user.workspace,
            name,
            email,
            phone,
            source: source || 'manual'
        });

        return NextResponse.json({ contact }, { status: 201 });
    } catch (error) {
        console.error('Create contact error:', error);
        return NextResponse.json({ error: 'Failed to create contact' }, { status: 500 });
    }
}
