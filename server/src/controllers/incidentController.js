import Incident, { SEVERITY_VALUES, STATUS_VALUES } from '../models/Incident.js';
import { createHttpError } from '../middleware/validate.js';

const SORT_MAP = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  updated: { updatedAt: -1 },
};

const SEVERITY_RANK = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

/**
 * Escapes special regex characters to prevent regex injection or invalid patterns.
 */
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * GET /api/incidents
 * Returns paginated incidents with optional search, filters, and sorting.
 */
export async function listIncidents(req, res, next) {
  try {
    const {
      search = '',
      status = '',
      severity = '',
      service = '',
      environment = '',
      sort = 'newest',
      page = '1',
      limit = '20',
    } = req.query;

    const filter = {};

    if (status && STATUS_VALUES.includes(status)) {
      filter.status = status;
    }

    if (severity && SEVERITY_VALUES.includes(severity)) {
      filter.severity = severity;
    }

    if (service && typeof service === 'string' && service.trim()) {
      filter.service = { $regex: `^${escapeRegex(service.trim())}$`, $options: 'i' };
    }

    if (environment && ['production', 'staging', 'development'].includes(environment)) {
      filter.environment = environment;
    }

    if (typeof search === 'string' && search.trim()) {
      const safe = escapeRegex(search.trim());
      const rx = { $regex: safe, $options: 'i' };
      filter.$or = [
        { key: rx },
        { title: rx },
        { description: rx },
        { service: rx },
        { assignee: rx },
        { tags: rx },
      ];
    }

    const parsedPage = Math.max(1, Number.parseInt(page, 10) || 1);
    const parsedLimit = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 20));
    const skip = (parsedPage - 1) * parsedLimit;

    let items;
    const total = await Incident.countDocuments(filter);

    if (sort === 'severity') {
      // Use aggregation so critical > high > medium > low sorts accurately
      const pipeline = [
        { $match: filter },
        {
          $addFields: {
            severityRank: {
              $switch: {
                branches: [
                  { case: { $eq: ['$severity', 'critical'] }, then: SEVERITY_RANK.critical },
                  { case: { $eq: ['$severity', 'high'] }, then: SEVERITY_RANK.high },
                  { case: { $eq: ['$severity', 'medium'] }, then: SEVERITY_RANK.medium },
                  { case: { $eq: ['$severity', 'low'] }, then: SEVERITY_RANK.low },
                ],
                default: 0,
              },
            },
          },
        },
        { $sort: { severityRank: -1, createdAt: -1 } },
        { $skip: skip },
        { $limit: parsedLimit },
        { $project: { severityRank: 0 } },
      ];
      items = await Incident.aggregate(pipeline);
    } else {
      const sortOrder = SORT_MAP[sort] || SORT_MAP.newest;
      items = await Incident.find(filter)
        .sort(sortOrder)
        .skip(skip)
        .limit(parsedLimit)
        .lean();
    }

    const totalPages = Math.max(1, Math.ceil(total / parsedLimit));

    res.json({
      success: true,
      data: items,
      pagination: {
        page: parsedPage,
        limit: parsedLimit,
        total,
        totalPages,
        hasNext: parsedPage < totalPages,
        hasPrev: parsedPage > 1,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/incidents/stats
 * Returns aggregated dashboard metrics using a single MongoDB $facet query.
 */
export async function getIncidentStats(req, res, next) {
  try {
    const [result] = await Incident.aggregate([
      {
        $facet: {
          totals: [{ $count: 'count' }],
          byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
          bySeverity: [{ $group: { _id: '$severity', count: { $sum: 1 } } }],
          byService: [
            { $group: { _id: '$service', count: { $sum: 1 } } },
            { $sort: { count: -1, _id: 1 } },
          ],
          criticalActive: [
            {
              $match: {
                severity: 'critical',
                status: { $in: ['open', 'investigating'] },
              },
            },
            { $count: 'count' },
          ],
          recentCritical: [
            {
              $match: {
                severity: { $in: ['critical', 'high'] },
                status: { $in: ['open', 'investigating'] },
              },
            },
            { $sort: { createdAt: -1 } },
            { $limit: 4 },
            {
              $project: {
                key: 1,
                title: 1,
                service: 1,
                severity: 1,
                status: 1,
                assignee: 1,
                environment: 1,
                createdAt: 1,
              },
            },
          ],
        },
      },
    ]);

    const total = result?.totals?.[0]?.count ?? 0;

    const statusCounts = STATUS_VALUES.reduce((acc, s) => {
      acc[s] = 0;
      return acc;
    }, {});
    for (const entry of result?.byStatus ?? []) {
      if (entry._id in statusCounts) {
        statusCounts[entry._id] = entry.count;
      }
    }

    const severityCounts = SEVERITY_VALUES.reduce((acc, s) => {
      acc[s] = 0;
      return acc;
    }, {});
    for (const entry of result?.bySeverity ?? []) {
      if (entry._id in severityCounts) {
        severityCounts[entry._id] = entry.count;
      }
    }

    const resolvedCount = statusCounts.resolved + statusCounts.closed;
    const activeCount = statusCounts.open + statusCounts.investigating;
    const resolutionRate = total > 0 ? Math.round((resolvedCount / total) * 100) : 0;

    res.json({
      success: true,
      data: {
        total,
        active: activeCount,
        criticalActive: result?.criticalActive?.[0]?.count ?? 0,
        resolved: resolvedCount,
        resolutionRate,
        byStatus: statusCounts,
        bySeverity: severityCounts,
        services: (result?.byService ?? []).map((item) => ({
          name: item._id,
          count: item.count,
        })),
        recentCritical: result?.recentCritical ?? [],
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/incidents/:id
 * Returns a single incident by MongoDB ObjectId.
 */
export async function getIncidentById(req, res, next) {
  try {
    const incident = await Incident.findById(req.params.id).lean();
    if (!incident) {
      return next(createHttpError(404, 'Incident not found'));
    }

    return res.json({
      success: true,
      data: incident,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/incidents
 * Creates a new incident and records an initial system timeline entry.
 */
export async function createIncident(req, res, next) {
  try {
    const payload = req.validatedBody;
    const incident = new Incident({
      ...payload,
      notes: [
        {
          author: payload.assignee !== 'Unassigned' ? payload.assignee : 'System',
          message: `Incident created in ${payload.environment} with ${payload.severity} severity.`,
          type: 'system',
        },
      ],
    });

    const saved = await incident.save();

    res.status(201).json({
      success: true,
      message: 'Incident created successfully',
      data: saved,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/incidents/:id
 * Updates fields on an incident and automatically logs status transitions.
 */
export async function updateIncident(req, res, next) {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return next(createHttpError(404, 'Incident not found'));
    }

    const previousStatus = incident.status;
    const previousSeverity = incident.severity;
    const updates = req.validatedBody;

    Object.assign(incident, updates);

    if (updates.status && updates.status !== previousStatus) {
      incident.notes.push({
        author: updates.assignee || incident.assignee || 'System',
        message: `Status changed from ${previousStatus} to ${updates.status}.`,
        type: 'status_change',
      });
    }

    if (updates.severity && updates.severity !== previousSeverity) {
      incident.notes.push({
        author: updates.assignee || incident.assignee || 'System',
        message: `Severity updated from ${previousSeverity} to ${updates.severity}.`,
        type: 'system',
      });
    }

    const saved = await incident.save();

    return res.json({
      success: true,
      message: 'Incident updated successfully',
      data: saved,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/incidents/:id/notes
 * Appends a comment/resolution note to an incident's activity timeline.
 */
export async function addIncidentNote(req, res, next) {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return next(createHttpError(404, 'Incident not found'));
    }

    incident.notes.push(req.validatedNote);
    const saved = await incident.save();

    return res.status(201).json({
      success: true,
      message: 'Note added successfully',
      data: saved,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * DELETE /api/incidents/:id
 * Permanently removes an incident record.
 */
export async function deleteIncident(req, res, next) {
  try {
    const deleted = await Incident.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return next(createHttpError(404, 'Incident not found'));
    }

    return res.json({
      success: true,
      message: 'Incident deleted successfully',
      data: { id: deleted._id, key: deleted.key },
    });
  } catch (err) {
    return next(err);
  }
}

