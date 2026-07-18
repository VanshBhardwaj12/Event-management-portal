// @desc  Upload a single image (event banner / profile avatar) and get back its URL
// @route POST /api/uploads
const uploadImage = (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No image file provided' });
    const url = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    res.status(201).json({ url });
  } catch (err) {
    next(err);
  }
};

module.exports = { uploadImage };
