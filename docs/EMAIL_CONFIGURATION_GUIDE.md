# Email Configuration Guide for Estate Luxe Glow

**Status:** Phase 4.1 - Email Verification System  
**Date:** April 6, 2026

---

## Overview

Email verification is now implemented for the Estate Luxe Glow CRM. This guide explains how to configure email sending for your environment.

---

## What's New

### New Features
- ✅ Email verification on user signup
- ✅ Verification token management (24-hour expiration)
- ✅ Resend verification email functionality
- ✅ Account lockout after 5 failed login attempts
- ✅ Last login tracking
- ✅ Welcome email after verification

### New Models
- `VerificationToken` - Manages email verification tokens with auto-expiration
- Updated `User` - Added isVerified, verifiedAt, lastLogin, loginAttempts, lockUntil

### New Routes
```
POST /api/verification/send-verification        - Send verification email
POST /api/verification/verify-email             - Verify email with token
POST /api/verification/resend-verification      - Resend verification email
GET  /api/verification/status                   - Get verification status
```

### New Services
- `emailService.js` - Contains email sending logic with templates

---

## Email Configuration

### Step 1: Choose Your Email Provider

#### Option A: Gmail (Recommended for Testing)

1. Go to https://myaccount.google.com/apppasswords
2. Select "Mail" and "Windows Computer" (or your app)
3. Gmail will generate a 16-character app password
4. Configure in `.env`:

```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=xxxx-xxxx-xxxx-xxxx  # 16-char app password
EMAIL_FROM=your-email@gmail.com
FRONTEND_URL=http://localhost:5173
```

#### Option B: Outlook/Office365

```env
EMAIL_HOST=smtp-mail.outlook.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@outlook.com
EMAIL_PASSWORD=your-password
EMAIL_FROM=your-email@outlook.com
```

#### Option C: SendGrid (Recommended for Production)

1. Create SendGrid account at https://sendgrid.com
2. Create API key
3. Configure in `.env`:

```env
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=apikey
EMAIL_PASSWORD=SG.your-sendgrid-api-key
EMAIL_FROM=verified-sender@yourdomain.com
```

#### Option D: AWS SES (Recommended for Enterprise)

```env
EMAIL_HOST=email-smtp.region.amazonaws.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-ses-username
EMAIL_PASSWORD=your-ses-password
EMAIL_FROM=verified-sender@yourdomain.com
```

---

## Step 2: Test Email Configuration

After configuring `.env`, test the email service:

```bash
cd backend
node -e "import('./src/services/emailService.js').then(m => m.testEmailConfiguration())"
```

Expected output:
```
✅ Email service is properly configured and ready to send emails
```

---

## Step 3: Update Environment Variables

### Required Variables
```env
EMAIL_HOST              # SMTP server hostname
EMAIL_PORT              # SMTP port (usually 587 or 465)
EMAIL_SECURE            # Use TLS? (true/false)
EMAIL_USER              # Email username or API key
EMAIL_PASSWORD          # Email password or app password
FRONTEND_URL            # Frontend URL for verification links
```

### Optional Variables
```env
EMAIL_FROM              # From address (defaults to EMAIL_USER)
LOG_LEVEL              # Logging level (info, debug, warn, error)
```

---

## Email Templates

The system includes three professional email templates:

### 1. Email Verification Template
- Used when user signs up
- 24-hour expiration link
- Includes verification button and backup link
- Professional branding

### 2. Password Reset Template
- Used when user requests password reset
- 1-hour expiration link
- Includes security warning
- Backup link for copy-paste

### 3. Welcome Email Template
- Sent after email verification
- Explains next steps
- Features of the platform
- Support contact info

---

## Integration with Frontend

### Create Account Flow
1. User signs up via frontend
2. Backend creates user with `isVerified: false`
3. Backend sends verification email
4. User receives email and clicks link
5. Frontend sends verification token to backend
6. Backend verifies token and marks user as verified
7. User is redirected to login or dashboard

### Frontend Routes Needed

```typescript
// Add to frontend routes
<Route path="/verify-email" element={<VerifyEmailPage />} />
<Route path="/forgot-password" element={<ForgotPasswordPage />} />
<Route path="/reset-password/:token" element={<ResetPasswordPage />} />
```

### Frontend Components to Create

**VerifyEmailPage.tsx**
```typescript
// Query string: ?token=xxx&email=user@example.com
// Call: POST /api/verification/verify-email with { token, email }
// Show success/error message
```

**ForgotPasswordPage.tsx**
```typescript
// User enters email
// Call: POST /api/auth/forgot-password with { email }
// Show confirmation message
```

**ResetPasswordPage.tsx**
```typescript
// User enters new password
// Call: POST /api/auth/reset-password/:token with { password, token }
// Show success or error
```

---

## Security Considerations

