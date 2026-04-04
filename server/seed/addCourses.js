const mongoose = require('mongoose');
const dotenv = require('dotenv');
const College = require('../models/College');
const Course = require('../models/Course');

dotenv.config({ path: require('path').join(__dirname, '..', '.env') });

const coursesData = [
  {
    collegeName: "VIT Vellore",
    courses: [
      { name: "B.Tech CSE", duration: 4, annualFee: 250000 },
      { name: "B.Tech ECE", duration: 4, annualFee: 250000 },
      { name: "B.Tech Mechanical", duration: 4, annualFee: 250000 }
    ]
  },
  {
    collegeName: "Manipal University Jaipur",
    courses: [
      { name: "B.Tech", duration: 4, annualFee: 220000 },
      { name: "MBA", duration: 2, annualFee: 350000 }
    ]
  },
  {
    collegeName: "SRM Institute of Science and Technology",
    courses: [
      { name: "B.Tech", duration: 4, annualFee: 300000 },
      { name: "M.Tech", duration: 2, annualFee: 250000 }
    ]
  },
  {
    collegeName: "KIIT University",
    courses: [
      { name: "B.Tech", duration: 4, annualFee: 280000 },
      { name: "Law", duration: 5, annualFee: 200000 }
    ]
  },
  {
    collegeName: "UPES Dehradun",
    courses: [
      { name: "B.Tech", duration: 4, annualFee: 200000 },
      { name: "MBA Energy", duration: 2, annualFee: 250000 }
    ]
  }
];

const addCourses = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected...');

    let addedCount = 0;

    for (const collegeData of coursesData) {
      const college = await College.findOne({ name: collegeData.collegeName });
      
      if (!college) {
        console.log(`✗ College ${collegeData.collegeName} not found`);
        continue;
      }

      // Remove existing courses for this college
      await Course.deleteMany({ collegeId: college._id });

      // Add new courses
      const courseDocs = collegeData.courses.map(c => ({
        collegeId: college._id,
        name: c.name,
        duration: c.duration,
        annualFee: c.annualFee
      }));

      await Course.insertMany(courseDocs);
      console.log(`✓ Added ${courseDocs.length} courses to ${collegeData.collegeName}`);
      addedCount += courseDocs.length;
    }

    console.log(`\nSuccessfully added ${addedCount} courses total.`);
    process.exit();
  } catch (err) {
    console.error('Error adding courses:', err);
    process.exit(1);
  }
};

addCourses();
