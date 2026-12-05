// Creates an error with an HTTP status code: throw httpError(400, 'Message')
module.exports = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};
