import api from "../axios.js";
import { cacheKeys, invalidateCache, setCache } from "../queryCache.js";

export const createAdminListing = async (payload) => {
  const response = await api.post("/admin/listings", payload);
  invalidateCache(cacheKeys.properties(), cacheKeys.feed());
  if (response.data?.property?._id) {
    setCache(cacheKeys.property(response.data.property._id), {
      property: response.data.property,
    });
  }
  return response.data;
};
