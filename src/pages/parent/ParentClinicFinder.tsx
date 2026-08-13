import { useState } from 'react';
import {
    MapPin,
    Star,
    Clock,
    Phone,
    Filter,
    Search,
    CheckCircle,
    Calendar,
    ChevronDown,
} from 'lucide-react';
import { motion } from 'framer-motion';

const clinics = [
    {
        id: 1,
        name: 'City ENT & Audiology Clinic',
        address: '14 MG Road, Koramangala, Bangalore',
        distance: '1.2 km',
        rating: 4.9,
        reviews: 312,
        speciality: 'ENT & Pediatric Audiology',
        insurance: ['ICICI Lombard', 'Star Health', 'HDFC ERGO'],
        availability: 'Today, 3:30 PM',
        availableSlots: 4,
        phone: '+91 80 1234 5678',
        mapUrl:
            'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3888.594!2d77.6108!3d12.9346!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTLCsDU2JzA0LjYiTiA3N8KwMzYnMzguOSJF!5e0!3m2!1sen!2sin!4v1000000000',
        reviews_list: [
            { name: 'Pooja M.', text: 'Very professional staff, child-friendly environment.', rating: 5 },
            { name: 'Rajesh K.', text: 'Quick wait times and thorough diagnostics.', rating: 5 },
        ],
    },
    {
        id: 2,
        name: 'Sunridge Hearing Care',
        address: '7 Brigade Road, Indiranagar, Bangalore',
        distance: '2.8 km',
        rating: 4.7,
        reviews: 204,
        speciality: 'Audiometry & Hearing Aids',
        insurance: ['New India', 'Oriental Insurance', 'Star Health'],
        availability: 'Tomorrow, 10:00 AM',
        availableSlots: 2,
        phone: '+91 80 9876 5432',
        mapUrl:
            'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3887!2d77.6400!3d12.9716!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTLCsDU4JzE3LjgiTiA3N8KwMzgnMjQuMCJF!5e0!3m2!1sen!2sin!4v1000000001',
        reviews_list: [
            { name: 'Anita S.', text: 'Excellent pediatric care, very patient with kids.', rating: 5 },
            { name: 'Kiran D.', text: 'Great facilities, reasonable pricing.', rating: 4 },
        ],
    },
    {
        id: 3,
        name: "Apollo Children's Hearing Center",
        address: '154 Bannerghatta Rd, JP Nagar, Bangalore',
        distance: '5.4 km',
        rating: 4.8,
        reviews: 567,
        speciality: 'Pediatric ENT & Cochlear Implant',
        insurance: ['Bajaj Allianz', 'ICICI Lombard', 'Religare'],
        availability: 'Mar 6, 9:00 AM',
        availableSlots: 8,
        phone: '+91 80 5555 1234',
        mapUrl:
            'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3889!2d77.5985!3d12.9058!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTLCsDU0JzIwLjkiTiA3N8KwMzUnNTQuNiJF!5e0!3m2!1sen!2sin!4v1000000002',
        reviews_list: [
            { name: 'Meera T.', text: 'World-class facilities, highly recommend for cochlear.', rating: 5 },
            { name: 'Suresh P.', text: 'Bit far but worth the drive. Top specialists.', rating: 5 },
        ],
    },
];

const insuranceOptions = ['All Insurance', 'ICICI Lombard', 'Star Health', 'HDFC ERGO', 'Bajaj Allianz'];
const distanceOptions = ['Any distance', '< 2 km', '< 5 km', '< 10 km'];

