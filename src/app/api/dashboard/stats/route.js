import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { connectDB } from '@/lib/mongodb';
import { Booking } from '@/models/Booking';
import { Conversation } from '@/models/Conversation';
import Form from '@/models/Form';
import Inventory from '@/models/Inventory';
import Alert from '@/models/Alert';

export async function GET(request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !session.user.workspace) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await connectDB();

        const workspaceId = session.user.workspace;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        // Fetch bookings stats
        const [todayBookings, upcomingBookings, completedBookings, noShowBookings] = await Promise.all([
            Booking.countDocuments({
                workspace: workspaceId,
                scheduledAt: { $gte: today, $lt: tomorrow },
                status: { $in: ['pending', 'confirmed'] }
            }),
            Booking.countDocuments({
                workspace: workspaceId,
                scheduledAt: { $gte: tomorrow },
                status: { $in: ['pending', 'confirmed'] }
            }),
            Booking.countDocuments({
                workspace: workspaceId,
                status: 'completed'
            }),
            Booking.countDocuments({
                workspace: workspaceId,
                status: 'no-show'
            }),
        ]);

        // Fetch conversation stats
        const [newConversations, ongoingConversations, unansweredConversations] = await Promise.all([
            Conversation.countDocuments({
                workspace: workspaceId,
                status: 'open',
                createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
            }),
            Conversation.countDocuments({
                workspace: workspaceId,
                status: { $in: ['open', 'pending'] }
            }),
            Conversation.countDocuments({
                workspace: workspaceId,
                status: 'open',
                unreadCount: { $gt: 0 }
            }),
        ]);

        // Fetch forms stats (simplified for now)
        const formsStats = {
            pending: 0,
            overdue: 0,
            completed: 0
        };

        // Fetch inventory stats
        const lowStockItems = await Inventory.find({
            workspace: workspaceId,
            $expr: { $lte: ['$quantity', '$lowStockThreshold'] }
        });

        const inventoryStats = {
            lowStock: lowStockItems.length,
            critical: lowStockItems.filter(item => item.quantity === 0).length
        };

        // Fetch recent alerts
        const alerts = await Alert.find({
            workspace: workspaceId,
            isRead: false
        })
            .sort({ createdAt: -1 })
            .limit(5)
            .lean();

        return NextResponse.json({
            bookings: {
                today: todayBookings,
                upcoming: upcomingBookings,
                completed: completedBookings,
                noShow: noShowBookings
            },
            conversations: {
                new: newConversations,
                ongoing: ongoingConversations,
                unanswered: unansweredConversations
            },
            forms: formsStats,
            inventory: inventoryStats,
            alerts
        });
    } catch (error) {
        console.error('Dashboard stats error:', error);
        return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
    }
}
