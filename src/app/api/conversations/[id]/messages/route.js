import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/lib/mongodb';
import { Conversation, Message } from '@/models/Conversation';
import User from '@/models/User';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

// GET - Fetch messages for a conversation
export async function GET(request, { params }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        await connectDB();

        const user = await User.findById(session.user.id);
        if (!user || !user.workspace) {
            return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
        }

        // Verify conversation belongs to workspace
        const conversation = await Conversation.findOne({
            _id: id,
            workspace: user.workspace
        });

        if (!conversation) {
            return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
        }

        const messages = await Message.find({ conversation: id }).sort({ createdAt: 1 });

        return NextResponse.json({ messages });
    } catch (error) {
        console.error('Error fetching messages:', error);
        return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 });
    }
}

// POST - Send a new message
export async function POST(request, { params }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();
        const { content, sender, senderName } = body;

        if (!content) {
            return NextResponse.json({ error: 'Message content is required' }, { status: 400 });
        }

        await connectDB();

        const user = await User.findById(session.user.id);
        if (!user || !user.workspace) {
            return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
        }

        // Verify conversation belongs to workspace
        const conversation = await Conversation.findOne({
            _id: id,
            workspace: user.workspace
        });

        if (!conversation) {
            return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
        }

        const message = await Message.create({
            conversation: id,
            sender: sender || 'staff',
            senderName: senderName || session.user.name,
            content,
        });

        // Update conversation's updatedAt
        await Conversation.findByIdAndUpdate(id, { updatedAt: Date.now() });

        return NextResponse.json({ message }, { status: 201 });
    } catch (error) {
        console.error('Error sending message:', error);
        return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
    }
}
