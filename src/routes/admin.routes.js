const express = require('express');
const { login, logout } = require('../controllers/admin.controller');
const { validate } = require('../middleware/validate.middleware');
const { adminLoginSchema } = require('../validation/admin.validation');
const serviceRoutes = require('./service.routes');

const router = express.Router();

router.post('/login', validate(adminLoginSchema), login);
router.post('/logout', logout);
router.use('/services', serviceRoutes);

module.exports = router;
