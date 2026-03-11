const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { reportIssue, getIssues, getIssueById, updateStatus, deleteIssue } = require('../controllers/issueController');
const { protect, admin } = require('../middleware/authMiddleware');

const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, 'uploads/');
    },
    filename(req, file, cb) {
        cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
    }
});
const upload = multer({ storage });

router.post('/report', protect, upload.single('image'), reportIssue);
router.get('/', getIssues);
router.get('/:id', getIssueById);
router.put('/update-status/:id', protect, updateStatus);
router.delete('/:id', protect, admin, deleteIssue);

module.exports = router;
