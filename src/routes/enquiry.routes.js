const express = require('express');
const { createEnquiry, getEnquiries } = require('../controllers/enquiry.controller');
const { validate } = require('../middleware/validate.middleware');
const { protect } = require('../middleware/auth.middleware');
const { createEnquirySchema } = require('../validation/enquiry.validation');

const router = express.Router();

router.post('/create', validate(createEnquirySchema), createEnquiry);
router.get('/list', protect, getEnquiries);

module.exports = router;
