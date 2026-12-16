const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const {
  haversineMeters,
  jaccardSimilarity,
  tokenize,
  suggestedDepartment,
  matchComplaint,
  findDuplicates,
  referenceSuffix,
} = require('../utils/complaintUtils');

const Complaint = require('../models/Complaint');
const { COMPLAINT_CATEGORIES } = require('../models/Complaint');

const userId = new mongoose.Types.ObjectId();

function draft(overrides = {}) {
  return {
    title: 'Pothole on main road',
    description: 'Large pothole causing trouble for vehicles near the junction',
    category: 'roads',
    location: { type: 'Point', coordinates: [78.48, 15.48] },
    address: { line: 'Main Road, near bus stand', locality: 'Gandhi Nagar', city: 'Hyderabad', landmark: 'Bus stand' },
    ...overrides,
  };
}

function candidate(overrides = {}) {
  return {
    _id: new mongoose.Types.ObjectId(),
    title: 'Pothole on main road',
    description: 'Large pothole causing trouble for vehicles near the junction',
    category: 'roads',
    status: 'open',
    location: { type: 'Point', coordinates: [78.4805, 15.4803] },
    address: { line: 'Main Road, near bus stand', locality: 'Gandhi Nagar', city: 'Hyderabad', landmark: 'Bus stand' },
    ...overrides,
  };
}

// HAVERSINE

test('haversine: identical points are 0 m apart', () => {
  assert.equal(Math.round(haversineMeters([78.48, 15.48], [78.48, 15.48])), 0);
});

test('haversine: ~111 km per degree of latitude', () => {
  const d = haversineMeters([0, 0], [0, 1]);
  assert.ok(d > 110000 && d < 112000, `got ${d}`);
});

test('haversine: close points are within 200 m', () => {
  const d = haversineMeters([78.48, 15.48], [78.4805, 15.4803]);
  assert.ok(d < 200, `got ${d}`);
});

// TOKENIZE + JACCARD

test('tokenize removes stop words and punctuation', () => {
  const tokens = tokenize('The pothole is on the main road!');
  assert.ok(!tokens.includes('the'));
  assert.ok(tokens.includes('pothole'));
  assert.ok(tokens.includes('main'));
  assert.ok(tokens.includes('road'));
});

test('jaccard: identical texts score 1', () => {
  assert.equal(jaccardSimilarity('broken streetlight', 'broken streetlight'), 1);
});

test('jaccard: unrelated texts score low', () => {
  const s = jaccardSimilarity('broken streetlight near park', 'garbage overflowing near market');
  assert.ok(s < 0.5, `got ${s}`);
});

test('jaccard: empty text scores 0', () => {
  assert.equal(jaccardSimilarity('', 'anything'), 0);
});

// MATCHING

test('match: same category + nearby + similar text matches', () => {
  const m = matchComplaint(draft(), candidate());
  assert.ok(m, 'expected a match');
  assert.ok(m.distanceMeters <= 200);
  assert.ok(m.reasons.some((r) => r.includes('m away')));
  assert.ok(m.reason !== undefined || m.reasons.length >= 2);
});

test('match: different category never matches', () => {
  assert.equal(matchComplaint(draft(), candidate({ category: 'garbage' })), null);
});

test('match: far away complaint does not match', () => {
  const far = candidate({ location: { type: 'Point', coordinates: [79.0, 16.0] } });
  assert.equal(matchComplaint(draft(), far), null);
});

test('match: dissimilar text does not match even when nearby', () => {
  const other = candidate({ title: 'Water tank overflowing', description: 'Tank water spilling onto the street everyday' });
  assert.equal(matchComplaint(draft(), other), null);
});

test('match: resolved complaints are excluded', () => {
  assert.equal(matchComplaint(draft(), candidate({ status: 'resolved' })), null);
  assert.equal(matchComplaint(draft(), candidate({ status: 'closed' })), null);
});

test('match: address-only fallback uses locality + text similarity', () => {
  const addressOnlyDraft = draft({ location: undefined });
  const addressOnlyCandidate = candidate({ location: undefined });
  const m = matchComplaint(addressOnlyDraft, addressOnlyCandidate);
  assert.ok(m, 'expected address-based match');
  assert.ok(m.reasons.some((r) => r.toLowerCase().includes('locality')));
});

test('match: address-only with different locality does not match', () => {
  const d = draft({ location: undefined });
  const c = candidate({
    location: undefined,
    address: { line: 'Somewhere else entirely', locality: 'Other Nagar', city: 'Elsewhere', landmark: 'Nowhere' },
  });
  assert.equal(matchComplaint(d, c), null);
});

test('findDuplicates ranks best matches first', () => {
  const near = candidate();
  const farText = candidate({ title: 'Pothole on main road junction', description: 'Pothole trouble vehicles junction road main large' });
  const results = findDuplicates(draft(), [farText, near]);
  assert.ok(results.length >= 1);
  assert.equal(String(results[0].complaint._id), String(near._id));
});

