// SAFE ADDITIVE MIGRATION - DO NOT REMOVE OLD DATA
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

// Import Models
const MasterCourse = require('../models/MasterCourse');
const CollegeCourseMapping = require('../models/CollegeCourseMapping');
const Course = require('../models/Course'); // Legacy Master
const CollegeCourse = require('../models/CollegeCourse'); // Legacy Mapping
const College = require('../models/College'); // For legacy courses array

const normalize = (name) => {
    if (!name) return "";
    return name.toLowerCase().replace(/[^a-z0-9]/g, "");
};

const migrate = async () => {
    try {
        console.log('🚀 Starting Safe Course Migration...');
        
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to Database');

        // 1. Migrate Legacy Courses to MasterCourses
        const legacyCourses = await Course.find();
        console.log(`📋 Found ${legacyCourses.length} legacy course definitions.`);

        for (const lc of legacyCourses) {
            const normalized = normalize(lc.name);
            const exists = await MasterCourse.findOne({ normalizedName: normalized });

            if (!exists) {
                await MasterCourse.create({
                    name: lc.name,
                    stream: lc.stream,
                    duration: parseInt(lc.duration) || 3, // Fallback to 3 if not numeric
                    description: lc.description,
                    status: lc.isActive ? 'active' : 'inactive',
                });
                console.log(`   + Created Master Course: ${lc.name}`);
            } else {
                console.log(`   ~ Master Course already exists: ${lc.name}`);
            }
        }

        // 2. Handle legacy courses string array in College model
        const colleges = await College.find();
        for (const college of colleges) {
            if (college.courses && college.courses.length > 0) {
                console.log(`   🔍 Processing ${college.courses.length} courses for college: ${college.name}`);
                for (const courseName of college.courses) {
                    const normalized = normalize(courseName);
                    let master = await MasterCourse.findOne({ normalizedName: normalized });

                    if (!master) {
                        // Create a placeholder master course if it doesn't exist
                        master = await MasterCourse.create({
                            name: courseName,
                            stream: college.stream || 'General',
                            duration: 3,
                            description: `Imported from legacy college data: ${college.name}`,
                            status: 'active'
                        });
                        console.log(`     ++ Created Missing Master Course: ${courseName}`);
                    }

                    // Create mapping if not exists
                    const mappingExists = await CollegeCourseMapping.findOne({ 
                        collegeId: college._id, 
                        courseId: master._id 
                    });

                    if (!mappingExists) {
                        await CollegeCourseMapping.create({
                            collegeId: college._id,
                            courseId: master._id,
                            fees: college.fees || 0, // Fallback use college general fees
                            seats: null,
                            status: 'active',
                            lastUpdated: Date.now()
                        });
                        console.log(`     -> Mapped ${courseName} to ${college.name}`);
                    }
                }
            }
        }

        // 3. Migrate Legacy CollegeCourse Mappings
        const legacyMappings = await CollegeCourse.find().populate('courseId');
        console.log(`📋 Found ${legacyMappings.length} legacy CollegeCourse mappings.`);

        for (const lm of legacyMappings) {
            if (!lm.courseId) continue;

            const normalized = normalize(lm.courseId.name);
            const master = await MasterCourse.findOne({ normalizedName: normalized });

            if (master) {
                const mappingExists = await CollegeCourseMapping.findOne({ 
                    collegeId: lm.collegeId, 
                    courseId: master._id 
                });

                if (!mappingExists) {
                    await CollegeCourseMapping.create({
                        collegeId: lm.collegeId,
                        courseId: master._id,
                        fees: lm.fees,
                        seats: lm.seats,
                        status: 'active',
                        lastUpdated: Date.now()
                    });
                    console.log(`   -> Migrated mapping: ${master.name} for college ID ${lm.collegeId}`);
                }
            }
        }

        console.log('✅ Migration Completed Successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration Failed:', error);
        process.exit(1);
    }
};

migrate();
