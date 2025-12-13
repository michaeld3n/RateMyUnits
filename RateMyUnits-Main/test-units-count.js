// Quick test to count USYD units
const { allUnits } = require('./lib/units-data.ts');

console.log('Total units in allUnits:', allUnits.length);

const usydUnits = allUnits.filter(u => u.universitySlug === 'usyd');
console.log('USYD units (filtered):', usydUnits.length);

// Check for any units without universitySlug
const unitsWithoutSlug = allUnits.filter(u => !u.universitySlug);
console.log('Units without universitySlug:', unitsWithoutSlug.length);

// Show first few units
console.log('\nFirst 3 units:');
allUnits.slice(0, 3).forEach((u, i) => {
  console.log(`${i + 1}. ${u.code} - ${u.universitySlug}`);
});

// Show sample of USYD units
console.log('\nFirst 3 USYD units:');
usydUnits.slice(0, 3).forEach((u, i) => {
  console.log(`${i + 1}. ${u.code} - ${u.university}`);
});
