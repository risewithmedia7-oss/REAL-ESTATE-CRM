import jwt from 'jsonwebtoken';

export const buildAuthPayload = (account, type) => ({
  userId: account._id.toString(),
  id: account._id.toString(),
  email: account.email,
  role: account.role,
  type,
  companyId: account.companyId ? account.companyId.toString() : null,
});

export const signAuthToken = (account, type, options = {}) => {
  const payload = buildAuthPayload(account, type);
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: options.expiresIn || '24h',
  });
};

export default {
  buildAuthPayload,
  signAuthToken,
};
