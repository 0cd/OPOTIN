const ADMIN_TOKEN = process.env.ADMIN_TOKEN;

function requireAdminToken(req, res, next) {
  const token = req.get('X-Admin-Token');

  if (!token) {
    return res.status(401).json({ error: 'Missing X-Admin-Token header' });
  }

  if (token !== ADMIN_TOKEN) {
    return res.status(403).json({ error: 'Invalid API token' });
  }

  return next();
}

module.exports = requireAdminToken;
