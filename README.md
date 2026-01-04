# About BirdTracker

This is a Progressive Web App for tracking and sharing bird sightings in real-time on an interactive map. It's intended for local clubs to be able to track bird sightings and share them within their community. Data is stored in a CSV file so that it can be easily analyzed using standard tools like Pandas or Excel. While it's tuned for birdwatching, it can be used for any kind of tracking where you want to share sightings with your community.

Note that this is a very basic app, and is not hardened in any way. I mainly built this as an exercise in learning React, Progressive Web Apps, and UI/UX design.

## Features

- 📍 Interactive map with live location tracking
- 🦅 Submit and view bird sightings with expiration times
- 📱 Installable as a PWA on mobile devices
- 🔐 Admin authentication for submitting sightings
- 🗺️ Address search and pin placement

## Project Structure

```
Birdwatching/
├── index.html          # Main HTML entry point
├── style.css           # Styles (glassmorphism, animations)
├── main.js             # React app (transpiled via Babel)
├── app.webmanifest     # PWA manifest
└── https_server.py     # Python HTTPS server with API
```

## Prerequisites

- Python 3.10+
- OpenSSL (for generating certificates)

## Setup

### 1. Generate SSL Certificates

HTTPS is required for geolocation to work. Generate self-signed certificates:

```bash
openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes
```

When prompted, you can press Enter to skip the certificate details or fill them in.

### 2. Run the Server

```bash
python https_server.py
```

The server will start on `https://localhost:9000`.

### 3. Access the App

Open your browser and navigate to:

```
https://localhost:9000
```

You'll see a security warning because the certificate is self-signed. Click "Advanced" → "Proceed" to continue.

## Configuration

Edit `https_server.py` to change:

- `P` - Server port (default: 9000)
- `SECRET_KEY` - Admin password (default: 'birdwatcher2025')

## Data Storage

Sightings are stored in `sightings.csv`, which is generated after the first sighting is submitted.
