const express = require('express');
const {
  createService,
  addSubServices,
  getServices,
  listAllSubServices,
} = require('../controllers/service.controller');
const { protect } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { validateParams } = require('../middleware/validateParams.middleware');
const { validateQuery } = require('../middleware/validateQuery.middleware');
const {
  createServiceSchema,
  addSubServicesSchema,
  serviceIdParamSchema,
  listSubServicesQuerySchema,
} = require('../validation/service.validation');

const router = express.Router();

router.get(
  '/sub-services/list',
  protect,
  validateQuery(listSubServicesQuerySchema),
  listAllSubServices
);
router.get('/list', protect, getServices);
router.post('/create', protect, validate(createServiceSchema), createService);
router.post(
  '/:serviceId/sub-services/create',
  protect,
  validateParams(serviceIdParamSchema),
  validate(addSubServicesSchema),
  addSubServices
);

module.exports = router;
