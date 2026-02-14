'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';

export default function InboxPage() {
    const { data: session } = useSession();
    const router = useRouter();
    const [conversations, setConversations] = useState([]);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [messagesLoading, setMessagesLoading] = useState(false);
    const [newMessage, setNewMessage] = useState('');
    const [sending, setSending] = useState(false);

    useEffect(() => {
        if (!session) {
            router.push('/auth/signin');
            return;
        }
        fetchConversations();
    }, [session]);

    const fetchConversations = async () => {
        try {
            const res = await fetch('/api/conversations');
            if (res.ok) {
                const data = await res.json();
                setConversations(data.conversations);
            }
        } catch (err) {
            console.error('Error fetching conversations:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchMessages = async (conversationId) => {
        setMessagesLoading(true);
        try {
            const res = await fetch(`/api/conversations/${conversationId}/messages`);
            if (res.ok) {
                const data = await res.json();
                setMessages(data.messages || []);
            }
        } catch (err) {
            console.error('Error fetching messages:', err);
        } finally {
            setMessagesLoading(false);
        }
    };

    const handleSelectConversation = (conversation) => {
        setSelectedConversation(conversation);
        fetchMessages(conversation._id);
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedConversation) return;

        setSending(true);
        try {
            const res = await fetch(`/api/conversations/${selectedConversation._id}/messages`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    content: newMessage,
                    sender: 'staff',
                    senderName: session.user.name,
                }),
            });

            if (res.ok) {
                setNewMessage('');
                fetchMessages(selectedConversation._id);
            }
        } catch (err) {
            console.error('Error sending message:', err);
        } finally {
            setSending(false);
        }
    };

    const handleCloseConversation = async () => {
        if (!selectedConversation) return;

        try {
            await fetch(`/api/conversations/${selectedConversation._id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'closed' }),
            });
            fetchConversations();
            setSelectedConversation(null);
        } catch (err) {
            console.error('Error closing conversation:', err);
        }
    };

    return (
        <DashboardLayout>
            <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Inbox</h2>

                {loading ? (
                    <p className="text-center text-gray-600">Loading...</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Conversations List */}
                        <div className="md:col-span-1">
                            {conversations.length === 0 ? (
                                <div className="bg-white rounded-lg shadow p-8 text-center">
                                    <p className="text-gray-600">No conversations yet</p>
                                    <p className="text-sm text-gray-500 mt-2">Messages from customers will appear here</p>
                                </div>
                            ) : (
                                <div className="bg-white rounded-lg shadow divide-y divide-gray-200">
                                    {conversations.map((conversation) => (
                                        <div
                                            key={conversation._id}
                                            onClick={() => handleSelectConversation(conversation)}
                                            className={`p-4 cursor-pointer transition-colors ${selectedConversation?._id === conversation._id
                                                    ? 'bg-blue-50 border-l-4 border-blue-600'
                                                    : 'hover:bg-gray-50'
                                                }`}
                                        >
                                            <div className="flex justify-between items-start">
                                                <div className="flex-1 min-w-0">
                                                    <h3 className="font-medium text-gray-900 truncate">
                                                        {conversation.contact?.name || 'Unknown'}
                                                    </h3>
                                                    <p className="text-sm text-gray-600 mt-1 truncate">
                                                        {conversation.subject || 'No subject'}
                                                    </p>
                                                    {conversation.contact?.email && (
                                                        <p className="text-xs text-gray-500 mt-1 truncate">
                                                            {conversation.contact.email}
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="flex flex-col items-end ml-2">
                                                    <span className={`px-2 py-1 text-xs rounded-full whitespace-nowrap ${conversation.status === 'open'
                                                            ? 'bg-green-100 text-green-800'
                                                            : 'bg-gray-100 text-gray-800'
                                                        }`}>
                                                        {conversation.status}
                                                    </span>
                                                    {conversation.unreadCount > 0 && (
                                                        <div className="mt-2">
                                                            <span className="inline-flex items-center justify-center w-6 h-6 text-xs font-bold text-white bg-red-500 rounded-full">
                                                                {conversation.unreadCount}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Conversation Detail */}
                        <div className="md:col-span-2">
                            {!selectedConversation ? (
                                <div className="bg-white rounded-lg shadow p-8 text-center h-full flex items-center justify-center">
                                    <div>
                                        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                        </svg>
                                        <p className="text-gray-600 mt-4">Select a conversation to view messages</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-white rounded-lg shadow flex flex-col h-[600px]">
                                    {/* Conversation Header */}
                                    <div className="p-4 border-b border-gray-200">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h3 className="font-semibold text-gray-900 text-lg">
                                                    {selectedConversation.contact?.name || 'Unknown'}
                                                </h3>
                                                <p className="text-sm text-gray-600">{selectedConversation.subject}</p>
                                                {selectedConversation.contact?.email && (
                                                    <p className="text-sm text-gray-500 mt-1">
                                                        {selectedConversation.contact.email}
                                                    </p>
                                                )}
                                                {selectedConversation.contact?.phone && (
                                                    <p className="text-sm text-gray-500">
                                                        {selectedConversation.contact.phone}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="flex gap-2">
                                                {selectedConversation.status === 'open' && (
                                                    <button
                                                        onClick={handleCloseConversation}
                                                        className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                                                    >
                                                        Close
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => setSelectedConversation(null)}
                                                    className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Messages */}
                                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                        {messagesLoading ? (
                                            <p className="text-center text-gray-600">Loading messages...</p>
                                        ) : messages.length === 0 ? (
                                            <p className="text-center text-gray-600">No messages yet</p>
                                        ) : (
                                            messages.map((message) => (
                                                <div
                                                    key={message._id}
                                                    className={`flex ${message.sender === 'staff' ? 'justify-end' : 'justify-start'}`}
                                                >
                                                    <div className={`max-w-[70%] ${message.sender === 'staff'
                                                            ? 'bg-blue-600 text-white'
                                                            : 'bg-gray-100 text-gray-900'
                                                        } rounded-lg p-3`}>
                                                        <p className="text-sm font-medium mb-1">
                                                            {message.senderName || (message.sender === 'staff' ? 'You' : 'Customer')}
                                                        </p>
                                                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                                                        <p className={`text-xs mt-2 ${message.sender === 'staff' ? 'text-blue-100' : 'text-gray-500'
                                                            }`}>
                                                            {new Date(message.createdAt).toLocaleString()}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>

                                    {/* Message Input */}
                                    {selectedConversation.status === 'open' && (
                                        <div className="p-4 border-t border-gray-200 text-black">
                                            <form onSubmit={handleSendMessage} className="flex gap-2">
                                                <textarea
                                                    value={newMessage}
                                                    onChange={(e) => setNewMessage(e.target.value)}
                                                    placeholder="Type your message..."
                                                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                                    rows={2}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter' && !e.shiftKey) {
                                                            e.preventDefault();
                                                            handleSendMessage(e);
                                                        }
                                                    }}
                                                />
                                                <button
                                                    type="submit"
                                                    disabled={sending || !newMessage.trim()}
                                                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    {sending ? 'Sending...' : 'Send'}
                                                </button>
                                            </form>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
