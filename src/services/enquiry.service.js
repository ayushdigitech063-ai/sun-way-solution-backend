const Enquiry = require('../models/enquiry.model');

const createEnquiry = async (data) => {
  const enquiry = await Enquiry.create(data);
  return enquiry;
};

const getEnquiries = async () => {
  const enquiries = await Enquiry.find().sort({ createdAt: -1 });
  return enquiries;
};

module.exports = { createEnquiry, getEnquiries };
