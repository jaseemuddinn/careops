import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Contact from '@/models/Contact';
import { Conversation, Message } from '@/models/Conversation';
import Workspace from '@/models/Workspace';

export async function POST(request, { params }) {
    try {
        const { workspaceId } = await params;
        const { name, email, phone, message } = await request.json();

        if (!name || (!email && !phone)) {
            return NextResponse.json(
                { error: 'Name and at least one contact method (email or phone) are required' },
                { status: 400 }
            );
        }

        await connectDB();

        // Verify workspace exists
        const workspace = await Workspace.findById(workspaceId);
        if (!workspace) {
            return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
        }

        // Create contact
        const contact = await Contact.create({
            workspace: workspaceId,
            name,
            email,
            phone,
            source: 'contact-form',
            status: 'new'
        });

        // Create conversation
        const conversation = await Conversation.create({
            workspace: workspaceId,
            contact: contact._id,
            subject: 'New contact form submission',
            status: 'open'
        });

        // Create initial message if provided
        if (message) {
            await Message.create({
                conversation: conversation._id,
                sender: 'contact',
                senderName: name,
                channel: 'system',
                content: message,
                status: 'sent'
            });

            await Conversation.findByIdAndUpdate(conversation._id, {
                unreadCount: 1
            });
        }

        return NextResponse.json(
            {
                message: 'Contact form submitted successfully',
                contactId: contact._id
            },
            { status: 201 }
        );
    } catch (error) {
        console.error('Contact form submission error:', error);
        return NextResponse.json(
            { error: 'Failed to submit contact form' },
            { status: 500 }
        );
    }
}
