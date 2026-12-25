import { FilterQuery, Types } from 'mongoose';
import { AppError } from '../../errors/AppError';
import { UserRole } from '../auth/auth.interface';
import { IGadget, IGadgetQueryFilters } from './gadget.interface';
import { Gadget } from './gadget.model';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const GadgetService = {
  async createGadget(payload: Omit<IGadget, 'createdBy'>, userId: string) {
    const normalizedModel = payload.modelNumber.trim().toUpperCase();
    const existing = await Gadget.findOne({ modelNumber: normalizedModel });
    if (existing) {
      throw new AppError(409, `Model number "${normalizedModel}" already exists in inventory.`);
    }

    const gadget = await Gadget.create({
      ...payload,
      modelNumber: normalizedModel,
      releaseDate: new Date(payload.releaseDate),
      tags: (payload.tags || []).map((t) => t.trim()).filter(Boolean),
      connectivity: (payload.connectivity || []).map((c) => c.trim()).filter(Boolean),
      createdBy: new Types.ObjectId(userId),
    });

    return gadget.populate('createdBy', 'name email role');
  },

  async getAllGadgets(filters: IGadgetQueryFilters, userId: string, role: UserRole) {
    const query: FilterQuery<IGadget> = {};

    // Role-based visibility: users see only their own gadgets; managers see entire inventory
    if (role !== 'manager') {
      query.createdBy = new Types.ObjectId(userId);
    }

    if (filters.search && filters.search.trim()) {
      const rx = new RegExp(escapeRegex(filters.search.trim()), 'i');
      query.$or = [
        { name: rx },
        { brand: rx },
        { modelNumber: rx },
        { tags: rx },
        { 'features.compatibility': rx },
      ];
    }

    if (filters.brand && filters.brand.trim()) {
      query.brand = new RegExp(escapeRegex(filters.brand.trim()), 'i');
    }

    if (filters.modelNumber && filters.modelNumber.trim()) {
      query.modelNumber = new RegExp(escapeRegex(filters.modelNumber.trim()), 'i');
    }

    if (filters.category && filters.category.trim()) {
      query.category = filters.category.trim();
    }

    if (filters.operatingSystem && filters.operatingSystem.trim()) {
      query.operatingSystem = filters.operatingSystem.trim();
    }

    if (filters.powerSource && filters.powerSource.trim()) {
      query.powerSource = filters.powerSource.trim();
    }

    if (filters.connectivity && filters.connectivity.trim()) {
      const options = filters.connectivity
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);
      if (options.length > 0) {
        query.connectivity = { $all: options.map((opt) => new RegExp(`^${escapeRegex(opt)}$`, 'i')) };
      }
    }

    if (filters.tag && filters.tag.trim()) {
      query.tags = new RegExp(escapeRegex(filters.tag.trim()), 'i');
    }

    // Price range filter
    if (filters.minPrice || filters.maxPrice) {
      const priceQuery: Record<string, number> = {};
      const min = Number(filters.minPrice);
      const max = Number(filters.maxPrice);
      if (filters.minPrice !== undefined && filters.minPrice !== '' && !Number.isNaN(min)) {
        priceQuery.$gte = min;
      }
      if (filters.maxPrice !== undefined && filters.maxPrice !== '' && !Number.isNaN(max)) {
        priceQuery.$lte = max;
      }
      if (Object.keys(priceQuery).length > 0) {
        query.price = priceQuery;
      }
    }

    // Release date / model year filter
    if (filters.releaseYear && filters.releaseYear.trim()) {
      const year = Number(filters.releaseYear.trim());
      if (!Number.isNaN(year) && year >= 1990 && year <= 2100) {
        query.releaseDate = {
          $gte: new Date(`${year}-01-01T00:00:00.000Z`),
          $lte: new Date(`${year}-12-31T23:59:59.999Z`),
        };
      }
    } else if (filters.releaseDateFrom || filters.releaseDateTo) {
      const dateQuery: Record<string, Date> = {};
      if (filters.releaseDateFrom) {
        dateQuery.$gte = new Date(filters.releaseDateFrom);
      }
      if (filters.releaseDateTo) {
        const end = new Date(filters.releaseDateTo);
        end.setHours(23, 59, 59, 999);
        dateQuery.$lte = end;
      }
      if (Object.keys(dateQuery).length > 0) {
        query.releaseDate = dateQuery;
      }
    }

    // Feature-specific filters
    if (filters.cameraResolution && filters.cameraResolution.trim()) {
      query['features.cameraResolution'] = new RegExp(escapeRegex(filters.cameraResolution.trim()), 'i');
    }

    if (filters.storageCapacity && filters.storageCapacity.trim()) {
      query['features.storageCapacity'] = new RegExp(escapeRegex(filters.storageCapacity.trim()), 'i');
    }

    if (filters.screenSize && filters.screenSize.trim()) {
      query['features.screenSize'] = new RegExp(escapeRegex(filters.screenSize.trim()), 'i');
    }

    if (filters.compatibility && filters.compatibility.trim()) {
      query['features.compatibility'] = new RegExp(escapeRegex(filters.compatibility.trim()), 'i');
    }

    if (filters.maxWeightGrams !== undefined && filters.maxWeightGrams !== '') {
      const maxWeight = Number(filters.maxWeightGrams);
      if (!Number.isNaN(maxWeight) && maxWeight > 0) {
        query['features.weightGrams'] = { $lte: maxWeight };
      }
    }

    const allowedSortFields = ['createdAt', 'price', 'quantity', 'releaseDate', 'name'];
    const sortBy = filters.sortBy && allowedSortFields.includes(filters.sortBy) ? filters.sortBy : 'createdAt';
    const sortOrder = filters.sortOrder === 'asc' ? 1 : -1;

    const gadgets = await Gadget.find(query)
      .populate('createdBy', 'name email role')
      .sort({ [sortBy]: sortOrder });

    return gadgets;
  },

  async getGadgetById(id: string, userId: string, role: UserRole) {
    const gadget = await Gadget.findById(id).populate('createdBy', 'name email role');
    if (!gadget) {
      throw new AppError(404, 'Gadget not found.');
    }

    const ownerId =
      typeof gadget.createdBy === 'object' && '_id' in gadget.createdBy
        ? gadget.createdBy._id.toString()
        : String(gadget.createdBy);

    if (role !== 'manager' && ownerId !== userId) {
      throw new AppError(403, 'You do not have permission to view this gadget.');
    }

    return gadget;
  },

  async updateGadget(id: string, payload: Partial<IGadget>, userId: string, role: UserRole) {
    const gadget = await Gadget.findById(id);
    if (!gadget) {
      throw new AppError(404, 'Gadget not found.');
    }

    if (role !== 'manager' && gadget.createdBy.toString() !== userId) {
      throw new AppError(403, 'Users can only update gadgets they added.');
    }

    if (payload.modelNumber) {
      const normalizedModel = payload.modelNumber.trim().toUpperCase();
      const duplicate = await Gadget.findOne({
        modelNumber: normalizedModel,
        _id: { $ne: gadget._id },
      });
      if (duplicate) {
        throw new AppError(409, `Model number "${normalizedModel}" already exists.`);
      }
      payload.modelNumber = normalizedModel;
    }

    const updatePayload: Record<string, unknown> = { ...payload };
    if (payload.releaseDate) {
      updatePayload.releaseDate = new Date(payload.releaseDate);
    }
    if (payload.tags) {
      updatePayload.tags = payload.tags.map((t) => t.trim()).filter(Boolean);
    }
    if (payload.connectivity) {
      updatePayload.connectivity = payload.connectivity.map((c) => c.trim()).filter(Boolean);
    }

    const updated = await Gadget.findByIdAndUpdate(id, updatePayload, {
      new: true,
      runValidators: true,
    }).populate('createdBy', 'name email role');

    return updated;
  },

  async deleteGadget(id: string, userId: string, role: UserRole) {
    const gadget = await Gadget.findById(id);
    if (!gadget) {
      throw new AppError(404, 'Gadget not found.');
    }

    if (role !== 'manager' && gadget.createdBy.toString() !== userId) {
      throw new AppError(403, 'Users can only delete gadgets they added.');
    }

    await Gadget.findByIdAndDelete(id);
    return gadget;
  },

  async bulkDeleteGadgets(ids: string[]) {
    const objectIds = ids.map((id) => new Types.ObjectId(id));
    const result = await Gadget.deleteMany({ _id: { $in: objectIds } });
    return {
      deletedCount: result.deletedCount || 0,
    };
  },
};
