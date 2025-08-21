import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { FiSave, FiArrowLeft } from 'react-icons/fi';
import { roomAPI } from '../services/api';
import toast from 'react-hot-toast';

const RoomForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [room, setRoom] = useState(null);
  const isEditing = Boolean(id);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue
  } = useForm();

  const fetchRoom = useCallback(async () => {
    try {
      setLoading(true);
      const response = await roomAPI.getById(id);
      setRoom(response.data);
      const roomData = response.data;
      setValue('roomNumber', roomData.roomNumber);
      setValue('type', roomData.type);
      setValue('floor', roomData.floor);
      setValue('capacity', roomData.capacity);
      setValue('rate.baseRate', roomData.rate.baseRate);
      setValue('rate.weekendRate', roomData.rate.weekendRate);
      setValue('rate.holidayRate', roomData.rate.holidayRate);
      setValue('amenities', roomData.amenities || []);
      setValue('features.smoking', roomData.features?.smoking || false);
      setValue('features.accessible', roomData.features?.accessible || false);
      setValue('features.connecting', roomData.features?.connecting || false);
    } catch (error) {
      console.error('Error fetching room:', error);
      toast.error('Failed to load room data');
      navigate('/rooms');
    } finally {
      setLoading(false);
    }
  }, [id, navigate, setValue]);

  useEffect(() => {
    if (isEditing) {
      fetchRoom();
    }
  }, [isEditing, fetchRoom]);


  const onSubmit = async (data) => {
    try {
      setLoading(true);
      
      if (isEditing) {
        await roomAPI.update(id, data);
        toast.success('Room updated successfully');
      } else {
        await roomAPI.create(data);
        toast.success('Room created successfully');
      }
      
      navigate('/rooms');
    } catch (error) {
      console.error('Error saving room:', error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error(isEditing ? 'Failed to update room' : 'Failed to create room');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditing) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/rooms')}
            className="text-gray-500 hover:text-gray-700"
          >
            <FiArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isEditing ? 'Edit Room' : 'Add New Room'}
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              {isEditing ? 'Update room information' : 'Add a new room to the inventory'}
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label className="form-label">Room Number *</label>
                <input
                  type="text"
                  {...register('roomNumber', { required: 'Room number is required' })}
                  className={`input-field ${errors.roomNumber ? 'border-red-500' : ''}`}
                  placeholder="e.g., 101, A101"
                />
                {errors.roomNumber && <p className="mt-1 text-sm text-red-600">{errors.roomNumber.message}</p>}
              </div>

              <div>
                <label className="form-label">Room Type *</label>
                <select
                  {...register('type', { required: 'Room type is required' })}
                  className={`input-field ${errors.type ? 'border-red-500' : ''}`}
                >
                  <option value="">Select room type</option>
                  <option value="single">Single</option>
                  <option value="double">Double</option>
                  <option value="suite">Suite</option>
                  <option value="deluxe">Deluxe</option>
                </select>
                {errors.type && <p className="mt-1 text-sm text-red-600">{errors.type.message}</p>}
              </div>

              <div>
                <label className="form-label">Floor *</label>
                <input
                  type="number"
                  min="1"
                  {...register('floor', { 
                    required: 'Floor is required',
                    min: { value: 1, message: 'Floor must be at least 1' }
                  })}
                  className={`input-field ${errors.floor ? 'border-red-500' : ''}`}
                  placeholder="Floor number"
                />
                {errors.floor && <p className="mt-1 text-sm text-red-600">{errors.floor.message}</p>}
              </div>

              <div>
                <label className="form-label">Capacity *</label>
                <input
                  type="number"
                  min="1"
                  max="6"
                  {...register('capacity', { 
                    required: 'Capacity is required',
                    min: { value: 1, message: 'Capacity must be at least 1' },
                    max: { value: 6, message: 'Capacity cannot exceed 6' }
                  })}
                  className={`input-field ${errors.capacity ? 'border-red-500' : ''}`}
                  placeholder="Number of guests"
                />
                {errors.capacity && <p className="mt-1 text-sm text-red-600">{errors.capacity.message}</p>}
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Pricing</h3>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              <div>
                <label className="form-label">Base Rate (per night) *</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  {...register('rate.baseRate', { 
                    required: 'Base rate is required',
                    min: { value: 0, message: 'Rate cannot be negative' }
                  })}
                  className={`input-field ${errors.rate?.baseRate ? 'border-red-500' : ''}`}
                  placeholder="0.00"
                />
                {errors.rate?.baseRate && <p className="mt-1 text-sm text-red-600">{errors.rate.baseRate.message}</p>}
              </div>

              <div>
                <label className="form-label">Weekend Rate (per night) *</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  {...register('rate.weekendRate', { 
                    required: 'Weekend rate is required',
                    min: { value: 0, message: 'Rate cannot be negative' }
                  })}
                  className={`input-field ${errors.rate?.weekendRate ? 'border-red-500' : ''}`}
                  placeholder="0.00"
                />
                {errors.rate?.weekendRate && <p className="mt-1 text-sm text-red-600">{errors.rate.weekendRate.message}</p>}
              </div>

              <div>
                <label className="form-label">Holiday Rate (per night) *</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  {...register('rate.holidayRate', { 
                    required: 'Holiday rate is required',
                    min: { value: 0, message: 'Rate cannot be negative' }
                  })}
                  className={`input-field ${errors.rate?.holidayRate ? 'border-red-500' : ''}`}
                  placeholder="0.00"
                />
                {errors.rate?.holidayRate && <p className="mt-1 text-sm text-red-600">{errors.rate.holidayRate.message}</p>}
              </div>
            </div>
          </div>

          {/* Amenities */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Amenities</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {[
                'wifi', 'tv', 'ac', 'heating', 'minibar', 'room_service',
                'balcony', 'ocean_view', 'mountain_view', 'city_view',
                'bathtub', 'shower', 'work_desk', 'sofa', 'kitchen'
              ].map((amenity) => (
                <label key={amenity} className="flex items-center">
                  <input
                    type="checkbox"
                    value={amenity}
                    {...register('amenities')}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700 capitalize">
                    {amenity.replace('_', ' ')}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Features */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Features</h3>
            <div className="space-y-3">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  {...register('features.smoking')}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">Smoking allowed</span>
              </label>
              
              <label className="flex items-center">
                <input
                  type="checkbox"
                  {...register('features.accessible')}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">Accessible room</span>
              </label>
              
              <label className="flex items-center">
                <input
                  type="checkbox"
                  {...register('features.connecting')}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700">Connecting room</span>
              </label>
            </div>
          </div>

          {/* Form actions */}
          <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={() => navigate('/rooms')}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary inline-flex items-center"
            >
              <FiSave className="mr-2 h-4 w-4" />
              {loading ? 'Saving...' : (isEditing ? 'Update Room' : 'Create Room')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RoomForm; 