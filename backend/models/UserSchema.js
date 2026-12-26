const mongoose = require('mongoose');

const userModel = mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      set: function (value) {
        return value.charAt(0).toUpperCase() + value.slice(1);
      },
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
    },
    type: {
      type: String,
      required: [true, 'Type is required'],
    },
  },
  {
    strict: false,
    timestamps: true,
  }
);

module.exports = mongoose.model('user', userModel);