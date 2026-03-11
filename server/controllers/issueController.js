const Issue = require('../models/Issue');

exports.reportIssue = async (req, res) => {
    try {
        const { title, description, category, lat, lng, city, address } = req.body;
        const imageUrl = req.file ? `/uploads/${req.file.filename}` : '';

        const issue = await Issue.create({
            title,
            description,
            category,
            location: {
                lat: parseFloat(lat),
                lng: parseFloat(lng),
                address
            },
            city,
            imageUrl,
            reportedBy: req.user.id
        });

        res.status(201).json(issue);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getIssues = async (req, res) => {
    try {
        const query = {};
        if (req.query.city) query.city = req.query.city;
        if (req.query.status) query.status = req.query.status;
        if (req.query.user) query.reportedBy = req.query.user;

        const issues = await Issue.find(query).populate('reportedBy', 'username').sort('-createdAt');
        res.json(issues);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getIssueById = async (req, res) => {
    try {
        const issue = await Issue.findById(req.params.id).populate('reportedBy', 'username').populate('assignedTo', 'username');
        if (issue) {
            res.json(issue);
        } else {
            res.status(404).json({ message: 'Issue not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateStatus = async (req, res) => {
    try {
        const { status, assignedTo } = req.body;
        const issue = await Issue.findById(req.params.id);

        if (issue) {
            issue.status = status || issue.status;
            if (assignedTo) issue.assignedTo = assignedTo;

            const updatedIssue = await issue.save();
            res.json(updatedIssue);
        } else {
            res.status(404).json({ message: 'Issue not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteIssue = async (req, res) => {
    try {
        const issue = await Issue.findById(req.params.id);

        if (issue) {
            await issue.deleteOne();
            res.json({ message: 'Issue removed' });
        } else {
            res.status(404).json({ message: 'Issue not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
