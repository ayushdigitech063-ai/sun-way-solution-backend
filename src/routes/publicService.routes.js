const express = require('express');
const {
  getPublicServices,
  getPublicSubServices,
} = require('../controllers/service.controller');
const { validateParams } = require('../middleware/validateParams.middleware');
const { serviceIdParamSchema } = require('../validation/service.validation');

const router = express.Router();

router.get('/', getPublicServices);
router.get(
  '/:serviceId/sub-services',
  validateParams(serviceIdParamSchema),
  getPublicSubServices
);

module.exports = router;
