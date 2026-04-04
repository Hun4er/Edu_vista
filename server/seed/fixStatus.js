const mongoose = require('mongoose');
const dotenv = require('dotenv');
const College = require('../models/College');

dotenv.config({ path: require('path').join(__dirname, '..', '.env') });

(async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Set all colleges without a status to 'approved'
        const result = await College.updateMany(
            { $or: [{ status: { $exists: false } }, { status: null }] },
            { $set: { status: 'approved' } }
        );
        console.log(`Updated ${result.modifiedCount} colleges to 'approved'`);

        const total = await College.countDocuments({ status: 'approved' });
        console.log(`Total approved colleges now: ${total}`);

        process.exit(0);
    } catch (err) {
        console.error('Error:', err.message);
        process.exit(1);
    }
})();
