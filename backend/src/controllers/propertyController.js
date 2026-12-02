import mongoose from "mongoose";
import Property from "../models/Property.js";
import User from "../models/User.js";
import Location from "../models/Location.js";
import Room from "../models/Room.js";
import Media from "../models/Media.js";
import Review from "../models/Review.js";
import RoomAmenity from "../models/RoomAmenity.js";
import { destroyCloudinaryAssets } from "../utils/cloudinary.js";

export const createProperty = async (req, res) => {
  try {
    const { name, type, gender, description,status } = req.body;

    const user = await User.findOne({
      firebaseUid: req.user.uid,
    });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const property = await Property.create({
      owner: user._id,
      name,
      type,
      gender,
      description,
      status

    });

    return res.status(201).json({
      success: true,
      message: "Property created successfully",
      property,
    });
  } catch (error) {
    console.error("Create property error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create property",
    });
  }
};

export const getProperties = async (req, res) => {
  try {
    const user = await User.findOne({
      firebaseUid: req.user.uid,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const properties = await Property.find(
      user.role === "ADMIN" ? {} : { owner: user._id }
    )
      .populate("owner", "name phone")
      .sort({ createdAt: -1 })
      .lean();

    const propertyIds = properties.map((property) => property._id);

    const [locations, rooms, media] = await Promise.all([
      Location.find({ property: { $in: propertyIds } }).lean(),
      Room.find({ property: { $in: propertyIds } }).lean(),
      Media.find({
        property: { $in: propertyIds },
        type: "IMAGE",
      }).lean(),
    ]);

    const locationByProperty = new Map(
      locations.map((item) => [String(item.property), item])
    );

    const roomsByProperty = new Map();
    rooms.forEach((room) => {
      const key = String(room.property);
      const list = roomsByProperty.get(key) || [];
      list.push(room);
      roomsByProperty.set(key, list);
    });

    const imageByProperty = new Map();
    media.forEach((item) => {
      const key = String(item.property);
      const current = imageByProperty.get(key);
      if (!current || (item.isPrimary && !current.isPrimary)) {
        imageByProperty.set(key, item);
      }
    });

    const enriched = properties.map((property) => {
      const propertyId = String(property._id);
      const propertyRooms = roomsByProperty.get(propertyId) || [];
      const roomCount = propertyRooms.reduce(
        (sum, room) => sum + Number(room.availability || 0),
        0
      );

      return {
        ...property,
        area: locationByProperty.get(propertyId)?.area || "",
        address: locationByProperty.get(propertyId)?.address || "",
        image: imageByProperty.get(propertyId)?.url || null,
        ownerPhone: property.owner?.phone || "",
        ownerName: property.owner?.name || "",
        roomCount,
        roomTypes: propertyRooms.length,
      };
    });

    return res.status(200).json({
      success: true,
      count: enriched.length,
      properties: enriched,
    });
  } catch (error) {
    console.error("Get properties error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch properties",
    });
  }
};

const sharingLabel = (sharing) => {
  if (sharing === 1) return "Single Sharing";
  if (sharing === 2) return "Double Sharing";
  if (sharing === 3) return "Triple Sharing";
  return `${sharing} Sharing`;
};

const FEED_PAGE_SIZE = 7;
const FEED_MAX_PAGE_SIZE = 20;

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parsePositiveInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

// Paginated, server-side searched/filtered/sorted student feed.
// Query: page (1-based), limit (default 7), area, search, sort (default|price-asc|price-desc)
export const getStudentFeed = async (req, res) => {
  try {
    const page = parsePositiveInt(req.query.page, 1);
    const limit = Math.min(
      parsePositiveInt(req.query.limit, FEED_PAGE_SIZE),
      FEED_MAX_PAGE_SIZE
    );
    const area = String(req.query.area || "ALL").trim();
    const search = String(req.query.search || "").trim().slice(0, 100);
    const sort = ["price-asc", "price-desc"].includes(req.query.sort)
      ? req.query.sort
      : "default";

    const postMatch = {};
    if (area && area !== "ALL") postMatch.area = area;
    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");
      postMatch.$or = [{ name: regex }, { area: regex }, { address: regex }];
    }

    const sortStage =
      sort === "price-asc"
        ? { sortPrice: 1, createdAt: -1, _id: 1 }
        : sort === "price-desc"
          ? { sortPrice: -1, createdAt: -1, _id: 1 }
          : { createdAt: -1, _id: 1 };

    const pipeline = [
      { $match: { status: "ACTIVE" } },
      {
        $lookup: {
          from: Location.collection.name,
          localField: "_id",
          foreignField: "property",
          as: "location",
        },
      },
      {
        $lookup: {
          from: Room.collection.name,
          localField: "_id",
          foreignField: "property",
          as: "rooms",
        },
      },
      {
        $addFields: {
          area: { $ifNull: [{ $first: "$location.area" }, ""] },
          address: { $ifNull: [{ $first: "$location.address" }, ""] },
          roomsAvailable: { $sum: "$rooms.availability" },
          openRooms: {
            $filter: {
              input: "$rooms",
              as: "r",
              cond: { $gt: ["$$r.availability", 0] },
            },
          },
        },
      },
      {
        $addFields: {
          pool: {
            $cond: [{ $gt: [{ $size: "$openRooms" }, 0] }, "$openRooms", "$rooms"],
          },
        },
      },
      { $addFields: { price: { $min: "$pool.price" } } },
      {
        $addFields: {
          featuredRoom: {
            $first: {
              $filter: {
                input: "$pool",
                as: "r",
                cond: { $eq: ["$$r.price", "$price"] },
              },
            },
          },
          sortPrice: {
            $ifNull: [
              "$price",
              sort === "price-desc" ? -1 : Number.MAX_SAFE_INTEGER,
            ],
          },
        },
      },
      { $match: postMatch },
      { $sort: sortStage },
      {
        $facet: {
          items: [
            { $skip: (page - 1) * limit },
            { $limit: limit },
            {
              $project: {
                name: 1,
                area: 1,
                address: 1,
                price: 1,
                roomsAvailable: 1,
                featuredRoom: { _id: 1, sharing: 1 },
              },
            },
          ],
          total: [{ $count: "count" }],
        },
      },
    ];

    const [result] = await Property.aggregate(pipeline);
    const items = result?.items || [];
    const total = result?.total?.[0]?.count || 0;
    const totalPages = Math.max(1, Math.ceil(total / limit));

    // Only load media/amenities for the properties on this page
    const propertyIds = items.map((item) => item._id);
    const featuredRoomIds = items
      .map((item) => item.featuredRoom?._id)
      .filter(Boolean);

    const [media, roomAmenities] = await Promise.all([
      Media.find({ property: { $in: propertyIds }, type: "IMAGE" }).lean(),
      RoomAmenity.find({ room: { $in: featuredRoomIds } })
        .populate("amenity", "name")
        .lean(),
    ]);

    const imageByProperty = new Map();
    media.forEach((item) => {
      const key = String(item.property);
      const current = imageByProperty.get(key);
      if (!current || (item.isPrimary && !current.isPrimary)) {
        imageByProperty.set(key, item);
      }
    });

    const amenitiesByRoom = new Map();
    roomAmenities.forEach((item) => {
      const names = amenitiesByRoom.get(String(item.room)) || [];
      if (item.amenity?.name) names.push(item.amenity.name);
      amenitiesByRoom.set(String(item.room), names);
    });

    const listings = items.map((item) => {
      const featuredRoom = item.featuredRoom;
      const amenityNames = featuredRoom
        ? amenitiesByRoom.get(String(featuredRoom._id)) || []
        : [];
      const hasAc = amenityNames.some((name) => {
        const normalized = name.toLowerCase();
        return normalized.includes("ac") && !normalized.includes("non");
      });

      return {
        propertyId: item._id,
        roomId: featuredRoom?._id || null,
        name: item.name,
        image: imageByProperty.get(String(item._id))?.url || null,
        area: item.area || "",
        address: item.address || "",
        sharing: featuredRoom ? sharingLabel(featuredRoom.sharing) : null,
        acLabel: hasAc ? "AC" : "Non-AC",
        price: item.price ?? null,
        roomsAvailable: item.roomsAvailable || 0,
      };
    });

    return res.status(200).json({
      success: true,
      listings,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasPrevPage: page > 1,
        hasNextPage: page < totalPages,
      },
    });
  } catch (error) {
    console.error("Get student feed error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch listings",
    });
  }
};

