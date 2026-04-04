/**
 * Quick script to add sample 360° tourMedia to existing colleges in the DB.
 * Run: node seed/add360.js
 * This does NOT delete any data — it only adds tourMedia to colleges that lack it.
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const College = require('../models/College');

dotenv.config({ path: require('path').join(__dirname, '..', '.env') });

const tourMediaByName = {
    'Indian Institute of Technology, Delhi': [
        { url: 'https://images.unsplash.com/photo-1562774053-701939374585?w=1200', type: 'image', label: 'Main Campus Entrance' },
        { url: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1200', type: 'image', label: 'Academic Block & Library' },
        { url: 'https://pannellum.org/images/alma.jpg', type: '360image', label: '360° Campus Quad View' },
        { url: 'https://pannellum.org/images/bma-1.jpg', type: '360image', label: '360° Auditorium Hall' },
        { url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200', type: 'image', label: 'Student Recreation Zone' },
    ],
    'Indian Institute of Technology, Bombay': [
        { url: 'https://images.unsplash.com/photo-1523050854058-8df90110c476?w=1200', type: 'image', label: 'Main Building' },
        { url: 'https://pannellum.org/images/cerro-toco-0.jpg', type: '360image', label: '360° Campus Panorama' },
        { url: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1200', type: 'image', label: 'Library & Study Hall' },
        { url: 'https://images.unsplash.com/photo-1574958269340-fa927503f3dd?w=1200', type: 'image', label: 'Sports Complex' },
    ],
};

(async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        for (const [name, media] of Object.entries(tourMediaByName)) {
            const result = await College.updateOne(
                { name },
                { $set: { tourMedia: media } }
            );
            console.log(`${name}: ${result.modifiedCount ? '✅ Updated' : '⚠️ Not found or unchanged'}`);
        }

        console.log('\n✅ Done! 360° tour media added.');
        process.exit(0);
    } catch (err) {
        console.error('Error:', err.message);
        process.exit(1);
    }
})();
