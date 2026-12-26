const bookingSchema = require('../models/BookingSchema');
const propertySchema = require('../models/PropertySchema');
const userSchema = require('../models/UserSchema');

const addPropertyController = async (req, res) => {
  try {
    let images = [];
    if (req.files) {
      images = req.files.map((file) => ({
        filename: file.filename,
        path: `/uploads/${file.filename}`,
      }));
    }

    const user = await userSchema.findById({ _id: req.body.userId });
    const newPropertyData = new propertySchema({
      ...req.body,
      propertyImage: images,
      ownerId: user._id,
      ownerName: user.name,
      isAvailable: 'Available',
    });

    await newPropertyData.save();

    return res.status(200).send({
      success: true,
      message: 'New Property has been stored',
    });
  } catch (error) {
    console.log('Error in addPropertyController:', error);
    return res.status(500).send({
      success: false,
      message: error.message,
    });
  }
};

const getAllOwnerPropertiesController = async (req, res) => {
  const { userId } = req.body;
  try {
    const getAllProperties = await propertySchema.find({});
    const updatedProperties = getAllProperties.filter(
      (property) => property.ownerId && property.ownerId.toString() === String(userId)
    );
    return res.status(200).send({
      success: true,
      data: updatedProperties,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .send({ message: 'Internal server error', success: false });
  }
};

const deletePropertyController = async (req, res) => {
  const propertyId = req.params.propertyid;
  try {
    await propertySchema.findByIdAndDelete({ _id: propertyId });
    return res.status(200).send({
      success: true,
      message: 'The property is deleted',
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .send({ message: 'Internal server error', success: false });
  }
};

const updatePropertyController = async (req, res) => {
  const { propertyid } = req.params;
  try {
    await propertySchema.findByIdAndUpdate(
      { _id: propertyid },
      {
        ...req.body,
        ownerId: req.body.userId,
      },
      { new: true }
    );

    return res.status(200).send({
      success: true,
      message: 'Property updated successfully.',
    });
  } catch (error) {
    console.error('Error updating property:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update property.',
    });
  }
};

const getAllBookingsController = async (req, res) => {
  const { userId } = req.body;
  try {
    const getAllBookings = await bookingSchema.find();
    const updatedBookings = getAllBookings.filter(
      (booking) => booking.ownerID && booking.ownerID.toString() === String(userId)
    );
    return res.status(200).send({
      success: true,
      data: updatedBookings,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .send({ message: 'Internal server error', success: false });
  }
};

const handleAllBookingstatusController = async (req, res) => {
  const { bookingId, propertyId, status } = req.body;
  try {
    await bookingSchema.findByIdAndUpdate(
      { _id: bookingId },
      { bookingStatus: status },
      { new: true }
    );

    await propertySchema.findByIdAndUpdate(
      { _id: propertyId },
      { isAvailable: status === 'booked' ? 'Unavailable' : 'Available' },
      { new: true }
    );

    return res.status(200).send({
      success: true,
      message: `changed the status of property to ${status}`,
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .send({ message: 'Internal server error', success: false });
  }
};

module.exports = {
  addPropertyController,
  getAllOwnerPropertiesController,
  deletePropertyController,
  updatePropertyController,
  getAllBookingsController,
  handleAllBookingstatusController,
};