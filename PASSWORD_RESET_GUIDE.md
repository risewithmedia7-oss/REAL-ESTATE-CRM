# Password Reset Implementation Guide

**Status:** Phase 4.2 - Password Reset Flow  
**Date:** April 6, 2026

---

## Overview

Password reset functionality enables users to securely recover access to their accounts via email verification. This guide explains the implementation and integration.

---

## Features Implemented

### New Models
- `ResetToken` - Secure token management for password resets with auto-expiration

### New Routes
```
POST   /api/password/forgot-password         - Request password reset email
POST   /api/password/reset-password          - Reset password with token
GET    /api/password/validate-token          - Validate reset token
POST   /api/password/change-password         - Change password (authenticated)
```

### New Controllers
- `passwordResetController.js` - Handles all password reset logic

---

## Password Reset Flow

### Step 1: User Requests Password Reset

**Frontend:**
```typescript
const response = await fetch('/api/password/forgot-password', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'user@example.com' })
});
```

**Backend:**
1. Check if user exists (without revealing if email is registered)
2. Invalidate any old unused reset tokens
3. Generate new reset token (32 random bytes)
4. Hash token with SHA256
5. Create ResetToken record with 1-hour expiration
6. Send password reset email with token
7. Return success message

**Security Notes:**
- Returns same message whether email exists or not (prevents email enumeration)
- Old tokens automatically invalidated
- Rate limit: Max 1 request per 10 minutes per email
- IP address and user agent logged

---

### Step 2: User Receives Email

**Email Template Includes:**
- Professional branding
- Reset button with secure link
- Backup link for copy-paste
- Security warning
- 1-hour expiration notice

**Reset Link Format:**
```
https://yourdomain.com/reset-password?token=xxx-xxx-xxx&email=user@example.com
```

---

### Step 3: User Validates Token (Optional)

**Frontend Can Check if Token is Still Valid:**
```typescript
const response = await fetch(
  `/api/password/validate-token?token=xxx&email=user@example.com`,
  { method: 'GET' }
);
```

**Backend Response:**
```json
{
  "valid": true,
  "expiresAt": "2026-04-06T16:00:00Z",
  "message": "Token is valid"
}
```

---

### Step 4: User Sets New Password

**Frontend:**
```typescript
const response = await fetch('/api/password/reset-password', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    token: 'xxx-xxx-xxx',
    email: 'user@example.com',
    newPassword: 'NewPassword123!',
    confirmPassword: 'NewPassword123!'
  })
});
```

**Backend Validation:**
1. Check token exists and hasn't been used
2. Verify token hasn't expired (1 hour)
3. Validate new password meets requirements:
   - At least 8 characters
   - Contains uppercase letter
   - Contains lowercase letter
   - Contains number
   - Contains special character (@$!%*?&)
4. Mark token as used
5. Hash new password
6. Update user password
7. Reset login attempts counter
8. Unlock account if locked
9. Return success

**Password Requirements:**
- Minimum 8 characters
- At least one uppercase letter (A-Z)
- At least one lowercase letter (a-z)
- At least one number (0-9)
- At least one special character (@$!%*?&)

**Example Valid Passwords:**
- `MyPassword123!`
- `Secure@Pass456`
- `Complex#Pwd789`

---

## Integration with Frontend

### Create ForgotPasswordPage Component

