const serviceService = require('../services/service.service');

const createService = async (req, res, next) => {
  try {
    const data = await serviceService.createService(req.body);
    res.status(201).json({
      success: true,
      message: 'Service created successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};

const addSubServices = async (req, res, next) => {
  try {
    const data = await serviceService.addSubServices(
      req.params.serviceId,
      req.body.subServices
    );
    res.status(201).json({
      success: true,
      message: 'Sub-services created successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};

const getServices = async (req, res, next) => {
  try {
    const data = await serviceService.getServices();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

const listAllSubServices = async (req, res, next) => {
  try {
    const { items, pagination } = await serviceService.listAllSubServices(
      req.validatedQuery
    );
    res.status(200).json({
      success: true,
      data: items,
      pagination,
    });
  } catch (error) {
    next(error);
  }
};

const getPublicServices = async (req, res, next) => {
  try {
    const data = await serviceService.getPublicServices();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

const getPublicSubServices = async (req, res, next) => {
  try {
    const data = await serviceService.getPublicSubServices(req.params.serviceId);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createService,
  addSubServices,
  getServices,
  listAllSubServices,
  getPublicServices,
  getPublicSubServices,
};
