import { createExchange, listExchanges, decideExchange, getAvailability, getExchangeSummary } from "../services/exchange.service.js";

// Express 4 requires rejected promises to be forwarded explicitly.
const handler = (action, message, status = 200) => async (req, res, next) => {
    try { res.status(status).json({ success: true, message, data: await action(req) }); }
    catch (error) { next(error); }
};
export const create = handler(req => createExchange(req.userId, req.body), "Exchange request submitted", 201);
export const list = handler(req => listExchanges(req.userId, req.validatedQuery), "Exchange requests retrieved");
export const decide = handler(req => decideExchange(req.validatedParams.id, req.userId, req.body.status), "Exchange decision saved");
export const availability = handler(req => getAvailability(req.validatedParams.equipmentId), "Availability retrieved");
export const summary = handler(req => getExchangeSummary(req.userId), "Dashboard summary retrieved");
