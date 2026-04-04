const mongoose = require('mongoose');
const dotenv = require('dotenv');
const College = require('../models/College');

dotenv.config({ path: require('path').join(__dirname, '..', '.env') });

const collegeNames = [
  "VIT Vellore",
  "Manipal University Jaipur",
  "SRM Institute of Science and Technology",
  "KIIT University",
  "UPES Dehradun"
];

const fixCourses = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected...');

    for (const name of collegeNames) {
      const result = await College.updateOne(
        { name },
        { $set: { courses: [] } }
      );
      
      if (result.modifiedCount > 0) {
        console.log(`✓ Fixed courses field for ${name}`);
      }
    }

    console.log('\nSuccessfully cleared courses fields.');
    process.exit();
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
};

fixCourses();
