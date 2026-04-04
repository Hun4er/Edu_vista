require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const College = require('../models/College');

// Helper: parse fee strings like "₹2L", "₹50K - ₹1L" → numeric (average of range)
function parseFee(feeStr) {
    if (!feeStr) return 0;
    const clean = feeStr.replace(/₹|,|\s/g, '').toUpperCase();
    const parseOne = (s) => {
        if (s.endsWith('CR')) return parseFloat(s) * 10000000;
        if (s.endsWith('L')) return parseFloat(s) * 100000;
        if (s.endsWith('K')) return parseFloat(s) * 1000;
        return parseFloat(s) || 0;
    };
    if (clean.includes('-')) {
        const parts = clean.split('-');
        return Math.round((parseOne(parts[0].trim()) + parseOne(parts[1].trim())) / 2);
    }
    return parseOne(clean);
}

const colleges = [
    {
        name: "Delhi Technological University",
        location: "Delhi, India",
        description: "A premier government engineering university known for strong placements and academic excellence.",
        ownership: "Government",
        established: 1941,
        rating: 4.6,
        status: "approved",
        campusSize: "164 Acres",
        accreditation: "NAAC A",
        indiaRanking: 35,
        globalRanking: 900,
        students: "15000+",
        fees: parseFee("₹2L"),
        highlights: ["Top engineering college", "Excellent placements"],
        admissionProcess: ["Apply via JEE Main", "Counselling", "Seat allotment", "Admission"],
        highestPackage: "1.2 Cr",
        averagePackage: "12 LPA",
        placementRate: "95%",
        recruiters: ["Google", "Microsoft", "Amazon"],
        courses: ["B.Tech"],
        image: "https://images.unsplash.com/photo-1591123120675-6f7f1aae0e5b?q=80&w=600",
        virtualTourLink: "",
    },
    {
        name: "Jamia Millia Islamia",
        location: "Delhi, India",
        description: "Central university known for diverse programs and strong academic reputation.",
        ownership: "Government",
        established: 1920,
        rating: 4.4,
        status: "approved",
        campusSize: "239 Acres",
        accreditation: "NAAC A++",
        indiaRanking: 13,
        globalRanking: 750,
        students: "20000+",
        fees: parseFee("₹50K - ₹1L"),
        highlights: ["Affordable fees", "Top ranked university"],
        admissionProcess: ["Apply online", "Entrance exam", "Merit list", "Admission"],
        highestPackage: "25 LPA",
        averagePackage: "6 LPA",
        placementRate: "75%",
        recruiters: ["Deloitte", "KPMG", "TCS"],
        courses: ["BA"],
        image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=600",
        virtualTourLink: "",
    },
    {
        name: "Anna University",
        location: "Chennai, Tamil Nadu",
        description: "One of India's top government engineering universities.",
        ownership: "Government",
        established: 1978,
        rating: 4.5,
        status: "approved",
        campusSize: "189 Acres",
        accreditation: "NAAC A+",
        indiaRanking: 20,
        globalRanking: 700,
        students: "18000+",
        fees: parseFee("₹60K - ₹1L"),
        highlights: ["Top engineering college", "Affordable"],
        admissionProcess: ["Apply", "Merit-based", "Counselling", "Admission"],
        highestPackage: "40 LPA",
        averagePackage: "7 LPA",
        placementRate: "85%",
        recruiters: ["Infosys", "TCS", "Wipro"],
        courses: ["B.Tech"],
        image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=600",
        virtualTourLink: "",
    },
    {
        name: "BITS Pilani",
        location: "Pilani, Rajasthan",
        description: "Top private engineering institute known for academic excellence and placements.",
        ownership: "Private",
        established: 1964,
        rating: 4.8,
        status: "approved",
        campusSize: "328 Acres",
        accreditation: "NAAC A",
        indiaRanking: 5,
        globalRanking: 600,
        students: "15000+",
        fees: parseFee("₹5L"),
        highlights: ["Top tier institute", "No attendance policy"],
        admissionProcess: ["BITSAT", "Counselling", "Admission"],
        highestPackage: "1.5 Cr",
        averagePackage: "18 LPA",
        placementRate: "95%",
        recruiters: ["Google", "Amazon", "Microsoft"],
        courses: ["B.E"],
        image: "https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?q=80&w=600",
        virtualTourLink: "",
    },
    {
        name: "Aligarh Muslim University",
        location: "Aligarh, Uttar Pradesh",
        description: "Historic central university with strong academic programs.",
        ownership: "Government",
        established: 1920,
        rating: 4.3,
        status: "approved",
        campusSize: "467 Acres",
        accreditation: "NAAC A",
        indiaRanking: 19,
        globalRanking: 800,
        students: "30000+",
        fees: parseFee("₹20K - ₹80K"),
        highlights: ["Historic campus", "Affordable education"],
        admissionProcess: ["Entrance exam", "Merit list", "Admission"],
        highestPackage: "20 LPA",
        averagePackage: "5 LPA",
        placementRate: "70%",
        recruiters: ["TCS", "Wipro"],
        courses: ["B.Sc"],
        image: "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?q=80&w=600",
        virtualTourLink: "",
    },
    {
        name: "Christ University",
        location: "Bangalore, Karnataka",
        description: "Top private university known for management and commerce programs.",
        ownership: "Private",
        established: 1969,
        rating: 4.4,
        status: "approved",
        campusSize: "75 Acres",
        accreditation: "NAAC A+",
        indiaRanking: 40,
        globalRanking: 1000,
        students: "25000+",
        fees: parseFee("₹1.5L - ₹2.5L"),
        highlights: ["Top BBA college", "Strong placements"],
        admissionProcess: ["Apply", "Entrance test", "Interview", "Admission"],
        highestPackage: "21 LPA",
        averagePackage: "6 LPA",
        placementRate: "85%",
        recruiters: ["Deloitte", "EY", "KPMG"],
        courses: ["BBA"],
        image: "https://images.unsplash.com/photo-1492538368677-f6e0afe31dcc?q=80&w=600",
        virtualTourLink: "",
    },
    {
        name: "Jadavpur University",
        location: "Kolkata, West Bengal",
        description: "Top government university known for engineering and research.",
        ownership: "Government",
        established: 1955,
        rating: 4.6,
        status: "approved",
        campusSize: "58 Acres",
        accreditation: "NAAC A",
        indiaRanking: 10,
        globalRanking: 700,
        students: "12000+",
        fees: parseFee("₹20K"),
        highlights: ["Top placements", "Affordable fees"],
        admissionProcess: ["WBJEE", "Counselling", "Admission"],
        highestPackage: "1.2 Cr",
        averagePackage: "10 LPA",
        placementRate: "90%",
        recruiters: ["Google", "Microsoft"],
        courses: ["B.Tech"],
        image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=600",
        virtualTourLink: "",
    },
    {
        name: "University of Hyderabad",
        location: "Hyderabad, Telangana",
        description: "Central university known for research and postgraduate programs.",
        ownership: "Government",
        established: 1974,
        rating: 4.5,
        status: "approved",
        campusSize: "2300 Acres",
        accreditation: "NAAC A+",
        indiaRanking: 9,
        globalRanking: 650,
        students: "10000+",
        fees: parseFee("₹30K - ₹1L"),
        highlights: ["Research excellence", "Huge campus"],
        admissionProcess: ["Apply", "Entrance exam", "Merit", "Admission"],
        highestPackage: "30 LPA",
        averagePackage: "7 LPA",
        placementRate: "80%",
        recruiters: ["Infosys", "TCS"],
        courses: ["M.Sc"],
        image: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?q=80&w=600",
        virtualTourLink: "",
    },
    {
        name: "Banaras Hindu University",
        location: "Varanasi, Uttar Pradesh",
        description: "One of India's largest residential universities.",
        ownership: "Government",
        established: 1916,
        rating: 4.6,
        status: "approved",
        campusSize: "1300 Acres",
        accreditation: "NAAC A",
        indiaRanking: 6,
        globalRanking: 600,
        students: "30000+",
        fees: parseFee("₹20K - ₹1L"),
        highlights: ["Huge campus", "Top ranking"],
        admissionProcess: ["CUET", "Counselling", "Admission"],
        highestPackage: "40 LPA",
        averagePackage: "8 LPA",
        placementRate: "85%",
        recruiters: ["Amazon", "TCS"],
        courses: ["BA"],
        image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=600",
        virtualTourLink: "",
    },
    {
        name: "Symbiosis International University",
        location: "Pune, Maharashtra",
        description: "Top private university known for management and law programs.",
        ownership: "Private",
        established: 1971,
        rating: 4.4,
        status: "approved",
        campusSize: "300 Acres",
        accreditation: "NAAC A++",
        indiaRanking: 32,
        globalRanking: 900,
        students: "20000+",
        fees: parseFee("₹2L - ₹4L"),
        highlights: ["Top MBA college", "Global exposure"],
        admissionProcess: ["SNAP exam", "Interview", "Admission"],
        highestPackage: "45 LPA",
        averagePackage: "9 LPA",
        placementRate: "90%",
        recruiters: ["Deloitte", "EY"],
        courses: ["MBA"],
        image: "https://images.unsplash.com/photo-1492538368677-f6e0afe31dcc?q=80&w=600",
        virtualTourLink: "",
    },
];

const seed = async () => {
    await connectDB();
    console.log('Connected to DB. Starting seed...\n');

    let inserted = 0;
    let skipped = 0;

    for (const data of colleges) {
        const exists = await College.findOne({ name: data.name });
        if (exists) {
            console.log(`⚠️  Skipped (already exists): ${data.name}`);
            skipped++;
            continue;
        }
        await College.create(data);
        console.log(`✅ Inserted: ${data.name} | Fees: ₹${data.fees.toLocaleString('en-IN')}`);
        inserted++;
    }

    console.log(`\n🎉 Done! Inserted: ${inserted}, Skipped: ${skipped}`);
    process.exit(0);
};

seed().catch((err) => {
    console.error('Seed failed:', err.message);
    process.exit(1);
});
