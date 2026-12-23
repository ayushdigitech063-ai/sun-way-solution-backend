const mongoose = require('mongoose');
const Service = require('../models/service.model');
const SubService = require('../models/subService.model');
const { slugify } = require('../utils/slugify');

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const deduplicateSubServices = (subServices = []) => {
  const seen = new Set();
  const unique = [];

  for (const item of subServices) {
    const normalized = item.name.trim().toLowerCase();
    if (!seen.has(normalized)) {
      seen.add(normalized);
      unique.push({
        name: item.name.trim(),
        slug: slugify(item.name),
      });
    }
  }

  return unique;
};

const createService = async ({ name, subServices = [] }) => {
  const trimmedName = name.trim();
  const serviceSlug = slugify(trimmedName);

  try {
    const existingService = await Service.findOne({
      $or: [{ name: trimmedName }, { slug: serviceSlug }],
    });

    if (existingService) {
      throw createHttpError('Service name or slug already exists', 409);
    }

    const uniqueSubServices = deduplicateSubServices(subServices);

    if (uniqueSubServices.length === 0) {
      const service = await Service.create({
        name: trimmedName,
        slug: serviceSlug,
      });
      return { service, subServices: [] };
    }

    const session = await mongoose.startSession();
    try {
      let result;
      await session.withTransaction(async () => {
        const [service] = await Service.create(
          [{ name: trimmedName, slug: serviceSlug }],
          { session }
        );

        const subDocs = uniqueSubServices.map((sub) => ({
          service: service._id,
          name: sub.name,
          slug: sub.slug,
        }));

        const createdSubs = await SubService.insertMany(subDocs, { session });
        result = { service, subServices: createdSubs };
      });
      return result;
    } catch (txError) {
      // Fallback if MongoDB deployment does not support transactions
      if (txError.code === 20 || txError.message?.includes('Transaction')) {
        const service = await Service.create({
          name: trimmedName,
          slug: serviceSlug,
        });
        try {
          const subDocs = uniqueSubServices.map((sub) => ({
            service: service._id,
            name: sub.name,
            slug: sub.slug,
          }));
          const createdSubs = await SubService.insertMany(subDocs);
          return { service, subServices: createdSubs };
        } catch (insertError) {
          await Service.findByIdAndDelete(service._id);
          throw insertError;
        }
      }
      throw txError;
    } finally {
      await session.endSession();
    }
  } catch (error) {
    if (error.statusCode) throw error;
    if (error.code === 11000) {
      throw createHttpError('Service or sub-service already exists', 409);
    }
    console.error('Create service error:', error);
    throw createHttpError('Internal Server Error', 500);
  }
};

const addSubServices = async (serviceId, subServices) => {
  try {
    const service = await Service.findById(serviceId);
    if (!service) {
      throw createHttpError('Service not found', 404);
    }

    const uniqueSubServices = deduplicateSubServices(subServices);

    const names = uniqueSubServices.map((s) => s.name);
    const slugs = uniqueSubServices.map((s) => s.slug);

    const existingSub = await SubService.findOne({
      service: service._id,
      $or: [{ name: { $in: names } }, { slug: { $in: slugs } }],
    });

    if (existingSub) {
      throw createHttpError(
        `Sub-service "${existingSub.name}" already exists for this service`,
        409
      );
    }

    const subDocs = uniqueSubServices.map((sub) => ({
      service: service._id,
      name: sub.name,
      slug: sub.slug,
    }));

    const createdSubs = await SubService.insertMany(subDocs);
    return { service, subServices: createdSubs };
  } catch (error) {
    if (error.statusCode) throw error;
    if (error.code === 11000) {
      throw createHttpError(
        'Sub-service name or slug already exists for this service',
        409
      );
    }
    console.error('Add sub-services error:', error);
    throw createHttpError('Internal Server Error', 500);
  }
};

const getServices = async () => {
  try {
    const services = await Service.find().sort({ createdAt: -1 }).lean();
    const serviceIds = services.map((s) => s._id);

    const subServices = await SubService.find({
      service: { $in: serviceIds },
    })
      .sort({ createdAt: 1 })
      .lean();

    const subMap = new Map();
    for (const sub of subServices) {
      const key = sub.service.toString();
      if (!subMap.has(key)) subMap.set(key, []);
      subMap.get(key).push(sub);
    }

    return services.map((service) => ({
      service,
      subServices: subMap.get(service._id.toString()) || [],
    }));
  } catch (error) {
    console.error('Get services error:', error);
    throw createHttpError('Internal Server Error', 500);
  }
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const listAllSubServices = async ({
  page = 1,
  limit = 10,
  search,
  service,
  status = 'all',
  sortBy = 'createdAt',
  order = 'desc',
}) => {
  try {
    const filter = {};

    if (service) {
      const serviceExists = await Service.exists({ _id: service });
      if (!serviceExists) {
        throw createHttpError('Service not found', 404);
      }
      filter.service = service;
    }

    if (status === 'active') filter.isActive = true;
    else if (status === 'inactive') filter.isActive = false;

    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ name: regex }, { slug: regex }];
    }

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: order === 'asc' ? 1 : -1 };

    const [total, items] = await Promise.all([
      SubService.countDocuments(filter),
      SubService.find(filter)
        .select('_id name slug isActive service createdAt updatedAt')
        .populate('service', '_id name slug isActive')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
    ]);

    const totalPages = Math.ceil(total / limit) || 0;

    return {
      items,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  } catch (error) {
    if (error.statusCode) throw error;
    console.error('List sub-services error:', error);
    throw createHttpError('Internal Server Error', 500);
  }
};

const getPublicServices = async () => {
  try {
    const services = await Service.find({ isActive: true })
      .sort({ createdAt: -1 })
      .lean();
    const serviceIds = services.map((s) => s._id);

    const subServices = await SubService.find({
      service: { $in: serviceIds },
      isActive: true,
    })
      .sort({ createdAt: 1 })
      .lean();

    const subMap = new Map();
    for (const sub of subServices) {
      const key = sub.service.toString();
      if (!subMap.has(key)) subMap.set(key, []);
      subMap.get(key).push(sub);
    }

    return services.map((service) => ({
      service,
      subServices: subMap.get(service._id.toString()) || [],
    }));
  } catch (error) {
    console.error('Get public services error:', error);
    throw createHttpError('Internal Server Error', 500);
  }
};

const getPublicSubServices = async (serviceId) => {
  try {
    const service = await Service.findOne({
      _id: serviceId,
      isActive: true,
    }).lean();
    if (!service) {
      throw createHttpError('Service not found', 404);
    }

    const subServices = await SubService.find({
      service: service._id,
      isActive: true,
    })
      .sort({ createdAt: 1 })
      .lean();

    return { service, subServices };
  } catch (error) {
    if (error.statusCode) throw error;
    console.error('Get public sub-services error:', error);
    throw createHttpError('Internal Server Error', 500);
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
