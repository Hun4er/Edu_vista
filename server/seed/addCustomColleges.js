const mongoose = require('mongoose');
const dotenv = require('dotenv');
const College = require('../models/College');
const Course = require('../models/Course');

dotenv.config({ path: require('path').join(__dirname, '..', '.env') });

const data = [
  {
    "name": "National Institute of Technology Delhi",
    "location": "New Delhi",
    "ownership": "Government",
    "established_year": 2010,
    "rating": 4.4,
    "description": "NIT Delhi is an Institute of National Importance offering engineering and research programs.",
    "campus_size": "51 Acres",
    "accreditation": "UGC Approved",
    "india_ranking": 65,
    "global_ranking": 1000,
    "total_students": "2000+",
    "annual_fees": "₹1,50,000",
    "highlights": ["Institute of National Importance", "Strong placements"],
    "admission_process": ["JEE Main", "JoSAA Counselling", "Admission"],
    "placement": {
      "highest_package": "₹50 LPA",
      "average_package": "₹10 LPA",
      "placement_rate": "85%",
      "top_recruiters": ["Amazon", "Infosys", "TCS"]
    },
    "courses": [
      {"name": "B.Tech", "duration": "4 Years", "fee": "₹1.5L/year"}
    ],
    "image_url": "https://nitdelhi.ac.in/",
    "virtual_tour": "https://nitdelhi.ac.in/"
  },
  {
    "name": "Indira Gandhi Delhi Technical University for Women",
    "location": "Delhi",
    "ownership": "Government",
    "established_year": 2013,
    "rating": 4.5,
    "description": "IGDTUW is a premier women’s engineering university in India.",
    "campus_size": "60 Acres",
    "accreditation": "NAAC A+",
    "india_ranking": 70,
    "global_ranking": 1100,
    "total_students": "5000+",
    "annual_fees": "₹1,20,000",
    "highlights": ["Top women’s university", "Strong placements"],
    "admission_process": ["JEE Main", "Counselling", "Admission"],
    "placement": {
      "highest_package": "₹1.2 Cr",
      "average_package": "₹15 LPA",
      "placement_rate": "90%",
      "top_recruiters": ["Google", "Microsoft"]
    },
    "courses": [
      {"name": "B.Tech", "duration": "4 Years", "fee": "₹1.2L/year"}
    ],
    "image_url": "https://www.igdtuw.ac.in/",
    "virtual_tour": "https://www.igdtuw.ac.in/"
  },
  {
    "name": "Guru Gobind Singh Indraprastha University",
    "location": "Delhi",
    "ownership": "Government",
    "established_year": 1998,
    "rating": 4.3,
    "description": "GGSIPU is a major state university offering engineering, management and law programs.",
    "campus_size": "60 Acres",
    "accreditation": "NAAC A",
    "india_ranking": 80,
    "global_ranking": 1200,
    "total_students": "10000+",
    "annual_fees": "₹1,00,000",
    "highlights": ["Large university", "Multiple colleges"],
    "admission_process": ["Entrance Exam", "Counselling", "Admission"],
    "placement": {
      "highest_package": "₹45 LPA",
      "average_package": "₹7 LPA",
      "placement_rate": "80%",
      "top_recruiters": ["Wipro", "Infosys"]
    },
    "courses": [
      {"name": "B.Tech", "duration": "4 Years", "fee": "₹1L/year"},
      {"name": "MBA", "duration": "2 Years", "fee": "₹1.5L/year"}
    ],
    "image_url": "https://ipu.ac.in/",
    "virtual_tour": "https://ipu.ac.in/"
  },
  {
    "name": "Jamia Hamdard",
    "location": "New Delhi",
    "ownership": "Deemed",
    "established_year": 1989,
    "rating": 4.4,
    "description": "Jamia Hamdard is known for pharmacy and medical education.",
    "campus_size": "85 Acres",
    "accreditation": "NAAC A+",
    "india_ranking": 40,
    "global_ranking": 1000,
    "total_students": "6000+",
    "annual_fees": "₹1,50,000",
    "highlights": ["Top pharmacy college", "Research focus"],
    "admission_process": ["Entrance Exam", "Admission"],
    "placement": {
      "highest_package": "₹20 LPA",
      "average_package": "₹6 LPA",
      "placement_rate": "75%",
      "top_recruiters": ["Cipla", "Sun Pharma"]
    },
    "courses": [
      {"name": "B.Pharm", "duration": "4 Years", "fee": "₹1.5L/year"}
    ],
    "image_url": "https://jamiahamdard.edu/",
    "virtual_tour": "https://jamiahamdard.edu/"
  },
  {
    "name": "Delhi University (University of Delhi)",
    "location": "Delhi",
    "ownership": "Government",
    "established_year": 1922,
    "rating": 4.6,
    "description": "Delhi University is one of India’s top universities offering diverse undergraduate and postgraduate programs.",
    "campus_size": "500 Acres",
    "accreditation": "NAAC A+",
    "india_ranking": 13,
    "global_ranking": 407,
    "total_students": "30000+",
    "annual_fees": "₹50,000",
    "highlights": ["Top central university", "Wide course range"],
    "admission_process": ["CUET Exam", "Counselling", "Admission"],
    "placement": {
      "highest_package": "₹35 LPA",
      "average_package": "₹6 LPA",
      "placement_rate": "75%",
      "top_recruiters": ["Deloitte", "EY"]
    },
    "courses": [
      {"name": "BBA", "duration": "3 Years", "fee": "₹50K/year"},
      {"name": "BA", "duration": "3 Years", "fee": "₹30K/year"}
    ],
    "image_url": "https://www.du.ac.in/",
    "virtual_tour": "https://www.du.ac.in/"
  },
  {
    "name": "Ambedkar University Delhi",
    "location": "Delhi",
    "ownership": "Government",
    "established_year": 2007,
    "rating": 4.2,
    "description": "AUD focuses on social sciences and liberal education.",
    "campus_size": "100 Acres",
    "accreditation": "UGC Approved",
    "india_ranking": 100,
    "global_ranking": 1500,
    "total_students": "4000+",
    "annual_fees": "₹60,000",
    "highlights": ["Liberal education focus"],
    "admission_process": ["Entrance Test", "Admission"],
    "placement": {
      "highest_package": "₹12 LPA",
      "average_package": "₹5 LPA",
      "placement_rate": "70%",
      "top_recruiters": ["NGOs", "Consulting Firms"]
    },
    "courses": [
      {"name": "BA", "duration": "3 Years", "fee": "₹60K/year"}
    ],
    "image_url": "https://aud.ac.in/",
    "virtual_tour": "https://aud.ac.in/"
  },
  {
    "name": "Jawaharlal Nehru University",
    "location": "New Delhi",
    "ownership": "Government",
    "established_year": 1969,
    "rating": 4.6,
    "description": "JNU is known for research and social sciences.",
    "campus_size": "1019 Acres",
    "accreditation": "NAAC A++",
    "india_ranking": 2,
    "global_ranking": 561,
    "total_students": "8000+",
    "annual_fees": "₹10,000",
    "highlights": ["Top research university"],
    "admission_process": ["Entrance Exam", "Admission"],
    "placement": {
      "highest_package": "₹20 LPA",
      "average_package": "₹7 LPA",
      "placement_rate": "70%",
      "top_recruiters": ["Think Tanks"]
    },
    "courses": [
      {"name": "MA", "duration": "2 Years", "fee": "₹10K/year"}
    ],
    "image_url": "https://www.jnu.ac.in/",
    "virtual_tour": "https://www.jnu.ac.in/"
  },
  {
    "name": "TERI School of Advanced Studies",
    "location": "New Delhi",
    "ownership": "Deemed",
    "established_year": 1998,
    "rating": 4.2,
    "description": "TERI SAS focuses on sustainability and environmental studies.",
    "campus_size": "5 Acres",
    "accreditation": "NAAC A",
    "india_ranking": 120,
    "global_ranking": 1500,
    "total_students": "2000+",
    "annual_fees": "₹2,00,000",
    "highlights": ["Sustainability focused"],
    "admission_process": ["Entrance Test", "Interview"],
    "placement": {
      "highest_package": "₹15 LPA",
      "average_package": "₹6 LPA",
      "placement_rate": "75%",
      "top_recruiters": ["UN", "NGOs"]
    },
    "courses": [
      {"name": "MBA", "duration": "2 Years", "fee": "₹2L/year"}
    ],
    "image_url": "https://www.terisas.ac.in/",
    "virtual_tour": "https://www.terisas.ac.in/"
  },
  {
    "name": "Indian Institute of Foreign Trade",
    "location": "New Delhi",
    "ownership": "Government",
    "established_year": 1963,
    "rating": 4.6,
    "description": "IIFT is a premier institute for international business.",
    "campus_size": "6 Acres",
    "accreditation": "AACSB",
    "india_ranking": 27,
    "global_ranking": 1000,
    "total_students": "1000+",
    "annual_fees": "₹20,00,000",
    "highlights": ["Top MBA IB college"],
    "admission_process": ["IIFT Exam", "Interview"],
    "placement": {
      "highest_package": "₹75 LPA",
      "average_package": "₹25 LPA",
      "placement_rate": "95%",
      "top_recruiters": ["EY", "KPMG"]
    },
    "courses": [
      {"name": "MBA IB", "duration": "2 Years", "fee": "₹10L/year"}
    ],
    "image_url": "https://www.iift.ac.in/",
    "virtual_tour": "https://www.iift.ac.in/"
  },
  {
    "name": "FORE School of Management",
    "location": "New Delhi",
    "ownership": "Private",
    "established_year": 1981,
    "rating": 4.4,
    "description": "FORE School is a top private management institute in Delhi.",
    "campus_size": "5 Acres",
    "accreditation": "NBA",
    "india_ranking": 40,
    "global_ranking": 1500,
    "total_students": "1500+",
    "annual_fees": "₹18,00,000",
    "highlights": ["Top private MBA college"],
    "admission_process": ["CAT", "GD/PI"],
    "placement": {
      "highest_package": "₹30 LPA",
      "average_package": "₹14 LPA",
      "placement_rate": "90%",
      "top_recruiters": ["Deloitte", "KPMG"]
    },
    "courses": [
      {"name": "PGDM", "duration": "2 Years", "fee": "₹9L/year"}
    ],
    "image_url": "https://www.fsm.ac.in/",
    "virtual_tour": "https://www.fsm.ac.in/"
  },
  {
    "name": "VIT Vellore",
    "location": "Vellore, Tamil Nadu",
    "description": "VIT is a premier private university known for engineering and global collaborations.",
    "ownership": "Private",
    "established_year": 1984,
    "rating": 4.5,
    "campus_size": "372 Acres",
    "accreditation": "NAAC A++",
    "india_ranking": 11,
    "global_ranking": 801,
    "total_students": "35000+",
    "annual_fees": "₹2.5L",
    "highlights": ["Strong placement record", "Global exposure"],
    "admission_process": ["Apply online", "Entrance exam", "Counselling", "Admission"],
    "placement": {
      "highest_package": "₹1 Cr",
      "average_package": "₹8 LPA",
      "placement_rate": "90%",
      "top_recruiters": ["Microsoft", "Amazon", "TCS"]
    },
    "courses": [
      {"name": "B.Tech CSE", "duration": "4 Years", "fee": "₹2.5L/year"}
    ],
    "image_url": "https://images.unsplash.com/photo-1580582932707-520aed937b7b?q=80&w=600",
    "virtual_tour": ""
  },
  {
    "name": "Manipal University Jaipur",
    "location": "Jaipur, Rajasthan",
    "description": "Top private university with strong industry exposure.",
    "ownership": "Private",
    "established_year": 2011,
    "rating": 4.3,
    "campus_size": "122 Acres",
    "accreditation": "NAAC A+",
    "india_ranking": 45,
    "global_ranking": 1000,
    "total_students": "15000+",
    "annual_fees": "₹2.2L",
    "highlights": ["Modern campus", "Industry curriculum"],
    "admission_process": ["Apply", "Exam", "Interview", "Admission"],
    "placement": {
      "highest_package": "₹54 LPA",
      "average_package": "₹7 LPA",
      "placement_rate": "85%",
      "top_recruiters": ["Deloitte", "Infosys"]
    },
    "courses": [
      {"name": "B.Tech", "duration": "4 Years", "fee": "₹2.2L/year"}
    ],
    "image_url": "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=600",
    "virtual_tour": ""
  },
  {
    "name": "SRM Institute of Science and Technology",
    "location": "Chennai, Tamil Nadu",
    "description": "Leading private university with global recognition.",
    "ownership": "Private",
    "established_year": 1985,
    "rating": 4.4,
    "campus_size": "250 Acres",
    "accreditation": "NAAC A++",
    "india_ranking": 28,
    "global_ranking": 900,
    "total_students": "50000+",
    "annual_fees": "₹3L",
    "highlights": ["Top recruiters", "Research focus"],
    "admission_process": ["Apply", "Entrance", "Counselling", "Admission"],
    "placement": {
      "highest_package": "₹1 Cr",
      "average_package": "₹7.5 LPA",
      "placement_rate": "88%",
      "top_recruiters": ["Amazon", "Google"]
    },
    "courses": [
      {"name": "B.Tech", "duration": "4 Years", "fee": "₹3L/year"}
    ],
    "image_url": "https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=600",
    "virtual_tour": ""
  },
  {
    "name": "KIIT University",
    "location": "Bhubaneswar, Odisha",
    "description": "Top deemed university with excellent campus and placements.",
    "ownership": "Deemed",
    "established_year": 1992,
    "rating": 4.3,
    "campus_size": "700 Acres",
    "accreditation": "NAAC A++",
    "india_ranking": 20,
    "global_ranking": 850,
    "total_students": "30000+",
    "annual_fees": "₹2.8L",
    "highlights": ["Large campus", "Top law school"],
    "admission_process": ["Apply", "KIITEE", "Counselling", "Admission"],
    "placement": {
      "highest_package": "₹63 LPA",
      "average_package": "₹6.5 LPA",
      "placement_rate": "85%",
      "top_recruiters": ["Accenture", "Infosys"]
    },
    "courses": [
      {"name": "B.Tech", "duration": "4 Years", "fee": "₹2.8L/year"}
    ],
    "image_url": "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?q=80&w=600",
    "virtual_tour": ""
  },
  {
    "name": "UPES Dehradun",
    "location": "Dehradun, Uttarakhand",
    "description": "Specialized university known for energy and law programs.",
    "ownership": "Private",
    "established_year": 2003,
    "rating": 4.2,
    "campus_size": "44 Acres",
    "accreditation": "NAAC A",
    "india_ranking": 65,
    "global_ranking": 1200,
    "total_students": "12000+",
    "annual_fees": "₹2L",
    "highlights": ["Industry focused", "Good placements"],
    "admission_process": ["Apply", "Exam", "Interview", "Admission"],
    "placement": {
      "highest_package": "₹50 LPA",
      "average_package": "₹6 LPA",
      "placement_rate": "80%",
      "top_recruiters": ["KPMG", "Infosys"]
    },
    "courses": [
      {"name": "B.Tech", "duration": "4 Years", "fee": "₹2L/year"}
    ],
    "image_url": "https://images.unsplash.com/photo-1519455953755-af066f52f1a6?q=80&w=600",
    "virtual_tour": ""
  }
];