// Area filter pills / "Popular Areas" (independent of the current page)
export const getFeedAreas = async (_req, res) => {
  try {
    const grouped = await Location.aggregate([
      {
        $lookup: {
          from: Property.collection.name,
          localField: "property",
          foreignField: "_id",
          as: "prop",
        },
      },
      { $match: { "prop.status": "ACTIVE", area: { $ne: "" } } },
      {
        $group: {
          _id: "$area",
          count: { $sum: 1 },
          properties: { $push: "$property" },
        },
      },
      { $sort: { count: -1, _id: 1 } },
    ]);

    const allIds = grouped.flatMap((group) => group.properties);
    const images = await Media.aggregate([
      { $match: { property: { $in: allIds }, type: "IMAGE" } },
      { $sort: { isPrimary: -1 } },
      { $group: { _id: "$property", url: { $first: "$url" } } },
    ]);
    const imageByProperty = new Map(images.map((i) => [String(i._id), i.url]));

    const areas = grouped.map((group) => {
      const firstWithImage = group.properties.find((id) =>
        imageByProperty.has(String(id))
      );
      return {
        area: group._id,
        count: group.count,
        image: firstWithImage ? imageByProperty.get(String(firstWithImage)) : null,
      };
    });

    return res.status(200).json({ success: true, areas });
  } catch (error) {
    console.error("Get feed areas error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch areas",
    });
  }
};

