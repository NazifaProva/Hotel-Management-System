import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { FiSave, FiArrowLeft } from 'react-icons/fi';
import { guestAPI } from '../services/api';
import toast from 'react-hot-toast';

const GuestForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [guest, setGuest] = useState(null);
  const isEditing = Boolean(id);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue
  } = useForm();

  const fetchGuest = useCallback(async () => {
    try {
      setLoading(true);
      const response = await guestAPI.getById(id);
      setGuest(response.data);
      const guestData = response.data;
      setValue('name', guestData.name);
      setValue('email', guestData.email);
      setValue('phone', guestData.phone);
      setValue('address.street', guestData.address?.street || '');
      setValue('address.city', guestData.address?.city || '');
      setValue('address.state', guestData.address?.state || '');
      setValue('address.country', guestData.address?.country || '');
      setValue('address.zipCode', guestData.address?.zipCode || '');
      setValue('idProof.type', guestData.idProof?.type || '');
      setValue('idProof.number', guestData.idProof?.number || '');
      setValue('idProof.expiryDate', guestData.idProof?.expiryDate ? 
        new Date(guestData.idProof.expiryDate).toISOString().split('T')[0] : '');
      setValue('preferences.roomType', guestData.preferences?.roomType || 'single');
      setValue('preferences.floor', guestData.preferences?.floor || 'any');
      setValue('preferences.smoking', guestData.preferences?.smoking || false);
      setValue('preferences.specialRequests', guestData.preferences?.specialRequests || '');
    } catch (error) {
      console.error('Error fetching guest:', error);
      toast.error('Failed to load guest data');
      navigate('/guests');
    } finally {
      setLoading(false);
    }
  }, [id, navigate, setValue]);

  useEffect(() => {
    if (isEditing) {
      fetchGuest();
    }
  }, [isEditing, fetchGuest]);

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      
      // Format the data
      const guestData = {
        ...data,
        idProof: {
          ...data.idProof,
          expiryDate: data.idProof.expiryDate ? new Date(data.idProof.expiryDate) : null
        }
      };

      if (isEditing) {
        await guestAPI.update(id, guestData);
        toast.success('Guest updated successfully');
      } else {
        await guestAPI.create(guestData);
        toast.success('Guest created successfully');
      }
      
      navigate('/guests');
    } catch (error) {
      console.error('Error saving guest:', error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error(isEditing ? 'Failed to update guest' : 'Failed to create guest');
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
            onClick={() => navigate('/guests')}
            className="text-gray-500 hover:text-gray-700"
          >
            <FiArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isEditing ? 'Edit Guest' : 'Add New Guest'}
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              {isEditing ? 'Update guest information' : 'Register a new guest in the system'}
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
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Name must be at least 2 characters' } })}
                  className={`input-field ${errors.name ? 'border-red-500' : ''}`}
                  placeholder="Enter full name"
                />
                {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
              </div>

              <div>
                <label className="form-label">Email Address *</label>
                <input
                  type="email"
                  {...register('email', { 
                    required: 'Email is required',
                    pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Invalid email address' }
                  })}
                  className={`input-field ${errors.email ? 'border-red-500' : ''}`}
                  placeholder="Enter email address"
                />
                {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
              </div>

              <div>
                <label className="form-label">Phone Number *</label>
                <input
                  type="tel"
                  {...register('phone', { 
                    required: 'Phone number is required',
                    minLength: { value: 10, message: 'Phone number must be at least 10 digits' }
                  })}
                  className={`input-field ${errors.phone ? 'border-red-500' : ''}`}
                  placeholder="Enter phone number"
                />
                {errors.phone && <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>}
              </div>
            </div>
          </div>

          {/* Address Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Address Information</h3>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="form-label">Street Address</label>
                <input
                  type="text"
                  {...register('address.street')}
                  className="input-field"
                  placeholder="Enter street address"
                />
              </div>

              <div>
                <label className="form-label">City</label>
                <input
                  type="text"
                  {...register('address.city')}
                  className="input-field"
                  placeholder="Enter city"
                />
              </div>

              <div>
                <label className="form-label">State/Province</label>
                <input
                  type="text"
                  {...register('address.state')}
                  className="input-field"
                  placeholder="Enter state or province"
                />
              </div>

              <div>
                <label className="form-label">Country</label>
                <input
                  type="text"
                  {...register('address.country')}
                  className="input-field"
                  placeholder="Enter country"
                />
              </div>

              <div>
                <label className="form-label">ZIP/Postal Code</label>
                <input
                  type="text"
                  {...register('address.zipCode')}
                  className="input-field"
                  placeholder="Enter ZIP or postal code"
                />
              </div>
            </div>
          </div>

          {/* ID Proof Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">ID Proof Information</h3>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label className="form-label">ID Type *</label>
                <select
                  {...register('idProof.type', { required: 'ID type is required' })}
                  className={`input-field ${errors.idProof?.type ? 'border-red-500' : ''}`}
                >
                  <option value="">Select ID type</option>
                  <option value="passport">Passport</option>
                  <option value="driving_license">Driving License</option>
                  <option value="national_id">National ID</option>
                  <option value="aadhar">Aadhar</option>
                </select>
                {errors.idProof?.type && <p className="mt-1 text-sm text-red-600">{errors.idProof.type.message}</p>}
              </div>

              <div>
                <label className="form-label">ID Number *</label>
                <input
                  type="text"
                  {...register('idProof.number', { 
                    required: 'ID number is required',
                    minLength: { value: 5, message: 'ID number must be at least 5 characters' }
                  })}
                  className={`input-field ${errors.idProof?.number ? 'border-red-500' : ''}`}
                  placeholder="Enter ID number"
                />
                {errors.idProof?.number && <p className="mt-1 text-sm text-red-600">{errors.idProof.number.message}</p>}
              </div>

              <div>
                <label className="form-label">Expiry Date</label>
                <input
                  type="date"
                  {...register('idProof.expiryDate')}
                  className="input-field"
                />
              </div>
            </div>
          </div>

          {/* Preferences */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Preferences</h3>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label className="form-label">Preferred Room Type</label>
                <select
                  {...register('preferences.roomType')}
                  className="input-field"
                >
                  <option value="single">Single</option>
                  <option value="double">Double</option>
                  <option value="suite">Suite</option>
                  <option value="deluxe">Deluxe</option>
                </select>
              </div>

              <div>
                <label className="form-label">Floor Preference</label>
                <select
                  {...register('preferences.floor')}
                  className="input-field"
                >
                  <option value="any">Any Floor</option>
                  <option value="low">Low Floor</option>
                  <option value="high">High Floor</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="form-label">Special Requests</label>
                <textarea
                  {...register('preferences.specialRequests')}
                  rows={3}
                  className="input-field"
                  placeholder="Any special requests or preferences..."
                />
              </div>

              <div className="sm:col-span-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    {...register('preferences.smoking')}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">Smoking room preferred</span>
                </label>
              </div>
            </div>
          </div>

          {/* Form actions */}
          <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={() => navigate('/guests')}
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
              {loading ? 'Saving...' : (isEditing ? 'Update Guest' : 'Create Guest')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default GuestForm; 