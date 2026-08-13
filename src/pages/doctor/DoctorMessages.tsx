import { useState } from 'react';
import {
    Send,
    Search,
    Paperclip,
    Phone,
    Video,
    MoreVertical,
    CheckCheck,
    Plus,
    Shield,
} from 'lucide-react';
import { motion } from 'framer-motion';

const contacts = [
    {
        id: 1, name: 'Sarah Johnson', role: 'Parent — Emma & Liam', avatar: 'S', color: 'from-emerald-400 to-teal-500',
        lastMsg: 'Thank you for the update on Liam\'s referral', time: '10:32 AM', unread: 2, online: true,
        messages: [
            { id: 1, from: 'them', text: 'Hello Dr. Patel, can we discuss Liam\'s recent audiogram results?', time: '10:15 AM', read: true },
            { id: 2, from: 'me', text: 'Of course, Sarah. Liam\'s audiogram shows mild-moderate hearing loss in the left ear. We\'ve initiated a referral to the ENT Specialist.', time: '10:20 AM', read: true },
            { id: 3, from: 'them', text: 'Should we be concerned? What are the next steps?', time: '10:25 AM', read: true },
            { id: 4, from: 'me', text: 'Please don\'t worry. This is a manageable condition. The specialist will examine for treatable causes — like fluid in the ear. I\'ll send the referral letter shortly.', time: '10:28 AM', read: true },
            { id: 5, from: 'them', text: 'Thank you for the update on Liam\'s referral', time: '10:32 AM', read: false },
        ]
    },
    {
        id: 2, name: 'Nurse Priya Patel', role: 'School Nurse — Sunridge', avatar: 'P', color: 'from-blue-400 to-indigo-500',
        lastMsg: 'Screening report for Liam Johnson attached', time: '9:45 AM', unread: 1, online: true,
        messages: [
            { id: 1, from: 'them', text: 'Dr. Patel, here are the updated screening results for Liam Johnson from today\'s re-test.', time: '9:40 AM', read: true },
            { id: 2, from: 'them', text: 'Screening report for Liam Johnson attached', time: '9:45 AM', read: false },
        ]
    },
    {
        id: 3, name: 'Mrs. Patel Family', role: 'Parent — Meera Nair', avatar: 'M', color: 'from-rose-400 to-pink-500',
        lastMsg: 'When is the earliest appointment available?', time: 'Yesterday', unread: 0, online: false,
        messages: [
            { id: 1, from: 'them', text: 'Good morning, we received the school\'s referral letter for Meera.', time: 'Yesterday 2:30 PM', read: true },
            { id: 2, from: 'them', text: 'When is the earliest appointment available?', time: 'Yesterday 2:35 PM', read: true },
            { id: 3, from: 'me', text: 'We have an opening on March 10. I\'ll send a confirmation. Please ensure Meera doesn\'t use earbuds before the appointment.', time: 'Yesterday 3:00 PM', read: true },
        ]
    },
    {
        id: 4, name: 'Dr. P. Suresh', role: 'GP — Apollo Hospital', avatar: 'D', color: 'from-amber-400 to-orange-500',
        lastMsg: 'Re: Karan Mehta cochlear eval referral', time: 'Yesterday', unread: 0, online: false,
        messages: [
            { id: 1, from: 'them', text: 'Please find attached the referral for Karan Mehta for a cochlear evaluation.', time: 'Yesterday 11:00 AM', read: true },
            { id: 2, from: 'them', text: 'Re: Karan Mehta cochlear eval referral', time: 'Yesterday 11:30 AM', read: true },
        ]
    },
];

const quickReplies = [
    'Referral letter has been sent.',
    'Appointment confirmed for your convenience.',
    'Please ensure the patient is well-rested before the test.',
    'I have reviewed the screening report.',
    'Results will be shared after full evaluation.',
];

