// Environment configuration and validation

export const env = {
  // Supabase
  supabase: {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL!,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
  },

  // Email
  email: {
    provider: (process.env.EMAIL_PROVIDER || 'resend') as 'resend' | 'sendgrid',
    resendApiKey: process.env.RESEND_API_KEY,
    sendgridApiKey: process.env.SENDGRID_API_KEY,
    from: process.env.EMAIL_FROM || 'noreply@example.com',
    fromName: process.env.EMAIL_FROM_NAME || 'Insurance Broker Portal',
  },

  // Application
  app: {
    url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    name: process.env.NEXT_PUBLIC_APP_NAME || 'Insurance Broker Portal',
  },

  // Demo mode
  demo: {
    enabled: process.env.DEMO_MODE === 'true',
  },

  // Rate limiting
  rateLimit: {
    requestsPerHour: parseInt(process.env.RATE_LIMIT_REQUESTS_PER_HOUR || '10', 10),
  },

  // File uploads
  fileUpload: {
    maxSizeMB: parseInt(process.env.MAX_FILE_SIZE_MB || '10', 10),
    allowedTypes: (process.env.ALLOWED_FILE_TYPES || 'application/pdf').split(','),
  },

  // Quote engine
  quote: {
    validityDays: parseInt(process.env.QUOTE_VALIDITY_DAYS || '30', 10),
    estimateSpreadPercent: parseInt(process.env.QUOTE_ESTIMATE_SPREAD_PERCENT || '20', 10),
  },

  // Feature flags
  features: {
    emailAutomation: process.env.ENABLE_EMAIL_AUTOMATION !== 'false',
    quoteWidget: process.env.ENABLE_QUOTE_WIDGET !== 'false',
    seoManagement: process.env.ENABLE_SEO_MANAGEMENT !== 'false',
  },

  // Monitoring
  monitoring: {
    sentryDsn: process.env.SENTRY_DSN,
    logLevel: process.env.LOG_LEVEL || 'info',
  },

  // Analytics
  analytics: {
    googleAnalyticsId: process.env.GOOGLE_ANALYTICS_ID,
    googleTagManagerId: process.env.GOOGLE_TAG_MANAGER_ID,
  },
} as const;

// Validate required environment variables
export function validateEnv() {
  const required = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
  ];

  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
        'Please check your .env.local file and ensure all required variables are set.'
    );
  }

  // Validate email configuration if email automation is enabled
  if (env.features.emailAutomation) {
    if (env.email.provider === 'resend' && !env.email.resendApiKey) {
      console.warn('Email automation enabled but RESEND_API_KEY is not set');
    }
    if (env.email.provider === 'sendgrid' && !env.email.sendgridApiKey) {
      console.warn('Email automation enabled but SENDGRID_API_KEY is not set');
    }
  }
}

// Run validation on import (only in Node.js environment)
if (typeof window === 'undefined') {
  try {
    validateEnv();
  } catch (error) {
    console.error('Environment validation failed:', error);
    // Don't throw in production to allow build to complete
    if (process.env.NODE_ENV === 'development') {
      throw error;
    }
  }
}
