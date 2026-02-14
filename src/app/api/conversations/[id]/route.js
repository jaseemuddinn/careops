import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { connectDB } from '@/lib/mongodb';
import { Conversation } from '@/models/Conversation';
import User from '@/models/User';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

// PATCH - Update conversation (e.g., close)
export async function PATCH(request, { params }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();

        await connectDB();

        const user = await User.findById(session.user.id);
        if (!user || !user.workspace) {
            return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
        }

        const conversation = await Conversation.findOneAndUpdate(
            { _id: id, workspace: user.workspace },
            { ...body, updatedAt: Date.now() },
            { new: true }
        );

        if (!conversation) {
            return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
        }

        return NextResponse.json({ conversation });
    } catch (error) {
        console.error('Error updating conversation:', error);
        return NextResponse.json({ error: 'Failed to update conversation' }, { status: 500 });
    }
}
