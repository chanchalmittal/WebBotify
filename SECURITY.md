# Security Policy

## Supported Versions

We release patches for security vulnerabilities. Which versions are eligible for receiving such patches depends on the CVSS v3.0 Rating:

| Version | Supported          |
| ------- | ------------------ |
| 1.x.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reporting a Vulnerability

The WebBotify team and community take security bugs seriously. We appreciate your efforts to responsibly disclose your findings, and will make every effort to acknowledge your contributions.

To report a security issue, please use the GitHub Security Advisory ["Report a Vulnerability"](https://github.com/your-username/webbotify/security/advisories/new) tab.

The WebBotify team will send a response indicating the next steps in handling your report. After the initial reply to your report, the security team will keep you informed of the progress towards a fix and full announcement, and may ask for additional information or guidance.

### What to Include

Please include the following information along with your report:

- Type of issue (e.g. buffer overflow, SQL injection, cross-site scripting, etc.)
- Full paths of source file(s) related to the manifestation of the issue
- The location of the affected source code (tag/branch/commit or direct URL)
- Any special configuration required to reproduce the issue
- Step-by-step instructions to reproduce the issue
- Proof-of-concept or exploit code (if possible)
- Impact of the issue, including how an attacker might exploit the issue

This information will help us triage your report more quickly.

## Preferred Languages

We prefer all communications to be in English.

## Policy

- We will respond to your report within 72 hours with our evaluation of the report and expected resolution date.
- If you have followed the instructions above, we will not take any legal action against you regarding the report.
- We will handle your report with strict confidentiality, and not pass on your personal details to third parties without your permission.
- We will keep you informed of the progress towards resolving the problem.
- In the public disclosure, we will give your name as the discoverer of the problem (unless you desire otherwise).

## Security Measures

WebBotify implements several security measures:

### Authentication & Authorization
- Supabase Authentication with secure session management
- Row Level Security (RLS) policies in PostgreSQL
- Service role authentication for admin operations
- JWT token validation for API requests

### Data Protection
- Environment variables for sensitive configuration
- Encrypted database connections
- Input validation and sanitization
- HTTPS enforcement in production

### Infrastructure Security
- Vercel's security infrastructure
- Supabase's built-in security features
- Regular dependency updates
- Secure cookie handling

### API Security
- Rate limiting on API endpoints
- Input validation on all endpoints
- CORS configuration
- Error handling without information disclosure

## Security Best Practices for Users

When deploying WebBotify:

1. **Environment Variables**: Never commit `.env.local` files
2. **Secrets**: Use strong, unique values for `NEXTAUTH_SECRET`
3. **Database**: Enable RLS policies in Supabase
4. **HTTPS**: Always use HTTPS in production
5. **Updates**: Keep dependencies updated regularly

## Contact

For general security questions or concerns, you can contact us at:
- Email: security@webbotify.com
- GitHub: [Security Advisories](https://github.com/your-username/webbotify/security/advisories)