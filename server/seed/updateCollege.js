const mongoose = require('mongoose');
const dotenv = require('dotenv');
const College = require('../models/College');

dotenv.config({ path: require('path').join(__dirname, '..', '.env') });

const collegesData = [
  {
    name: "VIT Vellore",
    campusSize: "372 Acres",
    accreditation: "NAAC A++",
    indiaRanking: 11,
    globalRanking: 801,
    students: "35000+",
    fees: 250000,
    highestPackage: "₹1 Cr",
    averagePackage: "₹8 LPA",
    placementRate: "90%",
    recruiters: ["Microsoft", "Amazon", "TCS"],
    stream: "Engineering",
    overview: "VIT is a premier private university known for engineering and global collaborations.",
    highlights: ["Strong placement record", "Global exposure"],
    admissionProcess: ["Apply online", "Entrance exam", "Counselling", "Admission"],
  },
  {
    name: "Manipal University Jaipur",
    campusSize: "122 Acres",
    accreditation: "NAAC A+",
    indiaRanking: 45,
    globalRanking: 1000,
    students: "15000+",
    fees: 220000,
    highestPackage: "₹54 LPA",
    averagePackage: "₹7 LPA",
    placementRate: "85%",
    recruiters: ["Deloitte", "Infosys"],
    stream: "Engineering",
    overview: "Top private university with strong industry exposure.",
    highlights: ["Modern campus", "Industry curriculum"],
    admissionProcess: ["Apply", "Exam", "Interview", "Admission"],
  },
  {
    name: "SRM Institute of Science and Technology",
    campusSize: "250 Acres",
    accreditation: "NAAC A++",
    indiaRanking: 28,
    globalRanking: 900,
    students: "50000+",
    fees: 300000,
    highestPackage: "₹1 Cr",
    averagePackage: "₹7.5 LPA",
    placementRate: "88%",
    recruiters: ["Amazon", "Google"],
    stream: "Engineering",
    overview: "Leading private university with global recognition.",
    highlights: ["Top recruiters", "Research focus"],
    admissionProcess: ["Apply", "Entrance", "Counselling", "Admission"],
  },
  {
    name: "KIIT University",
    campusSize: "700 Acres",
    accreditation: "NAAC A++",
    indiaRanking: 20,
    globalRanking: 850,
    students: "30000+",
    fees: 280000,
    highestPackage: "₹63 LPA",
    averagePackage: "₹6.5 LPA",
    placementRate: "85%",
    recruiters: ["Accenture", "Infosys"],
    stream: "Engineering",
    overview: "Top deemed university with excellent campus and placements.",
    highlights: ["Large campus", "Top law school"],
    admissionProcess: ["Apply", "KIITEE", "Counselling", "Admission"],
  },
  {
    name: "UPES Dehradun",
    campusSize: "44 Acres",
    accreditation: "NAAC A",
    indiaRanking: 65,
    globalRanking: 1200,
    students: "12000+",
    fees: 200000,
    highestPackage: "₹50 LPA",
    averagePackage: "₹6 LPA",
    placementRate: "80%",
    recruiters: ["KPMG", "Infosys"],
    stream: "Engineering",
    overview: "Specialized university known for energy and law programs.",
    highlights: ["Industry focused", "Good placements"],
    admissionProcess: ["Apply", "Exam", "Interview", "Admission"],
  }
];

const updateColleges = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected...');

    let updatedCount = 0;

    for (const data of collegesData) {
      const result = await College.updateOne(
        { name: data.name },
        { 
          $set: data
        }
      );

      if (result.modifiedCount > 0) {
        console.log(`✓ Updated ${data.name}`);
        updatedCount++;
      } else if (result.matchedCount > 0) {
        console.log(`✓ ${data.name} already up to date`);
      } else {
        console.log(`✗ ${data.name} not found`);
      }
    }

    console.log(`\nSuccessfully updated ${updatedCount} colleges.`);
    process.exit();
  } catch (err) {
    console.error('Error updating colleges:', err);
    process.exit(1);
  }
};

updateColleges();