const parseFees = (feeStr) => {
    if (!feeStr) return 0;
    const cleaned = feeStr.replace(/[^0-9]/g, '');
    return Number(cleaned) || 0;
};

const getStream = (courses, desc) => {
    const text = (courses.map(c => c.name).join(' ') + ' ' + desc).toLowerCase();
    if (text.includes('b.tech') || text.includes('engineering') || text.includes('technical')) return 'Engineering';
    if (text.includes('mba') || text.includes('management') || text.includes('bba')) return 'Management';
    if (text.includes('pharm') || text.includes('medicine')) return 'Pharmacy';
    return 'Arts, Science, Commerce';
};

const defaultTourMedia = [
    { url: 'https://images.unsplash.com/photo-1562774053-701939374585?w=1200', type: 'image', label: 'Main Campus' },
    { url: 'https://pannellum.org/images/alma.jpg', type: '360image', label: '360 View' }
];

const importData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected...');

        let importedCount = 0;

        for (const item of data) {
            const feesNumeric = parseFees(item.annual_fees);
            const stream = getStream(item.courses, item.description);
            const courseNames = item.courses ? item.courses.map(c => c.name) : [];

            const exists = await College.findOne({ name: item.name });
            if (exists) {
                console.log(`Skipping ${item.name}, already exists.`);
                continue;
            }

            const college = new College({
                name: item.name,
                location: item.location,
                ownership: item.ownership,
                established: item.established_year,
                rating: item.rating,
                description: item.description,
                overview: item.description,
                campusSize: item.campus_size,
                accreditation: item.accreditation,
                indiaRanking: item.india_ranking,
                globalRanking: item.global_ranking,
                students: item.total_students,
                fees: feesNumeric,
                
                highestPackage: item.placement?.highest_package || '',
                averagePackage: item.placement?.average_package || '',
                placementRate: item.placement?.placement_rate || '',
                recruiters: item.placement?.top_recruiters || [],
                
                highlights: item.highlights || [],
                admissionProcess: item.admission_process || [],
                image: item.image_url,
                virtualTourLink: item.virtual_tour,
                
                courses: courseNames,
                stream: stream,
                hostel: 'Yes',
                cutoffs: [{ category: 'General', score: '90%' }],
                tourImages: [item.image_url || 'https://images.unsplash.com/photo-1562774053-701939374585?w=1200'],
                tourMedia: defaultTourMedia,
                status: 'approved'
            });

            const savedCollege = await college.save();

            if (item.courses && item.courses.length > 0) {
                const courseDocs = item.courses.map(c => ({
                    collegeId: savedCollege._id,
                    name: c.name,
                    duration: parseInt(c.duration) || 1,
                    annualFee: parseFees(c.fee) || feesNumeric
                }));
                await Course.insertMany(courseDocs);
            }
            console.log(`Imported ${item.name}`);
            importedCount++;
        }

        console.log(`Successfully added ${importedCount} out of ${data.length} provided colleges.`);
        process.exit();
    } catch (err) {
        console.error('Error importing data:', err);
        process.exit(1);
    }
};

importData();
