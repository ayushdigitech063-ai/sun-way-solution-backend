const { z } = require('zod');

const nameSchema = z
  .string()
  .trim()
  .min(1, 'Name is required.')
  .max(100, 'Name must be at most 100 characters.');

const subServiceItemSchema = z.object({
  name: nameSchema,
});

const createServiceSchema = z.object({
  name: nameSchema,
  subServices: z.array(subServiceItemSchema).optional(),
});

const addSubServicesSchema = z.object({
  subServices: z
    .array(subServiceItemSchema)
    .min(1, 'At least one sub-service is required.'),
});

const serviceIdParamSchema = z.object({
  serviceId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid serviceId format.'),
});

const listSubServicesQuerySchema = z.object({
  page: z.coerce.number().int().min(1, 'Page must be at least 1.').default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1, 'Limit must be at least 1.')
    .max(100, 'Limit must be at most 100.')
    .default(10),
  search: z.string().trim().optional(),
  service: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid service id format.')
    .optional(),
  status: z.enum(['active', 'inactive', 'all']).default('all'),
  sortBy: z.enum(['createdAt', 'name']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
});

module.exports = {
  createServiceSchema,
  addSubServicesSchema,
  serviceIdParamSchema,
  listSubServicesQuerySchema,
};