export const getPropertyById = async (req, res) => {
  try {
    const { propertyId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(propertyId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property id",
      });
    }

    const property = await Property.findById(propertyId)
    .populate("owner", "firebaseUid name phone");

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    if (property.status === "INACTIVE") {
      const viewer = await User.findOne({ firebaseUid: req.user.uid });
      const isOwner =
        viewer && property.owner?._id?.toString() === viewer._id.toString();
      const isAdmin = viewer?.role === "ADMIN";

      if (!isOwner && !isAdmin) {
        return res.status(404).json({
          success: false,
          message: "Property not found",
        });
      }
    }

    return res.status(200).json({
      success: true,
      property,
    });
  } catch (error) {
    console.error("Get property error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch property",
    });
  }
};

export const updatePropertyStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["ACTIVE", "INACTIVE"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be ACTIVE or INACTIVE",
      });
    }

    req.property.status = status;
    await req.property.save();

    return res.status(200).json({
      success: true,
      message: `Property marked ${status.toLowerCase()}`,
      property: req.property,
    });
  } catch (error) {
    console.error("Update property status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update property status",
    });
  }
};

export const deleteProperty = async (req, res) => {
  try {
    const propertyId = req.property._id;

    const rooms = await Room.find({ property: propertyId }).select("_id");
    const roomIds = rooms.map((room) => room._id);
    const media = await Media.find({ property: propertyId }).lean();

    await destroyCloudinaryAssets(media);

    await Promise.all([
      RoomAmenity.deleteMany({ room: { $in: roomIds } }),
      Media.deleteMany({ property: propertyId }),
      Room.deleteMany({ property: propertyId }),
      Location.deleteMany({ property: propertyId }),
      Review.deleteMany({ property: propertyId }),
      Property.deleteOne({ _id: propertyId }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Property deleted successfully",
    });
  } catch (error) {
    console.error("Delete property error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete property",
    });
  }
};