# Project TODO - نظام الرسائل والمكالمات الرقمية الافتراضي

## Core Features
- [x] Database schema design (users, virtual numbers, messages, calls, OTP codes, government entities)
- [x] Email authentication system with OTP code verification
- [x] Virtual phone number generation for new users
- [x] SMS inbox screen with sender details and timestamps
- [x] Call log screen with incoming/missed calls history
- [x] User settings screen for account and virtual number management
- [x] Government entity test portal for sending trial SMS and calls
- [x] Full Arabic RTL user interface
- [x] Real-time push notifications for new messages/calls
- [x] Interactive showcase page with code, wireframes, and use cases
- [x] S3 storage for voice recordings and audio attachments
- [x] Email notifications for important government messages/calls

## UI Screens
- [x] Login screen (email input)
- [x] OTP verification screen
- [x] Dashboard/Home screen
- [x] Messages inbox screen
- [x] Message detail view
- [x] Calls log screen
- [x] Settings screen
- [x] Government portal screen
- [x] Showcase/Demo page

## Backend APIs
- [x] Auth: send OTP to email
- [x] Auth: verify OTP code
- [x] Auth: logout
- [x] Virtual numbers: generate unique number
- [x] Messages: list user messages
- [x] Messages: get message details
- [x] Calls: list user calls
- [x] Calls: get call details with audio URL
- [x] Settings: update user preferences
- [x] Government: send test SMS
- [x] Government: initiate test call
- [x] Notifications: send email for important events

## Testing
- [x] Unit tests for authentication flow
- [x] Unit tests for message/call procedures
- [x] Integration tests for government portal

## Bug Fixes
- [x] Fix OTP email not being sent to user's email address
- [x] Implement actual email sending using notification API

## UI Improvements (User Requested)
- [x] Rename "لوحة التحكم" to "الصفحة الرئيسية"
- [x] Add sidebar navigation to GovPortal page
- [x] Remove "العرض التوضيحي" from sidebar menu after login
- [x] Hide "رقم جديد" button after virtual number is generated
- [x] Add dark/light mode toggle button
