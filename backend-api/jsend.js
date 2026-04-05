// jsend.js
module.exports = {
	success: (data = null, message = 'Success') => {
		return {
			status: 'success',
			message,
			data,
		};
	},

	fail: (data = null, message = 'Fail') => {
		return {
			status: 'fail',
			message,
			data,
		};
	},

	error: (message = 'Internal Server Error', code = 500, data = null) => {
		return {
			status: 'error',
			message,
			code,
			data,
		};
	},
};
