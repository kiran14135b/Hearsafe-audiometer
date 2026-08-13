import { useState } from 'react';
import {
    Send,
    Paperclip,
    Check,
    CheckCheck,
    Search,
    MoreVertical,
    Image,
} from 'lucide-react';
import { motion } from 'framer-motion';

const conversations = [
    {
        id: 1,
        name: 'Nurse Patel',
        role: 'School Nurse \u00b7 Sunridge Middle',
        avatar: 'NP',
        avatarColor: 'from-teal-500 to-emerald-500',
        lastMessage: "Liam's left ear results are concerning. Please review the referral.",
        time: '10:12 AM',
        unread: 2,
        messages: [
            { id: 1, from: 'them', text: "Good morning! I wanted to follow up on Liam's January screening results.", time: '9:40 AM', read: true },
            { id: 2, from: 'me', text: 'Yes, I saw the email. Can you share the audiogram details?', time: '9:45 AM', read: true },
            { id: 3, from: 'them', text: "Of course. His left ear shows a 25 dB loss at 2-4 kHz range. We've issued a referral to an ENT specialist.", time: '10:00 AM', read: true },
            { id: 4, from: 'them', text: "Liam's left ear results are concerning. Please review the referral.", time: '10:12 AM', read: false },
        ],
    },
    {
        id: 2,
        name: 'Dr. Ananya Patel',
        role: 'ENT Specialist \u00b7 City Medical Center',
        avatar: 'AP',
        avatarColor: 'from-purple-500 to-indigo-500',
        lastMessage: "Please bring Liam's previous audiograms to the appointment.",
        time: 'Yesterday',
        unread: 1,
        messages: [
            { id: 1, from: 'them', text: "Hello! I received the referral for Liam. I have availability on March 15th at 11 AM.", time: 'Yesterday 2:00 PM', read: true },
            { id: 2, from: 'me', text: "That works for us. We'll be there!", time: 'Yesterday 2:30 PM', read: true },
            { id: 3, from: 'them', text: "Please bring Liam's previous audiograms to the appointment.", time: 'Yesterday 3:00 PM', read: false },
        ],
    },
    {
        id: 3,
        name: 'Nurse Sharma',
        role: 'School Nurse \u00b7 Sunridge Primary',
        avatar: 'NS',
        avatarColor: 'from-blue-500 to-cyan-500',
        lastMessage: "Emma's upcoming screening is scheduled for May 10th.",
        time: '2 days ago',
        unread: 0,
        messages: [
            { id: 1, from: 'them', text: 'Emma passed her February screening with flying colors! Score: 88/100.', time: '2 days ago 9:00 AM', read: true },
            { id: 2, from: 'me', text: "That's wonderful news! Thank you for letting me know.", time: '2 days ago 9:20 AM', read: true },
            { id: 3, from: 'them', text: "Emma's upcoming screening is scheduled for May 10th.", time: '2 days ago 9:25 AM', read: true },
        ],
    },
];

const quickReplies = [
    'Thank you for the update!',
    'When is the next appointment?',
    'Please share the report.',
    "We'll be there on time.",
    'Can we reschedule?',
];

