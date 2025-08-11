# Hotel Booking Management System

A complete MERN (MongoDB, Express.js, React.js, Node.js) stack hotel booking management system with comprehensive features for managing guests, rooms, bookings, and check-ins/check-outs.

## Features

### 🏨 Core Features
- **Guest Management**: Store and manage guest details including contact info, ID proof, preferences, and stay history
- **Room Management**: Track room details, types, rates, status, and availability
- **Booking System**: Complete booking lifecycle from reservation to check-out
- **Check-in/Check-out**: Streamlined check-in and check-out processes
- **Room Availability**: Real-time room availability checking and management

### 📊 Dashboard & Analytics
- Real-time statistics and overview
- Occupancy rates and revenue tracking
- Today's check-ins and check-outs
- Quick action buttons for common tasks

### 🔍 Advanced Features
- Search and filtering capabilities
- Pagination for large datasets
- Responsive design for mobile and desktop
- Form validation and error handling
- Toast notifications for user feedback

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **Express Validator** - Input validation
- **CORS** - Cross-origin resource sharing

### Frontend
- **React.js** - UI library
- **React Router** - Client-side routing
- **React Hook Form** - Form management
- **Axios** - HTTP client
- **React Hot Toast** - Notifications
- **React Icons** - Icon library
- **Tailwind CSS** - Styling framework

## Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v14 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn** package manager

## Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd hotel-booking-system
```

### 2. Install backend dependencies
```bash
npm install
```

### 3. Install frontend dependencies
```bash
cd client
npm install
cd ..
```

### 4. Environment Setup
Create a `.env` file in the root directory:
```env
MONGODB_URI=mongodb://localhost:27017/hotel-booking-system
PORT=5000
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
```

### 5. Start MongoDB
Make sure MongoDB is running on your system:
```bash
# On Windows
net start MongoDB

# On macOS/Linux
sudo systemctl start mongod
```

### 6. Run the application

#### Development mode (both frontend and backend)
```bash
npm run dev
```

#### Production mode
```bash
# Build the frontend
npm run build

# Start the server
npm start
```

#### Run separately
```bash
# Backend only
npm run server

# Frontend only (in client directory)
cd client
npm start
```

## API Endpoints

### Guests
- `GET /api/guests` - Get all guests
- `GET /api/guests/:id` - Get guest by ID
- `POST /api/guests` - Create new guest
- `PUT /api/guests/:id` - Update guest
- `DELETE /api/guests/:id` - Delete guest
- `GET /api/guests/stats/overview` - Get guest statistics

### Rooms
- `GET /api/rooms` - Get all rooms
- `GET /api/rooms/:id` - Get room by ID
- `POST /api/rooms` - Create new room
- `PUT /api/rooms/:id` - Update room
- `DELETE /api/rooms/:id` - Delete room
- `PATCH /api/rooms/:id/status` - Update room status
- `GET /api/rooms/availability/check` - Check room availability
- `GET /api/rooms/stats/overview` - Get room statistics

### Bookings
- `GET /api/bookings` - Get all bookings
- `GET /api/bookings/:id` - Get booking by ID
- `POST /api/bookings` - Create new booking
- `PUT /api/bookings/:id` - Update booking
- `DELETE /api/bookings/:id` - Delete booking
- `PATCH /api/bookings/:id/cancel` - Cancel booking
- `PATCH /api/bookings/:id/checkin` - Check-in booking
- `PATCH /api/bookings/:id/checkout` - Check-out booking
- `GET /api/bookings/stats/overview` - Get booking statistics

### Check-ins
- `GET /api/checkins/today` - Get today's check-ins/check-outs
- `GET /api/checkins/date-range` - Get check-ins for date range
- `GET /api/checkins/occupancy` - Get current occupancy
- `GET /api/checkins/stats` - Get check-in statistics
- `GET /api/checkins/pending` - Get pending check-ins
- `GET /api/checkins/pending-checkouts` - Get pending check-outs
- `POST /api/checkins/quick-checkin` - Quick check-in
- `POST /api/checkins/quick-checkout` - Quick check-out

## Database Schema

### Guest Schema
```javascript
{
  name: String,
  email: String,
  phone: String,
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    zipCode: String
  },
  idProof: {
    type: String,
    number: String,
    expiryDate: Date
  },
  preferences: {
    roomType: String,
    floor: String,
    smoking: Boolean,
    specialRequests: String
  },
  stayHistory: [{
    bookingId: ObjectId,
    checkInDate: Date,
    checkOutDate: Date,
    roomNumber: String,
    totalAmount: Number,
    status: String
  }],
  loyaltyPoints: Number,
  isActive: Boolean
}
```

### Room Schema
```javascript
{
  roomNumber: String,
  type: String,
  floor: Number,
  rate: {
    baseRate: Number,
    weekendRate: Number,
    holidayRate: Number
  },
  status: String,
  capacity: Number,
  amenities: [String],
  features: {
    smoking: Boolean,
    accessible: Boolean,
    connecting: Boolean
  },
  currentBooking: ObjectId,
  lastCleaned: Date,
  maintenanceNotes: String,
  isActive: Boolean
}
```

### Booking Schema
```javascript
{
  bookingNumber: String,
  guest: ObjectId,
  room: ObjectId,
  checkInDate: Date,
  checkOutDate: Date,
  numberOfGuests: {
    adults: Number,
    children: Number
  },
  status: String,
  payment: {
    method: String,
    status: String,
    amount: Number,
    advanceAmount: Number,
    paidAmount: Number
  },
  specialRequests: String,
  checkInDetails: {
    actualCheckInTime: Date,
    checkedInBy: String,
    roomKeyIssued: Boolean,
    welcomeDrink: Boolean,
    roomTour: Boolean
  },
  checkOutDetails: {
    actualCheckOutTime: Date,
    checkedOutBy: String,
    roomKeyReturned: Boolean,
    finalBillAmount: Number,
    additionalCharges: [{
      description: String,
      amount: Number
    }],
    feedback: {
      rating: Number,
      comments: String
    }
  },
  isActive: Boolean
}
```

## Project Structure

```
hotel-booking-system/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── tailwind.config.js
├── models/                # MongoDB schemas
│   ├── Guest.js
│   ├── Room.js
│   └── Booking.js
├── routes/                # API routes
│   ├── guests.js
│   ├── rooms.js
│   ├── bookings.js
│   └── checkins.js
├── server.js              # Express server
├── package.json
└── README.md
```

## Usage

### Adding a New Guest
1. Navigate to Guests page
2. Click "Add Guest" button
3. Fill in the required information
4. Submit the form

### Creating a Room
1. Navigate to Rooms page
2. Click "Add Room" button
3. Enter room details and rates
4. Save the room

### Making a Booking
1. Navigate to Bookings page
2. Click "Create Booking" button
3. Select guest and room
4. Choose check-in and check-out dates
5. Complete the booking

### Check-in Process
1. Navigate to Check-ins page
2. View today's check-ins
3. Click "Quick Check-in" for confirmed bookings
4. Update room status automatically

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository.

## Future Enhancements

- User authentication and authorization
- Payment gateway integration
- Email notifications
- Advanced reporting and analytics
- Mobile app development
- Multi-language support
- Integration with third-party booking platforms 