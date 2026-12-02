const { Enquiry, EnquiryNote, Product, User } = require('../models');
const { success, error } = require('../utils/apiResponse');
const { Op } = require('sequelize');

const submit = async (req, res, next) => {
  try {
    const { name, phone, email, product_id, message } = req.body;
    if (!name || !phone) return error(res, 'Name and phone are required', 400);

    const enquiry = await Enquiry.create({
      name, phone,
      email: email || null,
      product_id: product_id || null,
      message: message || null,
    });
    req.app.get('io').emit('enquiry:created', { id: enquiry.id, name });
    return success(res, enquiry, 'Enquiry submitted successfully', 201);
  } catch (err) {
    next(err);
  }
};

const getAll = async (req, res, next) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 20);
    const where = {};
    if (req.query.status) where.status = req.query.status;
    if (req.query.search) {
      const q = `%${req.query.search}%`;
      where[Op.or] = [{ name: { [Op.like]: q } }, { phone: { [Op.like]: q } }];
    }

    const { count, rows } = await Enquiry.findAndCountAll({
      where,
      include: [{ model: Product, attributes: ['id', 'name', 'sku'] }],
      order: [['created_at', 'DESC']],
      limit,
      offset: (page - 1) * limit,
    });
    return success(res, { enquiries: rows, pagination: { total: count, page, limit, pages: Math.ceil(count / limit) } });
  } catch (err) {
    next(err);
  }
};

const getOne = async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findByPk(req.params.id, {
      include: [
        { model: Product, attributes: ['id', 'name', 'sku'] },
        { model: EnquiryNote, include: [{ model: User, attributes: ['id', 'name'] }], order: [['created_at', 'ASC']] },
      ],
    });
    if (!enquiry) return error(res, 'Enquiry not found', 404);
    return success(res, enquiry);
  } catch (err) {
    next(err);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findByPk(req.params.id);
    if (!enquiry) return error(res, 'Enquiry not found', 404);

    const { status } = req.body;
    if (!['new', 'in_progress', 'resolved', 'closed'].includes(status)) {
      return error(res, 'Invalid status value', 400);
    }
    await enquiry.update({ status });
    return success(res, enquiry, 'Status updated');
  } catch (err) {
    next(err);
  }
};

const addNote = async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findByPk(req.params.id);
    if (!enquiry) return error(res, 'Enquiry not found', 404);

    const { note } = req.body;
    if (!note) return error(res, 'Note text is required', 400);

    const created = await EnquiryNote.create({ enquiry_id: req.params.id, user_id: req.user.id, note });
    return success(res, created, 'Note added', 201);
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findByPk(req.params.id);
    if (!enquiry) return error(res, 'Enquiry not found', 404);
    await enquiry.destroy();
    return success(res, null, 'Enquiry deleted');
  } catch (err) {
    next(err);
  }
};

module.exports = { submit, getAll, getOne, updateStatus, addNote, remove };
