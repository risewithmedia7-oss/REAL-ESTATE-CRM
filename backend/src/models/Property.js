import mongoose from 'mongoose';

const propertySchema = new mongoose.Schema(
  {
    // Basic Information
    title: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['House', 'Land', 'Apartment', 'Commercial', 'Villa', 'Townhouse', 'Office'],
      required: true,
      index: true,
    },
    price: {
      type: Number,
      required: true,
      index: true,
    },
    location: {
      type: String,
      required: true,
      index: true,
    },
    bedrooms: {
      type: Number,
      default: 0,
    },
    bathrooms: {
      type: Number,
      default: 0,
    },
    sqft: {
      type: Number,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    features: [String],
    phone: {
      type: String,
      required: true,
    },
    images: [String],
    image: String,

    // Multi-tenant
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
      index: true,
    },

    // Property Status & Availability
    status: {
      type: String,
      enum: ['Available', 'Sold', 'Pending', 'Rented', 'Under Maintenance'],
      default: 'Available',
      index: true,
    },
    area: {
      type: String,
      default: '',
    },

    // NEW: Inventory Management
    inventory: {
      totalUnits: {
        type: Number,
        default: 1,
      },
      availableUnits: {
        type: Number,
        default: 1,
      },
      soldUnits: {
        type: Number,
        default: 0,
      },
      rentedUnits: {
        type: Number,
        default: 0,
      },
    },

    // NEW: Amenities & Features
    amenities: {
      parking: Boolean,
      swimmingPool: Boolean,
      garden: Boolean,
      gym: Boolean,
      security24x7: Boolean,
      internetConnectivity: Boolean,
      powerBackup: Boolean,
      waterSupply: Boolean,
      communityHall: Boolean,
      childplayground: Boolean,
      elevator: Boolean,
      ramp: Boolean,
      customAmenities: [String],
    },

    // NEW: Property Details for Real Estate
    yearBuilt: Number,
    lastRenovated: Date,
    propertyAge: Number, // in years
    facing: {
      type: String,
      enum: ['North', 'South', 'East', 'West', 'Northeast', 'Northwest', 'Southeast', 'Southwest'],
    },
    floorNumber: Number,
    totalFloors: Number,

    // NEW: Legal & Documentation
    propertyDocumentation: {
      ownershipType: {
        type: String,
        enum: ['Freehold', 'Leasehold', 'Co-operative'],
      },
      registrationNumber: String,
      registrationDate: Date,
      plotNumber: String,
      areaInSquareMeter: Number,
    },

    // NEW: Financial Information
    financialInfo: {
      maintenanceCost: Number,
      propertyTax: Number,
      bookValue: Number,
      marketValue: Number,
      mortgageBalance: Number,
    },

    // NEW: Contact & Ownership
    owner: {
      name: String,
      email: String,
      phone: String,
    },
    propertyManager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },

    // NEW: Leasing Information
    leaseInfo: {
      isAvailableForLease: Boolean,
      leaseStartDate: Date,
      leaseEndDate: Date,
      mongoExpectedLeaseValue: Number,
    },

    // NEW: Location Details
    addressDetails: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String,
      latitude: Number,
      longitude: Number,
    },

    // NEW: Lead Source
    source: {
      type: String,
      enum: ['Direct Owner', 'Agent', 'Online Portal', 'Auction', 'Investment', 'Other'],
      default: 'Direct Owner',
      index: true,
    },

    // NEW: Tags for Organization
    tags: [String],

    // NEW: Custom Fields
    customFields: mongoose.Schema.Types.Mixed,

    // Multi-tenant composite index
    _tenantIndex: {
      type: String,
      default: function () {
        return `${this.companyId}:${this._id}`;
      },
    },
  },
  { timestamps: true }
);

// Compound indexes for multi-tenant queries and performance
propertySchema.index({ companyId: 1, status: 1 });
propertySchema.index({ companyId: 1, type: 1 });
propertySchema.index({ companyId: 1, location: 1 });
propertySchema.index({ companyId: 1, createdAt: -1 });
propertySchema.index({ companyId: 1, 'inventory.availableUnits': 1 });

// Virtuals for convenience
propertySchema.virtual('occupancyRate').get(function () {
  if (this.inventory && this.inventory.totalUnits > 0) {
    const occupied = this.inventory.soldUnits + this.inventory.rentedUnits;
    return (occupied / this.inventory.totalUnits) * 100;
  }
  return 0;
});

propertySchema.virtual('availabilityPercentage').get(function () {
  if (this.inventory && this.inventory.totalUnits > 0) {
    return (this.inventory.availableUnits / this.inventory.totalUnits) * 100;
  }
  return 0;
});

// Methods for inventory management
propertySchema.methods.updateInventory = function (sold = 0, rented = 0) {
  if (this.inventory) {
    this.inventory.soldUnits = (this.inventory.soldUnits || 0) + sold;
    this.inventory.rentedUnits = (this.inventory.rentedUnits || 0) + rented;
    this.inventory.availableUnits =
      this.inventory.totalUnits -
      this.inventory.soldUnits -
      this.inventory.rentedUnits;

    // Update status based on availability
    if (this.inventory.availableUnits === 0) {
      this.status = 'Sold';
    } else if (this.inventory.availableUnits < this.inventory.totalUnits) {
      this.status = 'Pending';
    }
  }
  return this.save();
};

export default mongoose.model('Property', propertySchema);
