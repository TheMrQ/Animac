const Joi = require('joi');

/**
 * Schema for updating anime by a specific season and year.
 */
const updateBySeasonSchema = {
  body: Joi.object({
    season: Joi.string().valid('spring', 'summer', 'fall', 'winter').required(),
    year: Joi.number().integer().min(1900).max(2100).required(),
  }),
};

module.exports = {
  updateBySeasonSchema,
};
