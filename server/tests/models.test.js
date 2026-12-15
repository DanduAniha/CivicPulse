const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const User = require('../models/User');
const Complaint = require('../models/Complaint');
const Vote = require('../models/Vote');

const userId = new mongoose.Types.ObjectId();
const complaintId = new mongoose.Types.ObjectId();

function createUser(overrides = {}) {
    return new User({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        ...overrides
    });
}

function createComplaint(overrides = {}) {
    return new Complaint({
        title: 'Broken Streetlight',
        description: 'Streetlight is not working',
        reporter: userId,
        category: 'streetlights',
        location: {
            type: 'Point',
            coordinates: [78.48, 15.48]
        },
        ...overrides
    });
}

// USER MODEL TESTS

test('Valid user passes validation', () => {
    const user = createUser();
    assert.equal(user.validateSync(), undefined);
});

test('Default role is citizen', () => {
    const user = createUser();
    assert.equal(user.role, 'citizen');
    assert.equal(user.department, null);
});

test('Email is normalized to lowercase', () => {
    const user = createUser({
        email: 'TEST@EXAMPLE.COM'
    });
    assert.equal(user.email, 'test@example.com');
});

test('Invalid email is rejected', () => {
    const user = createUser({
        email: 'invalid-email'
    });
    assert.ok(user.validateSync().errors.email);
});

test('Short password is rejected', () => {
    const user = createUser({
        password: '123'
    });
    assert.ok(user.validateSync().errors.password);
});

test('Invalid role is rejected', () => {
    const user = createUser({
        role: 'unknown'
    });
    assert.ok(user.validateSync().errors.role);
});

test('Email unique index is defined', () => {
    const indexes = User.schema.indexes();

    assert.ok(indexes.some(([fields, options]) =>
        fields.email === 1 &&
        options.unique === true
    ));
});

// COMPLAINT MODEL TESTS

test('Valid complaint passes validation', () => {
    const complaint = createComplaint();
    assert.equal(complaint.validateSync(), undefined);
});

test('Default complaint status is open', () => {
    const complaint = createComplaint();
    assert.equal(complaint.status, 'open');
});

test('Invalid category is rejected', () => {
    const complaint = createComplaint({
        category: 'invalid'
    });
    assert.ok(complaint.validateSync().errors.category);
});

test('Invalid coordinates are rejected', () => {
    const complaint = createComplaint({
        location: {
            type: 'Point',
            coordinates: [200, 100]
        }
    });

    assert.ok(
        complaint.validateSync().errors['location.coordinates']
    );
});

test('Invalid status is rejected', () => {
    const complaint = createComplaint({
        status: 'invalid'
    });

    assert.ok(complaint.validateSync().errors.status);
});

test('Priority score increases with votes', () => {
    const complaint = createComplaint();

    const initialScore = complaint.updatePriorityScore();

    complaint.voteCount = 10;

    const updatedScore = complaint.updatePriorityScore();

    assert.equal(updatedScore, initialScore + 20);
});

test('Priority score remains within 100', () => {
    const complaint = createComplaint({
        voteCount: 1000
    });

    const score = complaint.updatePriorityScore();

    assert.ok(score >= 0 && score <= 100);
});

test('Status history records changes', () => {
    const complaint = createComplaint();

    complaint.addStatusHistory(
        'in_review',
        userId,
        'Complaint under investigation'
    );

    assert.equal(complaint.status, 'in_review');
    assert.equal(complaint.statusHistory.length, 1);
    assert.equal(
        complaint.statusHistory[0].status,
        'in_review'
    );
});

test('Geospatial index is defined', () => {
    const indexes = Complaint.schema.indexes();

    assert.ok(indexes.some(([fields]) =>
        fields.location === '2dsphere'
    ));
});

// VOTE MODEL TESTS

test('Valid vote passes validation', () => {
    const vote = new Vote({
        user: userId,
        complaint: complaintId
    });

    assert.equal(vote.validateSync(), undefined);
});

test('Vote requires user and complaint', () => {
    const vote = new Vote();
    const error = vote.validateSync();

    assert.ok(error.errors.user);
    assert.ok(error.errors.complaint);
});

test('Compound unique vote index is defined', () => {
    const indexes = Vote.schema.indexes();

    assert.ok(indexes.some(([fields, options]) =>
        fields.user === 1 &&
        fields.complaint === 1 &&
        options.unique === true
    ));
});