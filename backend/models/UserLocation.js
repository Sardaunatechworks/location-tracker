const mongoose = require('mongoose');

const UserLocationSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: [true, 'userId is required'],
      unique: true,
      trim: true,
      index: true,
    },
    latitude: {
      type: Number,
      required: [true, 'latitude is required'],
      min: [-90, 'latitude must be between -90 and 90'],
      max: [90, 'latitude must be between -90 and 90'],
    },
    longitude: {
      type: Number,
      required: [true, 'longitude is required'],
      min: [-180, 'longitude must be between -180 and 180'],
      max: [180, 'longitude must be between -180 and 180'],
    },
    deviceType: {
      type: String,
      enum: ['pedestrian', 'car', 'drone', 'plane', 'ship', 'default'],
      default: 'default',
    },
    color: {
      type: String,
      default: '#00f5a0',
    },
    speed: {
      type: Number,
      default: 0,
    },
    heading: {
      type: Number,
      default: 0,
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
  },
  {
    collection: 'UserLocation',
    versionKey: false,
  }
);

module.exports = mongoose.model('UserLocation', UserLocationSchema);
