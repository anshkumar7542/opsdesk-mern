import { Router } from 'express';
import {
  addIncidentNote,
  createIncident,
  deleteIncident,
  getIncidentById,
  getIncidentStats,
  listIncidents,
  updateIncident,
} from '../controllers/incidentController.js';
import {
  validateCreateIncident,
  validateNote,
  validateObjectId,
  validateUpdateIncident,
} from '../middleware/validate.js';

const router = Router();

// Note: /stats must be registered before /:id so Express doesn't treat "stats" as an ID
router.get('/stats', getIncidentStats);

router.get('/', listIncidents);
router.post('/', validateCreateIncident, createIncident);

router.get('/:id', validateObjectId, getIncidentById);
router.patch('/:id', validateObjectId, validateUpdateIncident, updateIncident);
router.delete('/:id', validateObjectId, deleteIncident);

router.post('/:id/notes', validateObjectId, validateNote, addIncidentNote);

export default router;

