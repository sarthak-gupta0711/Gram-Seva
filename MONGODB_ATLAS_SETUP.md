# MongoDB Atlas Setup Guide

## What is MongoDB Atlas?

MongoDB Atlas is a cloud-hosted MongoDB database service. It eliminates the need to run MongoDB locally and provides a managed, scalable database solution.

## Steps to Setup MongoDB Atlas

### 1. Create MongoDB Atlas Account
- Go to https://www.mongodb.com/cloud/atlas
- Click "Try Free" or sign in if you already have an account
- Create a new organization or use an existing one

### 2. Create a New Project
- Click "New Project"
- Enter a project name (e.g., "GramSeva")
- Click "Create Project"

### 3. Create a Cluster
- Click "Create Deployment"
- Select "M0 Free" for development (includes 512MB storage)
- Choose a region close to your location
- Click "Create Deployment"
- Wait for the cluster to be created (2-3 minutes)

### 4. Create Database User
- Go to "Database Access" in the left sidebar
- Click "Add New Database User"
- Create a username and password
- Choose "Built-in Role" and select "readWriteAnyDatabase"
- Click "Add User"

### 5. Setup Network Access
- Go to "Network Access" in the left sidebar
- Click "Add IP Address"
- Select "Allow access from anywhere" (0.0.0.0/0) for development
  - **Note**: For production, add specific IP addresses
- Click "Confirm"

### 6. Get Connection String
- Go to "Databases" overview
- Click your cluster's "Connect" button
- Select "Drivers"
- Choose "Node.js" and version "3.12 or later"
- Copy the connection string

### 7. Update Environment Variables

**Connection String Format:**
```
mongodb+srv://username:password@cluster-name.mongodb.net/database-name?retryWrites=true&w=majority
```

**In your `.env` file:**
```env
MONGODB_URI=mongodb+srv://your_username:your_password@cluster-name.mongodb.net/gram?retryWrites=true&w=majority
```

**Replace:**
- `your_username` - The database user you created
- `your_password` - The password for that user (URL encode if it contains special characters)
- `cluster-name` - Your cluster name from MongoDB Atlas

### 8. Test the Connection
- Restart your backend server:
  ```bash
  cd gram-backend
  npm start
  ```
- Check console for "✅ MongoDB connected" message
- You should also see "🔑 Admin user created successfully" message

## Troubleshooting

### Connection Refused Error
- Check if IP address is whitelisted in "Network Access"
- Verify username and password in connection string
- Ensure password is URL encoded

### Authentication Error
- Double-check username and password
- Verify database user has "readWriteAnyDatabase" role
- Make sure the user was created (not just added to project)

### Database Not Found
- MongoDB Atlas creates the database automatically on first write
- This is normal and expected

## Important Security Notes

🔒 **For Production:**
1. Use strong passwords (min 8 characters with special characters)
2. Limit network access to specific IPs instead of 0.0.0.0/0
3. Use Role-Based Access Control (restrict to specific databases)
4. Enable two-factor authentication
5. Regularly backup your data
6. Monitor database activity

## Connection String Example

```
Original: mongodb+srv://admin:Pass@123@cluster0.xyz.mongodb.net/gram?retryWrites=true&w=majority

If password has special chars:
mongodb+srv://admin:Pass%40123@cluster0.xyz.mongodb.net/gram?retryWrites=true&w=majority
```

## Quick Reference

| Component | Example |
|-----------|---------|
| Cluster | cluster0.xyz.mongodb.net |
| Database | gram |
| Username | admin |
| Password | Pass@123 |
| Full URI | mongodb+srv://admin:Pass%40123@cluster0.xyz.mongodb.net/gram?retryWrites=true&w=majority |

## Local Fallback (Optional)

If you prefer to use local MongoDB:

```env
MONGODB_URI=mongodb://localhost:27017/gram
```

Then start MongoDB locally:
```bash
mongod
```
