// Turns any error into a friendly JSON message (no raw server errors)
exports.notFound = (req, res, next) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

exports.errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message;

  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  } else if (err.code === 11000) {
    status = 409;
    message = 'This email or record already exists.';
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid ID or value provided.';
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Invalid request format.';
  } else if (!err.status) {
    console.error(err); // log real error for the developer
    status = 500;
    message = 'Something went wrong on our side. Please try again.';
  }
  res.status(status).json({ message });
};