export default function ParentClinicFinder() {
    const [search, setSearch] = useState('');
    const [selectedInsurance, setSelectedInsurance] = useState('All Insurance');
    const [selectedDistance, setSelectedDistance] = useState('Any distance');
    const [selectedClinic, setSelectedClinic] = useState(clinics[0]);
    const [bookedIds, setBookedIds] = useState<number[]>([]);
    const [showReviews, setShowReviews] = useState<number | null>(null);

    const filtered = clinics.filter((c) => {
        const matchSearch =
            c.name.toLowerCase().includes(search.toLowerCase()) ||
            c.address.toLowerCase().includes(search.toLowerCase());
        const matchInsurance =
            selectedInsurance === 'All Insurance' || c.insurance.includes(selectedInsurance);
        const matchDist =
            selectedDistance === 'Any distance' ||
            (selectedDistance === '< 2 km' && parseFloat(c.distance) < 2) ||
            (selectedDistance === '< 5 km' && parseFloat(c.distance) < 5) ||
            (selectedDistance === '< 10 km' && parseFloat(c.distance) < 10);
        return matchSearch && matchInsurance && matchDist;
    });

    return (
        <div className="space-y-5">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Clinic Finder</h1>
                <p className="text-sm text-gray-500 mt-0.5">Find ENT and audiology clinics near you</p>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-48">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search clinics..."
                        className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400 bg-white"
                    />
                </div>

                <div className="relative">
                    <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <select
                        value={selectedInsurance}
                        onChange={(e) => setSelectedInsurance(e.target.value)}
                        className="pl-9 pr-8 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400 bg-white appearance-none"
                    >
                        {insuranceOptions.map((o) => <option key={o}>{o}</option>)}
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>

                <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <select
                        value={selectedDistance}
                        onChange={(e) => setSelectedDistance(e.target.value)}
                        className="pl-9 pr-8 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400 bg-white appearance-none"
                    >
                        {distanceOptions.map((o) => <option key={o}>{o}</option>)}
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
            </div>

            {/* Map + List layout */}
            <div className="grid lg:grid-cols-5 gap-4" style={{ minHeight: 480 }}>
                {/* Map */}
                <div className="lg:col-span-3 rounded-2xl overflow-hidden shadow-md border border-gray-100 bg-gray-100 min-h-64">
                    <iframe
                        src={selectedClinic.mapUrl}
                        width="100%"
                        height="100%"
                        style={{ minHeight: 300, border: 0 }}
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        title="Clinic location"
                        className="w-full h-full min-h-64"
                    />
                </div>

                {/* Clinic list */}
                <div className="lg:col-span-2 space-y-3 overflow-y-auto" style={{ maxHeight: 480 }}>
                    {filtered.length === 0 && (
                        <div className="text-center py-12 text-gray-400">No clinics match your filters</div>
                    )}
                    {filtered.map((clinic, idx) => {
                        const isSelected = selectedClinic.id === clinic.id;
                        const isBooked = bookedIds.includes(clinic.id);
                        return (
                            <motion.div
                                key={clinic.id}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                onClick={() => setSelectedClinic(clinic)}
                                className={`cursor-pointer rounded-xl border-2 p-4 transition-all ${isSelected
                                    ? 'border-teal-400 bg-teal-50 shadow-md'
                                    : 'border-gray-100 bg-white hover:border-teal-200 hover:shadow-sm'
                                    }`}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-900 text-sm">{clinic.name}</h3>
                                        <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                                            <MapPin className="w-3 h-3" /> {clinic.address}
                                        </p>
                                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                                            <div className="flex items-center gap-0.5">
                                                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                                                <span className="text-xs font-semibold text-gray-700">{clinic.rating}</span>
                                                <span className="text-xs text-gray-400">({clinic.reviews})</span>
                                            </div>
                                            <span className="text-xs text-gray-400">{clinic.distance}</span>
                                            <span className="text-xs text-teal-600 bg-teal-50 px-1.5 py-0.5 rounded-md font-medium">
                                                {clinic.speciality}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-1.5 mt-2 text-xs">
                                            <Clock className="w-3 h-3 text-emerald-500" />
                                            <span className="text-emerald-700 font-medium">{clinic.availability}</span>
                                            <span className="text-gray-400">· {clinic.availableSlots} slots</span>
                                        </div>

                                        <div className="flex flex-wrap gap-1 mt-2">
                                            {clinic.insurance.slice(0, 2).map((ins) => (
                                                <span key={ins} className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">
                                                    {ins}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-2 mt-3">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setBookedIds((prev) => [...prev, clinic.id]);
                                        }}
                                        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${isBooked
                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                            : 'bg-teal-600 text-white hover:bg-teal-700'
                                            }`}
                                    >
                                        {isBooked ? <><CheckCircle className="w-3.5 h-3.5" /> Booked!</> : <><Calendar className="w-3.5 h-3.5" /> Book Now</>}
                                    </button>
                                    <a
                                        href={`tel:${clinic.phone}`}
                                        onClick={(e) => e.stopPropagation()}
                                        className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition"
                                    >
                                        <Phone className="w-3.5 h-3.5 text-teal-500" />
                                        Call
                                    </a>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setShowReviews(showReviews === clinic.id ? null : clinic.id);
                                        }}
                                        className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-semibold bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition"
                                    >
                                        <Star className="w-3.5 h-3.5 text-amber-400" />
                                    </button>
                                </div>

                                {showReviews === clinic.id && (
                                    <div className="mt-3 space-y-2 border-t border-gray-100 pt-2">
                                        {clinic.reviews_list.map((rv, i) => (
                                            <div key={i} className="text-xs text-gray-600 bg-gray-50 rounded-lg p-2">
                                                <div className="flex items-center gap-1 mb-0.5">
                                                    <span className="font-semibold text-gray-700">{rv.name}</span>
                                                    <div className="flex">
                                                        {[...Array(rv.rating)].map((_, s) => (
                                                            <Star key={s} className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                                                        ))}
                                                    </div>
                                                </div>
                                                <p>"{rv.text}"</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
