# Qada Tracker - Islamic Prayer Tracker

## Overview

Qada Tracker is a client-side web application designed to help Muslims track and manage their missed prayers (Qada). The application provides a simple interface for logging missed prayers, tracking completion progress, and receiving spiritual guidance. Built as a single-page application using vanilla JavaScript, HTML, and CSS, it stores all data locally in the browser's localStorage, ensuring privacy and offline functionality.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The application follows a vanilla JavaScript class-based architecture with the main `QadaTracker` class handling all functionality. The design prioritizes simplicity and accessibility:

- **Single-page application** with no framework dependencies
- **Component-based structure** using CSS classes for styling consistency
- **Event-driven interactions** for user interface updates
- **Responsive design** optimized for both desktop and mobile devices

### Data Management
The application uses browser-native localStorage for data persistence:

- **Client-side storage** eliminates the need for backend infrastructure
- **JSON serialization** for structured data storage
- **Automatic data loading** on application initialization
- **Real-time updates** to statistics and progress tracking

### User Interface Design
The interface incorporates Islamic design principles and user experience best practices:

- **Islamic color palette** using greens and blues for spiritual ambiance
- **Typography** using Inter font family for modern readability
- **Icon integration** with Feather icons for consistent visual language
- **Progressive disclosure** showing relevant information based on user actions

### Spiritual Guidance System
The application includes an integrated guidance system:

- **Curated Islamic tips** providing religious context and motivation
- **Encouragement messages** to support users in their spiritual journey
- **Educational content** about prayer obligations and best practices

## External Dependencies

### Frontend Libraries
- **Google Fonts**: Inter font family for typography
- **Feather Icons**: SVG icon set for consistent visual elements (v4.29.0)

### Browser APIs
- **localStorage**: For persistent data storage across browser sessions
- **DOM APIs**: For dynamic user interface updates and event handling

### No Backend Dependencies
The application is designed to run entirely in the browser without requiring:
- Server-side infrastructure
- Database connections  
- User authentication systems
- External API calls

This architecture ensures the application can be deployed to any static hosting service and function offline after initial load.