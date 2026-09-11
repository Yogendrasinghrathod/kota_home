import Property from "../models/Property.js";
import User from "../models/User.js";
import Location from "../models/Location.js";
import Room from "../models/Room.js";
import Media from "../models/Media.js";
import { normalizePhone } from "../utils/phone.js";
import { getOrCreateFirebaseUser } from "../utils/firebasePhoneUser.js";

const ensureOwner = async ({ phone, name }) => {
  let owner = await User.findOne({ phone });

  if (!owner) {
    const uid = await getOrCreateFirebaseUser(phone);
    owner = await User.findOne({ firebaseUid: uid });

    if (!owner) {
      owner = await User.create({
        firebaseUid: uid,
        phone,
        name: name || undefined,
        role: "OWNER",
      });
    }
  }

  if (owner.role === "STUDENT") {
    owner.role = "OWNER";
  }

  if (name && !owner.name) {
    owner.name = name.trim();
  }

  await owner.save();
  return owner;
};

export const createAdminListing = async (req, res) => {
  try {
    const {
      ownerPhone,
      ownerName,
      name,
      type,
      gender,
      description,
      status,
      location,
      rooms,
      media,
    } = req.body;

    const phone = normalizePhone(ownerPhone);
    if (!phone) {
      return res.status(400).json({
        success: false,
        message: "Owner phone number is required",
      });
    }

    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Property name is required",
      });
    }

    if (!["PG", "HOSTEL"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Type must be PG or HOSTEL",
      });
    }

    if (!["MALE", "FEMALE", "COED"].includes(gender)) {
      return res.status(400).json({
        success: false,
        message: "Gender must be MALE, FEMALE, or COED",
      });
    }

    if (
      !location?.address ||
      !location?.area ||
      Number.isNaN(Number(location.latitude)) ||
      Number.isNaN(Number(location.longitude))
    ) {
      return res.status(400).json({
        success: false,
        message: "Location address, area, latitude, and longitude are required",
      });
    }

    const roomList = Array.isArray(rooms) ? rooms : [];
    if (roomList.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Add at least one room",
      });
    }

    for (const room of roomList) {
      if (
        Number(room.price) < 0 ||
        Number(room.sharing) < 1 ||
        Number(room.availability) < 0 ||
        Number.isNaN(Number(room.price)) ||
        Number.isNaN(Number(room.sharing)) ||
        Number.isNaN(Number(room.availability))
      ) {
        return res.status(400).json({
          success: false,
          message: "Each room needs a valid price, sharing, and availability",
        });
      }
    }

    const owner = await ensureOwner({
      phone,
      name: ownerName,
    });

    const property = await Property.create({
      owner: owner._id,
      name: name.trim(),
      type,
      gender,
      description: description?.trim() || undefined,
      status: status === "INACTIVE" ? "INACTIVE" : "ACTIVE",
    });

    const savedLocation = await Location.create({
      property: property._id,
      address: location.address.trim(),
      area: location.area.trim(),
      latitude: Number(location.latitude),
      longitude: Number(location.longitude),
    });

    const savedRooms = await Room.insertMany(
      roomList.map((room) => ({
        property: property._id,
        price: Number(room.price),
        sharing: Number(room.sharing),
        availability: Number(room.availability),
      }))
    );

    const mediaList = Array.isArray(media)
      ? media.filter((item) => item?.url && item?.type)
      : [];

    const savedMedia =
      mediaList.length > 0
        ? await Media.insertMany(
            mediaList.map((item, index) => ({
              property: property._id,
              type: item.type,
              url: item.url,
              publicId: item.publicId,
              resourceType: item.resourceType,
              isPrimary: Boolean(item.isPrimary) || index === 0,
            }))
          )
        : [];

    return res.status(201).json({
      success: true,
      message: "Property listing created",
      property,
      owner: {
        _id: owner._id,
        phone: owner.phone,
        name: owner.name,
        role: owner.role,
      },
      location: savedLocation,
      rooms: savedRooms,
      media: savedMedia,
    });
  } catch (error) {
    console.error("Create admin listing error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create listing",
    });
  }
};