```typescript
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertCircle, CheckCircle } from 'lucide-react';

export const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/password/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await response.json();
      setMessage(data.message);
      setSuccess(response.ok);
      if (response.ok) setEmail('');
    } catch (error) {
      setMessage('Failed to send reset email. Please try again.');
      setSuccess(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto max-w-md mt-20">
      <Card>
        <CardHeader>
          <CardTitle>Reset Password</CardTitle>
        </CardHeader>
        <CardContent>
          {message && (
            <div className={`mb-4 p-4 rounded flex items-center gap-2 ${
              success ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}>
              {success ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
              <p>{message}</p>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <Input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
            <Button className="w-full mt-4" disabled={loading}>
              {loading ? 'Sending...' : 'Send Reset Link'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
```

### Create ResetPasswordPage Component

```typescript
import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertCircle, CheckCircle } from 'lucide-react';

export const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const token = searchParams.get('token');
  const email = searchParams.get('email');
  
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!token || !email) {
      setMessage('Invalid reset link');
      setSuccess(false);
    }
  }, [token, email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (newPassword !== confirmPassword) {
      setMessage('Passwords do not match');
      setSuccess(false);
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/password/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          email,
          newPassword,
          confirmPassword
        })
      });

      const data = await response.json();
      setMessage(data.message);
      setSuccess(response.ok);

      if (response.ok) {
        setTimeout(() => navigate('/login'), 2000);
      }
    } catch (error) {
      setMessage('Failed to reset password. Please try again.');
      setSuccess(false);
    } finally {
      setLoading(false);
    }
  };

  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  const isPasswordValid = passwordRegex.test(newPassword);

  return (
    <div className="container mx-auto max-w-md mt-20">
      <Card>
        <CardHeader>
          <CardTitle>Set New Password</CardTitle>
        </CardHeader>
        <CardContent>
          {message && (
            <div className={`mb-4 p-4 rounded flex items-center gap-2 ${
              success ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}>
              {success ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
              <p>{message}</p>
            </div>
          )}

          {token && email && (
            <form onSubmit={handleSubmit}>
              <div className="space-y-3">
                <Input
                  type="password"
                  placeholder="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={loading}
                  required
                />
                <Input
                  type="password"
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>

              {newPassword && (
                <div className="mt-3 text-sm">
                  <p className={isPasswordValid ? 'text-green-600' : 'text-red-600'}>
                    {isPasswordValid ? '✓ Password meets requirements' : '✗ Password requirements:'}
                  </p>
                  {!isPasswordValid && (
                    <ul className="ml-4 mt-2">
                      <li className={newPassword.length >= 8 ? 'text-green-600' : 'text-red-600'}>
                        • At least 8 characters
                      </li>
                      <li className={/[A-Z]/.test(newPassword) ? 'text-green-600' : 'text-red-600'}>
                        • Uppercase letter (A-Z)
                      </li>
                      <li className={/[a-z]/.test(newPassword) ? 'text-green-600' : 'text-red-600'}>
                        • Lowercase letter (a-z)
                      </li>
                      <li className={/\d/.test(newPassword) ? 'text-green-600' : 'text-red-600'}>
                        • Number (0-9)
                      </li>
                      <li className={/[@$!%*?&]/.test(newPassword) ? 'text-green-600' : 'text-red-600'}>
                        • Special character (@$!%*?&)
                      </li>
                    </ul>
                  )}
                </div>
              )}

              <Button 
                className="w-full mt-4" 
                disabled={loading || !isPasswordValid || newPassword !== confirmPassword}
              >
                {loading ? 'Resetting...' : 'Reset Password'}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
```

### Add Routes to App.tsx

```typescript
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/ResetPasswordPage';

export default function App() {
  return (
    <Routes>
      {/* Existing routes */}
      
      {/* Password Reset Routes */}
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
    </Routes>
  );
}
```

### Update Login Page

Add "Forgot Password?" link to login form:

```typescript
<Link 
  to="/forgot-password" 
  className="text-sm text-blue-600 hover:underline"
>
  Forgot Password?
</Link>
```

---

## Security Features

### Token Security
- ✅ Tokens are 32 random bytes (256 bits)
- ✅ Tokens hashed with SHA256 before storage
- ✅ Tokens never sent in plaintext to database
- ✅ Tokens auto-expire after 1 hour
- ✅ Tokens marked as "used" after redemption

### Account Security
- ✅ Email verification prevents enumeration
- ✅ Rate limiting on password reset endpoint
- ✅ Login attempt counter resets on password change
- ✅ Locked accounts automatically unlocked
- ✅ Password validation enforces complexity

### Email Security
- ✅ Reset links include email for verification
- ✅ Token must match user and email
- ✅ IP address and user agent logged
- ✅ Suspicious activity can be detected

---

## Error Handling

### User-Friendly Error Messages

Frontend should display these errors:
- "Email is required"
- "Passwords do not match"
- "Password too weak" (with requirements shown)
- "Password reset link has expired"
- "Invalid reset link"

### Safe Error Messages

Backend always returns safe messages:
- "If an account with that email exists, a reset link will be sent"
- "Invalid or expired reset token"
- "Password reset successfully"

---

## Testing Password Reset

### Test Case 1: Happy Path

```bash
# 1. Request reset
curl -X POST http://localhost:5000/api/password/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@test.com"}'

# 2. Check email for token

# 3. Validate token
curl "http://localhost:5000/api/password/validate-token?token=xxx&email=admin@test.com"

# 4. Reset password
curl -X POST http://localhost:5000/api/password/reset-password \
  -H "Content-Type: application/json" \
  -d '{
    "token": "xxx",
    "email": "admin@test.com",
    "newPassword": "NewPassword123!",
    "confirmPassword": "NewPassword123!"
  }'

# 5. Login with new password
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@test.com", "password": "NewPassword123!"}'
```

### Test Case 2: Invalid Token

```bash
curl -X POST http://localhost:5000/api/password/reset-password \
  -H "Content-Type: application/json" \
  -d '{
    "token": "invalid-token",
    "email": "admin@test.com",
    "newPassword": "NewPassword123!",
    "confirmPassword": "NewPassword123!"
  }'

# Expected: 400 "Invalid or expired reset token"
```

### Test Case 3: Weak Password

```bash
curl -X POST http://localhost:5000/api/password/reset-password \
  -H "Content-Type: application/json" \
  -d '{
    "token": "xxx",
    "email": "admin@test.com",
    "newPassword": "weak",  # Too short, no special char
    "confirmPassword": "weak"
  }'

# Expected: 400 "Password must contain..."
```

---

## Deployment Checklist

- [ ] Email service configured and working
- [ ] Frontend components created and tested
- [ ] Password reset routes integrated  
- [ ] Error handling tested
- [ ] Security requirements verified
- [ ] Rate limiting configured
- [ ] Email templates reviewed
- [ ] Links tested before deployment

---

## Next Steps

**Phase 4.3: Audit Logging System**
- Log all user actions
- Track data changes
- Compliance reporting

---

## FAQ

**Q: How long are reset tokens valid?**  
A: 1 hour from generation.

**Q: Can a user reset their password multiple times?**  
A: Yes. Old tokens are invalidated when new reset is requested.

**Q: What if user forgets the token?**  
A: They can request a new one, but rate limited to 1 per 10 minutes.

**Q: Is password reset available without email?**  
A: No. Email is the secure recovery mechanism.

**Q: Can admin reset user password directly?**  
A: Not implemented yet. Could be added in Phase 5.

---

**Status:** ✅ Phase 4.2 Complete  
**Next:** Phase 4.3 - Audit Logging System

