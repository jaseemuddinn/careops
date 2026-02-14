import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { connectDB } from '@/lib/mongodb';
import { Conversation, Message } from '@/models/Conversation';

export async function GET(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user.workspace) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await connectDB();

        const conversations = await Conversation.find({ workspace: session.user.workspace })
            .populate('contact')
            .sort({ lastMessageAt: -1 })
            .limit(50);

        return NextResponse.json({ conversations });
    } catch (error) {
        console.error('Get conversations error:', error);
        return NextResponse.json({ error: 'Failed to fetch conversations' }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user.workspace) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { contact, subject } = await request.json();

        await connectDB();

        const conversation = await Conversation.create({
            workspace: session.user.workspace,
            contact,
            subject,
            status: 'open'
        });

        return NextResponse.json({ conversation }, { status: 201 });
    } catch (error) {
        console.error('Create conversation error:', error);
        return NextResponse.json({ error: 'Failed to create conversation' }, { status: 500 });
    }
}
