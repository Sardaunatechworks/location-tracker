const UserLocation = require('../models/UserLocation');
const { getIO } = require('../socket/socketHandler');

// ─── POST /api/location/update ────────────────────────────────────────────────
const updateLocation = async (req, res) => {
  try {
    const { userId, latitude, longitude, deviceType, color, speed, heading } = req.body;

    // ── Strict Validation ─────────────────────────────────────────────────────
    const errors = [];

    if (!userId || typeof userId !== 'string' || userId.trim() === '') {
      errors.push('userId is required and must be a non-empty string.');
    }

    if (latitude === undefined || latitude === null) {
      errors.push('latitude is required.');
    } else if (typeof latitude !== 'number' || isNaN(latitude)) {
      errors.push('latitude must be a valid number.');
    } else if (latitude < -90 || latitude > 90) {
      errors.push('latitude must be between -90 and 90.');
    }

    if (longitude === undefined || longitude === null) {
      errors.push('longitude is required.');
    } else if (typeof longitude !== 'number' || isNaN(longitude)) {
      errors.push('longitude must be a valid number.');
    } else if (longitude < -180 || longitude > 180) {
      errors.push('longitude must be between -180 and 180.');
    }

    if (errors.length > 0) {
      return res.status(400).json({ success: false, errors });
    }

    const sanitizedUserId = userId.trim();
    const now = new Date();

    const updatePayload = {
      userId: sanitizedUserId,
      latitude,
      longitude,
      lastUpdated: now,
    };

    if (deviceType !== undefined) updatePayload.deviceType = deviceType;
    if (color !== undefined) updatePayload.color = color;
    if (speed !== undefined) updatePayload.speed = speed;
    if (heading !== undefined) updatePayload.heading = heading;

    // ── Upsert: create if not exists, update if exists ────────────────────────
    const updatedUser = await UserLocation.findOneAndUpdate(
      { userId: sanitizedUserId },
      updatePayload,
      {
        new: true,        // return the updated document
        upsert: true,     // create if not found
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    // ── Emit Socket.IO event to ALL connected clients ─────────────────────────
    const io = getIO();
    io.emit('locationUpdated', {
      userId: updatedUser.userId,
      latitude: updatedUser.latitude,
      longitude: updatedUser.longitude,
      deviceType: updatedUser.deviceType,
      color: updatedUser.color,
      speed: updatedUser.speed,
      heading: updatedUser.heading,
      lastUpdated: updatedUser.lastUpdated,
    });

    return res.status(200).json({
      success: true,
      message: 'Location updated successfully.',
      data: {
        userId: updatedUser.userId,
        latitude: updatedUser.latitude,
        longitude: updatedUser.longitude,
        deviceType: updatedUser.deviceType,
        color: updatedUser.color,
        speed: updatedUser.speed,
        heading: updatedUser.heading,
        lastUpdated: updatedUser.lastUpdated,
      },
    });
  } catch (error) {
    console.error('❌ updateLocation error:', error.message);
    return res.status(500).json({ success: false, error: 'Internal server error.' });
  }
};

// ─── GET /api/location/all ────────────────────────────────────────────────────
const getAllLocations = async (req, res) => {
  try {
    const locations = await UserLocation.find({}).sort({ lastUpdated: -1 });
    return res.status(200).json({
      success: true,
      count: locations.length,
      data: locations,
    });
  } catch (error) {
    console.error('❌ getAllLocations error:', error.message);
    return res.status(500).json({ success: false, error: 'Internal server error.' });
  }
};

module.exports = { updateLocation, getAllLocations };
