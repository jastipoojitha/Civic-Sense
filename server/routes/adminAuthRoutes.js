const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

const ADMIN_CREDENTIALS = {
    'ap_admin': {
        password: 'CivicSenseAP@123',
        state: 'Andhra Pradesh',
        role: 'admin'
    },
    'ts_admin': {
        password: 'CivicSenseTS@123',
        state: 'Telangana',
        role: 'admin'
    }
};

const generateToken = (username, role) => {
    return jwt.sign({ id: username, username, role }, process.env.JWT_SECRET || 'secret123', {
        expiresIn: '30d'
    });
};

router.post('/admin-login', (req, res) => {
    const { username, password } = req.body;
    
    const admin = ADMIN_CREDENTIALS[username];
    
    if (!admin || admin.password !== password) {
        return res.status(401).json({ message: 'Invalid admin credentials' });
    }
    
    res.json({
        username: username,
        state: admin.state,
        role: admin.role,
        isAdmin: true,
        token: generateToken(username, admin.role)
    });
});

module.exports = router;
