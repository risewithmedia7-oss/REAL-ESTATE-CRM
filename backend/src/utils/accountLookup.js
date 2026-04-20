export const resolveUniqueAccountByEmail = async (Model, email) => {
  const normalizedEmail = String(email || '').trim().toLowerCase();

  if (!normalizedEmail) {
    return { account: null, ambiguous: false, normalizedEmail };
  }

  const matches = await Model.find({ email: normalizedEmail }).sort({ createdAt: -1 }).limit(2);

  if (matches.length === 0) {
    return { account: null, ambiguous: false, normalizedEmail };
  }

  if (matches.length > 1) {
    return { account: null, ambiguous: true, normalizedEmail };
  }

  return {
    account: matches[0],
    ambiguous: false,
    normalizedEmail,
  };
};

export default {
  resolveUniqueAccountByEmail,
};
