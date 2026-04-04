require('dotenv').config();
const connectDB = require('../config/db');
const College = require('../models/College');

// Known abbreviation → canonical full name mappings
// If both exist, keep the full name entry and delete the short-form one
const DUPLICATES = [
  ['SRM', 'SRM Institute of Science and Technology'],
  ['VIT', 'Vellore Institute of Technology'],
  ['MIT', 'Manipal Institute of Technology'],
  ['BITS', 'BITS Pilani'],
  ['BITS Pilani', null], // skip — BITS Pilani IS the canonical name
  ['LPU', 'Lovely Professional University'],
  ['KIIT', 'Kalinga Institute of Industrial Technology'],
  ['NMIMS', 'SVKM\'s NMIMS University'],
  ['GITAM', 'GITAM University'],
  ['Amity', 'Amity University Noida'],
  ['Manipal', 'Manipal Institute of Technology'],
  ['Symbiosis', 'Symbiosis International University'],
  ['Christ', 'Christ University'],
  ['Thapar', 'Thapar Institute of Engineering and Technology'],
];

const normalize = (name) => name.toLowerCase().trim();

const run = async () => {
  await connectDB();
  const all = await College.find({}).select('_id name createdAt').lean();
  console.log(`Total colleges in DB: ${all.length}\n`);

  const deleted = [];

  // Strategy 1: exact short-form match (e.g. "SRM" when "SRM Institute..." also exists)
  for (const college of all) {
    const n = normalize(college.name);
    // find another college whose full name CONTAINS this college's name as a word-start match
    const isPrefixOf = all.find(other =>
      other._id.toString() !== college._id.toString() &&
      normalize(other.name).startsWith(n) &&
      normalize(other.name) !== n
    );
    if (isPrefixOf) {
      console.log(`🔍 Short-form duplicate found:`);
      console.log(`   ❌ DELETE: "${college.name}" (${college._id})`);
      console.log(`   ✅ KEEP:   "${isPrefixOf.name}"\n`);
      deleted.push(college._id);
    }
  }

  // Strategy 2: known abbreviations that don't match by prefix but are obvious dupes
  const abbrevMap = {
    'srm': 'SRM Institute of Science and Technology',
    'vit': 'Vellore Institute of Technology',
    'lpu': 'Lovely Professional University',
    'kiit': 'Kalinga Institute of Industrial Technology',
    'mit': 'Manipal Institute of Technology',
    'nmims': "SVKM's NMIMS University",
    'gitam': 'GITAM University',
  };

  for (const college of all) {
    const n = normalize(college.name);
    if (abbrevMap[n]) {
      // this IS the short-form entry — check if the full-form exists
      const fullExists = all.find(o => normalize(o.name) === normalize(abbrevMap[n]));
      if (fullExists && !deleted.includes(college._id)) {
        console.log(`🔍 Abbreviation duplicate found:`);
        console.log(`   ❌ DELETE: "${college.name}" (${college._id})`);
        console.log(`   ✅ KEEP:   "${fullExists.name}"\n`);
        deleted.push(college._id);
      }
    }
  }

  // Strategy 3: Same name, multiple entries (exact duplicates)
  const seen = new Map();
  for (const college of all) {
    const key = normalize(college.name);
    if (seen.has(key)) {
      console.log(`🔍 Exact duplicate found:`);
      console.log(`   ❌ DELETE: "${college.name}" (${college._id}) — older entry`);
      console.log(`   ✅ KEEP:   "${seen.get(key).name}" (${seen.get(key)._id})\n`);
      if (!deleted.includes(college._id)) deleted.push(college._id);
    } else {
      seen.set(key, college);
    }
  }

  if (deleted.length === 0) {
    console.log('✅ No duplicates found.');
    process.exit(0);
  }

  console.log(`\nDeleting ${deleted.length} duplicate record(s)...`);
  const result = await College.deleteMany({ _id: { $in: deleted } });
  console.log(`🗑️  Deleted: ${result.deletedCount} record(s)`);

  const remaining = await College.countDocuments();
  console.log(`📊 Remaining colleges in DB: ${remaining}`);
  process.exit(0);
};

run().catch(e => { console.error(e.message); process.exit(1); });
