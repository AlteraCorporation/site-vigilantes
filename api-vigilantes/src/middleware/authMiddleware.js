const jwt = require('jsonwebtoken');

const authMiddleware = (allowedRoles = []) => {
  return (req, res, next) => {
    // const token = req.headers.authorization?.split(' ')[1];

    // if (!token) return res.status(401).json({ error: 'Token não fornecido' });

    try {
    //   const decoded = jwt.verify(token, process.env.JWT_SECRET);
    //   req.user = decoded;

    //   if (allowedRoles.length && !allowedRoles.includes(decoded.role)) {
    //     return res.status(403).json({ error: 'Acesso negado para este perfil' });
    //   }

      next();
    } catch (err) {
      return res.status(401).json({ error: 'Token inválido' });
    }
  };
};

module.exports = authMiddleware;