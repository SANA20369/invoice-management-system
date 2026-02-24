const Client = require('../models/Client');

exports.createClient = async (req, res, next) => {
  try {
    const client = await Client.create({
      ...req.body,
      user: req.user
    });

    res.status(201).json(client);
  } catch (err) {
    next(err);
  }
};

exports.getClients = async (req, res, next) => {
  try {
    const clients = await Client.find({ user: req.user });
    res.json(clients);
  } catch (err) {
    next(err);
  }
};

exports.updateClient = async (req, res, next) => {
  try {
    const client = await Client.findOneAndUpdate(
      { _id: req.params.id, user: req.user },
      req.body,
      { new: true }
    );

    if (!client)
      return res.status(404).json({ message: "Client not found" });

    res.json(client);
  } catch (err) {
    next(err);
  }
};

exports.deleteClient = async (req, res, next) => {
  try {
    await Client.findOneAndDelete({
      _id: req.params.id,
      user: req.user
    });

    res.json({ message: "Client deleted successfully" });
  } catch (err) {
    next(err);
  }
};
