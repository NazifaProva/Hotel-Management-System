import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';

const GuestDetail = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/guests')}
            className="text-gray-500 hover:text-gray-700"
          >
            <FiArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Guest Details</h1>
            <p className="mt-1 text-sm text-gray-500">
              View detailed guest information and stay history
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Guest Details</h3>
          <p className="text-gray-500">
            This component will display comprehensive guest information including 
            personal details, preferences, and complete stay history.
          </p>
        </div>
      </div>
    </div>
  );
};

export default GuestDetail; 