// DEPARTMENT SUGGESTION

test('suggested department maps categories correctly', () => {
  assert.equal(suggestedDepartment('roads'), 'roads');
  assert.equal(suggestedDepartment('garbage'), 'sanitation');
  assert.equal(suggestedDepartment('water_leakage'), 'water');
  assert.equal(suggestedDepartment('streetlights'), 'streetlights');
  assert.equal(suggestedDepartment('drainage'), 'drainage');
  assert.equal(suggestedDepartment('other'), null);
});

// MODEL — address-only complaints

test('address-only complaint validates without coordinates', () => {
  const complaint = new Complaint({
    title: 'Garbage dump',
    description: 'Garbage is overflowing near the market entrance',
    reporter: userId,
    category: 'garbage',
    address: { line: 'Market Road', locality: 'Old Town', city: 'Hyderabad', landmark: 'Clock tower' },
  });
  const err = complaint.validateSync();
  assert.equal(err, undefined);
});

test('invalid coordinates still rejected when provided', () => {
  const complaint = new Complaint({
    title: 'Broken road',
    description: 'Road surface is badly damaged here',
    reporter: userId,
    category: 'roads',
    location: { type: 'Point', coordinates: [200, 100] },
    address: { locality: 'Somewhere' },
  });
  const err = complaint.validateSync();
  assert.ok(err.errors['location.coordinates']);
});

test('invalid category rejected at model level', () => {
  const complaint = new Complaint({
    title: 'Test issue',
    description: 'A sufficiently long description',
    reporter: userId,
    category: 'not-a-category',
    address: { locality: 'X' },
  });
  const err = complaint.validateSync();
  assert.ok(err.errors.category);
});

test('all expected categories are defined', () => {
  for (const c of ['roads', 'garbage', 'water_leakage', 'streetlights', 'drainage', 'other']) {
    assert.ok(COMPLAINT_CATEGORIES.includes(c), c);
  }
});

// REGRESSION — address-only complaints must omit location entirely so the
// 2dsphere index does not reject them (MongoServerError code 16755).

test('address-only complaint omits location field (no { type: "Point" } default)', () => {
  const complaint = new Complaint({
    title: 'Garbage dump',
    description: 'Garbage is overflowing near the market entrance',
    reporter: userId,
    category: 'garbage',
    address: { line: 'Market Road', locality: 'Old Town', city: 'Hyderabad', landmark: 'Clock tower' },
  });
  // toObject() must NOT contain a location subdocument at all
  const obj = complaint.toObject();
  assert.equal(obj.location, undefined, 'location must be absent for address-only complaints');
});

test('address-only complaint document toJSON has no location key', () => {
  const complaint = new Complaint({
    title: 'Broken streetlight',
    description: 'Streetlight not working on this road stretch',
    reporter: userId,
    category: 'streetlights',
    address: { line: 'Sector 5 Road', locality: 'Madhapur', city: 'Hyderabad' },
  });
  const json = complaint.toJSON();
  assert.ok(!('location' in json), 'toJSON must omit location for address-only complaints');
});

test('location index is sparse so address-only docs are skipped by MongoDB', () => {
  const indexes = Complaint.schema.indexes();
  const locIndex = indexes.find(([fields]) => fields.location === '2dsphere');
  assert.ok(locIndex, 'location 2dsphere index must exist');
  const opts = locIndex[1] || {};
  assert.equal(opts.sparse, true, 'location index must be sparse');
});

test('referenceSuffix normalizes case, whitespace and CP prefix', () => {
  assert.equal(referenceSuffix('CP-336D0F'), '336D0F');
  assert.equal(referenceSuffix('cp-336d0f'), '336D0F');
  assert.equal(referenceSuffix(' 336d0f '), '336D0F');
  assert.equal(referenceSuffix('CP336D0F'), '336D0F');
});

test('referenceSuffix rejects non-reference terms', () => {
  assert.equal(referenceSuffix('pothole'), null);
  assert.equal(referenceSuffix('CP-XYZ'), null);
  assert.equal(referenceSuffix(''), null);
  assert.equal(referenceSuffix('336D0FX'), null);
});

test('separate complaint submission still saves with GPS coords', () => {
  const complaint = new Complaint({
    title: 'Pothole on main road',
    description: 'Large pothole causing trouble for vehicles near the junction',
    reporter: userId,
    category: 'roads',
    location: { type: 'Point', coordinates: [78.48, 15.48] },
    address: { locality: 'Gandhi Nagar', city: 'Hyderabad' },
  });
  const err = complaint.validateSync();
  assert.equal(err, undefined);
  const obj = complaint.toObject();
  assert.deepEqual(obj.location.coordinates, [78.48, 15.48]);
});
