const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const College = require('../models/College');
const Course = require('../models/Course');

dotenv.config({ path: require('path').join(__dirname, '..', '.env') });

const defaultTourMedia = [
    { url: 'https://images.unsplash.com/photo-1562774053-701939374585?w=1200', type: 'image', label: 'Main Campus' },
    { url: 'https://pannellum.org/images/alma.jpg', type: '360image', label: '360 View' }
];

const defaultHighlights = ['World-class Faculty', 'State-of-the-art Infrastructure', 'Excellent Placement Record'];
const defaultAdmissionProcess = ['National Level Entrance Exam', 'Counseling', 'Document Verification'];
const defaultCutoffs = [{ category: 'General', score: '95%' }, { category: 'OBC', score: '90%' }];
const defaultRecruiters = ['Microsoft', 'Google', 'Amazon', 'TCS', 'Infosys'];

const colleges = [
    {
        name: 'Indian Institute of Technology, Delhi',
        location: 'New Delhi, Delhi',
        description: 'IIT Delhi is one of the premier engineering institutes in India.',
        overview: 'IIT Delhi is one of the premier engineering institutes in India, known for its cutting-edge research, world-class faculty, and vibrant campus life. Established in 1961.',
        fees: 250000,
        rating: 4.9,
        courses: ['Computer Science', 'Electrical Engineering'],
        stream: 'Engineering',
        established: 1961,
        ownership: 'Government',
        students: '10000+',
        campusSize: '320 Acres',
        accreditation: 'NAAC A++',
        indiaRanking: 2,
        globalRanking: 185,
        placementRate: '95%',
        highestPackage: '2 Cr',
        averagePackage: '25 LPA',
        hostel: 'Yes',
        virtualTourLink: 'https://www.iitd.ac.in/virtual-tour',
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?w=800',
        tourImages: ['https://images.unsplash.com/photo-1562774053-701939374585?w=1200'],
        tourMedia: defaultTourMedia,
        highlights: defaultHighlights,
        admissionProcess: defaultAdmissionProcess,
        cutoffs: defaultCutoffs,
        recruiters: defaultRecruiters
    },
    {
        name: 'Indian Institute of Technology, Bombay',
        location: 'Mumbai, Maharashtra',
        description: 'IIT Bombay is a premier institution for engineering and technology education in India.',
        overview: 'IIT Bombay is a premier institution for engineering and technology education in India. Located in Powai, Mumbai, it is known for its beautiful campus.',
        fees: 250000,
        rating: 4.9,
        courses: ['Computer Science', 'Aerospace Engineering'],
        stream: 'Engineering',
        established: 1958,
        ownership: 'Government',
        students: '12000+',
        campusSize: '550 Acres',
        accreditation: 'NAAC A++',
        indiaRanking: 3,
        globalRanking: 172,
        placementRate: '96%',
        highestPackage: '1.8 Cr',
        averagePackage: '23 LPA',
        hostel: 'Yes',
        image: 'https://images.unsplash.com/photo-1523050854058-8df90110c476?w=800',
        tourImages: ['https://images.unsplash.com/photo-1523050854058-8df90110c476?w=1200'],
        tourMedia: defaultTourMedia,
        highlights: defaultHighlights,
        admissionProcess: defaultAdmissionProcess,
        cutoffs: defaultCutoffs,
        recruiters: defaultRecruiters
    },
    {
        name: 'Delhi University',
        location: 'New Delhi, Delhi',
        description: 'The University of Delhi is one of the largest and most prestigious universities in India.',
        overview: 'The University of Delhi is one of the largest and most prestigious universities in India, known for its excellent humanities, sciences, and commerce programs.',
        fees: 50000,
        rating: 4.3,
        courses: ['BA English', 'BCom Honours'],
        stream: 'Arts, Science, Commerce',
        established: 1922,
        ownership: 'Government',
        students: '50000+',
        campusSize: '500 Acres',
        accreditation: 'NAAC A+',
        indiaRanking: 11,
        globalRanking: 400,
        placementRate: '75%',
        highestPackage: '35 LPA',
        averagePackage: '8 LPA',
        hostel: 'Yes',
        image: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800',
        tourImages: ['https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1200'],
        tourMedia: defaultTourMedia,
        highlights: defaultHighlights,
        admissionProcess: defaultAdmissionProcess,
        cutoffs: defaultCutoffs,
        recruiters: defaultRecruiters
    },
    {
        name: 'Indian Institute of Management, Ahmedabad',
        location: 'Ahmedabad, Gujarat',
        description: 'IIM Ahmedabad is the premier business school in India, consistently ranked #1 for MBA programs.',
        overview: 'IIM Ahmedabad is the premier business school in India, consistently ranked #1 for MBA programs. Known for its case-study methodology.',
        fees: 2300000,
        rating: 4.9,
        courses: ['MBA', 'Executive MBA'],
        stream: 'Management',
        established: 1961,
        ownership: 'Government',
        students: '1200+',
        campusSize: '102 Acres',
        accreditation: 'EQUIS, AMBA',
        indiaRanking: 1,
        globalRanking: 50,
        placementRate: '100%',
        highestPackage: '1 Cr',
        averagePackage: '30 LPA',
        hostel: 'Yes',
        image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
        tourImages: ['https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200'],
        tourMedia: defaultTourMedia,
        highlights: defaultHighlights,
        admissionProcess: ['CAT Exam', 'Interview', 'Academic Record'],
        cutoffs: [{category: 'General', score: '99%ile'}],
        recruiters: ['McKinsey', 'BCG', 'Bain', 'Goldman Sachs']
    },
    {
        name: 'Vellore Institute of Technology',
        location: 'Vellore, Tamil Nadu',
        description: 'VIT is a premier private engineering institute known for its modern infrastructure.',
        overview: 'VIT is a premier private engineering institute known for its modern infrastructure, diverse student community from across India, and strong industry collaborations.',
        fees: 350000,
        rating: 4.2,
        courses: ['Computer Science', 'Information Technology'],
        stream: 'Engineering',
        established: 1984,
        ownership: 'Private',
        students: '36000+',
        campusSize: '372 Acres',
        accreditation: 'NAAC A++',
        indiaRanking: 11,
        globalRanking: 800,
        placementRate: '90%',
        highestPackage: '1.2 Cr',
        averagePackage: '9 LPA',
        hostel: 'Yes',
        image: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=800',
        tourImages: ['https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=1200'],
        tourMedia: defaultTourMedia,
        highlights: defaultHighlights,
        admissionProcess: defaultAdmissionProcess,
        cutoffs: defaultCutoffs,
        recruiters: defaultRecruiters
    },
    {
        name: 'National Institute of Technology, Trichy',
        location: 'Tiruchirappalli, Tamil Nadu',
        description: 'NIT Trichy is one of the oldest and most prestigious NITs in India.',
        overview: 'NIT Trichy is one of the oldest and most prestigious NITs in India. It offers undergraduate, postgraduate, and doctoral programs in engineering, science, and management with excellent infrastructure.',
        fees: 150000,
        rating: 4.5,
        courses: ['Computer Science', 'Electronics'],
        stream: 'Engineering',
        established: 1964,
        ownership: 'Government',
        students: '7000+',
        campusSize: '800 Acres',
        accreditation: 'NAAC A+',
        indiaRanking: 9,
        globalRanking: 800,
        placementRate: '92%',
        highestPackage: '50 LPA',
        averagePackage: '12 LPA',
        hostel: 'Yes',
        image: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800',
        tourImages: ['https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200'],
        tourMedia: defaultTourMedia,
        highlights: defaultHighlights,
        admissionProcess: defaultAdmissionProcess,
        cutoffs: defaultCutoffs,
        recruiters: defaultRecruiters
    }
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB connected for seeding...');

        // Clear existing data from all relevant collections
        await User.deleteMany({});
        await College.deleteMany({});
        await Course.deleteMany({});
        
        // Also clear out any other collections if needed (Application, CounsellingRequest)
        try {
            const Application = require('../models/Application');
            await Application.deleteMany({});
        } catch(e) {}
        try {
            const CounsellingRequest = require('../models/CounsellingRequest');
            await CounsellingRequest.deleteMany({});
        } catch(e) {}

        console.log('Cleared existing data');

        // Create admin user
        await User.create({
            name: 'Admin',
            email: 'admin@eduvista.com',
            password: 'admin123',
            role: 'admin',
        });
        console.log('Admin user created: admin@eduvista.com / admin123');

        // Create student user
        await User.create({
            name: 'Rahul Sharma',
            email: 'student@eduvista.com',
            password: 'student123',
            role: 'student',
        });
        console.log('Student user created: student@eduvista.com / student123');

        // Create colleges
        const createdColleges = await College.insertMany(colleges);
        console.log(`${createdColleges.length} colleges seeded`);

        // Create courses for each college based on its "courses" array
        let totalCourses = 0;
        for (const college of createdColleges) {
            for (const courseName of college.courses) {
                await Course.create({
                    collegeId: college._id,
                    name: courseName,
                    duration: 4,
                    annualFee: college.fees
                });
                totalCourses++;
            }
        }
        console.log(`${totalCourses} courses created`);

        // Create sample volunteer users linked to colleges
        const volunteerData = [
            { name: 'Priya Verma', email: 'priya@eduvista.com', password: 'vol123', collegeIndex: 0, rating: 4.8, totalRatings: 24 },
            { name: 'Amit Kumar', email: 'amit@eduvista.com', password: 'vol123', collegeIndex: 0, rating: 4.5, totalRatings: 18 },
            { name: 'Sneha Patel', email: 'sneha@eduvista.com', password: 'vol123', collegeIndex: 1, rating: 4.9, totalRatings: 31 },
            { name: 'Rohan Gupta', email: 'rohan@eduvista.com', password: 'vol123', collegeIndex: 1, rating: 4.3, totalRatings: 12 },
            { name: 'Ananya Singh', email: 'ananya@eduvista.com', password: 'vol123', collegeIndex: 2, rating: 4.6, totalRatings: 20 },
            { name: 'Vikram Reddy', email: 'vikram@eduvista.com', password: 'vol123', collegeIndex: 3, rating: 4.7, totalRatings: 15 },
        ];

        for (const v of volunteerData) {
            if (createdColleges[v.collegeIndex]) {
                await User.create({
                    name: v.name,
                    email: v.email,
                    password: v.password,
                    role: 'volunteer',
                    college: createdColleges[v.collegeIndex]._id,
                    volunteerRating: v.rating,
                    totalRatings: v.totalRatings,
                });
            }
        }
        console.log(`${volunteerData.length} volunteers seeded`);

        console.log('\n✅ Database completely seeded with structured align fields!');
        console.log('Admin login: admin@eduvista.com / admin123');
        console.log('Student login: student@eduvista.com / student123');
        console.log('Volunteer login: priya@eduvista.com / vol123');
        process.exit(0);
    } catch (error) {
        console.error('Seeding error:', error.message);
        process.exit(1);
    }
};

seedDB();
