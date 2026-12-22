const express = require('express');
const { login } = require('../controllers/admin.controller');
const { validate } = require('../middleware/validate.middleware');
const { adminLoginSchema } = require('../validation/admin.validation');

const router = express.Router();

router.post('/login', validate(adminLoginSchema), login);

module.exports = router;
