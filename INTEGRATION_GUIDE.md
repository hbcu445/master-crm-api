# Master CRM API Integration Guide

This guide explains how to integrate your asset-specific website (Waukesha, PowerPro, etc.) with the Master CRM API to submit leads.

## Quick Start

### Production Endpoint
```
POST https://3000-i28cu8si1tufgqq8jgl36-93328b06.us2.manus.computer/api/crm/leads
```

### Required Headers
```
Content-Type: application/json
x-api-key: <your-api-key>
```

### API Keys
Contact the system administrator for your site-specific API key:
- Waukesha site: `waukesha-secret-key-2026`
- PowerPro site: `powerpro-secret-key-2026`
- Master CRM: `master-crm-api-key-2026`

**Note:** These are development keys. Production keys will be provided separately.

## Integration Examples

### Example 1: Contact Form Submission (JavaScript)

```javascript
// Contact form submission handler
async function submitContactForm(formData) {
  try {
    const response = await fetch('https://3000-i28cu8si1tufgqq8jgl36-93328b06.us2.manus.computer/api/crm/leads', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': 'waukesha-secret-key-2026' // Use your site's API key
      },
      body: JSON.stringify({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        message: formData.message,
        equipmentInterest: formData.equipment,
        source: 'waukesha', // Your site identifier
        metadata: JSON.stringify({
          campaign: formData.campaign,
          referrer: document.referrer,
          userAgent: navigator.userAgent
        })
      })
    });

    const result = await response.json();
    
    if (result.success) {
      console.log('Lead submitted successfully');
      // Show success message to user
    } else {
      console.error('Lead submission failed:', result.error);
      // Show error message to user
    }
  } catch (error) {
    console.error('Network error:', error);
    // Handle network errors
  }
}
```

### Example 2: React Form Integration

```jsx
import { useState } from 'react';

function ContactForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    equipment: ''
  });
  const [status, setStatus] = useState('idle'); // idle, loading, success, error

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');

    try {
      const response = await fetch('https://3000-i28cu8si1tufgqq8jgl36-93328b06.us2.manus.computer/api/crm/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.REACT_APP_CRM_API_KEY
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          message: formData.message,
          equipmentInterest: formData.equipment,
          source: 'waukesha'
        })
      });

      const result = await response.json();
      
      if (result.success) {
        setStatus('success');
        // Reset form
        setFormData({ name: '', email: '', phone: '', message: '', equipment: '' });
      } else {
        setStatus('error');
      }
    } catch (error) {
      setStatus('error');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <input
        type="text"
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        required
      />
      {/* More fields... */}
      
      <button type="submit" disabled={status === 'loading'}>
        {status === 'loading' ? 'Submitting...' : 'Submit'}
      </button>
      
      {status === 'success' && <p>Thank you! We'll be in touch soon.</p>}
      {status === 'error' && <p>Something went wrong. Please try again.</p>}
    </form>
  );
}
```

### Example 3: Next.js API Route (Server-Side)

```javascript
// pages/api/submit-lead.js
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const response = await fetch('https://3000-i28cu8si1tufgqq8jgl36-93328b06.us2.manus.computer/api/crm/leads', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.CRM_API_KEY
      },
      body: JSON.stringify({
        name: req.body.name,
        email: req.body.email,
        phone: req.body.phone,
        message: req.body.message,
        equipmentInterest: req.body.equipment,
        source: 'waukesha'
      })
    });

    const result = await response.json();
    return res.status(response.status).json(result);
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}
```

## Error Handling Best Practices

### 1. Handle Network Errors
```javascript
try {
  const response = await fetch(apiUrl, options);
  // Handle response
} catch (error) {
  // Network error - show user-friendly message
  console.error('Network error:', error);
  showErrorMessage('Unable to connect. Please check your internet connection.');
}
```

### 2. Handle API Errors
```javascript
const response = await fetch(apiUrl, options);
const result = await response.json();

if (!result.success) {
  // API returned an error
  if (response.status === 401) {
    // Authentication error - contact admin
    console.error('API key invalid');
  } else if (response.status === 400) {
    // Validation error - show field-specific errors
    result.details?.forEach(error => {
      console.error(`${error.field}: ${error.message}`);
    });
  } else {
    // Server error
    console.error('Server error:', result.error);
  }
}
```

### 3. Implement Retry Logic
```javascript
async function submitWithRetry(data, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { /* ... */ },
        body: JSON.stringify(data)
      });
      
      if (response.ok) {
        return await response.json();
      }
      
      // Don't retry on client errors (4xx)
      if (response.status >= 400 && response.status < 500) {
        throw new Error('Client error');
      }
      
      // Retry on server errors (5xx)
      if (i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
      }
    } catch (error) {
      if (i === maxRetries - 1) throw error;
    }
  }
}
```

## Testing Your Integration

### 1. Test with Valid Data
```bash
curl -X POST https://3000-i28cu8si1tufgqq8jgl36-93328b06.us2.manus.computer/api/crm/leads \
  -H "Content-Type: application/json" \
  -H "x-api-key: waukesha-secret-key-2026" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "source": "waukesha"
  }'
```

Expected response:
```json
{
  "success": true,
  "message": "Lead submitted successfully"
}
```

### 2. Test Error Cases

**Missing API Key:**
```bash
curl -X POST https://3000-i28cu8si1tufgqq8jgl36-93328b06.us2.manus.computer/api/crm/leads \
  -H "Content-Type: application/json" \
  -d '{"name": "Test", "email": "test@example.com", "source": "waukesha"}'
```

Expected: `401 Unauthorized`

**Invalid Email:**
```bash
curl -X POST https://3000-i28cu8si1tufgqq8jgl36-93328b06.us2.manus.computer/api/crm/leads \
  -H "Content-Type: application/json" \
  -H "x-api-key: waukesha-secret-key-2026" \
  -d '{"name": "Test", "email": "invalid-email", "source": "waukesha"}'
```

Expected: `400 Bad Request` with validation details

## Security Considerations

1. **Never expose API keys in client-side code** - Use environment variables or server-side API routes
2. **Validate user input** on your site before sending to the API
3. **Implement rate limiting** on your contact forms to prevent abuse
4. **Use HTTPS** for all API requests (enforced by the API)
5. **Store API keys securely** in environment variables or secret management systems

## Monitoring and Debugging

### Check Lead Submission
After integrating, verify leads are being received:
1. Submit a test form on your website
2. Check the Master CRM database for the new lead
3. Look for success logs in the API server

### Common Issues

**Issue: 401 Unauthorized**
- Solution: Check that the `x-api-key` header is set correctly

**Issue: 400 Bad Request**
- Solution: Check the response `details` field for specific validation errors

**Issue: Network timeout**
- Solution: Implement retry logic and increase timeout settings

**Issue: CORS errors (browser)**
- Solution: Make requests from your server-side code, not directly from the browser

## Support

For technical support or to request additional API keys:
- GitHub Repository: https://github.com/hbcu445/master-crm-api
- Contact: System Administrator

## Changelog

### Version 1.0.0 (January 2026)
- Initial release
- REST API endpoint for lead submission
- API key authentication
- Comprehensive validation and error handling
