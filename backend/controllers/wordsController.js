const db = require('../models');
const Word = db.Word;

exports.list = async (req, res) => {
  try {
    const words = await Word.findAll({ order: [['id','ASC']] });
    res.json(words);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.get = async (req, res) => {
  try {
    const w = await Word.findByPk(req.params.id);
    if (!w) return res.status(404).json({ error: 'No encontrado' });
    res.json(w);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const newW = await Word.create(req.body);
    res.status(201).json(newW);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const w = await Word.findByPk(req.params.id);
    if (!w) return res.status(404).json({ error: 'No encontrado' });
    await w.update(req.body);
    res.json(w);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const w = await Word.findByPk(req.params.id);
    if (!w) return res.status(404).json({ error: 'No encontrado' });
    await w.destroy();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};