### Password Security
- ✅ Passwords hashed with bcryptjs (10 salt rounds)
- ✅ Tokens are hashed with SHA256
- ✅ Tokens stored as hashes, never plain text
- ✅ Tokens auto-expire after 24 hours

### Account Security
- ✅ Account locks after 5 failed login attempts (30 minutes)
- ✅ Login attempts tracked
- ✅ Lock time automatically expires
- ✅ User can verify email without login

### Email Security
- ✅ Uses SMTP with TLS/SSL
- ✅ Email addresses validated before sending
- ✅ No plain text passwords in emails
- ✅ Rate limiting on verification endpoints

### Rate Limiting
- ✅ Auth endpoints: 20 requests per 15 minutes per IP
- ✅ Verification endpoints: 20 requests per 15 minutes per IP
- ✅ Configurable via `SKIP_RATE_LIMIT` env var
- ✅ Account-level lockout after failed attempts

---

## Testing Email Verification

### Test Case 1: Complete Signup Flow

```bash
# 1. Signup
curl -X POST http://localhost:5000/api/auth/company/signup \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Test Company",
    "companyEmail": "company@test.com",
    "phoneNumber": "+1234567890",
    "adminName": "Admin User",
    "adminEmail": "admin@test.com",
    "adminPassword": "Password123!"
  }'

# 2. Send verification email
curl -X POST http://localhost:5000/api/verification/send-verification \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@test.com"}'

# 3. Check email inbox for token

# 4. Verify email
curl -X POST http://localhost:5000/api/verification/verify-email \
  -H "Content-Type: application/json" \
  -d '{"token": "xxx-xxx-xxx", "email": "admin@test.com"}'

# 5. Check status
curl http://localhost:5000/api/verification/status?email=admin@test.com
```

### Test Case 2: Resend Email

```bash
curl -X POST http://localhost:5000/api/verification/resend-verification \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@test.com"}'
```

---

## Troubleshooting

### "Failed to send verification email"

**Cause:** Email configuration incorrect  
**Solution:** Check EMAIL_HOST, EMAIL_USER, EMAIL_PASSWORD in .env

### "Email configuration error"

**Cause:** SMTP connection failed  
**Solution:** Verify port and security settings match your provider

### "Too many requests"

**Cause:** Rate limiting triggered  
**Solution:** Wait 15 minutes or set SKIP_RATE_LIMIT=true in development

### "Token expired"

**Cause:** More than 24 hours passed  
**Solution:** Request user to resend verification email

### "Invalid email address"

**Cause:** Malformed email provided  
**Solution:** Check email format and try again

---

## Production Deployment

### Recommended Providers

1. **SendGrid** (Best Balance)
   - Free tier: 100 emails/day
   - Reliable delivery
   - Good documentation
   - Affordable at scale

2. **AWS SES** (Lowest Cost)
   - Pay per email
   - Requires domain verification
   - Good for high volume
   - Complex setup

3. **Mailgun** (Developer Friendly)
   - Free tier: 1000 emails/month
   - Excellent documentation
   - Good for testing
   - Production ready

### Production Checklist

- [ ] Email service configured with production credentials
- [ ] FRONTEND_URL points to production domain
- [ ] Email templates reviewed and branded
- [ ] Email provider verified and tested
- [ ] Backup email provider considered
- [ ] Email delivery monitoring set up
- [ ] Bounce handling configured
- [ ] Weekly email metrics monitored

### Monitoring Email Delivery

- Track email bounces and failures
- Monitor delivery rate (target >95%)
- Alert on repeated failures
- Log all email attempts
- Review spam scores periodically

---

## Next Steps

**Phase 4.2: Password Reset Flow**
- Similar token system as email verification
- Email reset link
- New password form
- Auto-login after reset

**Phase 4.3: Audit Logging**
- Log all user actions
- Track data changes
- Compliance reporting

**Phase 4.4: Real-Time Notifications**
- WebSocket integration
- Browser push notifications
- Activity feed

---

## FAQ

**Q: Can I use Gmail for production?**  
A: Not recommended. Gmail has rate limits. Use SendGrid or AWS SES for production.

**Q: How long are tokens valid?**  
A: Email verification tokens: 24 hours. Password reset tokens: 1 hour.

**Q: What happens if user doesn't verify email?**  
A: User cannot fully access the platform. Can resend verification anytime.

**Q: Can I customize email templates?**  
A: Yes, modify the templates in `emailService.js`. Add your branding and content.

**Q: are tokens secure?**  
A: Yes. Tokens are hashed with SHA256 before storage. Only plain token sent to user.

---

## Support

For issues or questions:
1. Check the PHASE_4_BACKEND_FEATURES.md main documentation
2. Review server logs for error details
3. Verify email configuration matches provider requirements
4. Test with Gmail first as a proof of concept

---

**Status:** ✅ Phase 4.1 Complete  
**Next:** Phase 4.2 - Password Reset Flow

