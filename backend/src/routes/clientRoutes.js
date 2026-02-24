const express = require('express');
const auth = require('../middleware/auth');
const {
  createClient,
  getClients,
  updateClient,
  deleteClient
} = require('../controllers/clientController');

const router = express.Router();

router.use(auth);

router.post('/', createClient);
router.get('/', getClients);
router.put('/:id', updateClient);
router.delete('/:id', deleteClient);

module.exports = router;
