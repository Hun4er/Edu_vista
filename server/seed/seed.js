const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const College = require('../models/College');

dotenv.config({ path: require('path').join(__dirname, '..', '.env') });

const colleges = [
    {
        name: 'Indian Institute of Technology, Delhi',
        location: 'New Delhi, Delhi',
        description: 'IIT Delhi is one of the premier engineering institutes in India, known for its cutting-edge research, world-class faculty, and vibrant campus life. Established in 1961, it consistently ranks among the top engineering colleges in Asia.',
        fees: 250000,
        rating: 4.9,
        courses: ['Computer Science', 'Electrical Engineering', 'Mechanical Engineering', 'Civil Engineering', 'Chemical Engineering'],
        virtualTourLink: 'https://www.iitd.ac.in/virtual-tour',
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?w=800',
        tourImages: [
            'https://images.unsplash.com/photo-1562774053-701939374585?w=1200',
            'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200',
            'https://images.unsplash.com/photo-1607237138185-eedd9c632b0b?w=1200',
            'https://images.unsplash.com/photo-1523050854058-8df90110c476?w=1200',
            'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200',
        ],
        tourMedia: [
            { url: 'https://images.unsplash.com/photo-1562774053-701939374585?w=1200', type: 'image', label: 'Main Campus Entrance' },
            { url: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200', type: 'image', label: 'Academic Block & Library' },
            { url: 'https://pannellum.org/images/alma.jpg', type: '360image', label: '360° Campus Quad View' },
            { url: 'https://pannellum.org/images/bma-1.jpg', type: '360image', label: '360° Auditorium Hall' },
            { url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200', type: 'image', label: 'Student Recreation Zone' },
        ],
    },
    {
        name: 'Indian Institute of Technology, Bombay',
        location: 'Mumbai, Maharashtra',
        description: 'IIT Bombay is a premier institution for engineering and technology education in India. Located in Powai, Mumbai, it is known for its beautiful campus, strong placement record, and innovative research programs.',
        fees: 250000,
        rating: 4.9,
        courses: ['Computer Science', 'Aerospace Engineering', 'Electrical Engineering', 'Mechanical Engineering', 'Chemistry'],
        virtualTourLink: 'https://www.iitb.ac.in/virtual-tour',
        image: 'https://images.unsplash.com/photo-1523050854058-8df90110c476?w=800',
        tourImages: [
            'https://images.unsplash.com/photo-1523050854058-8df90110c476?w=1200',
            'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1200',
            'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=1200',
            'https://images.unsplash.com/photo-1574958269340-fa927503f3dd?w=1200',
            'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200',
        ],
        tourMedia: [
            { url: 'https://images.unsplash.com/photo-1523050854058-8df90110c476?w=1200', type: 'image', label: 'Main Building' },
            { url: 'https://pannellum.org/images/cerro-toco-0.jpg', type: '360image', label: '360° Campus Panorama' },
            { url: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1200', type: 'image', label: 'Library & Study Hall' },
            { url: 'https://images.unsplash.com/photo-1574958269340-fa927503f3dd?w=1200', type: 'image', label: 'Sports Complex' },
        ],
    },
    {
        name: 'National Institute of Technology, Trichy',
        location: 'Tiruchirappalli, Tamil Nadu',
        description: 'NIT Trichy is one of the oldest and most prestigious NITs in India. It offers undergraduate, postgraduate, and doctoral programs in engineering, science, and management with excellent infrastructure.',
        fees: 150000,
        rating: 4.5,
        courses: ['Computer Science', 'Electronics', 'Mechanical Engineering', 'Civil Engineering', 'Architecture'],
        virtualTourLink: '',
        image: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800',
        tourImages: [
            'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200',
            'https://images.unsplash.com/photo-1562774053-701939374585?w=1200',
            'https://images.unsplash.com/photo-1599687351724-dfa3c4ff81b1?w=1200',
            'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1200',
        ],
    },
    {
        name: 'Birla Institute of Technology and Science, Pilani',
        location: 'Pilani, Rajasthan',
        description: 'BITS Pilani is a prestigious private institution known for its flexible curriculum and strong industry connections. It has campuses in Pilani, Goa, Hyderabad, and Dubai.',
        fees: 450000,
        rating: 4.6,
        courses: ['Computer Science', 'Electronics', 'Mechanical Engineering', 'Pharmacy', 'Economics'],
        virtualTourLink: '',
        image: 'https://images.unsplash.com/photo-1607237138185-eedd9c632b0b?w=800',
        tourImages: [
            'https://images.unsplash.com/photo-1607237138185-eedd9c632b0b?w=1200',
            'https://images.unsplash.com/photo-1523050854058-8df90110c476?w=1200',
            'https://images.unsplash.com/photo-1544531586-fde5298cdd40?w=1200',
            'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=1200',
        ],
    },
    {
        name: 'Delhi University',
        location: 'New Delhi, Delhi',
        description: 'The University of Delhi is one of the largest and most prestigious universities in India, known for its excellent humanities, sciences, and commerce programs across over 80 affiliated colleges.',
        fees: 50000,
        rating: 4.3,
        courses: ['BA English', 'BSc Physics', 'BCom Honours', 'BA Economics', 'BSc Computer Science'],
        virtualTourLink: '',
        image: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800',
        tourImages: [
            'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1200',
            'https://images.unsplash.com/photo-1562774053-701939374585?w=1200',
            'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200',
            'https://images.unsplash.com/photo-1599687351724-dfa3c4ff81b1?w=1200',
        ],
    },
    {
        name: 'Vellore Institute of Technology',
        location: 'Vellore, Tamil Nadu',
        description: 'VIT is a premier private engineering institute known for its modern infrastructure, diverse student community from across India, and strong industry collaborations leading to excellent placements.',
        fees: 350000,
        rating: 4.2,
        courses: ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical Engineering', 'Biotechnology'],
        virtualTourLink: '',
        image: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=800',
        tourImages: [
            'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=1200',
            'https://images.unsplash.com/photo-1574958269340-fa927503f3dd?w=1200',
            'https://images.unsplash.com/photo-1607237138185-eedd9c632b0b?w=1200',
            'https://images.unsplash.com/photo-1544531586-fde5298cdd40?w=1200',
        ],
    },
    {
        name: 'Jawaharlal Nehru University',
        location: 'New Delhi, Delhi',
        description: 'JNU is renowned for its research-oriented approach to education, particularly in social sciences, languages, and international studies. It is one of the most academically rigorous universities in India.',
        fees: 30000,
        rating: 4.4,
        courses: ['International Relations', 'Environmental Sciences', 'Languages', 'Social Sciences', 'Life Sciences'],
        virtualTourLink: '',
        image: 'https://images.unsplash.com/photo-1599687351724-dfa3c4ff81b1?w=800',
        tourImages: [
            'https://images.unsplash.com/photo-1599687351724-dfa3c4ff81b1?w=1200',
            'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1200',
            'https://images.unsplash.com/photo-1562774053-701939374585?w=1200',
            'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200',
        ],
    },
    {
        name: 'Indian Institute of Management, Ahmedabad',
        location: 'Ahmedabad, Gujarat',
        description: 'IIM Ahmedabad is the premier business school in India, consistently ranked #1 for MBA programs. Known for its case-study methodology, world-class faculty, and unmatched placement record.',
        fees: 2300000,
        rating: 4.9,
        courses: ['MBA', 'Executive MBA', 'PhD in Management', 'Food & Agri-Business Management'],
        virtualTourLink: '',
        image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
        tourImages: [
            'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200',
            'https://images.unsplash.com/photo-1523050854058-8df90110c476?w=1200',
            'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200',
            'https://images.unsplash.com/photo-1590012314607-cda9d9b699ae?w=1200',
        ],
    },
    {
        name: 'Manipal Academy of Higher Education',
        location: 'Manipal, Karnataka',
        description: 'MAHE is a well-respected private university known for its medical, engineering, and management programs. Its beautiful campus in coastal Karnataka attracts students from over 50 countries.',
        fees: 400000,
        rating: 4.1,
        courses: ['MBBS', 'Computer Science', 'Mechanical Engineering', 'Architecture', 'Hotel Management'],
        virtualTourLink: '',
        image: 'https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?w=800',
        tourImages: [
            'https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?w=1200',
            'https://images.unsplash.com/photo-1574958269340-fa927503f3dd?w=1200',
            'https://images.unsplash.com/photo-1607237138185-eedd9c632b0b?w=1200',
            'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=1200',
        ],
    },
    {
        name: 'SRM Institute of Science and Technology',
        location: 'Chennai, Tamil Nadu',
        description: 'SRM IST is one of the top-ranking private universities in India, offering a wide range of engineering, medical, and management courses with excellent campus infrastructure and placement record.',
        fees: 300000,
        rating: 4.0,
        courses: ['Computer Science', 'Electronics', 'Biomedical Engineering', 'Mechanical Engineering', 'Biotechnology'],
        virtualTourLink: '',
        image: 'https://images.unsplash.com/photo-1544531586-fde5298cdd40?w=800',
        tourImages: [
            'https://images.unsplash.com/photo-1544531586-fde5298cdd40?w=1200',
            'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1200',
            'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200',
            'https://images.unsplash.com/photo-1562774053-701939374585?w=1200',
        ],
    },
    {
        name: 'Indian Statistical Institute',
        location: 'Kolkata, West Bengal',
        description: 'ISI is a unique institution devoted to research, teaching, and application of statistics, natural sciences, and social sciences. Known for its rigorous BStat and BMath programs.',
        fees: 20000,
        rating: 4.7,
        courses: ['BStat', 'BMath', 'MStat', 'MTech in CS', 'PhD in Statistics'],
        virtualTourLink: '',
        image: 'https://images.unsplash.com/photo-1590012314607-cda9d9b699ae?w=800',
        tourImages: [
            'https://images.unsplash.com/photo-1590012314607-cda9d9b699ae?w=1200',
            'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200',
            'https://images.unsplash.com/photo-1599687351724-dfa3c4ff81b1?w=1200',
            'https://images.unsplash.com/photo-1523050854058-8df90110c476?w=1200',
        ],
    },
    {
        name: 'Amity University',
        location: 'Noida, Uttar Pradesh',
        description: 'Amity University is one of India\'s largest private universities with a sprawling campus and a wide range of programs. It emphasizes industry exposure, international collaborations, and holistic development.',
        fees: 280000,
        rating: 3.8,
        courses: ['Computer Science', 'Journalism', 'Psychology', 'Law', 'Fashion Design'],
        virtualTourLink: '',
        image: 'https://images.unsplash.com/photo-1574958269340-fa927503f3dd?w=800',
        tourImages: [
            'https://images.unsplash.com/photo-1574958269340-fa927503f3dd?w=1200',
            'https://images.unsplash.com/photo-1544531586-fde5298cdd40?w=1200',
            'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=1200',
            'https://images.unsplash.com/photo-1607237138185-eedd9c632b0b?w=1200',
        ],
    },
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB connected for seeding...');

        // Clear existing data
        await User.deleteMany({});
        await College.deleteMany({});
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

        // Create sample volunteer users linked to colleges
        const volunteerData = [
            { name: 'Priya Verma', email: 'priya@eduvista.com', password: 'vol123', collegeIndex: 0, rating: 4.8, totalRatings: 24 },
            { name: 'Amit Kumar', email: 'amit@eduvista.com', password: 'vol123', collegeIndex: 0, rating: 4.5, totalRatings: 18 },
            { name: 'Sneha Patel', email: 'sneha@eduvista.com', password: 'vol123', collegeIndex: 1, rating: 4.9, totalRatings: 31 },
            { name: 'Rohan Gupta', email: 'rohan@eduvista.com', password: 'vol123', collegeIndex: 1, rating: 4.3, totalRatings: 12 },
            { name: 'Ananya Singh', email: 'ananya@eduvista.com', password: 'vol123', collegeIndex: 2, rating: 4.6, totalRatings: 20 },
            { name: 'Vikram Reddy', email: 'vikram@eduvista.com', password: 'vol123', collegeIndex: 3, rating: 4.7, totalRatings: 15 },
            { name: 'Kavya Nair', email: 'kavya@eduvista.com', password: 'vol123', collegeIndex: 4, rating: 4.4, totalRatings: 10 },
            { name: 'Arjun Mehta', email: 'arjun@eduvista.com', password: 'vol123', collegeIndex: 5, rating: 4.2, totalRatings: 8 },
        ];

        for (const v of volunteerData) {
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
        console.log(`${volunteerData.length} volunteers seeded`);

        console.log('\n✅ Database seeded successfully!');
        console.log('Volunteer login: priya@eduvista.com / vol123');
        process.exit(0);
    } catch (error) {
        console.error('Seeding error:', error.message);
        process.exit(1);
    }
};

seedDB();

