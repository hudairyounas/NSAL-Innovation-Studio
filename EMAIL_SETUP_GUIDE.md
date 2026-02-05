# Email Verification Setup Guide

## Current Status

✅ Email verification functionality is now implemented for parent registration!

## How It Works

### Development Mode (Current Default)

Without email credentials configured, the system operates in **DEV MODE**:

- Verification codes are printed to the **server console**
- No actual emails are sent
- You can copy the code from console logs and use it to verify

**Example Console Output:**

```
------------------------------------------
[DEV MODE] Parent Verification Code for parent@example.com: 123456
Detail: Set EMAIL_USER and EMAIL_PASS in .env to send real emails
------------------------------------------
```

### Production Mode (With Email Config)

To enable real email sending:

1. **Create/Edit `.env` file** in the `server` directory:

```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-specific-password
```

2. **For Gmail Users:**

   - Enable 2-Factor Authentication on your Google account
   - Generate an "App Password" at: https://myaccount.google.com/apppasswords
   - Use the app password (not your regular password)

3. **Restart the server** for changes to take effect

4. **Test:** Register a new parent account and check your inbox!

## Email Features

### When Configured, Parents Receive:

- **Professional HTML Email** with:
  - NSAL Innovation Studio branding
  - Large, easy-to-read verification code
  - Instructions on what the account enables
  - Styled with proper formatting

### Email Contents:

- **Subject:** "Verify Your Parent Account - NSAL Innovation Studio"
- **6-Digit Verification Code** (e.g., 123456)
- **Benefits List:**
  - Access parent dashboard
  - Register children for courses
  - Monitor student progress

## Testing

### Test in DEV MODE (No Email Setup)

1. Register a new parent at `/parent/register`
2. Check server console for verification code
3. Enter code on verification screen
4. Login and access parent dashboard

### Test in PRODUCTION MODE (With Email)

1. Configure EMAIL_USER and EMAIL_PASS
2. Restart server
3. Register with a real email address
4. Check email inbox
5. Use code from email to verify
6. Login normally

## Troubleshooting

### Codes Not Showing in Console?

- Check that server is running: `node index.js`
- Look for the DEV MODE banner in console output

### Emails Not Sending (After Config)?

- Verify EMAIL_USER and EMAIL_PASS are correct in `.env`
- Ensure you're using an **app password**, not regular password
- Check Gmail allows "Less secure app access" (if using old method)
- Try restarting the server

### Gmail Specific Issues?

- Enable 2FA first
- Generate fresh app password
- Make sure the app password has no spaces when copied

## Security Notes

- **.env file is git-ignored** - Your credentials are safe
- **Never commit** EMAIL_USER or EMAIL_PASS to version control
- **App passwords** are recommended over regular passwords
- **Verification codes** expire after single use

## Next Steps

To enable email sending for student registrations as well, the same EMAIL_USER and EMAIL_PASS credentials will be automatically used!