export default function ParentMessages() {
    const [activeConv, setActiveConv] = useState(conversations[0]);
    const [messages, setMessages] = useState(conversations[0].messages);
    const [input, setInput] = useState('');
    const [search, setSearch] = useState('');

    const selectConv = (conv: typeof conversations[0]) => {
        setActiveConv(conv);
        setMessages(conv.messages);
    };

    const sendMessage = (text?: string) => {
        const msg = text ?? input.trim();
        if (!msg) return;
        setMessages((p) => [
            ...p,
            { id: p.length + 1, from: 'me', text: msg, time: 'Just now', read: false },
        ]);
        setInput('');
    };

    const filteredConvs = conversations.filter(
        (c) =>
            c.name.toLowerCase().includes(search.toLowerCase()) ||
            c.role.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-4">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Communication Center</h1>
                <p className="text-sm text-gray-500 mt-0.5">Messages from nurses, doctors, and school staff</p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden" style={{ height: '70vh' }}>
                <div className="flex h-full">
                    {/* Conversation list */}
                    <div className="w-72 flex-shrink-0 border-r border-gray-100 flex flex-col">
                        <div className="p-3 border-b border-gray-100">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search messages..."
                                    className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400"
                                />
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto">
                            {filteredConvs.map((conv) => (
                                <button
                                    key={conv.id}
                                    onClick={() => selectConv(conv)}
                                    className={`w-full text-left px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition ${activeConv.id === conv.id ? 'bg-teal-50 border-l-2 border-l-teal-500' : ''}`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${conv.avatarColor} text-white text-sm font-bold flex items-center justify-center flex-shrink-0`}>
                                            {conv.avatar}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm font-semibold text-gray-900 truncate">{conv.name}</span>
                                                <span className="text-xs text-gray-400 flex-shrink-0 ml-1">{conv.time}</span>
                                            </div>
                                            <p className="text-xs text-gray-400 truncate">{conv.role}</p>
                                            <p className="text-xs text-gray-500 truncate">{conv.lastMessage}</p>
                                        </div>
                                        {conv.unread > 0 && (
                                            <span className="w-5 h-5 bg-teal-500 text-white text-xs rounded-full flex items-center justify-center font-bold flex-shrink-0">
                                                {conv.unread}
                                            </span>
                                        )}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Thread */}
                    <div className="flex-1 flex flex-col min-w-0">
                        {/* Thread header */}
                        <div className="flex items-center gap-3 px-5 py-3 border-b border-gray-100 bg-white">
                            <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${activeConv.avatarColor} text-white text-sm font-bold flex items-center justify-center`}>
                                {activeConv.avatar}
                            </div>
                            <div>
                                <p className="font-semibold text-gray-900 text-sm">{activeConv.name}</p>
                                <p className="text-xs text-gray-400">{activeConv.role}</p>
                            </div>
                            <button className="ml-auto p-2 rounded-lg hover:bg-gray-100 text-gray-400 transition">
                                <MoreVertical className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 bg-gray-50">
                            {messages.map((msg, idx) => (
                                <motion.div
                                    key={msg.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.03 }}
                                    className={`flex ${msg.from === 'me' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div
                                        className={`max-w-xs lg:max-w-md rounded-2xl px-4 py-2.5 ${msg.from === 'me'
                                                ? 'bg-teal-600 text-white rounded-br-sm'
                                                : 'bg-white text-gray-800 border border-gray-100 rounded-bl-sm shadow-sm'
                                            }`}
                                    >
                                        <p className="text-sm leading-relaxed">{msg.text}</p>
                                        <div className={`flex items-center gap-1 mt-1 justify-end ${msg.from === 'me' ? 'text-teal-200' : 'text-gray-400'}`}>
                                            <span className="text-xs">{msg.time}</span>
                                            {msg.from === 'me' && (
                                                msg.read
                                                    ? <CheckCheck className="w-3 h-3" />
                                                    : <Check className="w-3 h-3" />
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        {/* Quick replies */}
                        <div className="px-4 py-2 bg-white border-t border-gray-100 flex gap-2 overflow-x-auto">
                            {quickReplies.map((qr) => (
                                <button
                                    key={qr}
                                    onClick={() => sendMessage(qr)}
                                    className="flex-shrink-0 text-xs px-3 py-1.5 rounded-full border border-teal-200 text-teal-700 bg-teal-50 hover:bg-teal-100 transition font-medium"
                                >
                                    {qr}
                                </button>
                            ))}
                        </div>

                        {/* Input */}
                        <div className="px-4 py-3 bg-white border-t border-gray-100 flex items-center gap-2">
                            <button className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 transition">
                                <Paperclip className="w-5 h-5" />
                            </button>
                            <button className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 transition">
                                <Image className="w-5 h-5" />
                            </button>
                            <input
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                                placeholder="Type a message..."
                                className="flex-1 px-4 py-2 text-sm bg-gray-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400"
                            />
                            <button
                                onClick={() => sendMessage()}
                                disabled={!input.trim()}
                                className="p-2 rounded-xl bg-teal-600 text-white hover:bg-teal-700 disabled:opacity-40 transition"
                            >
                                <Send className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