export default function DoctorMessages() {
    const [selectedContact, setSelectedContact] = useState(contacts[0]);
    const [search, setSearch] = useState('');
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState(selectedContact.messages);

    const handleContactSelect = (contact: typeof contacts[0]) => {
        setSelectedContact(contact);
        setMessages(contact.messages);
    };

    const handleSend = () => {
        if (!input.trim()) return;
        const newMsg = { id: messages.length + 1, from: 'me' as const, text: input, time: 'Just now', read: true };
        setMessages(prev => [...prev, newMsg]);
        setInput('');
    };

    const filteredContacts = contacts.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.role.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Secure Messaging</h1>
                    <p className="text-sm text-gray-500 mt-0.5 flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-emerald-500" />
                        HIPAA-compliant encrypted communication
                    </p>
                </div>
                <button className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition">
                    <Plus className="w-4 h-4" />New Conversation
                </button>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-xl overflow-hidden flex flex-col relative" style={{ height: 'calc(100vh - 180px)', minHeight: '500px' }}>
                <div className="flex flex-1 min-h-0 overflow-hidden">
                    {/* Contact list */}
                    <div className="w-72 border-r border-gray-100 flex flex-col flex-shrink-0">
                        <div className="p-3 border-b border-gray-100">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    placeholder="Search conversations..."
                                    className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 bg-gray-50"
                                />
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
                            {filteredContacts.map(contact => (
                                <button
                                    key={contact.id}
                                    onClick={() => handleContactSelect(contact)}
                                    className={`w-full text-left p-3 hover:bg-gray-50 transition ${selectedContact.id === contact.id ? 'bg-blue-50 border-l-2 border-blue-500' : ''}`}
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="relative flex-shrink-0">
                                            <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${contact.color} text-white font-bold flex items-center justify-center text-sm`}>
                                                {contact.avatar}
                                            </div>
                                            {contact.online && <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-white" />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between">
                                                <p className="font-semibold text-gray-800 text-sm truncate">{contact.name}</p>
                                                <span className="text-xs text-gray-400 flex-shrink-0">{contact.time}</span>
                                            </div>
                                            <p className="text-xs text-gray-500 truncate">{contact.role}</p>
                                            <p className="text-xs text-gray-400 truncate mt-0.5">{contact.lastMsg}</p>
                                        </div>
                                        {contact.unread > 0 && (
                                            <span className="w-5 h-5 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center font-bold flex-shrink-0 mt-1">
                                                {contact.unread}
                                            </span>
                                        )}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Chat area */}
                    <div className="flex-1 flex flex-col min-w-0 bg-white">
                        {/* Chat header */}
                        <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${selectedContact.color} text-white font-bold flex items-center justify-center text-sm`}>
                                        {selectedContact.avatar}
                                    </div>
                                    {selectedContact.online && <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-400 border-2 border-white" />}
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-800 text-sm">{selectedContact.name}</p>
                                    <p className="text-xs text-gray-400">{selectedContact.role} · {selectedContact.online ? <span className="text-emerald-500">Online</span> : 'Offline'}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-1">
                                <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition"><Phone className="w-4 h-4" /></button>
                                <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition"><Video className="w-4 h-4" /></button>
                                <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition"><MoreVertical className="w-4 h-4" /></button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/50 backdrop-blur-sm relative overflow-x-hidden">
                            {/* Decorative background element */}
                            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#1e3a8a 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
                            
                            <div className="flex justify-center my-4">
                                <span className="px-3 py-1 bg-white/80 backdrop-blur-sm border border-gray-100 rounded-full text-[10px] font-bold text-gray-400 uppercase tracking-widest shadow-sm">
                                    March 24, 2026
                                </span>
                            </div>

                            {messages.map((msg) => (
                                <motion.div
                                    key={msg.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={`flex ${msg.from === 'me' ? 'justify-end' : 'justify-start'} relative z-10`}
                                >
                                    <div className={`max-w-[85%] lg:max-w-[70%] ${msg.from === 'me' ? 'items-end' : 'items-start'} flex flex-col gap-1.5`}>
                                        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm transition-all duration-200 ${
                                            msg.from === 'me' 
                                            ? 'bg-blue-600 text-white rounded-br-none' 
                                            : 'bg-white text-gray-800 rounded-bl-none border border-gray-100'
                                        }`}>
                                            {msg.text}
                                        </div>
                                        <div className={`flex items-center gap-1.5 text-[10px] font-medium text-gray-400 ${msg.from === 'me' ? 'flex-row-reverse' : ''}`}>
                                            <span>{msg.time}</span>
                                            {msg.from === 'me' && (
                                                <CheckCheck className={`w-3.5 h-3.5 ${msg.read ? 'text-blue-500' : 'text-gray-300'}`} />
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>

                        {/* Quick replies */}
                        <div className="px-5 py-2 border-b border-gray-100 flex gap-2 overflow-x-auto">
                            {quickReplies.map(reply => (
                                <button
                                    key={reply}
                                    onClick={() => setInput(reply)}
                                    className="flex-shrink-0 text-xs bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full hover:bg-blue-100 transition font-medium"
                                >
                                    {reply}
                                </button>
                            ))}
                        </div>

                        {/* Input Area */}
                        <div className="p-4 bg-white border-t border-gray-100">
                            <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-2xl px-2 py-1.5 focus-within:ring-2 focus-within:ring-blue-400 focus-within:border-transparent transition-all shadow-inner">
                                <button className="p-2 hover:bg-gray-200 rounded-xl text-gray-500 transition flex-shrink-0">
                                    <Paperclip className="w-4 h-4" />
                                </button>
                                <input
                                    value={input}
                                    onChange={e => setInput(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && handleSend()}
                                    placeholder="Type a secure message..."
                                    className="flex-1 text-sm bg-transparent border-none focus:outline-none py-2"
                                />
                                <button
                                    onClick={handleSend}
                                    disabled={!input.trim()}
                                    className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition disabled:opacity-40 disabled:hover:bg-blue-600 flex-shrink-0 shadow-md shadow-blue-200"
                                >
                                    <Send className="w-4.5 h-4.5" />
                                </button>
                            </div>
                            <p className="text-[10px] text-gray-400 mt-2 text-center flex items-center justify-center gap-1.5 font-medium">
                                <Shield className="w-3 h-3 text-emerald-500" />
                                All messages are encrypted and HIPAA-compliant
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
