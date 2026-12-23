const { z } = require('zod');

const createEnquirySchema = z.object({
  name: z.string().trim().min(1, 'Name is required.'),
  email: z.string().trim().email('A valid email address is required.'),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{10,15}$/, 'A valid phone number is required.'),
  message: z
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters.'),
});

module.exports = { createEnquirySchema };
