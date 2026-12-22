const { z } = require('zod');

const adminLoginSchema = z.object({
  email: z.string().trim().email('A valid email address is required.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

module.exports = { adminLoginSchema };
