require('dotenv').config();
const connectDB = require('../config/db');
const College = require('../models/College');

const toDelete = ['KIIT University', 'SRM University (SRMUH)', 'VIT Vellore'];

connectDB().then(async () => {
    const res = await College.deleteMany({ name: { $in: toDelete } });
    console.log(`Deleted: ${res.deletedCount} duplicate records`);
    console.log(`Removed: ${toDelete.join(', ')}`);
    const rem = await College.countDocuments();
    console.log(`Remaining colleges in DB: ${rem}`);
    process.exit(0);
}).catch(e => { console.error(e.message); process.exit(1); });
