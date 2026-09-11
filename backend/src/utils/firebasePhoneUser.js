import { firebaseAuth } from "../config/firebaseAdmin.js";

export const getOrCreateFirebaseUser = async (phone) => {
  try {
    const existing = await firebaseAuth.getUserByPhoneNumber(phone);
    return existing.uid;
  } catch (error) {
    if (error.code !== "auth/user-not-found") {
      throw error;
    }
  }

  const uid = `phone-${phone.replace(/\D/g, "")}`;

  try {
    await firebaseAuth.createUser({ uid, phoneNumber: phone });
    return uid;
  } catch (error) {
    if (error.code === "auth/uid-already-exists") {
      await firebaseAuth.updateUser(uid, { phoneNumber: phone });
      return uid;
    }
    throw error;
  }
};
