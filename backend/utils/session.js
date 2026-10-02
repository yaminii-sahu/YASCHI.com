/**
 * Session resolution utility
 * Supports guest sessions, persistent cart/wishlist sync across devices,
 * and authenticated user identification.
 */

function getSessionId(req) {
    if (req.user && req.user.id) {
        return `user_${req.user.id}`;
    }
    const headerSession = req.headers['x-session-id'];
    if (headerSession && typeof headerSession === 'string' && headerSession.trim()) {
        return headerSession.trim();
    }
    const querySession = req.query && req.query.sessionId;
    if (querySession && typeof querySession === 'string' && querySession.trim()) {
        return querySession.trim();
    }
    return 'guest_default_session';
}

function getUserId(req) {
    return req.user ? req.user.id : null;
}

module.exports = {
    getSessionId,
    getUserId
};
